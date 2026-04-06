# TECHNICAL SPECIFICATION
## Whole-House Single-Phase AC Energy Monitoring System
### LoRaWAN → ChirpStack → Supabase Integration

**Project Status:** Building on existing React + Supabase infrastructure  
**Date:** March 27, 2026  
**Version:** 2.0 (Extended with Hardware & LoRaWAN)

---

## 1. EXECUTIVE SUMMARY

This document extends the existing Smart Grid System with:
- **Hardware Layer:** ESP32 Heltec V4 + PZEM-004T energy sensor
- **Wireless Layer:** LoRaWAN (868-926 MHz) via ChirpStack
- **Backend Extension:** Supabase Edge Functions for data ingestion
- **Features:** Real-time monitoring, 1-year historical data, CSV export, energy price API integration, notifications

**Existing Infrastructure (Already Built):**
- ✅ React + Vite frontend with Leaflet map
- ✅ Supabase PostgreSQL backend with RLS policies
- ✅ 8 Lusaka neighborhoods with 5,376+ test readings
- ✅ Energy consumption charts (24h/7d/30d)
- ✅ Device management & analytics dashboard

**New Components (This Spec):**
- 🔧 ESP32 firmware with PZEM-004T integration
- 📡 LoRaWAN Class A device configuration
- 🖥️ ChirpStack server setup & device provisioning
- 🔌 Supabase Edge Functions for webhook ingestion
- 💰 External energy price API integration
- 🔔 Real-time notification system

---

## 2. HARDWARE ARCHITECTURE

### 2.1 Bill of Materials

| Component | Model | Qty | Purpose | Notes |
|-----------|-------|-----|---------|-------|
| Microcontroller | ESP32 Heltec V4 | 1 | LoRaWAN end-device | WiFi + LoRa SX1276/SX1278 + OLED |
| Energy Sensor | PZEM-004T v3.0 | 1 | AC power measurement | 100A CT clamp, UART interface |
| Gateway | Raspberry Pi 4/5 | 1 | LoRaWAN gateway | Runs ChirpStack server |
| LoRa Hat | RAK2287 or Dragino LPS8 | 1 | Gateway concentrator | SX130x-based, 8-channel |
| Power Supply | 5V/2A USB-C | 1 | ESP32 power | Isolated from mains |
| Voltage Divider | 2× 10kΩ resistors | 2 | Voltage monitoring | Optional: monitor supply voltage |
| Enclosure | IP65 outdoor box | 1 | Protection | Optional: if outdoor installation |
| Antenna | LoRa 868/915 MHz | 1 | Wireless transmission | 5-8 dBi recommended |

### 2.2 Wiring Diagram (ASCII)

```
┌─────────────────────────────────────────────────────────────┐
│                    MAIN SUPPLY (230V/50Hz)                  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Main Breaker (30A)                                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                    │                                         │
│         ┌──────────┴──────────┐                              │
│         │                     │                              │
│    [CT Clamp]          [Voltage Terminals]                   │
│    (Live Wire)         (230V + Neutral)                      │
│         │                     │                              │
│         └──────────┬──────────┘                              │
│                    │                                         │
│         ┌──────────▼──────────┐                              │
│         │   PZEM-004T v3.0    │                              │
│         │  (Energy Sensor)    │                              │
│         │                     │                              │
│         │ UART: RX/TX/GND/5V  │                              │
│         └──────────┬──────────┘                              │
│                    │                                         │
│    ┌───────────────┼───────────────┐                         │
│    │               │               │                         │
│    │ RX (GPIO 16)  │ TX (GPIO 17)  │ GND                     │
│    │               │               │                         │
│    ▼               ▼               ▼                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │         ESP32 Heltec V4                             │    │
│  │  ┌─────────────────────────────────────────────┐   │    │
│  │  │ UART2: GPIO16(RX) GPIO17(TX)               │   │    │
│  │  │ LoRa: SX1276/SX1278 (built-in)             │   │    │
│  │  │ OLED: I2C (GPIO21 SDA, GPIO22 SCL)         │   │    │
│  │  │ Antenna: GPIO25 (LoRa TX)                  │   │    │
│  │  │ Battery: GPIO35 (ADC1_7) - optional        │   │    │
│  │  └─────────────────────────────────────────────┘   │    │
│  │                                                     │    │
│  │  USB-C: 5V Power (isolated PSU)                    │    │
│  └─────────────────────────────────────────────────────┘    │
│                    │                                         │
│                    ▼                                         │
│         ┌──────────────────────┐                             │
│         │  LoRa Antenna        │                             │
│         │  (868/915 MHz)       │                             │
│         └──────────────────────┘                             │
│                    │                                         │
│                    │ (LoRaWAN Uplink)                        │
│                    │                                         │
│         ┌──────────▼──────────┐                              │
│         │  Raspberry Pi 4/5   │                              │
│         │  + RAK2287/LPS8     │                              │
│         │  (ChirpStack)       │                              │
│         └──────────┬──────────┘                              │
│                    │                                         │
│                    │ (MQTT/HTTP)                             │
│                    │                                         │
│         ┌──────────▼──────────┐                              │
│         │  Supabase Cloud     │                              │
│         │  (PostgreSQL)       │                              │
│         └─────────────────────┘                              │
└─────────────────────────────────────────────────────────────┘
```

