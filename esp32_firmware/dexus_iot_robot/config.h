#pragma once

// ============================================================================
// DEXUS IoT Robot — Hardware & Detection Configuration
// ============================================================================

#define DEVICE_NAME "DEXUS-ESP32"
#define FIRMWARE_VERSION "1.1.0"

// HC-SR04 Ultrasonic Sensor Pinout (ESP32 DevKit V1)
// IMPORTANT: HC-SR04 VCC = 5V, so ECHO outputs 5V.
// Use a voltage divider (e.g., 1k ohm + 2k ohm) before GPIO 18!
#define TRIG_PIN 5
#define ECHO_PIN 18

// 0.96" / 1.3" White I2C OLED Display Pinout (128x64, built-in Wire.h driver)
// Connect OLED VCC -> 3.3V, GND -> GND, SDA -> GPIO 21, SCL -> GPIO 22
// No external OLED libraries required!
#define OLED_SCREEN_WIDTH 128
#define OLED_SCREEN_HEIGHT 64
#define OLED_I2C_ADDRESS 0x3C
#define OLED_SDA_PIN 21
#define OLED_SCL_PIN 22
// Set to 2 if using a 1.3" SH1106 OLED; keep 0 for standard 0.96" SSD1306 OLED
#define OLED_COLUMN_OFFSET 0

// Detection & Hysteresis Defaults (can also be updated dynamically via POST /api/config)
#define DETECTION_DISTANCE 80      // Trigger human detection at <= 80 cm (10-100 cm)
#define EXIT_DISTANCE 105          // Clear presence only after >= 105 cm (prevents flicker)
#define STABLE_SAMPLES_REQUIRED 3  // Consecutive readings before locking presence
#define COOLDOWN_SECONDS 15        // Advisory cooldown synced with web dashboard

// Sampling & Display Timing
#define SENSOR_SAMPLE_INTERVAL_MS 120
#define OLED_FRAME_INTERVAL_MS 110
#define ECHO_TIMEOUT_US 30000      // ~514 cm max echo wait
#define MAX_CONSECUTIVE_ECHO_FAILS 12
#define HTTP_SERVER_PORT 80
