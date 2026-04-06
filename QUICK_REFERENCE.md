# Quick Reference Card
## Energy Monitoring System - Phase 2

**Print this page for quick access during implementation**

---

## HARDWARE PINOUT

### ESP32 Heltec V4 → PZEM-004T

```
PZEM-004T          ESP32 Heltec V4
─────────────────────────────────
RX (pin 2)    →    GPIO 16 (RX2)
TX (pin 1)    →    GPIO 17 (TX2)
GND (pin 3)   →    GND
5V (pin 4)    →    5V (isolated PSU)
```

### Main Supply Connection

```
230V/50Hz
    │
[Main Breaker]
    │
    ├─ [CT Clamp] → PZEM RX
    └─ [Voltage] → PZEM TX
    │
[PZEM-004T]
    │
[ESP32 UART2]
```

---

## FIRMWARE CONFIGURATION

### Edit `firmware/esp32_energy_monitor.ino`

```cpp
// Line 30-32: ChirpStack credentials
#define LORAWAN_DEVEUI_HEX "YOUR_DEV_EUI"
#define LORAWAN_APPEUI_HEX "YOUR_APP_EUI"
#define LORAWAN_APPKEY_HEX "YOUR_APP_KEY"

// Line 34: Region
#define LORAWAN_REGION LORAMAC_REGION_EU868

// Line 37: Uplink interval (seconds)
#define UPLINK_INTERVAL 60
```

### Flash Firmware

```bash
cd firmware
pio run -e heltec_wifi_lora_32_v3 -t upload
pio device monitor -b 115200
```

---

## CHIRPSTACK SETUP

### Access ChirpStack

```
URL: http://raspberrypi.local:8080
Username: admin
Password: admin (change immediately!)
```

### Create Device Profile

1. Device Profiles → Create
2. Name: `ESP32-Heltec-V4-PZEM`
3. Region: `EU868`
4. Upload: `chirpstack/device_profile_esp32_pzem.json`

### Create Application

1. Applications → Create
2. Name: `Smart Grid Monitoring`
3. Service Profile: default

### Create Device

1. Devices → Create
2. Device Name: `meter_kabulonga_001`
3. Device EUI: Generate
4. Device Profile: `ESP32-Heltec-V4-PZEM`
5. OTAA: Enable

### Configure Integration

1. Application → Integrations
2. Add: HTTP
3. Endpoint: `https://your-supabase-url/functions/v1/ingest-chirpstack`
4. Headers: `Authorization: Bearer your-supabase-key`
5. Events: Uplink, Status

---

## SUPABASE SETUP

### Run SQL Migration

```sql
-- Copy contents of sql/energy_monitoring_extensions.sql
-- Paste in Supabase SQL Editor
-- Run
```

### Deploy Edge Functions

```bash
# Function 1: Webhook Receiver
supabase functions deploy ingest-chirpstack

# Function 2: Price Fetcher
supabase functions deploy fetch-energy-prices
```

### Set Up Cron Job

1. Database → Cron Jobs
2. Create:
   - Name: `fetch_energy_prices`
   - Function: `fetch-energy-prices`
   - Schedule: `0 * * * *` (hourly)

### Verify Data

```sql
SELECT COUNT(*) FROM readings;
SELECT * FROM energy_prices;
SELECT * FROM daily_aggregates;
```

---

## FRONTEND COMPONENTS

### Add CSV Export

```bash
# Create file
touch src/components/CSVExport.tsx

# Copy code from SETUP_GUIDE_COMPLETE.md
```

### Add Notifications

```bash
# Create file
touch src/components/NotificationsPanel.tsx

# Copy code from SETUP_GUIDE_COMPLETE.md
```

### Add Energy Price Display

```bash
# Edit existing file
src/components/EnergyCharts.tsx

# Add code from SETUP_GUIDE_COMPLETE.md
```

---

## TESTING CHECKLIST

### Hardware
- [ ] ESP32 boots (OLED shows "Initializing...")
- [ ] PZEM-004T LED blinks
- [ ] Serial monitor shows readings
- [ ] OLED displays voltage, current, power

### LoRaWAN
- [ ] Device joins ChirpStack
- [ ] Uplinks appear in ChirpStack console
- [ ] Payload decodes correctly
- [ ] Signal quality good (SNR > -10 dB)

### Backend
- [ ] Readings in PostgreSQL
- [ ] Edge Function processes webhooks
- [ ] Energy prices update hourly
- [ ] Alerts trigger on thresholds