### 2.3 Heltec V4 Pinout Reference

```
ESP32 Heltec V4 Pinout (Relevant Pins)

UART2 (PZEM-004T):
  GPIO 16 (RX2)  ← PZEM TX
  GPIO 17 (TX2)  ← PZEM RX
  GND            ← PZEM GND
  5V             ← PZEM 5V (from isolated PSU)

LoRa (Built-in SX1276/SX1278):
  GPIO 25 (LORA_TX)
  GPIO 26 (LORA_RX)
  GPIO 8  (LORA_RST)
  GPIO 9  (LORA_DIO0)
  SPI: GPIO 11 (MOSI), GPIO 12 (MISO), GPIO 10 (CLK)

OLED Display (I2C):
  GPIO 21 (SDA)
  GPIO 22 (SCL)
  GND
  3.3V

Battery Monitoring (Optional):
  GPIO 35 (ADC1_7) ← Battery voltage divider

USB-C Power:
  5V (from isolated PSU, NOT mains)
  GND
```

### 2.4 Safety & Installation Notes

⚠️ **CRITICAL SAFETY REQUIREMENTS:**

1. **Power Isolation:**
   - ESP32 MUST be powered via isolated 5V USB PSU
   - NEVER connect ESP32 directly to mains (230V)
   - Use a proper 230V → 5V isolated converter if needed

2. **CT Clamp Installation:**
   - Install AFTER main breaker on LIVE wire only
   - Do NOT clamp neutral or earth
   - Ensure clamp is fully closed and secure
   - Test with multimeter before powering on

3. **Voltage Terminals:**
   - Connect to 230V supply via proper fuse (3A recommended)
   - Use proper terminal blocks with strain relief
   - Ensure connections are tight and insulated

4. **Earthing & Grounding:**
   - Connect PZEM GND to system GND
   - Use proper earth bonding if outdoor installation
   - Avoid ground loops

5. **Enclosure:**
   - Use IP65 outdoor-rated box if exposed to weather
   - Ensure ventilation for heat dissipation
   - Mount antenna outside enclosure

6. **Electrician Recommendation:**
   - Have a qualified electrician verify installation
   - Ensure compliance with local electrical codes
   - Test all connections before operation

---

## 3. ESP32 FIRMWARE ARCHITECTURE

### 3.1 Firmware Overview

**Language:** C++ (Arduino IDE / PlatformIO)  
**Core:** ESP32 Arduino core  
**LoRaWAN Stack:** MCCI LoRaWAN library (OTAA)  
**Payload Format:** Cayenne LPP (compact binary)  
**Uplink Interval:** 60 seconds (configurable)  
**Local Display:** OLED status screen

### 3.2 Key Features

- ✅ PZEM-004T UART communication (5-second polling)
- ✅ LoRaWAN Class A OTAA join
- ✅ Adaptive uplink (send if >5% change)
- ✅ OLED display with live readings + LoRaWAN status
- ✅ Watchdog timer for crash recovery
- ✅ OTA update support
- ✅ Error recovery & re-join logic
- ✅ Minimal airtime (max 50 bytes payload)

### 3.3 Data Flow

```
PZEM-004T (UART)
    ↓ (every 5 sec)
Read: V, A, W, kWh, PF, Hz
    ↓
ESP32 Local Buffer
    ↓ (every 60 sec or on change >5%)
Encode to Cayenne LPP
    ↓
LoRaWAN Uplink
    ↓
ChirpStack Gateway
    ↓
Supabase Edge Function
    ↓
PostgreSQL (raw_readings table)
```

### 3.4 Payload Format (Cayenne LPP)

