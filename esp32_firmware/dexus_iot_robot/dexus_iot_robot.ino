/*
 * DEXUS IoT — Physical Voice Interactive Robot (ESP32 DevKit V1 + HC-SR04)
 *
 * Arduino IDE Setup:
 * 1. Install ESP32 Board Support (Espressif Systems) in Arduino IDE Boards Manager.
 * 2. Copy secrets.example.h -> secrets.h and set WIFI_SSID & WIFI_PASSWORD.
 * 3. Select Board: "DOIT ESP32 DEVKIT V1" (or matching ESP32 DevKit V1).
 * 4. Wire HC-SR04: VCC->5V(VIN), GND->GND, TRIG->GPIO 5, ECHO->GPIO 18 via voltage divider.
 * 5. Upload sketch and open Serial Monitor at 115200 baud to read the ESP32 IP address.
 */

#include <WiFi.h>
#include <WebServer.h>
#include "config.h"

#if __has_include("secrets.h")
#include "secrets.h"
#else
#error "Missing secrets.h! Copy secrets.example.h to secrets.h and set your Wi-Fi credentials."
#endif

WebServer server(HTTP_SERVER_PORT);

// Mutable runtime detection configuration
int detectionThresholdCm = DETECTION_DISTANCE;
int exitDistanceCm = EXIT_DISTANCE;
int minStableSamples = STABLE_SAMPLES_REQUIRED;
int cooldownSeconds = COOLDOWN_SECONDS;
bool autoDetectionEnabled = true;

// Sensor & hysteresis state
bool sensorActive = false;
String sensorError = "Initializing sensor...";
float lastDistanceCm = -1.0f;
bool hasValidDistance = false;
bool personDetected = false;
int enterStableCount = 0;
int exitStableCount = 0;
int consecutiveEchoFails = 0;
unsigned long presenceEventSeq = 0;
unsigned long lastDetectionMillis = 0;
bool hasEverDetected = false;
unsigned long lastSampleMillis = 0;
unsigned long lastWifiCheckMillis = 0;

// Forward declarations
void addCorsAndPnaHeaders();
String buildSnapshotJson();
float readMedianDistanceCm();
void updateUltrasonicState();

void addCorsAndPnaHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  // Required by Chromium Private Network Access when accessed from HTTPS or localhost
  server.sendHeader("Access-Control-Allow-Private-Network", "true");
  server.sendHeader("Cache-Control", "no-store");
}

float measureSinglePulseCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(3);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  unsigned long durationUs = pulseIn(ECHO_PIN, HIGH, ECHO_TIMEOUT_US);
  if (durationUs == 0) {
    return -1.0f;
  }

  // Speed of sound ~0.0343 cm/us
  float distance = (durationUs * 0.0343f) / 2.0f;
  if (distance < 2.0f || distance > 450.0f) {
    return -1.0f;
  }
  return distance;
}

float readMedianDistanceCm() {
  float samples[3];
  int validCount = 0;

  for (int i = 0; i < 3; i++) {
    float reading = measureSinglePulseCm();
    if (reading > 0.0f) {
      samples[validCount++] = reading;
    }
    if (i < 2) delay(18);
  }

  if (validCount == 0) return -1.0f;
  if (validCount == 1) return samples[0];
  if (validCount == 2) return (samples[0] + samples[1]) / 2.0f;

  // Sort 3 samples for noise-resistant median
  if (samples[0] > samples[1]) { float t = samples[0]; samples[0] = samples[1]; samples[1] = t; }
  if (samples[1] > samples[2]) { float t = samples[1]; samples[1] = samples[2]; samples[2] = t; }
  if (samples[0] > samples[1]) { float t = samples[0]; samples[0] = samples[1]; samples[1] = t; }
  return samples[1];
}

