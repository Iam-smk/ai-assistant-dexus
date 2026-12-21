/*
 * DEXUS IoT — Physical Voice Interactive Robot
 * Hardware: ESP32 DevKit V1 + HC-SR04 Ultrasonic Sensor + White 128x64 I2C OLED
 *
 * ZERO external libraries required! Uses only built-in ESP32 libraries:
 *   - WiFi.h
 *   - WebServer.h
 *   - Wire.h
 *
 * Arduino IDE Setup:
 * 1. Copy secrets.example.h -> secrets.h and set WIFI_SSID & WIFI_PASSWORD.
 * 2. Wiring:
 *      HC-SR04: VCC->5V(VIN), GND->GND, TRIG->GPIO 5, ECHO->(1k+2k divider)->GPIO 18
 *      White OLED: VCC->3.3V, GND->GND, SDA->GPIO 21, SCL->GPIO 22
 * 3. Upload sketch and open Serial Monitor at 115200 baud to read the ESP32 IP address.
 */

#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <math.h>
#include <string.h>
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

// Built-in 128x64 White OLED framebuffer (1024 bytes) & expression state
uint8_t oledBuffer[OLED_SCREEN_WIDTH * (OLED_SCREEN_HEIGHT / 8)];
bool oledAvailable = false;
uint8_t detectedOledAddress = OLED_I2C_ADDRESS;
String activeExpression = "idle";
String overrideExpression = "";
String expressionLabel = "";
unsigned long overrideUntilMillis = 0;
bool overrideIndefinite = false;
unsigned long lastOledFrameMillis = 0;
unsigned long animTick = 0;

// Minimal 5x7 font for uppercase/lowercase/digits/punctuation (ASCII 32..122, subset via lookup)
struct Glyph5x7 {
  char ch;
  uint8_t cols[5];
};

static const Glyph5x7 MINI_FONT[] PROGMEM = {
  {' ', {0x00, 0x00, 0x00, 0x00, 0x00}},
  {'!', {0x00, 0x00, 0x5F, 0x00, 0x00}},
  {'.', {0x00, 0x60, 0x60, 0x00, 0x00}},
  {'-', {0x08, 0x08, 0x08, 0x08, 0x08}},
  {':', {0x00, 0x36, 0x36, 0x00, 0x00}},
  {'0', {0x3E, 0x51, 0x49, 0x45, 0x3E}},
  {'1', {0x00, 0x42, 0x7F, 0x40, 0x00}},
  {'2', {0x42, 0x61, 0x51, 0x49, 0x46}},
  {'3', {0x21, 0x41, 0x45, 0x4B, 0x31}},
  {'4', {0x18, 0x14, 0x12, 0x7F, 0x10}},
  {'5', {0x27, 0x45, 0x45, 0x45, 0x39}},
  {'6', {0x3C, 0x4A, 0x49, 0x49, 0x30}},
  {'7', {0x01, 0x71, 0x09, 0x05, 0x03}},
  {'8', {0x36, 0x49, 0x49, 0x49, 0x36}},
  {'9', {0x06, 0x49, 0x49, 0x29, 0x1E}},
  {'B', {0x7F, 0x49, 0x49, 0x49, 0x36}},
  {'C', {0x3E, 0x41, 0x41, 0x41, 0x22}},
  {'D', {0x7F, 0x41, 0x41, 0x22, 0x1C}},
  {'E', {0x7F, 0x49, 0x49, 0x49, 0x41}},
  {'F', {0x7F, 0x09, 0x09, 0x09, 0x01}},
  {'I', {0x00, 0x41, 0x7F, 0x41, 0x00}},
  {'O', {0x3E, 0x41, 0x41, 0x41, 0x3E}},
  {'R', {0x7F, 0x09, 0x19, 0x29, 0x46}},
  {'S', {0x46, 0x49, 0x49, 0x49, 0x31}},
  {'T', {0x01, 0x01, 0x7F, 0x01, 0x01}},
  {'U', {0x3F, 0x40, 0x40, 0x40, 0x3F}},
  {'W', {0x3F, 0x40, 0x38, 0x40, 0x3F}},
  {'X', {0x63, 0x14, 0x08, 0x14, 0x63}},
  {'Z', {0x61, 0x51, 0x49, 0x45, 0x43}},
  {'c', {0x38, 0x44, 0x44, 0x44, 0x20}},
  {'d', {0x38, 0x44, 0x44, 0x48, 0x7F}},
  {'e', {0x38, 0x54, 0x54, 0x54, 0x18}},
  {'g', {0x0C, 0x52, 0x52, 0x52, 0x3E}},
  {'i', {0x00, 0x44, 0x7D, 0x40, 0x00}},
  {'n', {0x7C, 0x08, 0x04, 0x04, 0x78}},
  {'o', {0x38, 0x44, 0x44, 0x44, 0x38}},
  {'s', {0x48, 0x54, 0x54, 0x54, 0x20}},
  {'t', {0x04, 0x3F, 0x44, 0x40, 0x20}},
  {'y', {0x0C, 0x50, 0x50, 0x50, 0x3C}},
  {'z', {0x44, 0x64, 0x54, 0x4C, 0x44}},
};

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
// Standalone I2C OLED Driver & Graphics Primitives (Zero External Libraries)
// ============================================================================
void oledSendCmd(uint8_t cmd) {
  Wire.beginTransmission(detectedOledAddress);
  Wire.write(0x00);
  Wire.write(cmd);
  Wire.endTransmission();
}