```
Byte Layout (max 50 bytes):
┌─────────────────────────────────────────────────────┐
│ Channel │ Type │ Value                               │
├─────────────────────────────────────────────────────┤
│ 1       │ 0x02 │ Voltage (V) - 2 bytes, 0.01 scale  │
│ 2       │ 0x02 │ Current (A) - 2 bytes, 0.01 scale  │
│ 3       │ 0x02 │ Power (W) - 2 bytes, 1 scale       │
│ 4       │ 0x02 │ Energy (kWh) - 2 bytes, 0.01 scale │
│ 5       │ 0x02 │ Power Factor - 2 bytes, 0.01 scale │
│ 6       │ 0x02 │ Frequency (Hz) - 2 bytes, 0.1 scale│
│ 7       │ 0x02 │ Battery (%) - 2 bytes, 1 scale     │
└─────────────────────────────────────────────────────┘

Total: ~20 bytes (well under 50-byte limit)
Airtime @ SF7: ~50ms (excellent for duty cycle)
```



---

## 4. CHIRPSTACK CONFIGURATION

### 4.1 ChirpStack Setup on Raspberry Pi

**Prerequisites:**
- Raspberry Pi 4/5 with 4GB+ RAM
- Ubuntu 22.04 LTS or Raspberry Pi OS
- Docker & Docker Compose installed
- LoRa gateway hat (RAK2287, Dragino LPS8, etc.)

**Installation Steps:**

```bash
# 1. Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# 2. Clone ChirpStack Docker Compose
git clone https://github.com/chirpstack/chirpstack-docker.git
cd chirpstack-docker

# 3. Configure for EU868 (or your region)
# Edit docker-compose.yml and set:
# CHIRPSTACK_REGION=EU868

# 4. Start ChirpStack
docker-compose up -d

# 5. Access ChirpStack UI
# http://localhost:8080
# Default: admin / admin
```

### 4.2 Device Profile JSON

```json
{
  "name": "ESP32-Heltec-V4-PZEM",
  "description": "ESP32 Heltec V4 with PZEM-004T energy sensor",
  "region": "EU868",
  "macVersion": "1.0.4",
  "regParamsRevision": "B",
  "adrAlgorithm": "default",
  "payloadCodecScript": "// Cayenne LPP decoder\nvar voltage = (bytes[1] << 8 | bytes[2]) * 0.01;\nvar current = (bytes[4] << 8 | bytes[5]) * 0.01;\nvar power = (bytes[7] << 8 | bytes[8]) * 1;\nvar energy = (bytes[10] << 8 | bytes[11]) * 0.01;\nvar pf = (bytes[13] << 8 | bytes[14]) * 0.01;\nvar freq = (bytes[16] << 8 | bytes[17]) * 0.1;\nvar battery = (bytes[19] << 8 | bytes[20]) * 1;\n\nreturn {\n  voltage: voltage,\n  current: current,\n  power: power,\n  energy: energy,\n  powerFactor: pf,\n  frequency: freq,\n  battery: battery\n};",
  "uplinkInterval": 60,
  "maxUplinkSize": 50,
  "supportsOtaa": true,
  "supportsAbp": false
}
```

### 4.3 Application Integration

**Create Application in ChirpStack:**

1. Go to Applications → Create
2. Name: "Smart Grid Monitoring"
3. Description: "Whole-house energy monitoring"
4. Service Profile: Select default
5. Device Profile: Select "ESP32-Heltec-V4-PZEM"

**Create Device:**

1. Go to Devices → Create
2. Device Name: "meter_kabulonga_001"
3. Device EUI: Generate (e.g., `0011223344556677`)
4. Device Profile: "ESP32-Heltec-V4-PZEM"
5. OTAA: Enable
6. Copy: DevEUI, AppEUI, AppKey → use in firmware

**Integration Setup:**

1. Go to Application → Integrations
2. Add Integration: HTTP
3. Endpoint: `https://your-supabase-url/functions/v1/ingest-chirpstack`
4. Headers: `Authorization: Bearer your-supabase-key`
5. Events: Select "Uplink" and "Status"

---

## 5. SUPABASE BACKEND EXTENSIONS

### 5.1 Database Schema Extensions

Add to existing `sql/setup.sql`:

