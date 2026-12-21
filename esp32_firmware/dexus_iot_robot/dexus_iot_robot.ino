/*
 * DEXUS IoT — Physical Voice Interactive Robot
 * Hardware: ESP32 DevKit V1 + HC-SR04 Ultrasonic Sensor + White 128x64 I2C OLED (SSD1306)
 *
 * Arduino IDE Setup:
 * 1. Install ESP32 Board Support (Espressif Systems) in Boards Manager.
 * 2. Install libraries in Library Manager:
 *      - "Adafruit SSD1306"
 *      - "Adafruit GFX Library"
 * 3. Copy secrets.example.h -> secrets.h and set WIFI_SSID & WIFI_PASSWORD.
 * 4. Wiring:
 *      HC-SR04: VCC->5V(VIN), GND->GND, TRIG->GPIO 5, ECHO->1k+2k Voltage Divider->GPIO 18
 *      White OLED (SSD1306): VCC->3.3V, GND->GND, SDA->GPIO 21, SCL->GPIO 22
 * 5. Upload sketch and open Serial Monitor at 115200 baud to read the ESP32 IP address.
 */

#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "config.h"

#if __has_include("secrets.h")
#include "secrets.h"
#else
#error "Missing secrets.h! Copy secrets.example.h to secrets.h and set your Wi-Fi credentials."
#endif

WebServer server(HTTP_SERVER_PORT);
// Force 100kHz I2C clock (breadboard-friendly) during and after display transactions
Adafruit_SSD1306 display(
  OLED_SCREEN_WIDTH,
  OLED_SCREEN_HEIGHT,
  &Wire,
  OLED_RESET_PIN,
  100000UL,
  100000UL
);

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

// White OLED expression state
bool oledAvailable = false;
uint8_t detectedOledAddress = OLED_I2C_ADDRESS;
String activeExpression = "idle";
String overrideExpression = "";
String expressionLabel = "";
unsigned long overrideUntilMillis = 0;
bool overrideIndefinite = false;
unsigned long lastOledFrameMillis = 0;
unsigned long animTick = 0;

// Forward declarations
void addCorsAndPnaHeaders();
String buildSnapshotJson();
float readMedianDistanceCm();
void updateUltrasonicState();
void initOledDisplay();
void renderOledExpression();
String resolveHardwareExpression();

// ============================================================================
// CORS & Private Network Access Headers
// ============================================================================
void addCorsAndPnaHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  server.sendHeader("Access-Control-Allow-Private-Network", "true");
  server.sendHeader("Cache-Control", "no-store");
}

// ============================================================================
// White SSD1306 OLED Eye Renderer (128x64 Monochrome White)
// ============================================================================
void initOledDisplay() {
  delay(100);
  Wire.begin(OLED_SDA_PIN, OLED_SCL_PIN);
  Wire.setClock(100000); // 100kHz I2C for reliable breadboard jumper connections

  Serial.printf("[DEXUS] Scanning I2C bus (SDA=GPIO %d, SCL=GPIO %d)...\n",
                OLED_SDA_PIN, OLED_SCL_PIN);

  byte foundCount = 0;
  uint8_t candidateAddr = 0;
  for (uint8_t addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.printf("[DEXUS] I2C device found at 0x%02X\n", addr);
      foundCount++;
      if (addr == OLED_I2C_ADDRESS || addr == 0x3C || addr == 0x3D) {
        candidateAddr = addr;
      }
    }
  }

  if (foundCount == 0) {
    oledAvailable = false;
    Serial.println("[DEXUS] No I2C devices found! Check VCC, GND, SDA->GPIO21, SCL->GPIO22.");
    return;
  }

  if (candidateAddr == 0) {
    oledAvailable = false;
    Serial.println("[DEXUS] Found I2C device(s), but none at OLED addresses 0x3C or 0x3D.");
    return;
  }

  detectedOledAddress = candidateAddr;
  // Pass periphBegin=false so Adafruit_SSD1306 keeps Wire(SDA=21, SCL=22) pins & 100kHz clock intact
  if (!display.begin(SSD1306_SWITCHCAPVCC, detectedOledAddress, true, false)) {
    oledAvailable = false;
    Serial.printf("[DEXUS] Adafruit_SSD1306 initialization failed at 0x%02X.\n", detectedOledAddress);
    return;
  }

  oledAvailable = true;
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(26, 24);
  display.println("DEXUS ROBOT");
  display.setCursor(18, 38);
  display.println("Booting eyes...");
  display.display();
  Serial.printf("[DEXUS] White SSD1306 OLED ready at 0x%02X.\n", detectedOledAddress);
}

