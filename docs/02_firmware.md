# Firmware — ESP32 Energy Monitor

## Hardware

**Board:** Heltec WiFi LoRa 32 V4  
**MCU:** ESP32-S3, 240 MHz dual-core, 8 MB flash, 512 KB SRAM  
**PlatformIO target:** `heltec_wifi_lora_32_V3` (V4 uses same ESP32-S3 silicon as V3)  
**Firmware source:** `/Users/mapalopenza/e220-configurator/esp firmware/src/main.cpp`

---

## Firmware Version History

### v5.2.0 — Current (2026-04-10)
**File:** `esp firmware/src/main.cpp`  
**Key changes from previous versions:**
- Added NTP time synchronisation on boot (pool.ntp.org, time.nist.gov)
- Added X-API-Key header authentication on local HTTP server
- Added device ID derived from MAC address for unique identification
- Consumer app integration endpoints added to local HTTP server
- `ESP32_FIRMWARE_UPDATES.cpp` documents the integration patch snippets

### v5.1.x — LoRa + GPS integration
- Integrated SX1262 LoRa transmission via RadioLib
- Added L76K GPS module support (UART1, GPIO 47/48)
- Fallback coordinates for indoor/no-fix operation (Kabwe, Zambia)
- LoRa transmit interval: 10 s; sensor read interval: 1 s

### v5.0.x — Multi-task FreeRTOS refactor
- Split into FreeRTOS tasks: `taskSensor` (Core 1), AsyncTCP on Core 0
- Added LittleFS offline buffering via `StorageManager`
- Added OLED display (SSD1306) with real-time readings
- Added WiFi AP provisioning mode + STA mode

### v4.x — Initial PZEM integration
- Basic PZEM-004T UART communication
- Single-core polling loop
- WiFi STA only, no AP provisioning

---

## Pin Map (Heltec WiFi LoRa 32 V4, datasheet Rev 1.4)

| Signal | GPIO | Notes |
|--------|------|-------|
| OLED SDA | 17 | Dedicated I2C, not on headers |
| OLED SCL | 18 | Dedicated I2C, not on headers |
| OLED RST | 21 | J2 pin 16 |
| LED | 35 | J2 pin 10 |
| VBAT ADC | 1 | ADC1_CH0 / VBAT_Read, J3 pin 12 |
| ADC_CTRL | 37 | Pull HIGH to enable VBAT measurement |
| Vext enable | 36 | Pull LOW to enable external 3.3 V output |
| PZEM RX | 45 | Connects to PZEM TX line |
| PZEM TX | 46 | Connects to PZEM RX line |
| GPS RX | 47 | UART1, GNSS connector → L76K TX |
| GPS TX | 48 | UART1, GNSS connector → L76K RX |
| GPS PWR EN | 3 | Active HIGH |
| LoRa NSS | 8 | SPI chip-select |
| LoRa DIO1 | 14 | Interrupt line |
| LoRa RST | 12 | Hardware reset |
| LoRa BUSY | 13 | Busy indicator |

---

## Library Dependencies (platformio.ini)

| Library | Version | Purpose |
|---------|---------|---------|
| ArduinoJson | ^6.21.0 | JSON serialisation for HTTP payloads |
| PZEM-004T-v30 | ^1.1.2 | PZEM power meter communication |
| AsyncTCP | ^1.1.1 | Non-blocking TCP (required by ESPAsyncWebServer) |
| ESPAsyncWebServer | git HEAD | Async HTTP server for local config portal |
| RadioLib | ^6.6.0 | SX1262 LoRa radio driver |
| TinyGPSPlus | ^1.0.3 | NMEA GPS sentence parsing |
| Adafruit GFX | ^1.11.9 | Graphics primitives for OLED |
| Adafruit SSD1306 | ^2.5.7 | OLED display driver |

---

## Build Configuration

```ini
; Flash
board_build.flash_mode = qio
board_build.f_cpu = 240000000L
board_build.flash_size = 8MB
board_build.partitions = default_8MB.csv

; Optimisation flags
-O2          ; Speed optimisation (replaces default -Os)
-DNDEBUG
-DCORE_DEBUG_LEVEL=0  ; Error log only
-ffunction-sections -fdata-sections -Wl,--gc-sections  ; Dead-code removal

; FreeRTOS
-DCONFIG_FREERTOS_HZ=1000      ; 1 ms tick
-DCONFIG_FREERTOS_UNICORE=0    ; Both cores active

; AsyncTCP
-DCONFIG_ASYNC_TCP_RUNNING_CORE=0   ; WiFi/TCP on Core 0
-DCONFIG_ASYNC_TCP_USE_WDT=0        ; Disable watchdog for AsyncTCP

; USB (V4 has native USB)
-DARDUINO_USB_MODE=1
-DARDUINO_USB_CDC_ON_BOOT=1

; RadioLib
-DRADIOLIB_GODMODE
-DRADIOLIB_LOW_LEVEL
```

---

## Timing Constants

| Constant | Value | Purpose |
|----------|-------|---------|
| SENSOR_INTERVAL_MS | 1000 ms | PZEM read rate |
| WS_INTERVAL_MS | 1000 ms | WebSocket push rate |
| OLED_INTERVAL_MS | 2000 ms | Display refresh |
| LORA_TX_INTERVAL_MS | 10000 ms | LoRa transmit rate |
| WIFI_TIMEOUT_MS | 15000 ms | Initial WiFi connect window |

---

## Data Format (LoRa payload → ChirpStack → Edge Function)

The firmware packs readings into JSON before LoRa transmission. ChirpStack decodes and forwards via HTTP webhook:

```json
{
  "deviceInfo": { "devEui": "<EUI64>" },
  "object": {
    "voltage": 230.1,
    "current": 2.45,
    "power": 564.0,
    "energy": 12.34,
    "frequency": 50.0,
    "power_factor": 0.97
  }
}
```

The `ingest-chirpstack` Edge Function looks up the device by `dev_eui` and inserts a row into `readings`.

---

## Sensor Simulator (for testing without hardware)

**File:** `sensor-simulator.js`  
Sends synthetic PZEM-style readings to the Supabase REST API at a configurable interval. Used during development when physical sensors were unavailable.

```bash
node sensor-simulator.js
```

---

## Local HTTP Server (provisioning + monitoring)

The firmware runs an AsyncWebServer on port 80 in both AP and STA modes:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | Serve web UI (embedded in `web_ui.h`) |
| `/api/config` | GET/POST | Read/write WiFi + PZEM + LoRa config |
| `/api/readings` | GET | Latest sensor readings (JSON) |
| `/api/status` | GET | Device status (WiFi, LoRa, GPS, battery) |
| `/api/ota` | POST | Over-the-air firmware update upload |

Auth: `X-API-Key` header required (configurable, defaults to empty = open in dev mode).

---

## StorageManager

**Files:** `esp firmware/src/StorageManager.cpp`, `StorageManager.h`

Provides LittleFS-backed persistent storage for:
- WiFi credentials (SSID, password)
- LoRa configuration (frequency, spreading factor, bandwidth)
- API key
- Device ID (derived from MAC on first boot)
- Buffered readings for offline operation (up to flash limit)