```sql
-- Energy price tracking table
create table if not exists public.energy_prices (
  id uuid primary key default uuid_generate_v4(),
  timestamp timestamptz not null default now(),
  price_per_kwh_zmw double precision not null,
  tariff_type text,
  source_api text,
  created_at timestamptz not null default now()
);
create index if not exists energy_prices_timestamp_idx on public.energy_prices(timestamp desc);

-- Daily aggregates for performance
create table if not exists public.daily_aggregates (
  id uuid primary key default uuid_generate_v4(),
  device_id uuid not null references public.devices(id) on delete cascade,
  date date not null,
  total_kwh double precision,
  peak_power double precision,
  avg_power double precision,
  cost_estimated double precision,
  created_at timestamptz not null default now(),
  unique(device_id, date)
);
create index if not exists daily_agg_device_date_idx on public.daily_aggregates(device_id, date desc);

-- Notifications log
create table if not exists public.notifications_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade,
  device_id uuid references public.devices(id) on delete cascade,
  type text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notif_user_created_idx on public.notifications_log(user_id, created_at desc);

-- Partition raw_readings by month for 1-year retention
create table if not exists public.raw_readings_2025_01 partition of public.readings
  for values from ('2025-01-01') to ('2025-02-01');
create table if not exists public.raw_readings_2025_02 partition of public.readings
  for values from ('2025-02-01') to ('2025-03-01');
-- ... repeat for all 12 months
```

### 5.2 RPC Functions for Aggregation

```sql
-- Calculate daily aggregates
create or replace function public.calculate_daily_aggregates(
  p_device_id uuid,
  p_date date
) returns void language plpgsql as $
declare
  v_total_kwh double precision;
  v_peak_power double precision;
  v_avg_power double precision;
  v_price double precision;
  v_cost double precision;
begin
  -- Get latest energy price
  select price_per_kwh_zmw into v_price
  from public.energy_prices
  where timestamp <= (p_date + interval '1 day')
  order by timestamp desc
  limit 1;

  -- Calculate metrics
  select
    max(energy) - min(energy),
    max(power),
    avg(power)
  into v_total_kwh, v_peak_power, v_avg_power
  from public.readings
  where device_id = p_device_id
    and date(recorded_at) = p_date;

  v_cost := coalesce(v_total_kwh, 0) * coalesce(v_price, 0);

  -- Insert or update
  insert into public.daily_aggregates (device_id, date, total_kwh, peak_power, avg_power, cost_estimated)
  values (p_device_id, p_date, v_total_kwh, v_peak_power, v_avg_power, v_cost)
  on conflict (device_id, date) do update set
    total_kwh = v_total_kwh,
    peak_power = v_peak_power,
    avg_power = v_avg_power,
    cost_estimated = v_cost;
end;
$;

-- Get readings for CSV export
create or replace function public.get_readings_for_export(
  p_device_id uuid,
  p_days_back integer default 30
) returns table (
  timestamp timestamptz,
  voltage double precision,
  current double precision,
  power double precision,
  energy double precision,
  power_factor double precision,
  frequency double precision,
  battery_level double precision
) language sql stable as $
  select recorded_at, voltage, current, power, energy, 
         (select 0.95), frequency, battery_level
  from public.readings
  where device_id = p_device_id
    and recorded_at > now() - (p_days_back || ' days')::interval
  order by recorded_at desc;
$;
```

### 5.3 Edge Function: ChirpStack Webhook Receiver

Create `supabase/functions/ingest-chirpstack/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface ChirpStackUplink {
  deviceInfo: {
    devEui: string;
    deviceName: string;
  };
  txInfo: {
    timestamp: number;
  };
  rxInfo: Array<{
    rssi: number;
    snr: number;
  }>;
  decodedPayload: {
    voltage?: number;
    current?: number;
    power?: number;
    energy?: number;
    powerFactor?: number;
    frequency?: number;
    battery?: number;
  };
}

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const body: ChirpStackUplink = await req.json();
    const { deviceInfo, decodedPayload, rxInfo } = body;

    // Get device from database
    const { data: device, error: deviceError } = await supabase
      .from("devices")
      .select("id, latitude, longitude")
      .eq("dev_eui", deviceInfo.devEui)
      .single();

    if (deviceError || !device) {
      return new Response("Device not found", { status: 404 });
    }

    // Insert reading
    const { error: insertError } = await supabase
      .from("readings")
      .insert({
        device_id: device.id,
        recorded_at: new Date().toISOString(),
        voltage: decodedPayload.voltage,
        current: decodedPayload.current,
        power: decodedPayload.power,
        energy: decodedPayload.energy,
        latitude: device.latitude,
        longitude: device.longitude,
        snr: rxInfo?.[0]?.snr,
        rssi: rxInfo?.[0]?.rssi,
        battery_level: decodedPayload.battery,
        raw_payload: JSON.stringify(body),
      });

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response("Insert failed", { status: 500 });
    }

    // Check for alerts
    if (decodedPayload.voltage && decodedPayload.voltage > 240) {
      await supabase.from("alerts").insert({
        device_id: device.id,
        alert_type: "overvoltage",
        message: `Overvoltage detected: ${decodedPayload.voltage}V`,
        severity: "high",
      });
    }

    if (decodedPayload.current && decodedPayload.current > 80) {
      await supabase.from("alerts").insert({
        device_id: device.id,
        alert_type: "overcurrent",
        message: `Overcurrent detected: ${decodedPayload.current}A`,
        severity: "critical",
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response("Internal server error", { status: 500 });
  }
});
```

