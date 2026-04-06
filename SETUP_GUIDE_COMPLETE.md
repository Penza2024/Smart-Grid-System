# Complete Setup Guide - Energy Monitoring System
## Building on Existing Smart Grid Infrastructure

**Date:** March 27, 2026  
**Status:** Ready for Implementation  
**Estimated Time:** 2.5-3 hours total

---

## OVERVIEW

This guide extends your existing React + Supabase Smart Grid System with:
- ESP32 Heltec V4 hardware with PZEM-004T energy sensor
- LoRaWAN connectivity via ChirpStack
- Real-time data ingestion to Supabase
- Energy price API integration
- CSV export and notifications

**What You Already Have:**
✅ React dashboard with Leaflet map  
✅ Supabase PostgreSQL backend  
✅ 8 Lusaka neighborhoods configured  
✅ 5,376+ test readings  
✅ Energy consumption charts  

**What You're Adding:**
🔧 Hardware layer (ESP32 + PZEM-004T)  
📡 LoRaWAN layer (ChirpStack)  
🔌 Data ingestion (Edge Functions)  
💰 Energy pricing (API integration)  
🔔 Notifications (Real-time alerts)  

---

## PHASE 1: HARDWARE ASSEMBLY (30 minutes)

### Step 1.1: Gather Components

Verify you have all items from the Bill of Materials:
- [ ] ESP32 Heltec V4
- [ ] PZEM-004T v3.0 (100A CT clamp)
- [ ] Raspberry Pi 4/5
- [ ] LoRa gateway hat (RAK2287 or Dragino LPS8)
- [ ] 5V isolated USB PSU
- [ ] LoRa antenna (868/915 MHz)
- [ ] Jumper wires, terminal blocks
- [ ] IP65 enclosure (optional)

### Step 1.2: Wiring

**PZEM-004T to ESP32:**

```
PZEM-004T          ESP32 Heltec V4
─────────────────────────────────
RX (pin 2)    →    GPIO 16 (RX2)
TX (pin 1)    →    GPIO 17 (TX2)
GND (pin 3)   →    GND
5V (pin 4)    →    5V (from isolated PSU)
```

**Main Supply Connection:**

```
230V/50Hz Main Supply
        │
    [Main Breaker]
        │
    ┌───┴───┐
    │       │
[CT Clamp] [Voltage Terminals]
    │       │
    └───┬───┘
        │
    [PZEM-004T]
        │
    [ESP32 UART2]
```

⚠️ **CRITICAL SAFETY:**
- CT clamp MUST be on LIVE wire AFTER main breaker
- NEVER connect ESP32 directly to mains
- Use isolated 5V PSU only
- Have electrician verify installation

### Step 1.3: Verify Connections

1. Power on ESP32 via USB
2. Check OLED displays "Initializing..."
3. Verify PZEM-004T LED blinks (indicates power)
4. Check serial monitor for PZEM readings

```bash
# Monitor serial output
screen /dev/ttyUSB0 115200
# or
minicom -D /dev/ttyUSB0 -b 115200
```

Expected output:
```
=== ESP32 Energy Monitor ===
Initializing...
PZEM: V=230.5 V, I=2.34 A, P=540 W, E=0.123 kWh
```

---

## PHASE 2: FIRMWARE FLASHING (20 minutes)

### Step 2.1: Install PlatformIO

```bash
# Install VS Code extension or CLI
pip install platformio

# Verify installation
pio --version
```

### Step 2.2: Configure Firmware

Edit `firmware/esp32_energy_monitor.ino`:

```cpp
// Line 30-32: Update with your ChirpStack credentials
#define LORAWAN_DEVEUI_HEX "YOUR_DEV_EUI_HERE"
#define LORAWAN_APPEUI_HEX "YOUR_APP_EUI_HERE"
#define LORAWAN_APPKEY_HEX "YOUR_APP_KEY_HERE"
```

Get these from ChirpStack console (see Phase 3).

### Step 2.3: Flash Firmware

```bash
cd firmware

# Build
pio run -e heltec_wifi_lora_32_v3

# Upload
pio run -e heltec_wifi_lora_32_v3 -t upload

# Monitor
pio device monitor -e heltec_wifi_lora_32_v3 -b 115200
```

Expected output:
```
Initializing LoRaWAN...
LoRaWAN joined successfully
Uplink sent: 20 bytes
```

---

## PHASE 3: CHIRPSTACK SETUP (45 minutes)

### Step 3.1: Install ChirpStack on Raspberry Pi

```bash
# SSH into Raspberry Pi
ssh pi@raspberrypi.local

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Clone ChirpStack Docker Compose
git clone https://github.com/chirpstack/chirpstack-docker.git
cd chirpstack-docker

# Start ChirpStack
docker-compose up -d

# Verify running
docker-compose ps
```

### Step 3.2: Access ChirpStack UI

1. Open browser: `http://raspberrypi.local:8080`
2. Login: `admin` / `admin`
3. Change password immediately

### Step 3.3: Create Device Profile

