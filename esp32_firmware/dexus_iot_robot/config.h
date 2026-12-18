#pragma once

// ============================================================================
// DEXUS IoT Robot — Hardware & Detection Configuration
// ============================================================================

#define DEVICE_NAME "DEXUS-ESP32"
#define FIRMWARE_VERSION "1.0.0"

// HC-SR04 Ultrasonic Sensor Pinout (ESP32 DevKit V1)
// IMPORTANT: HC-SR04 VCC = 5V, so ECHO outputs 5V.
// Use a voltage divider (e.g., 1k ohm + 2k ohm) before GPIO 18!
#define TRIG_PIN 5
#define ECHO_PIN 18

// Detection & Hysteresis Defaults (can also be updated dynamically via POST /api/config)
#define DETECTION_DISTANCE 80      // Trigger human detection at <= 80 cm (10-100 cm)
#define EXIT_DISTANCE 105          // Clear presence only after >= 105 cm (prevents flicker)
#define STABLE_SAMPLES_REQUIRED 3  // Consecutive readings before locking presence
#define COOLDOWN_SECONDS 15        // Advisory cooldown synced with web dashboard

// Sampling & HTTP Timing
#define SENSOR_SAMPLE_INTERVAL_MS 120
#define ECHO_TIMEOUT_US 30000      // ~514 cm max echo wait
#define MAX_CONSECUTIVE_ECHO_FAILS 12
#define HTTP_SERVER_PORT 80