void updateUltrasonicState() {
  float measured = readMedianDistanceCm();

  if (measured < 0.0f) {
    consecutiveEchoFails++;
    if (consecutiveEchoFails >= MAX_CONSECUTIVE_ECHO_FAILS) {
      sensorActive = false;
      hasValidDistance = false;
      sensorError = "No ultrasonic echo received (verify 5V power, GND, TRIG GPIO 5, ECHO GPIO 18).";
      personDetected = false;
      enterStableCount = 0;
      exitStableCount = 0;
    } else if (personDetected) {
      // Out of range (>4m) during clear zone gradually exits hysteresis
      exitStableCount++;
      if (exitStableCount >= minStableSamples) {
        personDetected = false;
        enterStableCount = 0;
        exitStableCount = 0;
      }
    }
    return;
  }

  consecutiveEchoFails = 0;
  sensorActive = true;
  sensorError = "";
  hasValidDistance = true;
  lastDistanceCm = measured;

  if (!autoDetectionEnabled) {
    personDetected = false;
    enterStableCount = 0;
    exitStableCount = 0;
    return;
  }

  // Hysteresis state machine
  if (!personDetected) {
    if (measured <= (float)detectionThresholdCm) {
      enterStableCount++;
      exitStableCount = 0;
      if (enterStableCount >= minStableSamples) {
        personDetected = true;
        enterStableCount = minStableSamples;
        presenceEventSeq++;
        lastDetectionMillis = millis();
        hasEverDetected = true;
        Serial.printf("[DEXUS] Human detected at %.1f cm (event #%lu)\n", measured, presenceEventSeq);
      }
    } else {
      enterStableCount = 0;
    }
  } else {
    if (measured >= (float)exitDistanceCm) {
      exitStableCount++;
      if (exitStableCount >= minStableSamples) {
        personDetected = false;
        enterStableCount = 0;
        exitStableCount = 0;
        Serial.printf("[DEXUS] Visitor exited range (%.1f cm >= %d cm)\n", measured, exitDistanceCm);
      }
    } else {
      exitStableCount = 0;
    }
  }
}

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\"") + key + "\"";
  int keyIndex = body.indexOf(pattern);
  if (keyIndex < 0) return fallback;
  int colonIndex = body.indexOf(':', keyIndex + pattern.length());
  if (colonIndex < 0) return fallback;
  int start = colonIndex + 1;
  while (start < (int)body.length() && (body[start] == ' ' || body[start] == '\t')) {
    start++;
  }
  return body.substring(start).toInt();
}

String buildSnapshotJson() {
  String json = "{";
  json += "\"deviceName\":\"" + String(DEVICE_NAME) + "\",";
  json += "\"firmwareVersion\":\"" + String(FIRMWARE_VERSION) + "\",";
  json += "\"ip\":\"" + WiFi.localIP().toString() + "\",";
  json += "\"rssi\":" + String(WiFi.RSSI()) + ",";
  json += "\"uptimeSeconds\":" + String(millis() / 1000UL) + ",";
  json += "\"sensorActive\":" + String(sensorActive ? "true" : "false") + ",";
  if (sensorError.length() > 0) {
    json += "\"sensorError\":\"" + sensorError + "\",";
  } else {
    json += "\"sensorError\":null,";
  }
  json += "\"autoDetectionEnabled\":" + String(autoDetectionEnabled ? "true" : "false") + ",";
  if (hasValidDistance) {
    json += "\"distanceCm\":" + String(lastDistanceCm, 1) + ",";
  } else {
    json += "\"distanceCm\":null,";
  }
  json += "\"personDetected\":" + String(personDetected ? "true" : "false") + ",";
  json += "\"stableSamples\":" + String(enterStableCount) + ",";
  json += "\"detectionThresholdCm\":" + String(detectionThresholdCm) + ",";
  json += "\"exitDistanceCm\":" + String(exitDistanceCm) + ",";
  json += "\"minStableSamples\":" + String(minStableSamples) + ",";
  json += "\"cooldownSeconds\":" + String(cooldownSeconds) + ",";
  json += "\"presenceEventSeq\":" + String(presenceEventSeq) + ",";
  if (hasEverDetected) {
    json += "\"lastDetectionAgeMs\":" + String(millis() - lastDetectionMillis) + ",";
  } else {
    json += "\"lastDetectionAgeMs\":null,";
  }
  json += "\"gpio\":{\"trigPin\":" + String(TRIG_PIN) + ",\"echoPin\":" + String(ECHO_PIN) + "}";
  json += "}";
  return json;
}