void drawThickArcUp(int cx, int cy, int rx, int ry, int thickness) {
  for (int t = 0; t < thickness; t++) {
    for (int x = -rx; x <= rx; x++) {
      float norm = (float)x / (float)rx;
      int yOffset = (int)(ry * sqrtf(fmaxf(0.0f, 1.0f - norm * norm)));
      display.drawPixel(cx + x, cy - yOffset + t, SSD1306_WHITE);
    }
  }
}

void drawThickArcDown(int cx, int cy, int rx, int ry, int thickness) {
  for (int t = 0; t < thickness; t++) {
    for (int x = -rx; x <= rx; x++) {
      float norm = (float)x / (float)rx;
      int yOffset = (int)(ry * sqrtf(fmaxf(0.0f, 1.0f - norm * norm)));
      display.drawPixel(cx + x, cy + yOffset - t, SSD1306_WHITE);
    }
  }
}

void drawHeartEye(int cx, int cy, int scale) {
  int r = 6 + scale;
  display.fillCircle(cx - r + 1, cy - 3, r, SSD1306_WHITE);
  display.fillCircle(cx + r - 1, cy - 3, r, SSD1306_WHITE);
  display.fillTriangle(
    cx - (2 * r - 1), cy - 1,
    cx + (2 * r - 1), cy - 1,
    cx, cy + (2 * r + 2),
    SSD1306_WHITE
  );
}

String resolveHardwareExpression() {
  if (overrideExpression.length() > 0) {
    if (overrideIndefinite || millis() < overrideUntilMillis) {
      return overrideExpression;
    }
    overrideExpression = "";
    expressionLabel = "";
  }

  if (sensorError.length() > 0 && !sensorActive) {
    return "error";
  }
  if (!autoDetectionEnabled) {
    return "sleepy";
  }
  if (personDetected) {
    if (hasValidDistance && lastDistanceCm <= 30.0f) {
      return "surprised";
    }
    return "curious";
  }
  return "idle";
}

