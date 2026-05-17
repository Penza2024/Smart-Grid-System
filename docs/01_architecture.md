# Smart Grid System — Architecture

## Overview

A full-stack energy monitoring platform built for ZESCO / Lusaka, Zambia. The system collects real-time electricity data from ESP32-based sensors deployed across residential areas, transmits readings over LoRaWAN (ChirpStack), stores them in a cloud Supabase database, and exposes two React web interfaces: a utility/grid operator dashboard and a consumer-facing energy portal.

---

## System Diagram

```
[PZEM-004T Meter]
       |  UART (GPIO 45/46)
[Heltec WiFi LoRa 32 V4 (ESP32-S3)]
  ├── OLED display (SSD1306, I2C GPIO 17/18)
  ├── GPS / GNSS (L76K, UART1 GPIO 47/48)
  ├── SX1262 LoRa radio (SPI GPIO 8/12/13/14)
  └── WiFi (AP + STA modes)
       |  LoRaWAN uplink
[ChirpStack LNS]  ←→  [HTTP Integration]
       |
[Supabase Edge Function: ingest-chirpstack]
       |
[PostgreSQL (Supabase Cloud)]
  ├── readings          (raw sensor readings)
  ├── devices           (registered meters)
  ├── users             (user accounts)
  ├── daily_aggregates  (pre-aggregated daily totals)
  ├── energy_prices     (ZMW tariff records)
  ├── notifications_log (alerts)
  └── raw_readings VIEW (maps schema → frontend field names)
       |
  ┌────────────────────────────────────────┐
  │                                        │
[Grid Management App]           [Consumer App]
src/  — React + Leaflet         consumer-app/  — React + Vite
  ├── SensorMap (Leaflet)           ├── LoginPage (meter-number auth)
  ├── GridAnalytics                 ├── GridDashboardPage
  ├── EnergyCharts                  ├── GridManagementDashboard
  ├── DeviceDetails                 ├── UtilityDashboard
  └── GridAnalytics                 ├── RealTimeMetrics
                                    ├── EnhancedSensorMap
                                    ├── GridDemandForecast
                                    └── CSVExport
```

---

## Component Breakdown

### 1. Firmware (ESP32 — Heltec WiFi LoRa 32 V4)

**Location:** `/Users/mapalopenza/e220-configurator/esp firmware/`

| Subsystem | Hardware | GPIO Pins |
|-----------|----------|-----------|
| Power measurement | PZEM-004T v3.0 | UART: TX=46, RX=45 |
| Display | Adafruit SSD1306 OLED 128×64 | I2C SDA=17, SCL=18, RST=21 |
| LoRa radio | SX1262 (on-board) | NSS=8, DIO1=14, RST=12, BUSY=13 |
| GPS / GNSS | Heltec L76K module | UART1: RX=47, TX=48, PWR_EN=3 |
| Battery ADC | On-board divider | ADC=1, CTRL=37 |
| LED | On-board | GPIO 35 |
| Vext enable | On-board | GPIO 36 (active LOW) |

**Fallback coordinates (no GPS fix):** Mulungushi University, Kabwe, Zambia  
`LAT: -14.2960063, LNG: 28.5547954, ALT: ~1265 m`

**Task architecture (FreeRTOS dual-core):**
- Core 0 — AsyncTCP / WiFi stack
- Core 1 — `taskSensor`: reads PZEM every 1 s, drives OLED, sends LoRa every 10 s

**Data flow (firmware):**
1. PZEM-004T reads voltage, current, power, energy, frequency, power-factor
2. Readings stored in LittleFS (StorageManager) for offline buffering
3. Every 10 s: packed into JSON → transmitted as LoRa payload (SX1262, RadioLib)
4. WiFi AP mode: local HTTP server on port 80 for config and live data

---

### 2. LoRaWAN / ChirpStack Integration

- ChirpStack Network Server receives LoRa uplinks from the ESP32
- HTTP integration posts decoded payloads to the Supabase Edge Function
- Payload fields: `voltage`, `current`, `power`, `energy`, `frequency`, `power_factor`, `dev_eui`
- Device profile: `chirpstack/device_profile_esp32_pzem.json`

---

### 3. Backend — Supabase Cloud

**Project:** `flfrkvrgfotiygkthqig.supabase.co`

**Edge Functions:**

| Function | Purpose |
|----------|---------|
| `ingest-chirpstack` | Receives ChirpStack HTTP webhook, looks up device by `dev_eui`, inserts into `readings` |
| `authenticate-consumer` | Custom meter-number login; mints Supabase-compatible JWT signed with `SUPABASE_JWT_SECRET` |
| `data/` | Legacy data function (superseded by direct REST API calls) |

**Key design decision:** Consumer app uses a non-standard auth flow. Users log in with a meter number + password (not email), so a custom Edge Function generates a valid JWT instead of using Supabase Auth directly.

