# DEXUS IoT — Physical Voice Interactive Robot Guide

This guide covers hardware wiring, Arduino IDE firmware setup, ESP32 Wi-Fi HTTP API specifications, browser HTTPS mixed-content strategies, OS Bluetooth speaker pairing, Firestore configuration, and Vercel deployment for the **DEXUS IoT Control Center** module.

---

## 1. Access Gate Credentials

In the top navigation bar of DEXUS Voice, click **CONNECT** to open the DEXUS IoT Control Center dialog:

- **Username:** `DEXUS-IOT`
- **Password:** `DEXUS`

> **Security Note:** This dialog is a lightweight UI navigation gate to keep casual users on the public assistant view. It is **not** authentication or encryption and must never be treated as security for sensitive hardware endpoints or private networks. Credentials are not stored in Firestore.

---

## 2. Hardware Wiring Diagram (ESP32 DevKit V1 + HC-SR04 + White SSD1306 OLED)

Because the HC-SR04 runs at **5V** and its `ECHO` pin outputs a **5V** pulse while ESP32 GPIOs are **3.3V tolerant**, always use a resistor voltage divider on `ECHO`. The **White 0.96" / 1.3" I2C OLED (SSD1306 128×64, `0x3C`)** connects to hardware I2C (`GPIO 21 / GPIO 22`) on `3.3V`.

```text
   HC-SR04 Ultrasonic Sensor                  ESP32 DevKit V1
  +-------------------------+               +-------------------+
  | VCC                     |-------------->| VIN (5V)          |
  | GND                     |-------------->| GND               |
  | TRIG                    |-------------->| GPIO 5            |
  | ECHO                    |--[ 1k ohm ]---+--> GPIO 18        |
  +-------------------------+               |                   |
                                           [2k ohm]             |
                                            |                   |
                                           GND -----------------+

   White I2C OLED (SSD1306)                  ESP32 DevKit V1
  +-------------------------+               +-------------------+
  | VCC                     |-------------->| 3.3V              |
  | GND                     |-------------->| GND               |
  | SDA                     |-------------->| GPIO 21 (I2C SDA) |
  | SCL                     |-------------->| GPIO 22 (I2C SCL) |
  +-------------------------+               +-------------------+
```