void renderOledExpression() {
  if (!oledAvailable) return;

  animTick++;
  activeExpression = resolveHardwareExpression();
  display.clearDisplay();

  // Gentle blink every ~34 frames during idle
  bool isBlink = (activeExpression == "idle") && ((animTick % 34) == 0 || (animTick % 34) == 1);
  // Subtle horizontal look offset in idle
  int lookShift = 0;
  if (activeExpression == "idle") {
    int phase = (animTick / 12) % 4;
    if (phase == 1) lookShift = -3;
    else if (phase == 3) lookShift = 3;
  }

  if (activeExpression == "happy") {
    drawThickArcUp(36, 36, 16, 13, 4);
    drawThickArcUp(92, 36, 16, 13, 4);
    drawThickArcDown(64, 48, 12, 6, 2);
  } else if (activeExpression == "love") {
    int pulse = (animTick % 6 < 3) ? 1 : 0;
    drawHeartEye(36, 28, pulse);
    drawHeartEye(92, 28, pulse);
    drawThickArcDown(64, 50, 10, 5, 2);
  } else if (activeExpression == "listening") {
    int pulseR = (animTick % 4 < 2) ? 16 : 14;
    display.drawCircle(36, 28, pulseR, SSD1306_WHITE);
    display.drawCircle(92, 28, pulseR, SSD1306_WHITE);
    display.fillCircle(36, 28, 7, SSD1306_WHITE);
    display.fillCircle(92, 28, 7, SSD1306_WHITE);
    // Equalizer bars at bottom
    int h1 = (animTick % 3 == 0) ? 9 : 4;
    int h2 = (animTick % 2 == 0) ? 11 : 6;
    display.fillRect(54, 58 - h1, 4, h1, SSD1306_WHITE);
    display.fillRect(62, 58 - h2, 4, h2, SSD1306_WHITE);
    display.fillRect(70, 58 - h1, 4, h1, SSD1306_WHITE);
  } else if (activeExpression == "thinking") {
    display.fillRoundRect(22, 18, 28, 22, 6, SSD1306_WHITE);
    display.fillRoundRect(78, 14, 28, 26, 7, SSD1306_WHITE);
    display.fillCircle(41, 24, 4, SSD1306_BLACK);
    display.fillCircle(97, 20, 4, SSD1306_BLACK);
    int dotStep = animTick % 3;
    for (int d = 0; d < 3; d++) {
      int y = (d == dotStep) ? 50 : 53;
      display.fillCircle(52 + d * 12, y, 2, SSD1306_WHITE);
    }
  } else if (activeExpression == "speaking") {
    display.fillRoundRect(22, 12, 28, 24, 7, SSD1306_WHITE);
    display.fillRoundRect(78, 12, 28, 24, 7, SSD1306_WHITE);
    int mouthH = (animTick % 2 == 0) ? 10 : 4;
    display.fillRoundRect(48, 49 - mouthH / 2, 32, mouthH, 3, SSD1306_WHITE);
  } else if (activeExpression == "curious") {
    display.fillRoundRect(22, 19, 26, 20, 6, SSD1306_WHITE);
    display.fillRoundRect(76, 12, 32, 32, 9, SSD1306_WHITE);
    display.drawLine(55, 53, 73, 49, SSD1306_WHITE);
  } else if (activeExpression == "surprised") {
    display.drawCircle(36, 28, 16, SSD1306_WHITE);
    display.drawCircle(36, 28, 15, SSD1306_WHITE);
    display.fillCircle(36, 28, 5, SSD1306_WHITE);
    display.drawCircle(92, 28, 16, SSD1306_WHITE);
    display.drawCircle(92, 28, 15, SSD1306_WHITE);
    display.fillCircle(92, 28, 5, SSD1306_WHITE);
    display.drawCircle(64, 53, 5, SSD1306_WHITE);
  } else if (activeExpression == "sleepy") {
    drawThickArcDown(36, 28, 15, 7, 3);
    drawThickArcDown(92, 28, 15, 7, 3);
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(104, (animTick % 6 < 3) ? 8 : 11);
    display.print("zZ");
  } else if (activeExpression == "error") {
    for (int offset = -1; offset <= 1; offset++) {
      display.drawLine(24 + offset, 16, 48 + offset, 40, SSD1306_WHITE);
      display.drawLine(48 + offset, 16, 24 + offset, 40, SSD1306_WHITE);
      display.drawLine(80 + offset, 16, 104 + offset, 40, SSD1306_WHITE);
      display.drawLine(104 + offset, 16, 80 + offset, 40, SSD1306_WHITE);
    }
    drawThickArcUp(64, 56, 12, 5, 2);
  } else {
    // idle
    if (isBlink) {
      display.fillRoundRect(22, 27, 28, 5, 2, SSD1306_WHITE);
      display.fillRoundRect(78, 27, 28, 5, 2, SSD1306_WHITE);
    } else {
      display.fillRoundRect(22 + lookShift, 15, 28, 28, 8, SSD1306_WHITE);
      display.fillRoundRect(78 + lookShift, 15, 28, 28, 8, SSD1306_WHITE);
      display.fillCircle(29 + lookShift, 22, 3, SSD1306_BLACK);
      display.fillCircle(85 + lookShift, 22, 3, SSD1306_BLACK);
    }
  }

  display.display();
}

// ============================================================================
// HC-SR04 Ultrasonic Sensor & Hysteresis
// ============================================================================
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

