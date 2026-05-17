# Smart Power Grid System — Complete Technical Deep Dive

**Firmware:** v5.2.0 · **MCU:** ESP32-S3 (Heltec WiFi LoRa 32 V4)  
**Backend:** Supabase (PostgreSQL + Deno Edge Functions)  
**Dashboards:** React 18 + TypeScript (Grid Operator) · React 18 + TypeScript (Consumer)  
**Project:** `flfrkvrgfotiygkthqig.supabase.co`

---

## Table of Contents

1. [Full System Architecture](#1-full-system-architecture)
2. [Data Flow — All Paths](#2-data-flow--all-paths)
3. [ESP32 Hardware Pin-Out Diagram](#3-esp32-hardware-pin-out-diagram)
4. [FreeRTOS Task Architecture](#4-freertos-task-architecture)
5. [LoRa Radio Link — Payload & Protocol](#5-lora-radio-link--payload--protocol)
6. [Firmware HTTP Server — Complete API Reference](#6-firmware-http-server--complete-api-reference)
7. [Cloud Sync Cycle — taskCloudSync Detailed](#7-cloud-sync-cycle--taskcloudsync-detailed)
8. [Database Schema — Full ERD](#8-database-schema--full-erd)
9. [Supabase Edge Functions](#9-supabase-edge-functions)
10. [Consumer Authentication Flow](#10-consumer-authentication-flow)
11. [Grid Management App — Component Tree](#11-grid-management-app--component-tree)
12. [Consumer App — Component Tree](#12-consumer-app--component-tree)
13. [SensorMap Query Path](#13-sensormap-query-path)
14. [StorageManager & LittleFS Layout](#14-storagemanager--littlefs-layout)
15. [Boot Sequence](#15-boot-sequence)
16. [Key Constants Reference](#16-key-constants-reference)

---

## 1. Full System Architecture

```
╔══════════════════════════════════════════════════════════════════════════════════╗
║                     SMART POWER GRID MONITORING SYSTEM                          ║
║                     IoT → LoRa → Cloud → React Dashboards                       ║
╚══════════════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────────────────┐
│  PHYSICAL LAYER — Field Deployment                                           │
│                                                                               │
│  ┌──────────────────────────────────────────────────────┐                   │
│  │  Heltec WiFi LoRa 32 V4  (ESP32-S3, 240 MHz)        │                   │
│  │                                                        │                   │
│  │  [PZEM-004T v3.0]──UART──[Serial2 GPIO45/46]         │                   │
│  │  Reads: V, I, P, E, Hz, PF  every 1 second           │                   │
│  │                                                        │                   │
│  │  [Heltec L76K GPS]──UART1──[GPIO47/48]               │                   │
│  │  Multi-constellation: GPS+GLONASS+Galileo+BeiDou      │                   │
│  │  Fallback: Mulungushi Uni (-14.296, 28.555)           │                   │
│  │                                                        │                   │
│  │  [SSD1306 OLED 128×64]──I2C──[GPIO17/18]             │                   │
│  │  5 rotating display pages @ 2s refresh                │                   │
│  │                                                        │                   │
│  │  [SX1262 LoRa]──SPI──[GPIO 8/12/13/14]               │                   │
│  │  915.125 MHz · SF7 · BW125 · 21 dBm                  │                   │
│  │  Transmits every 10 seconds                            │                   │
│  │                                                        │                   │
│  │  [WiFi AP+STA]  always-on dual mode                   │                   │
│  │  AP: EnergyMonitor-Pro (captive portal)               │                   │
│  │  STA: connects to router for internet                  │                   │
│  │                                                        │                   │
│  │  [LittleFS 8MB flash]                                 │                   │
│  │  Stores: config.json, energy.dat, history.dat         │                   │
│  └──────────────┬────────────────────┬───────────────────┘                   │
└─────────────────┼────────────────────┼───────────────────────────────────────┘
                  │                    │
         LoRa RF (915 MHz)         WiFi → Router → Internet
         10s transmit               30s cloud sync interval
                  │                    │
                  ▼                    │
┌─────────────────────────────────┐   │
│  RASPBERRY PI (LoRa Gateway)   │   │
│                                 │   │
│  [E220/E22 LoRa HAT]           │   │
│  Receives raw LoRa frames       │   │
│  Frequency: 915.125 MHz         │   │
│  Sync word: 0x12 (private)      │   │
│                                 │   │
│  [connect_pi.py]               │   │
│  Serial bridge → forward to    │   │
│  ChirpStack or Supabase        │   │
└──────────────┬──────────────────┘   │
               │                      │
               ▼                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  CLOUD BACKEND — Supabase (flfrkvrgfotiygkthqig.supabase.co)                │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  EDGE FUNCTIONS (Deno Runtime)                                       │    │
│  │                                                                       │    │
│  │  ingest-chirpstack                authenticate-consumer              │    │
│  │  POST /functions/v1/             POST /functions/v1/                 │    │
│  │  ingest-chirpstack               authenticate-consumer               │    │
│  │                                                                       │    │
│  │  • Extracts devEui              • Validates meter_number             │    │
│  │  • Looks up device.id          • Verifies bcrypt via                │    │
│  │  • Inserts into readings          verify_password() RPC             │    │
│  │  • Updates device.last_seen    • Mints HS256 JWT (24h)             │    │
│  │  • Stores GPS + SNR/RSSI       • Returns {user, token}             │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  POSTGRESQL DATABASE                                                  │    │
│  │                                                                       │    │
│  │  users            devices          readings                          │    │
│  │  ─────────        ────────         ────────                          │    │
│  │  id (uuid)        id (uuid)        id (bigserial)                   │    │
│  │  email            user_id ──FK──▶  device_id ──FK──▶ devices.id    │    │
│  │  meter_number     device_name      recorded_at                       │    │
│  │  password_hash    dev_eui          voltage, current, power           │    │
│  │  full_name        latitude         energy, frequency, pf             │    │
│  │  role             longitude        latitude, longitude               │    │
│  │  organization     status           snr, rssi                        │    │
│  │                   last_seen        battery_level                     │    │
│  │                   firmware_version raw_payload (JSON)               │    │
│  │                                                                       │    │
│  │  alerts           locations        device_location_history           │    │
│  │  settings         energy_readings  (direct WiFi sync target)        │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                               │
│  Row Level Security (RLS):                                                   │
│  • devices: public read (true) + authenticated write                         │
│  • readings: public read (true) + authenticated write                        │
│  • Service role key bypasses RLS for Edge Functions                          │
└───────────────────────────┬──────────────────────────────────────────────────┘
                            │
             Supabase JS client / REST API
             Headers: apikey + Authorization: Bearer <JWT>
                            │
              ┌─────────────┴──────────────────┐
              ▼                                ▼
┌────────────────────────┐    ┌──────────────────────────────────┐
│  GRID MANAGEMENT APP   │    │  CONSUMER ENERGY PORTAL          │
│  src/  (React 18)      │    │  consumer-app/  (React 18)        │
│                        │    │                                   │
│  Auth: Supabase anon   │    │  Auth: meter-number login         │
│  key (public data)     │    │  → authenticate-consumer EF       │
│                        │    │  → JWT in localStorage            │
│  SensorsContext        │    │                                   │
│  ├─ fetchLatest        │    │  Pages:                          │
│  │  Readings           │    │  ├─ LoginPage                    │
│  │  WithCoords()       │    │  ├─ GridDashboardPage            │
│  │  [RPC call]         │    │  ├─ GridManagementDashboard      │
│  │                     │    │  ├─ UtilityDashboard             │
│  Components:           │    │  └─ (tab router)                 │
│  ├─ SensorMap          │    │                                   │
│  │  (Leaflet + OSM)    │    │  Components:                     │
│  ├─ GridAnalytics      │    │  ├─ LiveDataPanel (10s poll)     │
│  ├─ EnergyCharts       │    │  ├─ ConsumptionChart             │
│  │  (Chart.js)         │    │  ├─ CostCalculator (ZMW)         │
│  └─ DeviceDetails      │    │  ├─ HistoricalAnalysis           │
│                        │    │  ├─ HourlyDataTable              │
│  Services:             │    │  ├─ HourlyGaugeChart             │
│  ├─ readings.ts        │    │  ├─ DevicePairing                │
│  ├─ energyHistory.ts   │    │  ├─ PersonalizedInsights         │
│  ├─ api.ts             │    │  ├─ NotificationsPanel           │
│  └─ edge.ts            │    │  └─ CSVExport                   │
└────────────────────────┘    └──────────────────────────────────┘
```

---

## 2. Data Flow — All Paths

### Path A: WiFi Direct Sync (Primary, 30-second interval)

```
[PZEM-004T]
    │  UART 9600 baud
    │  GPIO45(RX) GPIO46(TX)
    ▼
[taskSensor — Core 1]   ←── readSensor() every 1000ms
    │  EWM filter on power: sensor.power = 0.4×old + 0.6×new
    │  GPS read from Serial1
    │  writes to struct SensorData via portMUX critical section
    ▼
[sensor struct (global)]
    │
    ├──▶ [taskLoRa — Core 0]         every 10s
    │      builds compact JSON payload
    │      radio.transmit(payload)    ← blocking ~100ms at SF7
    │      → SX1262 → RF 915.125 MHz
    │
    └──▶ [taskCloudSync — Core 0]    every cloudSyncInterval (default 30s)
           syncToSupabase():
           POST /rest/v1/energy_readings
           Headers: apikey + Authorization: Bearer <anon_key>
           Body: {device_id, timestamp, voltage, current, power_w,
                  energy, power_factor, frequency, battery_voltage,
                  cost, latitude, longitude, altitude, satellites}
                  │
                  ▼
           [Supabase REST API]
           PostgreSQL → energy_readings table
                  │
                  ▼
           [Consumer Web Dashboard]
           Queries /rest/v1/energy_readings?device_id=eq.<EUI>
           via Supabase JS client with JWT auth headers
```

### Path B: LoRa → Raspberry Pi → Cloud

```
[taskLoRa — Core 0, every 10s]
    │
    │  Compact JSON payload:
    │  {"id":"<EUI16>","seq":N,"t":<unix>,"v":230.1,"i":2.45,
    │   "p":564.0,"e":12.34,"pf":0.97,"hz":50.0,
    │   "lat":-14.296006,"lng":28.554795,"alt":1265.0,
    │   "sats":8,"fb":1}   ← fb=1 means GPS fallback position
    │
    ▼
[SX1262 LoRa Radio]
    SPI: NSS=GPIO8, DIO1=GPIO14, RST=GPIO12, BUSY=GPIO13
    915.125 MHz · SF7 · BW125kHz · CR4/5 · 21dBm · preamble=8
    Sync word: 0x12 (private network)
    TCXO: 1.8V
    │
    │  RF over-the-air (~2km urban range at SF7)
    │
    ▼
[Raspberry Pi + E220/E22 LoRa HAT]
    Receives at 915.125 MHz, same SF7/BW125/0x12 sync
    │
    │  Serial bridge via connect_pi.py
    │  or pi-zero-setup.sh automation
    │
    ▼
[ChirpStack LNS]  (if configured)
    HTTP Integration → POST /functions/v1/ingest-chirpstack
    Payload: {deviceInfo:{devEui}, object:{v,i,p,e,pf,hz},
              rxInfo:[{rssi, loRaSNR}], gps:{latitude,longitude}}
    │
    ▼
[ingest-chirpstack Edge Function]
    1. Extract devEui from payload.deviceInfo.devEui
    2. SELECT id FROM devices WHERE dev_eui = devEui
    3. INSERT INTO readings:
       {device_id, voltage, current, power, energy,
        latitude, longitude, snr, rssi, battery_level, raw_payload}
    4. UPDATE devices SET last_seen, latitude, longitude
    │
    ▼
[PostgreSQL readings table]
    Indexed on (device_id, recorded_at DESC)
    │
    ▼
[Grid Management App — SensorsContext]
    Calls get_latest_readings_with_coords() RPC
    Returns: device_id, device_name, lat, lng, power, voltage,
             current, energy, battery_level, recorded_at
    Mapped to Sensor[] objects → SensorMap markers
```

### Path C: Local WebSocket (LAN only, 1-second push)

```
[Browser on same LAN as ESP32]
    │  HTTP GET http://energymonitor.local/
    │  or http://<esp32-ip>/
    ▼
[AsyncWebServer — port 80]
    Serves DASH_HTML (embedded in flash via PROGMEM)
    │
    ▼
[WebSocket connection ws://energymonitor.local/ws]
    Client sends "get" on open
    │
    ▼
[taskWS — Core 0, every 1000ms]
    sendData() → ws.textAll(jsonString)
    Pushes: voltage, current, power, energy, pf, freq, vbat,
            gps_valid, gps_fallback, lat, lng, alt, sats,
            lora_seq, lora_ready, device_id, fw, name
    │
    ▼
[Browser JavaScript]
    updateUI(d) → live gauge, power arc, status indicators
    Also fetches /api/config on load to seed Supabase creds
    Then fetches from Supabase directly for history charts
    Falls back to /api/history/hourly from LittleFS
```

### Path D: Admin Config Poll (Cloud → Device, every 30s cycle)

```
[Supabase device_config table]
    admin sets: price_per_kwh, max_power_w for device EUI
    │
    ▼
[taskCloudSync — pollDeviceConfig()]
    GET /rest/v1/device_config?device_id=eq.<EUI>&select=price_per_kwh,max_power_w&limit=1
    │
    ▼
[ESP32 config struct]
    Updates config.price, config.maxPower
    Saves to LittleFS via saveConfig()
    Reflected in OLED, WebSocket dashboard, LoRa payload, future syncs
```

---

## 3. ESP32 Hardware Pin-Out Diagram

```
╔═══════════════════════════════════════════════════════════════════════╗
║         Heltec WiFi LoRa 32 V4 — GPIO Assignment Map (v5.2.0)        ║
╠═══════════════════════════════════════════════════════════════════════╣
║                                                                        ║
║   ┌─────────────────────────────────────────────────────────────┐    ║
║   │                    ESP32-S3 SoC                              │    ║
║   │                                                               │    ║
║   │  OLED Display (SSD1306 128×64, I2C, 0x3C addr)              │    ║
║   │  ├── SDA ────────────── GPIO 17 ──── OLED dedicated I2C     │    ║
║   │  ├── SCL ────────────── GPIO 18 ──── OLED dedicated I2C     │    ║
║   │  └── RST ────────────── GPIO 21 ──── J2 pin 16              │    ║
║   │                                                               │    ║
║   │  SX1262 LoRa Radio (on-board, SPI bus)                      │    ║
║   │  ├── NSS  (chip-select) GPIO  8 ──── SPI CS                 │    ║
║   │  ├── DIO1 (interrupt)   GPIO 14 ──── IRQ from radio         │    ║
║   │  ├── RST  (hard reset)  GPIO 12 ──── active LOW             │    ║
║   │  └── BUSY (busy flag)   GPIO 13 ──── wait HIGH before TX    │    ║
║   │                                                               │    ║
║   │  PZEM-004T v3.0 (Serial2, 9600 baud, Modbus-RTU)            │    ║
║   │  ├── RX ──────────────── GPIO 45 ──── connects to PZEM TX   │    ║
║   │  └── TX ──────────────── GPIO 46 ──── connects to PZEM RX   │    ║
║   │         ⚠ Do NOT use GPIO43/44 (USB serial U0TXD/U0RXD)     │    ║
║   │                                                               │    ║
║   │  Heltec L76K GPS (Serial1, 9600 baud, NMEA 0183)            │    ║
║   │  ├── RX ──────────────── GPIO 47 ──── L76K TX via GNSS conn │    ║
║   │  ├── TX ──────────────── GPIO 48 ──── L76K RX via GNSS conn │    ║
║   │  └── PWR_EN ─────────── GPIO  3 ──── HIGH = GPS powered     │    ║
║   │         GNSS connector: SH1.25-8Pin, active HIGH enable       │    ║
║   │         Command sent on boot: $PMTK353,1,1,1,0,1*2B          │    ║
║   │         Enables: GPS + GLONASS + Galileo + BeiDou             │    ║
║   │                                                               │    ║
║   │  Battery ADC                                                  │    ║
║   │  ├── VBAT_Read ────────── GPIO  1 ──── ADC1_CH0 (J3 pin 12) │    ║
║   │  └── ADC_CTRL ──────────── GPIO 37 ──── pull HIGH to enable  │    ║
║   │         Formula: VBAT = ADC_V × (100+390)/100 = ADC_V × 4.9 │    ║
║   │                                                               │    ║
║   │  External 3.3V rail (Ve)                                     │    ║
║   │  └── Vext_Ctrl ─────────── GPIO 36 ──── LOW = Ve ON         │    ║
║   │         OLED powered from Ve — must enable before Wire.begin │    ║
║   │                                                               │    ║
║   │  Status LED                                                   │    ║
║   │  └── LED ──────────────── GPIO 35 ──── J2 pin 10            │    ║
║   │         Behaviour: solid = sensor OK, blink = error/overpower │    ║
║   └─────────────────────────────────────────────────────────────┘    ║
║                                                                        ║
╠═══════════════════════════════════════════════════════════════════════╣
║  PZEM-004T Wiring                                                      ║
║                                                                        ║
║  PZEM-004T v3.0          ESP32-S3                                      ║
║  ┌──────────────┐         ┌─────────────────┐                         ║
║  │ TX  ─────────┼─────────┼─ GPIO 45 (RX)  │                         ║
║  │ RX  ─────────┼─────────┼─ GPIO 46 (TX)  │                         ║
║  │ GND ─────────┼─────────┼─ GND           │                         ║
║  │ 5V  ─────────┼─────────┼─ 5V rail       │                         ║
║  └──────────────┘         └─────────────────┘                         ║
║                                                                        ║
║  Current Transformer (CT) connects to PZEM current input clamp         ║
║  Rated: 0-100A split-core CT (sold separately)                         ║
║                                                                        ║
╠═══════════════════════════════════════════════════════════════════════╣
║  LoRa Configuration (must match Raspberry Pi E220 HAT)                 ║
║                                                                        ║
║  Parameter       Value          Notes                                  ║
║  ─────────────   ──────────     ────────────────────────────────       ║
║  Frequency       915.125 MHz    Channel 65 (850.125 + 65)             ║
║  Spreading Factor SF7           2.4 kbps air rate                      ║
║  Bandwidth       125 kHz        Standard narrowband                    ║
║  Coding Rate     CR 4/5         (loraCR = 5 in code)                  ║
║  TX Power        21 dBm         ≈22 dBm target                        ║
║  Preamble        8 symbols      RadioLib default                       ║
║  Sync Word       0x12           SX126X_SYNC_WORD_PRIVATE              ║
║  TCXO voltage    1.8V           Heltec V4 board spec                  ║
║  Regulator       DC-DC          (LDO=false in RadioLib init)           ║
╚═══════════════════════════════════════════════════════════════════════╝
```

---

## 4. FreeRTOS Task Architecture

```
╔══════════════════════════════════════════════════════════════════════╗
║                ESP32-S3 Dual-Core FreeRTOS Layout                    ║
╠══════════════════════════╦═══════════════════════════════════════════╣
║       CORE 0             ║            CORE 1                         ║
║  WiFi + AsyncTCP stack   ║  Hard real-time sensor reads              ║
╠══════════════════════════╬═══════════════════════════════════════════╣
║                          ║                                            ║
║  Arduino loop()          ║  taskSensor  Priority: 2 (highest)        ║
║  ├─ handleWiFi()         ║  Stack: 4096 bytes                        ║
║  ├─ updateLED()          ║  Period: 1000ms (vTaskDelayUntil)         ║
║  ├─ ws.cleanupClients()  ║  ┌──────────────────────────────────┐    ║
║  ├─ dnsServer            ║  │ if (pendingEnergyReset)          │    ║
║  └─ WiFi.scanNetworks()  ║  │   pzem.resetEnergy()            │    ║
║     (when pendingScan)   ║  │ readSensor()                    │    ║
║                          ║  │   pzem.voltage() / .current()  │    ║
║  taskWS  Priority: 1     ║  │   pzem.power() / .energy()     │    ║
║  Stack: 4096 bytes       ║  │   pzem.pf() / .frequency()     │    ║
║  Period: 1000ms          ║  │   readVbat()                    │    ║
║  sendData()              ║  │   EWM filter on power           │    ║
║  → ws.textAll(json)      ║  │   write to sensor struct        │    ║
║  → WebSocket clients     ║  │   via portMUX critical section  │    ║
║                          ║  │ readGPS()                       │    ║
║  taskOLED  Priority: 1   ║  │   drain Serial1 FIFO            │    ║
║  Stack: 3072 bytes       ║  │   gps.encode(char)              │    ║
║  Period: 2000ms          ║  │   if fix valid → update lat/lng │    ║
║  updateOLED()            ║  │   else → use fallback coords    │    ║
║  5 rotating pages:       ║  └──────────────────────────────────┘    ║
║  0: Power (V/I/P/PF)     ║                                            ║
║  1: Energy (kWh/$)       ║  ← portMUX protects sensor struct         ║
║  2: Network (IP/RSSI)    ║    shared between Core 0 readers           ║
║  3: LoRa TX stats        ║    and Core 1 writer                       ║
║  4: GPS status           ║                                            ║
║                          ║                                            ║
║  taskHistory  Priority:1 ║                                            ║
║  Stack: 3072 bytes       ║                                            ║
║  Period: 1000ms          ║                                            ║
║  ├─ if (ntpPending)      ║                                            ║
║  │   initNTP()           ║                                            ║
║  │   MDNS.begin()        ║                                            ║
║  │   http://ename.local  ║                                            ║
║  └─ maybeRecordHistory() ║                                            ║
║      hourly kWh delta    ║                                            ║
║      daily kWh delta     ║                                            ║
║      → LittleFS append   ║                                            ║
║                          ║                                            ║
║  taskCloudSync Priority:1║                                            ║
║  Stack: 8192 bytes       ║                                            ║
║  (largest — HTTP calls)  ║                                            ║
║  Wait for WiFi first     ║                                            ║
║  then every 30s:         ║                                            ║
║  ├─ syncToSupabase()     ║                                            ║
║  ├─ pollDeviceConfig()   ║                                            ║
║  ├─ pollAdminNotif()     ║                                            ║
║  └─ every 10 cycles:     ║                                            ║
║     syncHistoricalRecords║                                            ║
║                          ║                                            ║
║  taskLoRa  Priority: 1   ║                                            ║
║  Stack: 4096 bytes       ║                                            ║
║  Period: 10000ms         ║                                            ║
║  ├─ getSensorSnapshot()  ║                                            ║
║  ├─ builds compact JSON  ║                                            ║
║  └─ radio.transmit()     ║                                            ║
║     blocking ~100ms SF7  ║                                            ║
╚══════════════════════════╩═══════════════════════════════════════════╝

Shared data protection:
  portMUX_TYPE sensorMux = portMUX_INITIALIZER_UNLOCKED
  All reads/writes to struct SensorData sensor wrapped in:
  taskENTER_CRITICAL(&sensorMux) ... taskEXIT_CRITICAL(&sensorMux)

  portMUX_TYPE notifMux  = portMUX_INITIALIZER_UNLOCKED
  Notification ring buffer (5 entries) protected similarly

Deferred action flags (volatile, atomic on ESP32-S3):
  pendingEnergyReset  → set by HTTP handler, consumed by taskSensor
  pendingLoRaReinit   → set by POST /api/config, consumed by taskLoRa
  pendingScan         → set by POST /api/scan/start, consumed by loop()
  ntpPending          → set by WiFi event, consumed by taskHistory
  reconnectNeeded     → set by WiFi disconnect event, consumed by loop()
```

---

## 5. LoRa Radio Link — Payload & Protocol

### Transmitted Payload (taskLoRa, every 10s)

```json
{
  "id":   "A1B2C3D4E5F60718",   // 16-char hex DeviceEUI from config.deviceId[8]
  "seq":  1247,                  // monotonic TX counter (loraTxSeq++)
  "t":    1747123456,            // Unix epoch (NTP-synced or best effort)
  "v":    230.10,                // voltage (V), 2 decimal places
  "i":    2.450,                 // current (A), 3 decimal places
  "p":    564.0,                 // power (W), 1 decimal place (EWM filtered)
  "e":    12.3400,               // energy (kWh), 4 decimal places
  "pf":   0.970,                 // power factor, 3 decimal places
  "hz":   50.0,                  // frequency (Hz), 1 decimal place
  "lat":  -14.296006,            // latitude, 6 decimal places
  "lng":  28.554795,             // longitude, 6 decimal places
  "alt":  1265.0,                // altitude (m), 1 decimal place
  "sats": 8,                     // visible satellite count (uint8)
  "fb":   1                      // OPTIONAL: fb=1 means GPS fallback position
                                 // (field omitted when real GPS fix is active)
}
```

Field `fb` is only present when `s.gpsFallback == true`.  
When GPS has a real fix, `fb` is absent entirely (saves payload bytes).

### Radio Layer Parameters

```
Modulation:     LoRa (Semtech SX1262)
Frequency:      915.125 MHz  (ISM 915 band, Zambia/Africa)
Spreading:      SF7  →  ~2.4 kbps  →  ~100ms airtime for 150-byte payload
Bandwidth:      125 kHz
Coding Rate:    4/5
TX Power:       21 dBm (~126 mW)
Preamble:       8 symbols
Sync Word:      0x12  (RadioLib SYNC_WORD_PRIVATE — excludes LoRaWAN public 0x34)
CRC:            Enabled (RadioLib default)
TCXO:           1.8V reference (Heltec V4 specific — must set or radio drifts)
Regulator:      DC-DC (not LDO)

Link budget estimate (typical residential Lusaka):
  TX EIRP:    21 dBm + ~2 dBi antenna = 23 dBm
  Path loss:  ~110 dB @ 1km urban (Okumura-Hata model)
  RX sens:    ~-125 dBm at SF7/BW125 (SX1262 datasheet)
  Link margin: ~23 + 125 - 110 = 38 dB  →  reliable to ~2-5 km urban
```

### Receiver (Raspberry Pi E220 HAT) Matching Config

```
The Raspberry Pi must be configured to EXACTLY match:
  Frequency:    915.125 MHz  (channel 65 = 850.125 + 65 for E22/E220)
  SF:           7
  BW:           125 kHz  (air rate 0x62 = 2400 bps)
  Sync Word:    0x12
  Mode:         RX continuous
```

---

## 6. Firmware HTTP Server — Complete API Reference

The AsyncWebServer listens on **port 80** in both AP mode and STA mode.  
CORS is fully open (`Access-Control-Allow-Origin: *`).  
mDNS hostname: **`http://energymonitor.local`** (registered after WiFi STA connects).

```
╔════════════════════════════════════════════════════════════════════════╗
║  Endpoint                Method   Auth        Description              ║
╠════════════════════════════════════════════════════════════════════════╣
║  /                       GET      none        Serve DASH_HTML or       ║
║                                               redirect to /setup if   ║
║                                               no SSID configured       ║
║                                                                        ║
║  /setup                  GET      none        WiFi provisioning page   ║
║                                               (PROV_HTML)              ║
║                                                                        ║
║  /ws                     WS       none        WebSocket live data      ║
║                                               push every 1s            ║
║                          Commands accepted:                            ║
║                          "get"   → immediate data push                 ║
║                          "auth:<token>" → legacy, now just pushes data ║
║                          "price:<f>"   → update price per kWh          ║
║                          "maxpow:<f>"  → update overpower threshold    ║
║                          "name:<s>"    → update device name            ║
║                          "wifi:<s>|<p>" → set SSID+pass, reboot       ║
║                                                                        ║
║  /api                    GET      none        Full JSON sensor state   ║
║                                               (same as WebSocket push) ║
║                                                                        ║
║  /api/live               GET      none        Alias for /api           ║
║                                                                        ║
║  /api/energy             GET      none        Compact energy JSON:     ║
║                                               {current_power_w,        ║
║                                                total_energy_kwh,        ║
║                                                voltage_v, current_a,   ║
║                                                timestamp_unix}          ║
║                                                                        ║
║  /api/config             GET      none        Full device config       ║
║                                               (excludes apiPass,       ║
║                                               wsToken secrets)         ║
║                                                                        ║
║  /api/config             POST     none        Update config fields.    ║
║                                               Accepted keys:           ║
║                                               loraFreq, price,         ║
║                                               maxPower, pulsesPerKwh,  ║
║                                               deviceName, priceApiUrl, ║
║                                               maxHourlyCost,           ║
║                                               peakHourStart/End,       ║
║                                               supabaseUrl,             ║
║                                               supabaseAnonKey,         ║
║                                               cloudSyncEnabled,        ║
║                                               cloudSyncInterval,       ║
║                                               gpsEnabled               ║
║                                                                        ║
║  /api/gps                GET      none        GPS diagnostics:         ║
║                                               fix status, coords, sats,║
║                                               HDOP, raw byte counts,   ║
║                                               sentence checksum stats  ║
║                                                                        ║
║  /api/notifications      GET      none        Last 5 notifications     ║
║                                               from in-memory ring buf  ║
║                                               [{title,message,         ║
║                                                severity,ts}]           ║
║                                                                        ║
║  /api/history/hourly     GET      none        LittleFS hourly records  ║
║                          Params: start_date=<unix>, end_date=<unix>,   ║
║                                  limit=<n>                             ║
║                          Returns: [{timestamp,energy_kwh,cost}]        ║
║                                                                        ║
║  /api/history/daily      GET      none        LittleFS daily records   ║
║                          Same params + response as /hourly             ║
║                                                                        ║
║  /api/scan/start         POST     none        Trigger async WiFi scan  ║
║                                                                        ║
║  /api/scan               GET      none        Poll scan results:       ║
║                                               202 if scanning,         ║
║                                               200 + [{ssid,rssi,       ║
║                                               secure}] when done       ║
║                                                                        ║
║  /api/provision          POST     AP/token    WiFi SSID+pass update    ║
║                                               → saves config, reboots  ║
║                                                                        ║
║  /api/reset-energy       POST     token/basic Reset PZEM energy counter║
║                                               via pzem.resetEnergy()   ║
║                                                                        ║
║  /api/sync               POST     token/basic Immediately trigger      ║
║                                               syncToSupabase()         ║
║                                                                        ║
║  /update                 GET      token/basic OTA firmware upload form  ║
║  /update                 POST     token/basic Receive .bin, flash, boot ║
║                                               Uses ESP32 Update library ║
║                                                                        ║
║  Captive portal redirects (all → /setup):                             ║
║  /generate_204  /hotspot-detect.html  /ncsi.txt                       ║
║  /connecttest.txt  /fwlink  /redirect  /canonical.html                ║
╚════════════════════════════════════════════════════════════════════════╝

Auth levels:
  "none"         — no authentication required
  "AP/token"     — in AP mode: open; in STA mode: X-API-Token header
  "token/basic"  — X-API-Token header OR HTTP Basic (apiUser/apiPass)

WebSocket /api JSON response fields:
  voltage, current, power, energy, power_factor, frequency,
  battery_voltage, valid, price, cost_h, cost_total,
  fw (firmware version), device_id (EUI), max_power, name,
  lora_seq, lora_ready, ap_mode,
  gps_enabled, gps_valid, gps_fallback, satellites, hdop,
  latitude, longitude, altitude
```

---

## 7. Cloud Sync Cycle — taskCloudSync Detailed

```
taskCloudSync starts → waits for WiFi (5s poll)
        │
        ▼
[First connection setup]
    registerDevice()
    POST /rest/v1/devices (upsert, resolution=merge-duplicates)
    Body: {id:<EUI>, name, device_type:"energy_meter",
           ip_address, firmware_version, status:"online",
           last_seen_at, latitude, longitude}

    syncHistoricalRecords()
    POST /rest/v1/energy_readings (bulk, resolution=ignore-duplicates)
    From LittleFS: last 48 hourly records
    Each: {device_id, device_name, timestamp, energy, cost, power_w}
        │
        ▼
[Every cloudSyncInterval seconds = 30s default]
        │
        ├─ syncToSupabase()
        │   POST /rest/v1/energy_readings
        │   Prefer: return=minimal
        │   Body: {device_id, device_name, timestamp,
        │           voltage, current, power_w, energy,
        │           power_factor, frequency, battery_voltage,
        │           cost (= energy × config.price),
        │           latitude, longitude, altitude, satellites}
        │   On 201/200: increment syncCount
        │   Every 60 syncs (≈30 min): registerDevice() again
        │
        ├─ pollDeviceConfig()
        │   GET /rest/v1/device_config?device_id=eq.<EUI>
        │         &select=price_per_kwh,max_power_w&limit=1
        │   On change: update config.price / config.maxPower
        │              saveConfig() to LittleFS
        │
        ├─ pollAdminNotifications()
        │   GET /rest/v1/admin_notifications
        │         ?acknowledged=eq.false
        │         &or=(target_device_id.is.null,
        │              target_device_id.eq.<EUI>)
        │         &order=created_at.desc&limit=5
        │   Push to WebSocket: {type:"notification",title,message,severity,ts}
        │   Stores in notifCache ring buffer (5 slots, FIFO)
        │
        └─ every 10 cycles (≈5 min):
            syncHistoricalRecords() (resync in case records missed)
```

---

## 8. Database Schema — Full ERD

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                  PostgreSQL Schema (Supabase)                             ║
║                  sql/migration.sql + sql/consumer_app_setup.sql           ║
╠═══════════════════════════════════════════════════════════════════════════╣

  ENUM TYPES
  ──────────
  user_role      : 'admin' | 'engineer' | 'client'
  device_status  : 'active' | 'inactive' | 'error'
  alert_type     : 'overvoltage' | 'overcurrent' | 'gps_loss' | 'offline'
  alert_severity : 'low' | 'medium' | 'high' | 'critical'

╔══════════════════════╗     ╔═════════════════════════════════════╗
║  users               ║     ║  devices                            ║
║──────────────────────║     ║─────────────────────────────────────║
║  id        UUID  PK  ║     ║  id           UUID  PK              ║
║  email     TEXT  UQ  ║◄────║  user_id      UUID  FK users.id     ║
║  full_name TEXT      ║     ║  device_name  TEXT  NOT NULL        ║
║  role      user_role ║     ║  dev_eui      TEXT  UNIQUE          ║
║  org       TEXT      ║     ║  app_eui      TEXT                  ║
║  created_at TSTZ     ║     ║  app_key      TEXT                  ║
║  meter_number TEXT   ║     ║  latitude     FLOAT8                ║
║  password_hash TEXT  ║     ║  longitude    FLOAT8                ║
║  name      TEXT      ║     ║  status       device_status         ║
╚══════════════════════╝     ║  firmware_version TEXT              ║
                             ║  installed_at  TSTZ                 ║
                             ║  last_seen     TSTZ                 ║
                             ║  name          TEXT  (alias)        ║
                             ║  location      TEXT                 ║
                             ║  device_type   TEXT                 ║
                             ║  created_at    TSTZ                 ║
                             ╚═════════════════════════════════════╝
                                          │ (CASCADE DELETE)
                             ┌────────────┼──────────────────┐
                             ▼            ▼                  ▼
          ╔══════════════════════╗  ╔══════════════╗  ╔═════════════════════╗
          ║  readings            ║  ║  alerts      ║  ║ device_location_    ║
          ║──────────────────────║  ║──────────────║  ║ history             ║
          ║  id    BIGSERIAL  PK ║  ║  id   UUID PK║  ║─────────────────────║
          ║  device_id UUID  FK  ║  ║  device_id FK║  ║  id   BIGSERIAL PK  ║
          ║  recorded_at  TSTZ   ║  ║  alert_type  ║  ║  device_id UUID FK  ║
          ║  voltage    FLOAT8   ║  ║  message TEXT║  ║  latitude  FLOAT8   ║
          ║  current    FLOAT8   ║  ║  severity    ║  ║  longitude FLOAT8   ║
          ║  power      FLOAT8   ║  ║  triggered_at║  ║  recorded_at  TSTZ  ║
          ║  energy     FLOAT8   ║  ║  resolved BOL║  ║                     ║
          ║  latitude   FLOAT8   ║  ║  resolved_at ║  ║  INDEX:             ║
          ║  longitude  FLOAT8   ║  ╚══════════════╝  ║  device_id +        ║
          ║  snr        FLOAT8   ║                    ║  recorded_at DESC   ║
          ║  rssi       FLOAT8   ║                    ╚═════════════════════╝
          ║  battery_level F8    ║
          ║  raw_payload TEXT    ║
          ║                      ║
          ║  INDEX:              ║
          ║  (device_id,         ║
          ║   recorded_at DESC)  ║
          ╚══════════════════════╝

  CONSUMER APP EXTENSION TABLES (sql/consumer_app_setup.sql)
  ────────────────────────────────────────────────────────────

  ╔═════════════════════════════════════════╗
  ║  daily_aggregates                       ║
  ║─────────────────────────────────────────║
  ║  id              UUID  PK               ║
  ║  device_id       UUID  FK devices.id    ║
  ║  date            DATE                   ║
  ║  total_energy_kwh FLOAT8                ║
  ║  avg_power_w      FLOAT8                ║
  ║  peak_power_w     FLOAT8                ║
  ║  min_voltage      FLOAT8                ║
  ║  max_voltage      FLOAT8                ║
  ║  created_at       TSTZ                  ║
  ╚═════════════════════════════════════════╝

  ╔══════════════════════════════════════╗  ╔═══════════════════════════╗
  ║  energy_prices                       ║  ║  notifications_log        ║
  ║──────────────────────────────────────║  ║───────────────────────────║
  ║  id              UUID  PK            ║  ║  id       UUID  PK        ║
  ║  price_per_kwh_zmw  FLOAT8 NOT NULL  ║  ║  device_id UUID FK        ║
  ║  valid_from      TSTZ                ║  ║  user_id  UUID FK users   ║
  ║  valid_to        TSTZ (nullable)     ║  ║  message  TEXT             ║
  ║  created_at      TSTZ                ║  ║  type     TEXT             ║
  ╚══════════════════════════════════════╝  ║  read     BOOL default F  ║
                                            ║  created_at TSTZ          ║
                                            ╚═══════════════════════════╝

  ╔══════════════════════════════════════════════════════════════════╗
  ║  locations         settings           admin_notifications        ║
  ║──────────────────  ─────────────────  ────────────────────────── ║
  ║  id UUID PK        key TEXT PK        id UUID PK                 ║
  ║  name TEXT         value TEXT         title TEXT                 ║
  ║  latitude FLOAT8   description TEXT   message TEXT               ║
  ║  longitude FLOAT8  updated_at TSTZ    severity TEXT              ║
  ║  region_code TEXT                     target_device_id UUID      ║
  ║  created_at TSTZ                      acknowledged BOOL          ║
  ╚══════════════════════════════════════════════════════════════════╝

  VIEWS
  ─────
  raw_readings  (maps readings columns to frontend field names)
  ┌──────────────────────────────────────────────────────────┐
  │ SELECT id, device_id, voltage, current,                  │
  │        power        AS power_w,                          │
  │        energy       AS energy_kwh,                       │
  │        frequency,   power_factor,                        │
  │        recorded_at  AS timestamp                         │
  │ FROM public.readings;                                    │
  └──────────────────────────────────────────────────────────┘

  RPCs (PostgreSQL functions exposed as /rest/v1/rpc/*)
  ──────────────────────────────────────────────────────
  get_latest_readings_with_coords()
    → Per device: device_id, device_name, lat, lng, power, voltage,
                  current, energy, battery_level, recorded_at
    → LATERAL join: latest reading WHERE lat/lng NOT NULL
    → Used by: SensorsContext → SensorMap markers

  get_latest_readings_in_bbox(lat_min, lat_max, lon_min, lon_max)
    → Same as above but filtered to map viewport bounding box
    → Used by: SensorMap.MapEventsHandler on pan/drag (debounced 800ms)

  verify_password(p_hash TEXT, p_password TEXT) → BOOLEAN
    → Called by authenticate-consumer Edge Function
    → Validates bcrypt hash server-side

  ROW LEVEL SECURITY POLICIES
  ────────────────────────────
  devices:   devices_public_read (USING true) — anyone can SELECT
             devices_admin_all (USING auth.uid() IS NOT NULL) — auth can ALL
             devices_owner_rw  (USING auth.uid() IS NOT NULL) — same

  readings:  readings_public_read (USING true) — anyone can SELECT
             readings_admin_all   — auth users can ALL
             readings_owner_r     — auth users can SELECT

  alerts:    alerts_admin_all / alerts_owner_r — auth required

  Edge Functions use SUPABASE_SERVICE_ROLE_KEY → bypasses all RLS
```

---

## 9. Supabase Edge Functions

### ingest-chirpstack — `supabase/functions/ingest-chirpstack/index.ts`

```
POST /functions/v1/ingest-chirpstack
Auth: SUPABASE_SERVICE_ROLE_KEY (internal, from ChirpStack HTTP Integration)

Input (ChirpStack HTTP Integration JSON):
{
  "deviceInfo": { "devEui": "A1B2C3D4E5F60718" },
  "object": {
    "voltage": 230.1, "current": 2.45, "power": 564.0,
    "energy": 12.34, "lat": -14.296, "lng": 28.555
  },
  "rxInfo": [{ "rssi": -85, "loRaSNR": 9.5 }],
  "gps": { "latitude": -14.296, "longitude": 28.555 }
}

Processing steps:
1. Extract devEui from payload.deviceInfo.devEui OR payload.dev_eui
2. Extract decoded from payload.objectJSON OR payload.decoded OR payload.object
3. SELECT id FROM devices WHERE dev_eui = devEui → 404 if not found
4. INSERT INTO readings:
   { device_id, voltage, current, power, energy,
     latitude (decoded.lat or gps.latitude),
     longitude (decoded.lng or gps.longitude),
     snr (rxInfo[0].loRaSNR), rssi (rxInfo[0].rssi),
     battery_level (decoded.battery),
     raw_payload (full JSON stringified) }
5. UPDATE devices SET last_seen=now(), latitude, longitude
6. Return { success: true }

Error codes: 400 (bad JSON), 404 (unknown device), 405 (not POST), 500 (env missing)
```

### authenticate-consumer — `supabase/functions/authenticate-consumer/index.ts`

```
POST /functions/v1/authenticate-consumer
Auth: apikey header (anon key) — verified by Supabase gateway

Input:
{ "p_meter_number": "METER-001", "p_password": "password123" }

Processing steps:
1. SELECT id, email, meter_number, name, full_name, password_hash
   FROM users WHERE meter_number = p_meter_number
2. Call verify_password(user.password_hash, p_password) RPC → boolean
3. If valid: mintJWT(payload, SUPABASE_JWT_SECRET)
   JWT payload:
   { iss:"supabase", aud:"authenticated", role:"authenticated",
     sub: user.id, email: user.email,
     meter_number: user.meter_number,
     iat: now, exp: now + 86400 }
   Algorithm: HS256 via Web Crypto subtle.sign(HMAC/SHA-256)
4. Return { user:{id,meter_number,name,email}, token: "<JWT>" }

The returned JWT is accepted by Supabase REST API as a valid session token.
Consumer app stores it in localStorage and sends as Authorization: Bearer <JWT>
```

---

## 10. Consumer Authentication Flow

```
[Browser — LoginPage.tsx]
User enters meter_number + password
        │
        ▼
authService.login(meterNumber, password)
  POST https://flfrkvrgfotiygkthqig.supabase.co/functions/v1/authenticate-consumer
  Headers:
    Content-Type: application/json
    apikey: <VITE_SUPABASE_ANON_KEY>          ← required by Supabase gateway
  Body:
    { p_meter_number: "METER-001",
      p_password: "password123" }
        │
        ▼ (≈300-500ms round trip)
authenticate-consumer Edge Function
        │
        ├── SELECT FROM users WHERE meter_number = "METER-001"
        │   Using SUPABASE_SERVICE_ROLE_KEY (bypasses RLS)
        │
        ├── verify_password(password_hash, "password123")
        │   bcrypt comparison runs in PostgreSQL
        │
        └── mintJWT(claims, SUPABASE_JWT_SECRET)
            HS256 signature via Web Crypto API
                │
                ▼
        { user: {...}, token: "eyJ..." }
        │
        ▼
authService stores:
  localStorage["auth_token"] = JWT
  localStorage["auth_user"]  = JSON.stringify(user)
        │
        ▼
React Router redirects to /dashboard
        │
        ▼
All subsequent API calls use authService.getAuthHeaders():
{
  "Content-Type":  "application/json",
  "apikey":        "<VITE_SUPABASE_ANON_KEY>",   ← BOTH headers required
  "Authorization": "Bearer <JWT>"                  ← Supabase validates JWT
}

RLS context: auth.uid() resolves to user.id from JWT sub claim
→ Consumer can only read their own device's readings
```

---

## 11. Grid Management App — Component Tree

```
index.html → src/main.tsx
    │
    ▼
App.tsx
    ├── SensorsProvider (SensorsContext.tsx)
    │   ├── Initial load: fetchLatestReadingsWithCoords() on mount
    │   │   → supabase.rpc('get_latest_readings_with_coords')
    │   │   → maps LatestReading[] to Sensor[] (filters null lat/lng)
    │   │   → status: voltage < 200 or > 260 → 'error'
    │   │             voltage < 220 or > 240 → 'warning'
    │   │             else → 'ok'
    │   │
    │   └── refresh(bbox?) — can be called with a bounding box
    │       If bbox: fetchLatestReadingsInBBox(latMin,latMax,lonMin,lonMax)
    │       → supabase.rpc('get_latest_readings_in_bbox', {...})
    │
    ├── SensorMap (react-leaflet)
    │   ├── MapContainer center=[-15.4167, 28.2833] (Lusaka)
    │   ├── TileLayer: https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
    │   ├── MapEventsHandler
    │   │   ├── dragend: if moved > 0.01° → debounce(800ms) → refresh(bbox)
    │   │   └── zoom: tracks current zoom level
    │   └── Per sensor: CircleMarker
    │       Color by voltage: red(<200/>260), orange(<220/>240), green(ok)
    │       Popup: device_name, power W, voltage V, last_seen
    │
    ├── GridAnalytics
    │   Reads from SensorsContext.sensors[]
    │   Computes: total fleet power, active count, error count
    │   heatUtils.ts: computeHeatMap(powers[]) → normalised 0-1 intensities
    │
    ├── EnergyCharts (Chart.js line charts)
    │   Fetches: fetchHistoricalReadings(deviceId, from, to)
    │   → supabase.from('readings').select(...)
    │          .eq('device_id', id)
    │          .gte('recorded_at', from)
    │          .lte('recorded_at', to)
    │          .order('recorded_at')
    │   Renders: time-series of voltage, current, power
    │
    └── DeviceDetails
        selectedDevice from SensorMap click
        Shows: live 6-param reading panel
               historical readings table (paginated)

Services (src/services/):
  api.ts          — supabase RPC wrappers (fetchLatestReadingsWithCoords,
                    fetchLatestReadingsInBBox)
  readings.ts     — same RPCs (imported by api.ts re-export)
  energyHistory.ts — time-series queries for EnergyCharts
  edge.ts         — calls Edge Functions if needed

lib/supabaseClient.ts:
  createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
  Uses anon key — no user login; relies on public RLS policies
```

---

## 12. Consumer App — Component Tree

```
consumer-app/index.html → src/main.tsx
    │
    ▼
App.tsx
    ├── AuthContext (context/AuthContext.tsx)
    │   Wraps entire app; reads localStorage on mount
    │   Provides: user, token, login(), logout(), isAuthenticated
    │
    ├── ProtectedRoute — redirects to /login if !isAuthenticated
    │
    ├── Route /login → LoginPage
    │   <form> meter_number + password
    │   → authService.login() → authenticate-consumer EF
    │   → AuthContext.login(user, token)
    │   → navigate('/dashboard')
    │
    └── Route /dashboard → GridDashboardPage (or DashboardPage)
        │
        └── Tab router → active view
            │
            ├── GridManagementDashboard
            │   ├── UtilityDashboard (grid-wide analytics)
            │   ├── EnhancedSensorMap (react-leaflet, consumer view)
            │   ├── RealTimeMetrics (live voltage/current/power gauges)
            │   ├── GridDemandForecast (demand projection chart)
            │   ├── GridNavigation (top nav bar, view switching)
            │   └── GridNotificationsPanel
            │
            ├── LiveDataPanel (10-second poll)
            │   sensorService.getLatestReading(deviceId)
            │   GET /rest/v1/raw_readings?device_id=eq.<id>
            │        &order=timestamp.desc&limit=1
            │   Headers: authService.getAuthHeaders()
            │   Displays: voltage, current, power, energy, pf, freq
            │
            ├── ConsumptionChart
            │   Hourly/daily bar chart from readings table
            │
            ├── CostCalculator
            │   GET /rest/v1/energy_prices?order=valid_from.desc&limit=1
            │   cost = energy_kwh × price_per_kwh_zmw
            │
            ├── HistoricalAnalysis
            │   GET /rest/v1/daily_aggregates?device_id=eq.<id>
            │        &order=date.desc&limit=30
            │   Table: date, total_energy_kwh, avg_power_w, peak_power_w
            │
            ├── HourlyDataTable  — hour-by-hour readings for today
            ├── HourlyGaugeChart — gauge relative to day's peak
            ├── DevicePairing    — link ESP32 dev_eui to consumer account
            ├── PersonalizedInsights — algorithmic tips from patterns
            ├── NotificationsPanel
            │   GET /rest/v1/notifications_log
            │        ?user_id=eq.<user.id>&order=created_at.desc
            │   PATCH mark-as-read
            │
            └── CSVExport
                GET /rest/v1/raw_readings?device_id=eq.<id>
                     &timestamp=gte.<from>&timestamp=lte.<to>
                     &limit=5000
                → browser-generated CSV download (no server involved)

Services (consumer-app/src/services/):
  authService.ts          — login, logout, getAuthHeaders(), getToken()
  sensorService.ts        — device + readings queries
  gridAnalyticsService.ts — grid-wide aggregate queries (UtilityDashboard)
  utilityAnalyticsService.ts — utility analytics for UtilityDashboard
  deviceService.ts        — device pairing and management
  esp32Service.ts         — direct ESP32 HTTP API calls (local LAN)
  dataService.ts          — generic data fetch helpers

lib/supabaseClient.ts:
  createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
  Consumer requests use custom JWT (not Supabase Auth session)
  JWT passed manually in Authorization header via authService.getAuthHeaders()
```

---

## 13. SensorMap Query Path

```
[User opens Grid Management App]
        │
        ▼
SensorsContext useEffect on mount
        │
        ▼
fetchLatestReadingsWithCoords()  [readings.ts]
        │
        ▼
supabase.rpc('get_latest_readings_with_coords')
        │ translates to:
        ▼
POST https://flfrkvrgfotiygkthqig.supabase.co/rest/v1/rpc/get_latest_readings_with_coords
Headers:
  apikey: <anon_key>
  Authorization: Bearer <anon_key>  ← public read, no user JWT needed
        │
        ▼ PostgreSQL function runs:
SELECT d.id, d.device_name, r.latitude, r.longitude,
       r.power, r.voltage, r.current, r.energy,
       r.battery_level, r.recorded_at
FROM devices d
JOIN LATERAL (
  SELECT * FROM readings r
  WHERE r.device_id = d.id
    AND r.latitude IS NOT NULL
    AND r.longitude IS NOT NULL
  ORDER BY r.recorded_at DESC
  LIMIT 1
) r ON TRUE
        │
        ▼
LatestReading[] returned
SensorsContext maps → Sensor[]
  - filter: latitude != null && longitude != null
  - status: voltage range thresholds
  - properties: id, name, latitude, longitude,
                status, voltage, current, energy,
                battery_level, power, last_seen
        │
        ▼
SensorMap renders CircleMarker per sensor
  - colour = getVoltageColor(voltage)
    Red: < 200V or > 260V  (critical)
    Orange: < 220V or > 240V  (warning)
    Green: 220-240V  (normal)
  - Popup: device name, power, voltage, timestamp

[User pans the map > 0.01°]
        │
        ▼
MapEventsHandler.dragend
setTimeout 800ms debounce
        │
        ▼
refresh({ latMin, latMax, lonMin, lonMax })
        │
        ▼
fetchLatestReadingsInBBox(latMin, latMax, lonMin, lonMax)
        │
        ▼
supabase.rpc('get_latest_readings_in_bbox', params)
        │
        ▼
Same query but filtered to viewport bounding box
→ Sensors outside view not loaded → efficient for large fleet
```

---

## 14. StorageManager & LittleFS Layout

```
LittleFS partition (8MB flash, default partition table)
├── /config.json
│   {
│     price, maxPower, pulsesPerKwh,
│     wifiSSID, wifiPass, apPass,
│     apiUser, apiPass, wsToken,
│     loraFreq, loraSF, loraBW, loraCR, loraTxPower, loraAckEnabled,
│     maxHourlyCost, peakHourStart, peakHourEnd,
│     priceApiUrl, deviceName, cloudSyncEnabled, cloudSyncInterval,
│     supabaseUrl, supabaseAnonKey, gpsEnabled,
│     deviceId: [8 bytes as array]
│   }
│
├── /energy.dat
│   Single float — PZEM cumulative energy counter backup
│   Loaded on boot, updated periodically
│
└── /history.dat
    Flat binary/JSON append-only log of HistoricalRecord entries:
    struct HistoricalRecord {
      time_t  timestamp;   // Unix epoch
      float   energy_kwh;  // kWh consumed in the period
      float   cost;        // = energy_kwh × config.price
    }
    Written by: maybeRecordHistory() in taskHistory
      - On hour rollover: store delta energy for previous hour
      - On day rollover: store delta energy for previous day
    Read by: getHistoricalRecords(records, limit=1000)
             Used by: /api/history/hourly, /api/history/daily endpoints
                      fetchHist() in local web dashboard JS
             Synced to Supabase by: syncHistoricalRecords()

History fetching priority (local dashboard JS):
  1. Try Supabase directly (cfg.supabaseUrl + cfg.supabaseAnonKey + cfg.deviceEUI)
     GET /rest/v1/energy_readings?device_id=eq.<EUI>&timestamp=gte.<since>
     → aggregateReadings(): bucket by hour or day, compute delta energy
  2. Fallback: GET /api/history/daily or /api/history/hourly from LittleFS
```

---

## 15. Boot Sequence

```
setup() called on Core 0 (Arduino main task):

1.  Serial.begin(115200)
2.  pinMode(LED_PIN=35, OUTPUT)  → LED LOW (off)
3.  loadConfig()
    ├── storage.init() → LittleFS.begin()
    ├── seedDefaultConfig() — fills config with defaults
    ├── storage.loadConfig(config) — loads /config.json
    └── Generates/persists apPass, apiPass, wsToken if missing
4.  Print credentials to Serial + OLED (3s display, apPass excluded)
5.  initSensor()
    ├── Serial2.begin(9600, SERIAL_8N1, GPIO45, GPIO46)
    └── ADC config: 12-bit, 11dB attenuation, ADC_CTRL=HIGH
6.  initGPS()
    ├── pinMode(GPS_PWR_EN=3, OUTPUT) → HIGH (power GPS)
    ├── vTaskDelay 100ms (L76K boot time)
    ├── Serial1.begin(9600, SERIAL_8N1, GPIO47, GPIO48)
    ├── vTaskDelay 600ms (L76K needs 500ms before accepting commands)
    └── Serial1.print("$PMTK353,1,1,1,0,1*2B\r\n") ← enable 4 constellations
7.  initLoRa()
    ├── SX1262 radio = new Module(NSS=8, DIO1=14, RST=12, BUSY=13)
    └── radio.begin(915.125, 125.0, SF7, CR5, 0x12, 21dBm, 8, 1.8V, DC-DC)
8.  initOLED()
    ├── GPIO36 (Vext_Ctrl) = LOW → enable Ve rail
    ├── vTaskDelay 30ms
    ├── Wire.begin(SDA=17, SCL=18)
    ├── Reset sequence: GPIO21 LOW→HIGH (10ms each)
    ├── display.begin(SSD1306_SWITCHCAPVCC, 0x3C)
    └── Splash screen: DEVICE_NAME + version
9.  initWiFi()
    ├── WiFi.mode(WIFI_AP_STA)
    ├── WiFi.softAP("EnergyMonitor-Pro") → always-on AP
    ├── dnsServer.start(53, "*", AP_IP) → captive portal
    ├── Register onWiFiEvent handler
    └── WiFi.begin(wifiSSID, wifiPass) if SSID configured
10. initWeb() → AsyncWebServer routes registered, server.begin()
11. xTaskCreatePinnedToCore × 6:
    - taskSensor (Core 1, prio 2)
    - taskWS     (Core 0, prio 1)
    - taskOLED   (Core 0, prio 1)
    - taskHistory (Core 0, prio 1)
    - taskCloudSync (Core 0, prio 1)
    - taskLoRa   (Core 0, prio 1)
12. setup() returns → Arduino loop() begins on Core 0

loop():
  handleWiFi() → reconnect if reconnectNeeded
  updateLED()  → blink pattern based on sensor state
  ws.cleanupClients()
  dnsServer.processNextRequest()
  if (pendingScan) WiFi.scanNetworks(async=true)
  vTaskDelay 10ms  ← yields to other Core 0 tasks
```

---

## 16. Key Constants Reference

```
FIRMWARE (main.cpp)
────────────────────────────────────────────────────────────────
FW_VERSION               "5.2.0"
DEVICE_NAME              "EnergyMonitor-Pro"

GPIO Assignments:
OLED_SDA / OLED_SCL / OLED_RST   17 / 18 / 21
LED_PIN                           35
VBAT_PIN / ADC_CTRL_PIN           1 / 37
VEXT_CTRL_PIN                     36
PZEM_RX / PZEM_TX                 45 / 46
GPS_RX / GPS_TX / GPS_PWR_EN      47 / 48 / 3
LORA_NSS / LORA_DIO1              8 / 14
LORA_RST / LORA_BUSY              12 / 13

Timing:
SENSOR_INTERVAL_MS                1000  ms   (PZEM read rate)
WS_INTERVAL_MS                    1000  ms   (WebSocket push rate)
OLED_INTERVAL_MS                  2000  ms   (display refresh)
LORA_TX_INTERVAL_MS               10000 ms   (LoRa transmit interval)
WIFI_TIMEOUT_MS                   15000 ms   (initial connect window)
LED_BLINK_MS                      200   ms   (blink period)
config.cloudSyncInterval          30    s    (default, configurable 5-3600)

GPS Fallback:
FALLBACK_LAT     -14.2960063      (Mulungushi University, Kabwe)
FALLBACK_LNG      28.5547954
FALLBACK_ALT    1265.0 m         (Kabwe plateau elevation)

Limits:
PRICE_MIN / PRICE_MAX             0.001 / 10.0   ZMW/kWh
MAX_POWER_MIN / MAX_POWER_MAX     100 / 22000 W
WS_TOKEN_LEN                      32 hex chars

EWM Filter (power smoothing):
  sensor.power = 0.4 × previous + 0.6 × new_reading
  τ ≈ 3 seconds to reach 95% of step change

Notification ring buffer:
  NOTIF_MAX = 5 entries (oldest overwritten when full)

SUPABASE PROJECT
────────────────────────────────────────────────────────────────
Project URL:    https://flfrkvrgfotiygkthqig.supabase.co
REST base:      /rest/v1/
RPC base:       /rest/v1/rpc/
Functions base: /functions/v1/

Key tables (firmware posts to):
  /rest/v1/devices           (registration, upsert)
  /rest/v1/energy_readings   (live sync, history backfill)
  /rest/v1/device_config     (admin config poll, GET)
  /rest/v1/admin_notifications (notification poll, GET)

Key RPCs:
  get_latest_readings_with_coords()
  get_latest_readings_in_bbox(lat_min, lat_max, lon_min, lon_max)
  verify_password(p_hash, p_password)

JWT token lifetime:  86400 seconds (24 hours)
JWT algorithm:       HS256

REACT APPS
────────────────────────────────────────────────────────────────
Grid Management:   http://localhost:5173  (dev)  · port 80 (prod)
Consumer Portal:   http://localhost:5174  (dev)  · consumer-app/
Both built with:   Vite 5, React 18, TypeScript 5, supabase-js v2

Map centre:  [-15.4167, 28.2833]  (Lusaka, Zambia)
Initial zoom: 13
Tile source:  OpenStreetMap (https://{s}.tile.openstreetmap.org)

Voltage colour thresholds (SensorMap):
  < 200V or > 260V  →  '#ff0000'  (red, critical)
  < 220V or > 240V  →  '#ffaa00'  (orange, warning)
  220–240V          →  '#00ff00'  (green, normal)

SensorMap pan debounce:  800ms
SensorMap pan threshold: 0.01° lat or lng
Consumer portal poll:    10s (LiveDataPanel)
```

---

*Document generated from source code audit — `esp firmware/src/main.cpp` v5.2.0,  
`supabase/functions/ingest-chirpstack/index.ts`,  
`supabase/functions/authenticate-consumer/index.ts`,  
`sql/migration.sql`, `src/services/readings.ts`,  
`src/context/SensorsContext.tsx`, `consumer-app/src/services/authService.ts`*