void handleOptions() {
  addCorsAndPnaHeaders();
  server.send(204);
}

void handleGetStatus() {
  addCorsAndPnaHeaders();
  server.send(200, "application/json", buildSnapshotJson());
}

void handleGetSensor() {
  addCorsAndPnaHeaders();
  server.send(200, "application/json", buildSnapshotJson());
}

void handlePostTestSensor() {
  addCorsAndPnaHeaders();
  updateUltrasonicState();
  server.send(200, "application/json", buildSnapshotJson());
}

void handlePostDetection() {
  addCorsAndPnaHeaders();
  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}");
    return;
  }
  String body = server.arg("plain");
  if (body.indexOf("false") >= 0) {
    autoDetectionEnabled = false;
    personDetected = false;
    enterStableCount = 0;
    exitStableCount = 0;
    Serial.println("[DEXUS] Auto-detection paused via API");
  } else if (body.indexOf("true") >= 0) {
    autoDetectionEnabled = true;
    Serial.println("[DEXUS] Auto-detection resumed via API");
  }
  server.send(200, "application/json", buildSnapshotJson());
}

void handlePostConfig() {
  addCorsAndPnaHeaders();
  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}");
    return;
  }
  String body = server.arg("plain");
  int nextDetect = extractJsonInt(body, "detectionThresholdCm", detectionThresholdCm);
  int nextExit = extractJsonInt(body, "exitDistanceCm", exitDistanceCm);
  int nextSamples = extractJsonInt(body, "minStableSamples", minStableSamples);
  int nextCooldown = extractJsonInt(body, "cooldownSeconds", cooldownSeconds);

  detectionThresholdCm = constrain(nextDetect, 10, 100);
  exitDistanceCm = constrain(nextExit, detectionThresholdCm + 10, 160);
  minStableSamples = constrain(nextSamples, 2, 5);
  cooldownSeconds = constrain(nextCooldown, 3, 120);

  Serial.printf(
    "[DEXUS] Updated thresholds: detect<=%dcm exit>=%dcm samples=%d cooldown=%ds\n",
    detectionThresholdCm, exitDistanceCm, minStableSamples, cooldownSeconds
  );
  server.send(200, "application/json", buildSnapshotJson());
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.setHostname("dexus-robot");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("[DEXUS] Connecting to Wi-Fi");

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("[DEXUS] Wi-Fi connected!");
    Serial.print("[DEXUS] Enter this IP in DEXUS IoT Control Center: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("[DEXUS] Initial Wi-Fi connection timed out; retrying in loop.");
  }
}

void setup() {
  Serial.begin(115200);
  delay(200);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(TRIG_PIN, LOW);

  connectWifi();
  updateUltrasonicState();

  server.on("/api/status", HTTP_OPTIONS, handleOptions);
  server.on("/api/status", HTTP_GET, handleGetStatus);

  server.on("/api/sensor", HTTP_OPTIONS, handleOptions);
  server.on("/api/sensor", HTTP_GET, handleGetSensor);

  server.on("/api/test-sensor", HTTP_OPTIONS, handleOptions);
  server.on("/api/test-sensor", HTTP_POST, handlePostTestSensor);

  server.on("/api/detection", HTTP_OPTIONS, handleOptions);
  server.on("/api/detection", HTTP_POST, handlePostDetection);

  server.on("/api/config", HTTP_OPTIONS, handleOptions);
  server.on("/api/config", HTTP_POST, handlePostConfig);

  server.begin();
  Serial.println("[DEXUS] HTTP API server started on port 80.");
}

void loop() {
  server.handleClient();

  unsigned long now = millis();
  if (now - lastSampleMillis >= SENSOR_SAMPLE_INTERVAL_MS) {
    lastSampleMillis = now;
    updateUltrasonicState();
  }

  if (now - lastWifiCheckMillis >= 10000UL) {
    lastWifiCheckMillis = now;
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("[DEXUS] Wi-Fi dropped; attempting reconnect...");
      WiFi.reconnect();
    }
  }
}