// ============================================================================
// JSON Parsing & HTTP API Handlers
// ============================================================================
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

String extractJsonString(const String& body, const char* key, const String& fallback) {
  String pattern = String("\"") + key + "\"";
  int keyIndex = body.indexOf(pattern);
  if (keyIndex < 0) return fallback;
  int colonIndex = body.indexOf(':', keyIndex + pattern.length());
  if (colonIndex < 0) return fallback;
  int firstQuote = body.indexOf('"', colonIndex + 1);
  if (firstQuote < 0) return fallback;
  int secondQuote = body.indexOf('"', firstQuote + 1);
  if (secondQuote < 0) return fallback;
  return body.substring(firstQuote + 1, secondQuote);
}

bool isAllowedExpression(const String& expr) {
  return expr == "idle" || expr == "happy" || expr == "curious" ||
         expr == "listening" || expr == "thinking" || expr == "speaking" ||
         expr == "love" || expr == "sleepy" || expr == "surprised" ||
         expr == "error";
}

String buildSnapshotJson() {
  char addrBuf[8];
  snprintf(addrBuf, sizeof(addrBuf), "0x%02X", detectedOledAddress);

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
  json += "\"gpio\":{\"trigPin\":" + String(TRIG_PIN) + ",\"echoPin\":" + String(ECHO_PIN) + "},";
  json += "\"oled\":{\"available\":" + String(oledAvailable ? "true" : "false") +
          ",\"address\":\"" + String(addrBuf) + "\"" +
          ",\"sdaPin\":" + String(OLED_SDA_PIN) +
          ",\"sclPin\":" + String(OLED_SCL_PIN) +
          ",\"expression\":\"" + resolveHardwareExpression() + "\"}";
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
  renderOledExpression();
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

void handlePostExpression() {
  addCorsAndPnaHeaders();
  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}");
    return;
  }
  String body = server.arg("plain");
  String nextExpr = extractJsonString(body, "expression", "idle");
  nextExpr.toLowerCase();

  if (!isAllowedExpression(nextExpr)) {
    server.send(400, "application/json", "{\"error\":\"Unsupported OLED expression\"}");
    return;
  }

  int durationMs = extractJsonInt(body, "durationMs", 0);
  expressionLabel = extractJsonString(body, "label", "");

  if (nextExpr == "idle") {
    overrideExpression = "";
    overrideIndefinite = false;
    overrideUntilMillis = 0;
  } else {
    overrideExpression = nextExpr;
    if (durationMs <= 0) {
      overrideIndefinite = true;
      overrideUntilMillis = 0;
    } else {
      overrideIndefinite = false;
      overrideUntilMillis = millis() + (unsigned long)constrain(durationMs, 500, 30000);
    }
  }

  Serial.printf("[DEXUS] OLED expression -> %s (durationMs=%d)\n", nextExpr.c_str(), durationMs);
  renderOledExpression();
  server.send(200, "application/json", buildSnapshotJson());
}

// ============================================================================
// Wi-Fi & Main Loop
// ============================================================================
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
    if (oledAvailable) {
      display.clearDisplay();
      display.setTextSize(1);
      display.setCursor(10, 18);
      display.println("Wi-Fi Connected!");
      display.setCursor(10, 34);
      display.println(WiFi.localIP());
      display.display();
      delay(1400);
    }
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

  initOledDisplay();
  connectWifi();
  updateUltrasonicState();
  renderOledExpression();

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

  server.on("/api/expression", HTTP_OPTIONS, handleOptions);
  server.on("/api/expression", HTTP_POST, handlePostExpression);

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

  if (now - lastOledFrameMillis >= OLED_FRAME_INTERVAL_MS) {
    lastOledFrameMillis = now;
    renderOledExpression();
  }

  if (now - lastWifiCheckMillis >= 10000UL) {
    lastWifiCheckMillis = now;
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("[DEXUS] Wi-Fi dropped; attempting reconnect...");
      WiFi.reconnect();
    }
  }
}