---

### 4. Grid Management App (`src/`)

**Stack:** React 18, Vite, TypeScript, Leaflet, Chart.js, Supabase JS client  
**Entry:** `index.html` → `src/main.tsx` → `src/App.tsx`

| Component | Role |
|-----------|------|
| `SensorMap` | Interactive Leaflet map of Lusaka, plots sensors with status colours, heatmap overlay |
| `GridAnalytics` | Grid-wide aggregated stats: total load, peak demand, outage count |
| `EnergyCharts` | Chart.js time-series of voltage, current, power across fleet |
| `DeviceDetails` | Per-device panel: live readings + historical table |
| `heatUtils.ts` | Computes heat-map intensity from sensor power readings |
| `SensorsContext` | React context that polls `readings` table and provides sensor list to all components |

**Services:**
- `src/services/api.ts` — generic Supabase REST wrapper
- `src/services/readings.ts` — fetches latest readings per device
- `src/services/energyHistory.ts` — fetches historical readings for charts
- `src/services/edge.ts` — calls Edge Functions

---

### 5. Consumer App (`consumer-app/`)

**Stack:** React 18, Vite, TypeScript, Supabase JS client  
**Entry:** `consumer-app/index.html` → `src/main.tsx` → `src/App.tsx`

| Component | Role |
|-----------|------|
| `LoginPage` | Meter-number + password login form |
| `GridDashboardPage` | Tab router for the consumer portal |
| `GridManagementDashboard` | Combined grid + consumer dashboard |
| `UtilityDashboard` | Utility-side analytics view |
| `RealTimeMetrics` | Live voltage / current / power gauges |
| `EnhancedSensorMap` | Consumer-facing sensor location map |
| `GridDemandForecast` | ML-style demand forecast chart |
| `NotificationsPanel` | Reads `notifications_log` and surfaces alerts |
| `CSVExport` | Downloads readings as CSV |
| `RackMeterDetails` | Per-meter detailed view |
| `GridNavigation` | Top navigation bar with view switching |

**Auth flow:**
1. User submits meter number + password
2. `authService.ts` POSTs to `authenticate-consumer` Edge Function with `apikey` header
3. Edge Function validates credentials, returns JWT + user object
4. JWT stored in `localStorage`; every subsequent REST call sends `Authorization: Bearer <JWT>` + `apikey: <anon_key>`

**Services:**
- `authService.ts` — login, logout, token management, header builder
- `sensorService.ts` — device + readings queries
- `gridAnalyticsService.ts` — grid-wide aggregate queries
- `utilityAnalyticsService.ts` — utility analytics queries

---

### 6. Database Schema (authoritative source: `sql/migration.sql`)

**Core tables:**

| Table | Key Columns |
|-------|-------------|
| `users` | id, email, full_name, role (admin/engineer/client), organization |
| `devices` | id, user_id, device_name, dev_eui, app_eui, latitude, longitude, status |
| `readings` | id, device_id, voltage, current, power, energy, frequency, power_factor, recorded_at |
| `alerts` | id, device_id, alert_type, severity, message, resolved |
| `device_location_history` | id, device_id, latitude, longitude, recorded_at |

**Views (created by `sql/consumer_app_setup.sql`):**

| View | Purpose |
|------|---------|
| `raw_readings` | Maps `readings` columns to frontend names: `recorded_at→timestamp`, `power→power_w`, `energy→energy_kwh` |

**Extra tables (created by `sql/consumer_app_setup.sql`):**

| Table | Purpose |
|-------|---------|
| `daily_aggregates` | Pre-aggregated daily energy totals per device |
| `energy_prices` | ZMW tariff history; field: `price_per_kwh_zmw` |
| `notifications_log` | Consumer alert records |

**Enum types:** `user_role`, `device_status`, `alert_type`, `alert_severity`

---

### 7. Environment Variables

**Root app (`.env.local`):**
```
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_ANON_KEY=<from Supabase Dashboard → Settings → API>
VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

**Consumer app (`consumer-app/.env.local`):**  
Same three variables as above.

---

## Technology Stack Summary

| Layer | Technology |
|-------|-----------|
| Firmware | C++ / Arduino / PlatformIO, FreeRTOS |
| MCU | Heltec WiFi LoRa 32 V4 (ESP32-S3, 240 MHz, 8 MB flash) |
| Power sensor | PZEM-004T v3.0 |
| Radio | SX1262 LoRa, RadioLib |
| LoRaWAN | ChirpStack v4 |
| Database | PostgreSQL via Supabase (remote cloud) |
| Backend functions | Deno (Supabase Edge Functions) |
| Frontend | React 18, TypeScript, Vite |
| Maps | Leaflet, react-leaflet |
| Charts | Chart.js, react-chartjs-2 |
| Auth | Custom JWT via Edge Function |
| Storage (firmware) | LittleFS on ESP32 |