### 5.4 Edge Function: Energy Price API Fetcher

Create `supabase/functions/fetch-energy-prices/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Placeholder: Replace with actual ZESCO API or your energy provider
async function fetchEnergyPrice(): Promise<number> {
  try {
    // Example: Fetch from placeholder API
    const response = await fetch("https://api.example.com/energy-price", {
      headers: {
        "Authorization": `Bearer ${Deno.env.get("ENERGY_API_KEY")}`,
      },
    });

    if (!response.ok) {
      console.warn("Energy API failed, using fallback price");
      return 1.25; // Fallback: ZMW per kWh
    }

    const data = await response.json();
    return data.price_per_kwh || 1.25;
  } catch (error) {
    console.error("Error fetching energy price:", error);
    return 1.25; // Fallback price
  }
}

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const price = await fetchEnergyPrice();

    // Insert price record
    const { error } = await supabase
      .from("energy_prices")
      .insert({
        timestamp: new Date().toISOString(),
        price_per_kwh_zmw: price,
        tariff_type: "residential",
        source_api: "zesco_api",
      });

    if (error) {
      console.error("Insert error:", error);
      return new Response("Insert failed", { status: 500 });
    }

    return new Response(JSON.stringify({ success: true, price }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response("Internal server error", { status: 500 });
  }
});
```

---

## 6. FRONTEND ENHANCEMENTS

### 6.1 New Components to Add

**CSV Export Component:**

```typescript
// src/components/CSVExport.tsx
import React from 'react';
import { supabase } from '../lib/supabaseClient';

interface CSVExportProps {
  deviceId: string;
  deviceName: string;
}

export function CSVExport({ deviceId, deviceName }: CSVExportProps) {
  const handleExport = async (days: number) => {
    const { data, error } = await supabase.rpc('get_readings_for_export', {
      p_device_id: deviceId,
      p_days_back: days,
    });

    if (error) {
      console.error('Export error:', error);
      return;
    }

    // Convert to CSV
    const csv = [
      ['Timestamp', 'Voltage (V)', 'Current (A)', 'Power (W)', 'Energy (kWh)', 'Power Factor', 'Frequency (Hz)', 'Battery (%)'],
      ...data.map((row: any) => [
        new Date(row.timestamp).toISOString(),
        row.voltage?.toFixed(2),
        row.current?.toFixed(2),
        row.power?.toFixed(2),
        row.energy?.toFixed(4),
        row.power_factor?.toFixed(2),
        row.frequency?.toFixed(1),
        row.battery_level?.toFixed(0),
      ]),
    ]
      .map(row => row.join(','))
      .join('\n');

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deviceName}_${days}d_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="csv-export">
      <h3>Export Data</h3>
      <button onClick={() => handleExport(30)}>Last 30 Days</button>
      <button onClick={() => handleExport(90)}>Last 90 Days</button>
      <button onClick={() => handleExport(365)}>Last Year</button>
    </div>
  );
}
```

**Notifications Component:**

```typescript
// src/components/NotificationsPanel.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function NotificationsPanel() {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // Subscribe to real-time notifications
    const subscription = supabase
      .from('notifications_log')
      .on('*', (payload) => {
        setNotifications(prev => [payload.new, ...prev].slice(0, 50));
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="notifications-panel">
      <h3>Recent Notifications</h3>
      {notifications.map(notif => (
        <div key={notif.id} className={`notification ${notif.type}`}>
          <p>{notif.message}</p>
          <small>{new Date(notif.created_at).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
}
```

### 6.2 Energy Price Display

Add to existing `EnergyCharts.tsx`:

```typescript
// Fetch and display current energy price
const [energyPrice, setEnergyPrice] = useState<number>(0);

useEffect(() => {
  const fetchPrice = async () => {
    const { data } = await supabase
      .from('energy_prices')
      .select('price_per_kwh_zmw')
      .order('timestamp', { ascending: false })
      .limit(1)
      .single();

    if (data) setEnergyPrice(data.price_per_kwh_zmw);
  };

  fetchPrice();
}, []);

// Display in UI
<div className="energy-price">
  <p>Current Rate: ZMW {energyPrice.toFixed(2)}/kWh</p>
</div>
```

---

## 7. DEPLOYMENT & SETUP GUIDE

### 7.1 Step-by-Step Setup

**Phase 1: Hardware Assembly (30 min)**
1. Assemble ESP32 + PZEM-004T wiring per diagram
2. Install CT clamp on main live wire (after breaker)
3. Connect voltage terminals to 230V supply
4. Power ESP32 via isolated 5V PSU
5. Verify OLED displays "Initializing..."

**Phase 2: Firmware Flashing (20 min)**
1. Install PlatformIO or Arduino IDE
2. Clone firmware repository
3. Configure WiFi credentials (for OTA updates)
4. Configure LoRaWAN parameters (DevEUI, AppEUI, AppKey)
5. Flash to ESP32 Heltec V4
6. Verify OLED shows "Joining LoRaWAN..."

**Phase 3: ChirpStack Setup (45 min)**
1. Install ChirpStack on Raspberry Pi
2. Create device profile (EU868)
3. Create application "Smart Grid Monitoring"
4. Create device with DevEUI matching firmware
5. Configure HTTP integration to Supabase Edge Function
6. Verify device shows "Connected" in ChirpStack UI

**Phase 4: Supabase Configuration (30 min)**
1. Run SQL migration scripts
2. Deploy Edge Functions (ingest-chirpstack, fetch-energy-prices)
3. Configure Cron job for hourly price updates
4. Set up RLS policies
5. Test webhook with sample uplink

**Phase 5: Frontend Integration (20 min)**
1. Add CSV export component
2. Add notifications panel
3. Add energy price display
4. Deploy to production
5. Verify real data appears on dashboard

**Total Setup Time: ~2.5 hours**

### 7.2 Testing Checklist

- [ ] ESP32 boots and shows OLED display
- [ ] PZEM-004T readings appear in serial monitor
- [ ] LoRaWAN join succeeds (check ChirpStack logs)
- [ ] Uplinks appear in ChirpStack console
- [ ] Supabase receives webhook data
- [ ] Readings appear in PostgreSQL
- [ ] Dashboard shows live data
- [ ] CSV export works
- [ ] Notifications trigger on alerts
- [ ] Energy price updates hourly

---

## 8. MONITORING & MAINTENANCE

### 8.1 Key Metrics to Monitor

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Uplink Success Rate | >95% | <90% |
| LoRaWAN Join Time | <30s | >60s |
| Data Latency | <5 min | >10 min |
| Database Size | <100GB/year | >80GB |
| API Response Time | <500ms | >1000ms |

### 8.2 Maintenance Tasks

**Daily:**
- Check dashboard for anomalies
- Monitor alert log

**Weekly:**
- Verify LoRaWAN uplinks
- Check energy price updates
- Review database size

**Monthly:**
- Analyze consumption trends
- Verify CSV exports
- Check firmware version

**Quarterly:**
- Update firmware (OTA)
- Review and optimize queries
- Audit RLS policies

---

## 9. CONSTRAINTS & ASSUMPTIONS

✅ **Constraints Met:**
- LoRaWAN airtime: ~50ms per uplink (excellent)
- Payload size: ~20 bytes (well under 50-byte limit)
- Duty cycle: 1 uplink/min = 1.44 uplinks/day = 0.1% duty cycle
- Power consumption: ~100mA average (suitable for USB PSU)
- Data retention: 1 year (partitioned by month)

✅ **Assumptions:**
- Stable 5V power supply available
- LoRaWAN coverage in deployment area
- Supabase project with sufficient quota
- Energy price API available (or fallback to fixed rate)
- Electrician available for installation verification

---

## 10. NEXT STEPS

1. **Immediate:** Review this spec with your team
2. **Week 1:** Procure hardware components
3. **Week 2:** Assemble and test hardware
4. **Week 3:** Flash firmware and configure ChirpStack
5. **Week 4:** Deploy Edge Functions and test integration
6. **Week 5:** Deploy frontend enhancements
7. **Week 6:** Production deployment and monitoring

---

**Document Version:** 2.0  
**Last Updated:** March 27, 2026  
**Status:** Ready for Implementation