void oledFlush() {
  if (!oledAvailable) return;
  for (uint8_t page = 0; page < 8; page++) {
    oledSendCmd(0xB0 | page);
    oledSendCmd(0x00 | (OLED_COLUMN_OFFSET & 0x0F));
    oledSendCmd(0x10 | ((OLED_COLUMN_OFFSET >> 4) & 0x0F));

    const uint8_t* pagePtr = &oledBuffer[page * OLED_SCREEN_WIDTH];
    for (int col = 0; col < OLED_SCREEN_WIDTH; col += 16) {
      Wire.beginTransmission(detectedOledAddress);
      Wire.write(0x40);
      Wire.write(&pagePtr[col], 16);
      Wire.endTransmission();
    }
  }
}

void oledClear() {
  memset(oledBuffer, 0, sizeof(oledBuffer));
}

void oledSetPixel(int x, int y, bool white = true) {
  if (x < 0 || x >= OLED_SCREEN_WIDTH || y < 0 || y >= OLED_SCREEN_HEIGHT) return;
  int idx = (y >> 3) * OLED_SCREEN_WIDTH + x;
  uint8_t mask = (uint8_t)(1 << (y & 7));
  if (white) oledBuffer[idx] |= mask;
  else oledBuffer[idx] &= (uint8_t)~mask;
}

void oledFillRect(int x, int y, int w, int h, bool white = true) {
  for (int ix = x; ix < x + w; ix++) {
    for (int iy = y; iy < y + h; iy++) {
      oledSetPixel(ix, iy, white);
    }
  }
}