1. Go to **Device Profiles** → **Create**
2. Name: `ESP32-Heltec-V4-PZEM`
3. Region: `EU868` (or your region)
4. Upload JSON from `chirpstack/device_profile_esp32_pzem.json`
5. Save

### Step 3.4: Create Application

1. Go to **Applications** → **Create**
2. Name: `Smart Grid Monitoring`
3. Service Profile: Select default
4. Save

### Step 3.5: Create Device

1. Go to **Devices** → **Create**
2. Device Name: `meter_kabulonga_001`
3. Device EUI: Generate (e.g., `0011223344556677`)
4. Device Profile: `ESP32-Heltec-V4-PZEM`
5. OTAA: Enable
6. Save

### Step 3.6: Copy Device Credentials

1. Click on device
2. Copy:
   - **Device EUI** → `LORAWAN_DEVEUI_HEX`
   - **App EUI** → `LORAWAN_APPEUI_HEX`
   - **App Key** → `LORAWAN_APPKEY_HEX`
3. Update firmware and re-flash

### Step 3.7: Configure Integration

1. Go to **Application** → **Integrations**
2. Add Integration: **HTTP**
3. Endpoint: `https://your-supabase-url/functions/v1/ingest-chirpstack`
4. Headers: `Authorization: Bearer your-supabase-key`
5. Events: Select "Uplink" and "Status"
6. Save

### Step 3.8: Verify Device Connection

1. Check **Devices** → Device status should show "Connected"
2. Check **Live LoRaWAN Frames** for uplinks
3. Verify payload decoding shows voltage, current, power, etc.

---

## PHASE 4: SUPABASE CONFIGURATION (30 minutes)

### Step 4.1: Run SQL Migration

1. Go to Supabase console
2. SQL Editor → New Query
3. Copy contents of `sql/energy_monitoring_extensions.sql`
4. Run query
5. Verify tables created:
   - `energy_prices`
   - `daily_aggregates`
   - `notifications_log`

### Step 4.2: Deploy Edge Functions

**Function 1: ChirpStack Webhook Receiver**

```bash
# Create function directory
mkdir -p supabase/functions/ingest-chirpstack

# Copy function code
cp supabase/functions/ingest-chirpstack/index.ts supabase/functions/ingest-chirpstack/

# Deploy
supabase functions deploy ingest-chirpstack
```

**Function 2: Energy Price Fetcher**

```bash
# Create function directory
mkdir -p supabase/functions/fetch-energy-prices

# Copy function code
cp supabase/functions/fetch-energy-prices/index.ts supabase/functions/fetch-energy-prices/

# Deploy
supabase functions deploy fetch-energy-prices
```

### Step 4.3: Set Up Cron Job

1. Go to Supabase console
2. Database → Cron Jobs
3. Create new cron job:
   - Name: `fetch_energy_prices`
   - Function: `fetch-energy-prices`
   - Schedule: `0 * * * *` (every hour)
   - Enable: Yes

### Step 4.4: Test Data Ingestion

Send test uplink from ChirpStack:

```bash
# Using curl
curl -X POST http://localhost:8080/api/devices/meter_kabulonga_001/queue \
  -H "Content-Type: application/json" \
  -d '{
    "fPort": 10,
    "data": {
      "voltage": 230,
      "current": 10,
      "power": 2300,
      "energy": 0.15,
      "battery": 95
    }
  }'
```

Verify in Supabase:
```sql
SELECT COUNT(*) FROM readings;  -- Should increase
SELECT * FROM energy_prices;    -- Should have entries
```

---

## PHASE 5: FRONTEND ENHANCEMENTS (20 minutes)

### Step 5.1: Add CSV Export Component

Create `src/components/CSVExport.tsx`:

