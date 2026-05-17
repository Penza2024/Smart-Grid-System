# Deployment Guide

## Prerequisites

- Node.js ≥ 18
- Supabase CLI (`npm install -g supabase`)
- PlatformIO CLI or VS Code PlatformIO extension
- Access to Supabase project: `flfrkvrgfotiygkthqig.supabase.co`

---

## 1. Database Setup

Run in order in the Supabase SQL Editor:

```bash
# Step 1: Core schema (tables, types, RLS, indexes)
# Paste contents of sql/migration.sql

# Step 2: Consumer app extras (views, extra tables, device columns)
# Paste contents of sql/consumer_app_setup.sql

# Step 3 (optional): Grid analytics tables
# Paste contents of sql/grid_analytics_tables.sql

# Step 4 (optional): Utility analytics schema
# Paste contents of sql/utility_analytics_schema_remote.sql

# Step 5 (optional): Seed Lusaka sensor locations
# Paste contents of sql/lusaka_sensors_seed.sql
```

---

## 2. Edge Functions

```bash
# Login to Supabase CLI
supabase login

# Link to project
supabase link --project-ref flfrkvrgfotiygkthqig

# Deploy both functions
supabase functions deploy authenticate-consumer
supabase functions deploy ingest-chirpstack
```

---

## 3. Environment Variables

### Root grid management app (`/.env.local`)
```env
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_ANON_KEY=<from Supabase Dashboard → Settings → API → anon key>
VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

### Consumer app (`/consumer-app/.env.local`)
```env
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_ANON_KEY=<same anon key>
VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

---

## 4. Run the Apps Locally

### Grid management app (root)
```bash
npm install
npm run dev
# Opens on http://localhost:5173
```

### Consumer app
```bash
cd consumer-app
npm install
npm run dev
# Opens on http://localhost:5174 (or next available port)
```

---

## 5. ESP32 Firmware

```bash
# Open in VS Code with PlatformIO extension
cd "/Users/mapalopenza/e220-configurator/esp firmware"

# Build
pio run -e heltec_wifi_lora_32_V4

# Upload (board connected via USB)
pio run -e heltec_wifi_lora_32_V4 --target upload

# Monitor serial output
pio device monitor --baud 115200
```

**First-boot provisioning:**
1. Board creates WiFi AP `EnergyMonitor-Pro`
2. Connect to AP and open `http://192.168.4.1`
3. Enter home WiFi credentials and LoRa settings
4. Board reboots into STA mode and begins transmitting

---

## 6. ChirpStack Integration

In the ChirpStack web UI:

1. Create a Device Profile using `chirpstack/device_profile_esp32_pzem.json`
2. Register a device with the ESP32's DevEUI (printed on OLED at boot)
3. Add an HTTP Integration pointing to:
   ```
   https://flfrkvrgfotiygkthqig.supabase.co/functions/v1/ingest-chirpstack
   ```
4. Pre-register the device in the Supabase `devices` table:
   ```sql
   INSERT INTO devices (user_id, device_name, dev_eui, latitude, longitude)
   VALUES ('<user_uuid>', 'Meter-001', '<DevEUI>', -15.3875, 28.3228);
   ```

---

## 7. Test Data (development without hardware)

```bash
# Insert one week of synthetic readings for all registered devices
node insert-week-data.js

# Continuous synthetic data feed (press Ctrl+C to stop)
node sensor-simulator.js
```

Or insert via SQL:
```bash
# Paste DASHBOARD_TEST_DATA_COMPLETE.sql into Supabase SQL Editor
```

---

## 8. Consumer App Test Login

```
Meter Number: METER-001
Password: password123
```

---

## 9. Build for Production

```bash
# Grid management app
npm run build
# Output: dist/

# Consumer app
cd consumer-app
npm run build
# Output: consumer-app/dist/
```

Deploy `dist/` to any static host (Netlify, Vercel, GitHub Pages, Nginx).

---

## Supabase Project Reference

| Item | Value |
|------|-------|
| Project URL | https://flfrkvrgfotiygkthqig.supabase.co |
| REST API | https://flfrkvrgfotiygkthqig.supabase.co/rest/v1 |
| Edge Functions | https://flfrkvrgfotiygkthqig.supabase.co/functions/v1 |
| Project ref | flfrkvrgfotiygkthqig |
| Dashboard | https://supabase.com/dashboard/project/flfrkvrgfotiygkthqig |