void oledDrawLine(int x0, int y0, int x1, int y1, bool white = true) {
  int dx = abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  int dy = -abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  int err = dx + dy;
  while (true) {
    oledSetPixel(x0, y0, white);
    if (x0 == x1 && y0 == y1) break;
    int e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

void oledDrawCircle(int cx, int cy, int r, bool white = true) {
  int x = r, y = 0;
  int err = 1 - x;
  while (x >= y) {
    oledSetPixel(cx + x, cy + y, white);
    oledSetPixel(cx + y, cy + x, white);
    oledSetPixel(cx - y, cy + x, white);
    oledSetPixel(cx - x, cy + y, white);
    oledSetPixel(cx - x, cy - y, white);
    oledSetPixel(cx - y, cy - x, white);
    oledSetPixel(cx + y, cy - x, white);
    oledSetPixel(cx + x, cy - y, white);
    y++;
    if (err < 0) err += 2 * y + 1;
    else { x--; err += 2 * (y - x) + 1; }
  }
}

void oledFillCircle(int cx, int cy, int r, bool white = true) {
  for (int dy = -r; dy <= r; dy++) {
    int dxMax = (int)sqrtf((float)(r * r - dy * dy));
    for (int dx = -dxMax; dx <= dxMax; dx++) {
      oledSetPixel(cx + dx, cy + dy, white);
    }
  }
}

void oledFillRoundRect(int x, int y, int w, int h, int r, bool white = true) {
  if (r * 2 > w) r = w / 2;
  if (r * 2 > h) r = h / 2;
  oledFillRect(x + r, y, w - 2 * r, h, white);
  oledFillRect(x, y + r, r, h - 2 * r, white);
  oledFillRect(x + w - r, y + r, r, h - 2 * r, white);
  oledFillCircle(x + r, y + r, r, white);
  oledFillCircle(x + w - r - 1, y + r, r, white);
  oledFillCircle(x + r, y + h - r - 1, r, white);
  oledFillCircle(x + w - r - 1, y + h - r - 1, r, white);
}

void oledFillTriangle(int x0, int y0, int x1, int y1, int x2, int y2, bool white = true) {
  int minX = min(x0, min(x1, x2));
  int maxX = max(x0, max(x1, x2));
  int minY = min(y0, min(y1, y2));
  int maxY = max(y0, max(y1, y2));
  for (int py = minY; py <= maxY; py++) {
    for (int px = minX; px <= maxX; px++) {
      long w0 = (long)(x1 - x0) * (py - y0) - (long)(y1 - y0) * (px - x0);
      long w1 = (long)(x2 - x1) * (py - y1) - (long)(y2 - y1) * (px - x1);
      long w2 = (long)(x0 - x2) * (py - y2) - (long)(y0 - y2) * (px - x2);
      bool hasNeg = (w0 < 0) || (w1 < 0) || (w2 < 0);
      bool hasPos = (w0 > 0) || (w1 > 0) || (w2 > 0);
      if (!(hasNeg && hasPos)) oledSetPixel(px, py, white);
    }
  }
}

void oledDrawChar(int x, int y, char c) {
  size_t count = sizeof(MINI_FONT) / sizeof(MINI_FONT[0]);
  for (size_t i = 0; i < count; i++) {
    Glyph5x7 g;
    memcpy_P(&g, &MINI_FONT[i], sizeof(Glyph5x7));
    if (g.ch == c) {
      for (int col = 0; col < 5; col++) {
        uint8_t bits = g.cols[col];
        for (int row = 0; row < 7; row++) {
          if (bits & (1 << row)) oledSetPixel(x + col, y + row, true);
        }
      }
      return;
    }
  }
}

void oledDrawText(int x, int y, const String& text) {
  for (unsigned int i = 0; i < text.length(); i++) {
    oledDrawChar(x + (int)i * 6, y, text[i]);
  }
}

void drawThickArcUp(int cx, int cy, int rx, int ry, int thickness) {
  for (int t = 0; t < thickness; t++) {
    for (int x = -rx; x <= rx; x++) {
      float norm = (float)x / (float)rx;
      int yOffset = (int)(ry * sqrtf(fmaxf(0.0f, 1.0f - norm * norm)));
      oledSetPixel(cx + x, cy - yOffset + t, true);
    }
  }
}

void drawThickArcDown(int cx, int cy, int rx, int ry, int thickness) {
  for (int t = 0; t < thickness; t++) {
    for (int x = -rx; x <= rx; x++) {
      float norm = (float)x / (float)rx;
      int yOffset = (int)(ry * sqrtf(fmaxf(0.0f, 1.0f - norm * norm)));
      oledSetPixel(cx + x, cy + yOffset - t, true);
    }
  }
}

void drawHeartEye(int cx, int cy, int scale) {
  int r = 6 + scale;
  oledFillCircle(cx - r + 1, cy - 3, r, true);
  oledFillCircle(cx + r - 1, cy - 3, r, true);
  oledFillTriangle(
    cx - (2 * r - 1), cy - 1,
    cx + (2 * r - 1), cy - 1,
    cx, cy + (2 * r + 2),
    true
  );
}

void initOledDisplay() {
  delay(100);
  Wire.begin(OLED_SDA_PIN, OLED_SCL_PIN);
  Wire.setClock(100000);

  Serial.printf("[DEXUS] Scanning I2C bus (SDA=GPIO %d, SCL=GPIO %d)...\n",
                OLED_SDA_PIN, OLED_SCL_PIN);

  uint8_t candidateAddr = 0;
  for (uint8_t addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.printf("[DEXUS] I2C device found at 0x%02X\n", addr);
      if (addr == OLED_I2C_ADDRESS || addr == 0x3C || addr == 0x3D) {
        candidateAddr = addr;
      }
    }
  }

  if (candidateAddr == 0) {
    oledAvailable = false;
    Serial.println("[DEXUS] OLED not found at 0x3C or 0x3D.");
    return;
  }

  detectedOledAddress = candidateAddr;

  // Initialize SSD1306/SH1106 with internal charge pump enabled
  oledSendCmd(0xAE); // Display OFF
  oledSendCmd(0xD5); oledSendCmd(0x80);
  oledSendCmd(0xA8); oledSendCmd(0x3F);
  oledSendCmd(0xD3); oledSendCmd(0x00);
  oledSendCmd(0x40);
  oledSendCmd(0x8D); oledSendCmd(0x14); // Charge pump ON
  oledSendCmd(0x20); oledSendCmd(0x02); // Page addressing mode
  oledSendCmd(0xA1); // Segment remap
  oledSendCmd(0xC8); // COM scan reverse
  oledSendCmd(0xDA); oledSendCmd(0x12);
  oledSendCmd(0x81); oledSendCmd(0xCF); // Contrast
  oledSendCmd(0xD9); oledSendCmd(0xF1);
  oledSendCmd(0xDB); oledSendCmd(0x40);
  oledSendCmd(0xA4);
  oledSendCmd(0xA6);
  oledSendCmd(0x2E);
  oledSendCmd(0xAF); // Display ON

  oledAvailable = true;
  oledClear();
  oledDrawText(28, 24, "DEXUS ROBOT");
  oledDrawText(24, 38, "Booting...");
  oledFlush();
  Serial.printf("[DEXUS] White OLED ready at 0x%02X (built-in Wire driver).\n", detectedOledAddress);
}

String resolveHardwareExpression() {
  if (sensorError.length() > 0 && !sensorActive) return "error";
  if (hasValidDistance && lastDistanceCm > 0.0f && lastDistanceCm < 8.0f) return "error";

  if (overrideExpression.length() > 0) {
    if (overrideIndefinite || millis() < overrideUntilMillis) {
      return overrideExpression;
    }
    overrideExpression = "";
    expressionLabel = "";
  }
  if (!autoDetectionEnabled) return "sleepy";
  if (personDetected) {
    if (hasValidDistance && lastDistanceCm <= 25.0f) return "surprised";
    return "curious";
  }
  return "idle";
}

void renderOledExpression() {
  if (!oledAvailable) return;

  animTick++;
  activeExpression = resolveHardwareExpression();
  oledClear();

  bool isBlink = (activeExpression == "idle") && ((animTick % 34) == 0 || (animTick % 34) == 1);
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
  } else if (activeExpression == "excited") {
    int starR = (animTick % 4 < 2) ? 15 : 12;
    for (int side = 0; side < 2; side++) {
      int cx = (side == 0) ? 36 : 92;
      oledFillTriangle(cx, 27 - starR, cx - 5, 27, cx + 5, 27, true);
      oledFillTriangle(cx, 27 + starR, cx - 5, 27, cx + 5, 27, true);
      oledFillTriangle(cx - starR, 27, cx, 22, cx, 32, true);
      oledFillTriangle(cx + starR, 27, cx, 22, cx, 32, true);
    }
    drawThickArcDown(64, 48, 15, 8, 3);
  } else if (activeExpression == "wink") {
    oledFillRoundRect(22, 15, 28, 28, 8, true);
    oledFillCircle(30, 22, 3, false);
    drawThickArcUp(92, 31, 15, 11, 4);
    drawThickArcDown(64, 49, 12, 6, 2);
  } else if (activeExpression == "cool") {
    oledFillRoundRect(16, 16, 38, 22, 4, true);
    oledFillRoundRect(74, 16, 38, 22, 4, true);
    oledFillRect(54, 21, 20, 5, true);
    oledDrawLine(23, 21, 34, 32, false);
    oledDrawLine(24, 21, 35, 32, false);
    oledDrawLine(81, 21, 92, 32, false);
    oledDrawLine(82, 21, 93, 32, false);
    oledDrawLine(54, 51, 74, 48, true);
  } else if (activeExpression == "sad") {
    oledFillTriangle(22, 28, 52, 19, 52, 38, true);
    oledFillRect(22, 28, 30, 10, true);
    oledFillTriangle(106, 28, 76, 19, 76, 38, true);
    oledFillRect(76, 28, 30, 10, true);
    int tearY = 44 + (animTick % 5);
    oledFillCircle(28, tearY, 3, true);
    drawThickArcUp(64, 56, 14, 6, 2);
  } else if (activeExpression == "angry") {
    oledFillTriangle(22, 15, 54, 27, 22, 27, true);
    oledFillRect(22, 27, 32, 13, true);
    oledFillTriangle(106, 15, 74, 27, 106, 27, true);
    oledFillRect(74, 27, 32, 13, true);
    oledDrawLine(48, 54, 58, 49, true);
    oledDrawLine(58, 49, 70, 49, true);
    oledDrawLine(70, 49, 80, 54, true);
  } else if (activeExpression == "listening") {
    int pulseR = (animTick % 4 < 2) ? 16 : 14;
    oledDrawCircle(36, 28, pulseR, true);
    oledDrawCircle(92, 28, pulseR, true);
    oledFillCircle(36, 28, 7, true);
    oledFillCircle(92, 28, 7, true);
    int h1 = (animTick % 3 == 0) ? 9 : 4;
    int h2 = (animTick % 2 == 0) ? 11 : 6;
    oledFillRect(54, 58 - h1, 4, h1, true);
    oledFillRect(62, 58 - h2, 4, h2, true);
    oledFillRect(70, 58 - h1, 4, h1, true);
  } else if (activeExpression == "thinking") {
    oledFillRoundRect(22, 18, 28, 22, 6, true);
    oledFillRoundRect(78, 14, 28, 26, 7, true);
    oledFillCircle(41, 24, 4, false);
    oledFillCircle(97, 20, 4, false);
    int dotStep = animTick % 3;
    for (int d = 0; d < 3; d++) {
      int y = (d == dotStep) ? 50 : 53;
      oledFillCircle(52 + d * 12, y, 2, true);
    }
  } else if (activeExpression == "speaking") {
    oledFillRoundRect(22, 12, 28, 24, 7, true);
    oledFillRoundRect(78, 12, 28, 24, 7, true);
    int mouthH = (animTick % 2 == 0) ? 10 : 4;
    oledFillRoundRect(48, 49 - mouthH / 2, 32, mouthH, 3, true);
  } else if (activeExpression == "curious") {
    oledFillRoundRect(22, 19, 26, 20, 6, true);
    oledFillRoundRect(76, 12, 32, 32, 9, true);
    oledDrawLine(55, 53, 73, 49, true);
  } else if (activeExpression == "surprised") {
    oledDrawCircle(36, 28, 16, true);
    oledDrawCircle(36, 28, 15, true);
    oledFillCircle(36, 28, 5, true);
    oledDrawCircle(92, 28, 16, true);
    oledDrawCircle(92, 28, 15, true);
    oledFillCircle(92, 28, 5, true);
    oledDrawCircle(64, 53, 5, true);
  } else if (activeExpression == "sleepy") {
    drawThickArcDown(36, 28, 15, 7, 3);
    drawThickArcDown(92, 28, 15, 7, 3);
    oledDrawText(104, (animTick % 6 < 3) ? 8 : 11, "zZ");
  } else if (activeExpression == "error") {
    for (int offset = -1; offset <= 1; offset++) {
      oledDrawLine(24 + offset, 16, 48 + offset, 40, true);
      oledDrawLine(48 + offset, 16, 24 + offset, 40, true);
      oledDrawLine(80 + offset, 16, 104 + offset, 40, true);
      oledDrawLine(104 + offset, 16, 80 + offset, 40, true);
    }
    drawThickArcUp(64, 56, 12, 5, 2);
  } else {
    if (isBlink) {
      oledFillRoundRect(22, 27, 28, 5, 2, true);
      oledFillRoundRect(78, 27, 28, 5, 2, true);
    } else {
      oledFillRoundRect(22 + lookShift, 15, 28, 28, 8, true);
      oledFillRoundRect(78 + lookShift, 15, 28, 28, 8, true);
      oledFillCircle(29 + lookShift, 22, 3, false);
      oledFillCircle(85 + lookShift, 22, 3, false);
    }
  }

  oledFlush();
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
  if (durationUs == 0) return -1.0f;

  float distance = (durationUs * 0.0343f) / 2.0f;
  if (distance < 2.0f || distance > 450.0f) return -1.0f;
  return distance;
}