- **Voltage Divider Math:** $5\text{V} \times \frac{2\text{k}\Omega}{1\text{k}\Omega + 2\text{k}\Omega} = 3.33\text{V}$ (safe for GPIO 18).
- Pin configuration is defined in [config.h](file:///d:/ai-assistant-dexus/esp32_firmware/dexus_iot_robot/config.h).

---

## 3. Arduino IDE & Wi-Fi Setup

1. Open [dexus_iot_robot.ino](file:///d:/ai-assistant-dexus/esp32_firmware/dexus_iot_robot/dexus_iot_robot.ino) in Arduino IDE.
2. Ensure **ESP32 by Espressif Systems** is installed in **Tools → Board → Boards Manager**.
3. **No extra OLED libraries are required**—the sketch includes a standalone `Wire.h` SSD1306/SH1106 driver (`128×64` White OLED). *(If using a `1.3"` `SH1106` panel with shifted pixels, set `OLED_COLUMN_OFFSET` to `2` in [config.h](file:///d:/ai-assistant-dexus/esp32_firmware/dexus_iot_robot/config.h).)*
4. Copy `esp32_firmware/dexus_iot_robot/secrets.example.h` to `esp32_firmware/dexus_iot_robot/secrets.h` in the same folder:
   ```cpp
   #define WIFI_SSID "Your_LAN_SSID"
   #define WIFI_PASSWORD "Your_LAN_Password"
   ```
   `secrets.h` is ignored by `.gitignore` so your Wi-Fi password is never committed to GitHub.
5. Select **DOIT ESP32 DEVKIT V1**, choose your COM port, upload the sketch, and open **Serial Monitor (115200 baud)**.
6. Copy the printed IP address (for example `192.168.1.105`) into **DEXUS IoT Control Center → ESP32 Wi-Fi Endpoint**.

---

## 4. ESP32 HTTP REST API Contract

All endpoints include CORS and Chromium Private Network Access headers:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type`
- `Access-Control-Allow-Private-Network: true`

### Endpoints

| Method | Path | Purpose | Request Body |
| --- | --- | --- | --- |
| `GET` | `/api/status` | Initial handshake & telemetry | None |
| `GET` | `/api/sensor` | Polled live distance & hysteresis state | None |
| `POST` | `/api/test-sensor` | Immediate HC-SR04 sample & echo check | `{"action":"test_sensor"}` |
| `POST` | `/api/detection` | Arm or pause ultrasonic auto-detection | `{"enabled":true}` |
| `POST` | `/api/config` | Update threshold & hysteresis params | `{"detectionThresholdCm":80,"exitDistanceCm":105,"minStableSamples":3,"cooldownSeconds":15}` |
| `POST` | `/api/expression` | Set OLED eye expression (`idle`, `happy`, `excited`, `love`, `wink`, `cool`, `sad`, `angry`, `curious`, `surprised`, `listening`, `thinking`, `speaking`, `sleepy`, `error`) | `{"expression":"love","durationMs":3800,"label":"LOVE"}` |

### Sensor JSON Response Schema

```json
{
  "deviceName": "DEXUS-ESP32",
  "firmwareVersion": "1.1.0",
  "ip": "192.168.1.105",
  "rssi": -54,
  "uptimeSeconds": 184,
  "sensorActive": true,
  "sensorError": null,
  "autoDetectionEnabled": true,
  "distanceCm": 64.2,
  "personDetected": true,
  "stableSamples": 3,
  "detectionThresholdCm": 80,
  "exitDistanceCm": 105,
  "minStableSamples": 3,
  "cooldownSeconds": 15,
  "presenceEventSeq": 4,
  "lastDetectionAgeMs": 120,
  "gpio": {
    "trigPin": 5,
    "echoPin": 18
  },
  "oled": {
    "available": true,
    "address": "0x3C",
    "sdaPin": 21,
    "sclPin": 22,
    "expression": "happy"
  }
}
```

---

## 5. Browser HTTPS Mixed-Content & Production Strategy

Vercel deploys your frontend over **HTTPS** (`https://your-app.vercel.app`), whereas an ESP32 `WebServer` on a local LAN typically serves **plain HTTP** (`http://192.168.1.105`). Modern browsers block direct `https:// -> http://` (`Mixed Content`) and enforce Private Network Access rules.

### Development Setup (Same LAN)
Run Vite locally on the laptop connected to the Bluetooth speaker:
```bash
npm run dev -- --host
```
Open `http://localhost:5173` (same-scheme HTTP/loopback), enter `192.168.1.105`, and connect directly over LAN.

### Production Strategies (When Opened on Vercel HTTPS)
1. **Option A — Local Loopback Proxy Bridge (Recommended for Campus/Expo Booth):**
   Run a lightweight local HTTPS or `http://127.0.0.1:8080` reverse proxy on the laptop hosting the browser (e.g., Caddy: `caddy reverse-proxy --from https://localhost:8443 --to http://192.168.1.105:80`), then enter `https://localhost:8443` or `http://localhost:8080` in DEXUS IoT. Browsers treat loopback addresses as trustworthy from HTTPS pages.
2. **Option B — TLS Tunnel (Remote/Expo Wi-Fi):**
   Run `cloudflared tunnel --url http://192.168.1.105:80` on a Raspberry Pi or laptop on the same LAN and paste the generated `https://*.trycloudflare.com` URL into the ESP32 endpoint field.

---

## 6. Bluetooth Speaker & Audio Setup

Browsers do **not** allow Web Bluetooth to pair and route standard OS audio (`SpeechSynthesis`) directly to Bluetooth A2DP speakers. Instead:
1. Open **Windows / macOS / Android Bluetooth Settings** on the host device running DEXUS IoT.
2. Pair and connect your physical Bluetooth speaker.
3. Set that Bluetooth speaker as the **OS Default Output Device**.
4. In **DEXUS IoT Control Center → Bluetooth Audio Output**, choose your voice & robot preset (`Friendly Robot`, `Deep Robot`, or `Energetic Robot`) and click **Test Voice**.
5. Speech recognition currently uses the host device microphone (`browser-mic`), with a clean `VoiceInputSourceMode` interface ready for future ESP32 I2S microphone streaming.

---

## 7. Firestore `dexus_iot_config` Collection & Vercel Deployment

`dexus_iot_config/default` stores only non-sensitive defaults:
- `detectionThresholdCm`, `exitDistanceCm`, `minStableSamples`, `cooldownSeconds`
- `greetingEnabled`, `defaultLanguage`, `robotPreset`, `voiceRate`, `voicePitch`, `voiceVolume`

Updated security rules in [firestore.rules](file:///d:/ai-assistant-dexus/firestore.rules) keep `dexus_iot_config` publicly **read-only** (`allow write: if false`). Publish `firestore.rules` in Firebase Console → Firestore Database → Rules and seed `scripts/firestoreSeed.json`.

For Vercel, keep your existing `VITE_FIREBASE_*` environment variables and `vercel.json` SPA routing—no extra server environment variables are required.