```typescript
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
      ['Timestamp', 'Voltage (V)', 'Current (A)', 'Power (W)', 'Energy (kWh)'],
      ...data.map((row: any) => [
        new Date(row.timestamp).toISOString(),
        row.voltage?.toFixed(2),
        row.current?.toFixed(2),
        row.power?.toFixed(2),
        row.energy?.toFixed(4),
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

### Step 5.2: Add Notifications Component

Create `src/components/NotificationsPanel.tsx`:

```typescript
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function NotificationsPanel() {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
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

### Step 5.3: Add Energy Price Display

Update `src/components/EnergyCharts.tsx`:

```typescript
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

// In JSX:
<div className="energy-price">
  <p>Current Rate: ZMW {energyPrice.toFixed(2)}/kWh</p>
</div>
```

### Step 5.4: Deploy Frontend

```bash
npm run build
npm run preview

# Or deploy to production
# (Vercel, Netlify, etc.)
```

---

## PHASE 6: TESTING & VERIFICATION (30 minutes)

### Test Checklist

- [ ] **Hardware:**
  - [ ] ESP32 boots successfully
  - [ ] OLED displays readings
  - [ ] PZEM-004T shows realistic values
  - [ ] Serial monitor shows no errors

- [ ] **LoRaWAN:**
  - [ ] Device joins ChirpStack
  - [ ] Uplinks appear in ChirpStack console
  - [ ] Payload decodes correctly
  - [ ] Signal quality (SNR/RSSI) is good

- [ ] **Backend:**
  - [ ] Readings appear in PostgreSQL
  - [ ] Edge Function processes webhooks
  - [ ] Energy prices update hourly
  - [ ] Alerts trigger on thresholds

- [ ] **Frontend:**
  - [ ] Dashboard shows live data
  - [ ] Charts display readings
  - [ ] CSV export works
  - [ ] Notifications appear
  - [ ] Energy price displays

### Troubleshooting

**Problem: ESP32 won't boot**
- Check USB power supply (5V, 2A minimum)
- Verify UART connections
- Check serial monitor for errors

**Problem: LoRaWAN join fails**
- Verify DevEUI, AppEUI, AppKey are correct
- Check ChirpStack is running
- Verify antenna is connected
- Check signal strength (RSSI > -120 dBm)

**Problem: Data not appearing in Supabase**
- Check Edge Function logs
- Verify webhook URL is correct
- Check RLS policies allow inserts
- Verify device_id matches

**Problem: Dashboard shows no data**
- Refresh browser (Ctrl+Shift+Delete)
- Check browser console for errors
- Verify readings table has data
- Check RLS policies for SELECT

---

## PHASE 7: PRODUCTION DEPLOYMENT (30 minutes)

### Step 7.1: Security Hardening

1. **Change ChirpStack password:**
   ```bash
   docker-compose exec chirpstack-app-server \
     chirpstack-app-server change-password admin
   ```

2. **Enable HTTPS for ChirpStack:**
   - Configure reverse proxy (nginx)
   - Install SSL certificate (Let's Encrypt)

3. **Secure Supabase:**
   - Enable RLS on all tables
   - Restrict API keys
   - Enable 2FA for admin accounts

4. **Firmware Security:**
   - Enable OTA update signing
   - Implement watchdog timer
   - Add error recovery

### Step 7.2: Monitoring Setup

1. **ChirpStack Monitoring:**
   - Monitor device uplink success rate
   - Alert on join failures
   - Track gateway health

2. **Supabase Monitoring:**
   - Monitor database size
   - Track API response times
   - Alert on RLS policy violations

3. **Application Monitoring:**
   - Monitor dashboard performance
   - Track user engagement
   - Alert on data anomalies

### Step 7.3: Backup & Recovery

1. **Database Backups:**
   ```bash
   # Supabase automatic backups (enabled by default)
   # Manual backup:
   pg_dump -h db.supabase.co -U postgres > backup.sql
   ```

2. **Firmware Backups:**
   - Store firmware binaries
   - Keep version history
   - Document OTA update process

3. **Configuration Backups:**
   - Export ChirpStack device profiles
   - Backup Supabase Edge Functions
   - Document all credentials (securely)

---

## QUICK REFERENCE

### Common Commands

```bash
# Monitor ESP32 serial output
pio device monitor -b 115200

# Check ChirpStack logs
docker-compose logs -f chirpstack

# Query Supabase
psql -h db.supabase.co -U postgres -d postgres

# Deploy Edge Function
supabase functions deploy ingest-chirpstack

# Test webhook
curl -X POST http://localhost:8080/api/devices/meter_kabulonga_001/queue \
  -H "Content-Type: application/json" \
  -d '{"fPort": 10, "data": {"voltage": 230, "current": 10}}'
```

### Key Files

| File | Purpose |
|------|---------|
| `firmware/esp32_energy_monitor.ino` | ESP32 firmware |
| `firmware/platformio.ini` | Build configuration |
| `chirpstack/device_profile_esp32_pzem.json` | ChirpStack device profile |
| `sql/energy_monitoring_extensions.sql` | Database schema |
| `supabase/functions/ingest-chirpstack/index.ts` | Webhook receiver |
| `supabase/functions/fetch-energy-prices/index.ts` | Price fetcher |
| `src/components/CSVExport.tsx` | CSV export component |
| `src/components/NotificationsPanel.tsx` | Notifications component |

### Support Resources

- **ESP32 Heltec V4:** https://github.com/HelTecAutomation/Heltec_ESP32
- **PZEM-004T:** https://github.com/mandulaj/PZEM-004T-v30
- **ChirpStack:** https://www.chirpstack.io/
- **Supabase:** https://supabase.com/docs
- **LoRaWAN:** https://lora-alliance.org/

---

## NEXT STEPS

1. ✅ Review this guide with your team
2. ✅ Procure hardware components
3. ✅ Assemble and test hardware (Phase 1)
4. ✅ Flash firmware (Phase 2)
5. ✅ Set up ChirpStack (Phase 3)
6. ✅ Configure Supabase (Phase 4)
7. ✅ Deploy frontend (Phase 5)
8. ✅ Test and verify (Phase 6)
9. ✅ Deploy to production (Phase 7)

**Total Time: 2.5-3 hours**

---

**Document Version:** 1.0  
**Last Updated:** March 27, 2026  
**Status:** Ready for Implementation