float readMedianDistanceCm() {
  float samples[3];
  int validCount = 0;

  for (int i = 0; i < 3; i++) {
    float reading = measureSinglePulseCm();
    if (reading > 0.0f) samples[validCount++] = reading;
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
  while (start < (int)body.length() && (body[start] == ' ' || body[start] == '\t')) start++;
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
  return expr == "idle" || expr == "happy" || expr == "excited" ||
         expr == "curious" || expr == "listening" || expr == "thinking" ||
         expr == "speaking" || expr == "love" || expr == "wink" ||
         expr == "cool" || expr == "sad" || expr == "angry" ||
         expr == "sleepy" || expr == "surprised" || expr == "error";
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
  if (sensorError.length() > 0) json += "\"sensorError\":\"" + sensorError + "\",";
  else json += "\"sensorError\":null,";
  json += "\"autoDetectionEnabled\":" + String(autoDetectionEnabled ? "true" : "false") + ",";
  if (hasValidDistance) json += "\"distanceCm\":" + String(lastDistanceCm, 1) + ",";
  else json += "\"distanceCm\":null,";
  json += "\"personDetected\":" + String(personDetected ? "true" : "false") + ",";
  json += "\"stableSamples\":" + String(enterStableCount) + ",";
  json += "\"detectionThresholdCm\":" + String(detectionThresholdCm) + ",";
  json += "\"exitDistanceCm\":" + String(exitDistanceCm) + ",";
  json += "\"minStableSamples\":" + String(minStableSamples) + ",";
  json += "\"cooldownSeconds\":" + String(cooldownSeconds) + ",";
  json += "\"presenceEventSeq\":" + String(presenceEventSeq) + ",";
  if (hasEverDetected) json += "\"lastDetectionAgeMs\":" + String(millis() - lastDetectionMillis) + ",";
  else json += "\"lastDetectionAgeMs\":null,";
  json += "\"gpio\":{\"trigPin\":" + String(TRIG_PIN) + ",\"echoPin\":" + String(ECHO_PIN) + "},";
  json += "\"oled\":{\"available\":" + String(oledAvailable ? "true" : "false") +
          ",\"address\":\"" + String(addrBuf) + "\"" +
          ",\"sdaPin\":" + String(OLED_SDA_PIN) +
          ",\"sclPin\":" + String(OLED_SCL_PIN) +
          ",\"expression\":\"" + resolveHardwareExpression() + "\"}";
  json += "}";
  return json;
}

void handleOptions() { addCorsAndPnaHeaders(); server.send(204); }
void handleGetStatus() { addCorsAndPnaHeaders(); server.send(200, "application/json", buildSnapshotJson()); }
void handleGetSensor() { addCorsAndPnaHeaders(); server.send(200, "application/json", buildSnapshotJson()); }
void handlePostTestSensor() { addCorsAndPnaHeaders(); updateUltrasonicState(); server.send(200, "application/json", buildSnapshotJson()); }

void handlePostDetection() {
  addCorsAndPnaHeaders();
  if (!server.hasArg("plain")) { server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}"); return; }
  String body = server.arg("plain");
  if (body.indexOf("false") >= 0) {
    autoDetectionEnabled = false;
    personDetected = false;
    enterStableCount = 0;
    exitStableCount = 0;
  } else if (body.indexOf("true") >= 0) {
    autoDetectionEnabled = true;
  }
  renderOledExpression();
  server.send(200, "application/json", buildSnapshotJson());
}

void handlePostConfig() {
  addCorsAndPnaHeaders();
  if (!server.hasArg("plain")) { server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}"); return; }
  String body = server.arg("plain");
  detectionThresholdCm = constrain(extractJsonInt(body, "detectionThresholdCm", detectionThresholdCm), 10, 100);
  exitDistanceCm = constrain(extractJsonInt(body, "exitDistanceCm", exitDistanceCm), detectionThresholdCm + 10, 160);
  minStableSamples = constrain(extractJsonInt(body, "minStableSamples", minStableSamples), 2, 5);
  cooldownSeconds = constrain(extractJsonInt(body, "cooldownSeconds", cooldownSeconds), 3, 120);
  server.send(200, "application/json", buildSnapshotJson());
}

void handlePostExpression() {
  addCorsAndPnaHeaders();
  if (!server.hasArg("plain")) { server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}"); return; }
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
      oledClear();
      oledDrawText(10, 18, "WiFi Connected");
      oledDrawText(10, 34, WiFi.localIP().toString());
      oledFlush();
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