### Frontend
- [ ] Dashboard shows live data
- [ ] Charts display readings
- [ ] CSV export works
- [ ] Notifications appear
- [ ] Energy price displays

---

## TROUBLESHOOTING

### ESP32 Won't Boot
```
Check:
1. USB power supply (5V, 2A minimum)
2. UART connections
3. Serial monitor for errors
```

### LoRaWAN Join Fails
```
Check:
1. DevEUI, AppEUI, AppKey correct
2. ChirpStack running
3. Antenna connected
4. Signal strength (RSSI > -120 dBm)
```

### Data Not in Supabase
```
Check:
1. Edge Function logs
2. Webhook URL correct
3. RLS policies allow inserts
4. device_id matches
```

### Dashboard Shows No Data
```
Check:
1. Refresh browser (Ctrl+Shift+Delete)
2. Browser console for errors
3. Readings table has data
4. RLS policies for SELECT
```

---

## COMMON COMMANDS

### Monitor Serial Output
```bash
pio device monitor -b 115200
# or
screen /dev/ttyUSB0 115200
# or
minicom -D /dev/ttyUSB0 -b 115200
```

### Check ChirpStack Logs
```bash
docker-compose logs -f chirpstack
```

### Query Supabase
```bash
psql -h db.supabase.co -U postgres -d postgres
```

### Deploy Edge Function
```bash
supabase functions deploy ingest-chirpstack
```

### Test Webhook
```bash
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

---

## KEY FILES

| File | Purpose |
|------|---------|
| `firmware/esp32_energy_monitor.ino` | ESP32 firmware |
| `firmware/platformio.ini` | Build config |
| `chirpstack/device_profile_esp32_pzem.json` | Device profile |
| `sql/energy_monitoring_extensions.sql` | Database schema |
| `supabase/functions/ingest-chirpstack/index.ts` | Webhook receiver |
| `supabase/functions/fetch-energy-prices/index.ts` | Price fetcher |
| `src/components/CSVExport.tsx` | CSV export |
| `src/components/NotificationsPanel.tsx` | Notifications |

---

## IMPORTANT CREDENTIALS

### ChirpStack
- URL: `http://raspberrypi.local:8080`
- Username: `admin`
- Password: `[CHANGE IMMEDIATELY]`

### Supabase
- Project URL: `https://[project].supabase.co`
- Anon Key: `[from Settings → API]`
- Service Role Key: `[from Settings → API]`

### LoRaWAN Device
- DevEUI: `[from ChirpStack]`
- AppEUI: `[from ChirpStack]`
- AppKey: `[from ChirpStack]`

⚠️ **NEVER commit credentials to Git!**

---

## PAYLOAD FORMAT (Cayenne LPP)

```
Channel │ Type │ Value
────────┼──────┼─────────────────────
1       │ 0x02 │ Voltage (V) × 100
2       │ 0x02 │ Current (A) × 100
3       │ 0x02 │ Power (W) × 1
4       │ 0x02 │ Energy (kWh) × 100
5       │ 0x02 │ Power Factor × 100
6       │ 0x02 │ Frequency (Hz) × 10
7       │ 0x02 │ Battery (%) × 1

Total: ~20 bytes
Airtime @ SF7: ~50ms
```

---

## PERFORMANCE TARGETS

| Metric | Target |
|--------|--------|
| Uplink Success Rate | >95% |
| Data Latency | <5 min |
| Dashboard Load Time | <2s |
| API Response Time | <500ms |
| System Uptime | >99.5% |

---

## SUPPORT LINKS

- **ESP32 Heltec V4:** https://github.com/HelTecAutomation/Heltec_ESP32
- **PZEM-004T:** https://github.com/mandulaj/PZEM-004T-v30
- **ChirpStack:** https://www.chirpstack.io/
- **Supabase:** https://supabase.com/docs
- **LoRaWAN:** https://lora-alliance.org/

---

## TIMELINE

| Phase | Task | Time | Status |
|-------|------|------|--------|
| 1 | Hardware Assembly | 30 min | Ready |
| 2 | Firmware Flashing | 20 min | Ready |
| 3 | ChirpStack Setup | 45 min | Ready |
| 4 | Supabase Config | 30 min | Ready |
| 5 | Frontend Enhancements | 20 min | Ready |
| 6 | Testing & Verification | 30 min | Ready |
| 7 | Production Deployment | 30 min | Ready |
| **TOTAL** | | **2.5-3 hours** | **Ready** |

---

**Last Updated:** March 27, 2026  
**Version:** 1.0  
**Status:** Ready for Implementation
