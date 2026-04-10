# ESP32 to Consumer App Live Data Linking Guide

## Overview

This guide explains how to link your ESP32 firmware with the consumer app to fetch live energy data in real-time. The system supports multiple ESP32 devices per user with secure API key authentication.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    LINKED ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ESP32 (HTTP Server)                                        │
│  ├─ /api/live (API key auth) ──────┐                        │
│  ├─ /api/status (API key auth)     │                        │
│  ├─ /api/config (API key auth)     │                        │
│  └─ /api/history/* (API key auth)  │                        │
│                                    │                        │
│                                    ▼                        │
│                    Consumer App (React)                     │
│                    ├─ esp32Service.ts (multi-device)        │
│                    │  └─ Polls /api/live with API key       │
│                    ├─ deviceService.ts (registry)           │
│                    │  └─ Manages device pairing             │
│                    ├─ LiveDataPanelV2.tsx                   │
│                    │  └─ Displays live readings             │
│                    └─ DevicePairing.tsx                     │
│                       └─ Device discovery & pairing         │
│                                    │                        │
│                                    ▼                        │
│                    Supabase PostgreSQL                      │
│                    ├─ esp32_devices (registry)              │
│                    ├─ device_health (metrics)               │
│                    ├─ raw_readings (LoRaWAN)                │
│                    └─ daily_aggregates                      │
│                                                              │
│  FEATURES:                                                   │
│  ✅ Multi-device support                                     │
│  ✅ API key authentication                                   │
│  ✅ Device discovery                                         │
│  ✅ Error handling & fallback                                │
│  ✅ Health monitoring                                        │
│  ✅ Secure pairing flow                                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Phase 1: Database Setup

### 1.1 Create Device Registry Tables

Run the SQL migration to create the device registry:

```bash
# Using Supabase CLI
supabase db push sql/device_registry.sql

# Or manually in Supabase SQL editor
# Copy contents of sql/device_registry.sql and execute
```

This creates:
- `esp32_devices` - Device registry with API keys
- `device_health` - Health metrics tracking
- `device_api_keys_audit` - API key rotation audit log

### 1.2 Verify Tables

Check that tables were created:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'esp32%' OR table_name LIKE 'device%';
```

## Phase 2: ESP32 Firmware Updates

### 2.1 Add API Key Authentication

Update `esp firmware/src/main.cpp` to validate API keys:

```cpp
// Add to global config
struct {
  String apiKey = "";  // Will be set via /api/config
  bool apiKeyRequired = true;
} securityConfig;

// Add authentication check function
bool isReqAuthed(AsyncWebServerRequest *req) {
  if (!securityConfig.apiKeyRequired) return true;
  
  if (!req->hasHeader("X-API-Key")) {
    return false;
  }
  
  String providedKey = req->header("X-API-Key");
  return providedKey == securityConfig.apiKey;
}

// Update all endpoints to require auth
server.on("/api/live", HTTP_GET, [](AsyncWebServerRequest *req) {
  if (!isReqAuthed(req)) {
    return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
  }
  // ... existing code
});
```

### 2.2 Add Device Status Endpoint

Add endpoint to return device information:

```cpp
server.on("/api/status", HTTP_GET, [](AsyncWebServerRequest *req) {
  if (!isReqAuthed(req)) {
    return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
  }
  
  StaticJsonDocument<512> doc;
  doc["device_id"] = WiFi.macAddress();
  doc["device_name"] = config.deviceName;
  doc["firmware_version"] = FW_VERSION;
  doc["mac_address"] = WiFi.macAddress();
  doc["ip_address"] = WiFi.localIP().toString();
  doc["uptime_seconds"] = millis() / 1000;
  doc["status"] = "online";
  
  String body;
  serializeJson(doc, body);
  req->send(200, "application/json", body);
});
```

### 2.3 Add NTP Time Sync

Add time synchronization to ESP32:

```cpp
#include <time.h>

void setupNTP() {
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  
  Serial.print("Waiting for NTP time sync: ");
  time_t now = time(nullptr);
  int retries = 0;
  while (now < 24 * 3600 && retries < 20) {
    delay(500);
    Serial.print(".");
    now = time(nullptr);
    retries++;
  }
  Serial.println();
  
  struct tm timeinfo = *localtime(&now);
  Serial.print("Current time: ");
  Serial.println(asctime(&timeinfo));
}

// Call in setup()
void setup() {
  // ... existing setup code
  setupNTP();
}
```

### 2.4 Add Data Validation

Add sensor reading validation:

```cpp
bool isValidReading(const SensorData& reading) {
  // Voltage should be 200-250V for single phase
  if (reading.voltage < 150 || reading.voltage > 300) return false;
  
  // Current should be 0-100A
  if (reading.current < 0 || reading.current > 100) return false;
  
  // Power factor should be 0-1
  if (reading.pf < 0 || reading.pf > 1) return false;
  
  // Frequency should be 48-52Hz
  if (reading.freq < 48 || reading.freq > 52) return false;
  
  return true;
}

// Use in sensor reading task
void sensorTask(void *param) {
  while (true) {
    SensorData newReading = readPZEM();
    
    if (isValidReading(newReading)) {
      portENTER_CRITICAL(&sensorMux);
      sensor = newReading;
      sensor.valid = true;
      portEXIT_CRITICAL(&sensorMux);
    }
    
    vTaskDelay(SENSOR_INTERVAL_MS / portTICK_PERIOD_MS);
  }
}
```

## Phase 3: Consumer App Setup

### 3.1 Install New Services

The following files have been created:

- `consumer-app/src/services/deviceService.ts` - Device registry management
- `consumer-app/src/services/esp32Service.ts` - Enhanced multi-device support
- `consumer-app/src/components/DevicePairing.tsx` - Device pairing UI
- `consumer-app/src/components/LiveDataPanelV2.tsx` - Updated live data display
- `consumer-app/src/styles/device-pairing.css` - Pairing UI styles

### 3.2 Update Dashboard

Replace the old LiveDataPanel with LiveDataPanelV2:

```tsx
// In consumer-app/src/pages/DashboardPage.tsx

import { LiveDataPanelV2 } from '../components/LiveDataPanelV2';

export function DashboardPage() {
  // ... existing code
  
  return (
    <div className="dashboard-container">
      <Header deviceName={selectedDevice.name} />
      
      {/* Replace old LiveDataPanel with new version */}
      <LiveDataPanelV2 />
      
      {/* ... rest of dashboard */}
    </div>
  );
}
```

### 3.3 Environment Configuration

Add to `.env.local`:

```env
# ESP32 Configuration
VITE_ESP32_URL=http://192.168.1.100
VITE_ESP32_API_KEY=your_api_key_here

# Device Discovery
VITE_DEVICE_DISCOVERY_SUBNET=192.168.1
```

## Phase 4: Device Pairing Flow

### 4.1 First Time Setup

1. User opens consumer app
2. Clicks "Pair Device" button
3. App scans network for ESP32 devices
4. User selects device from list
5. App generates API key and stores in Supabase
6. API key is displayed for user to configure on ESP32
7. Device is added to registry and live data starts flowing

### 4.2 Manual IP Entry

If device discovery fails:

1. User clicks "Manual Entry"
2. Enters ESP32 IP address (e.g., 192.168.1.100)
3. App tests connection
4. If successful, proceeds with pairing
5. API key is generated and displayed

### 4.3 Configure ESP32 with API Key

After pairing, user must configure the ESP32:

1. Access ESP32 web interface: `http://192.168.1.100`
2. Go to Settings → API Configuration
3. Paste the API key from pairing flow
4. Save configuration
5. ESP32 will restart and require API key for all requests

## Phase 5: Testing

### 5.1 Test Device Discovery

```bash
# From consumer app directory
npm run dev

# Open browser console and test:
# In DevTools console:
const devices = await deviceService.discoverDevices('192.168.1');
console.log(devices);
```

### 5.2 Test Live Data

```bash
# Test ESP32 endpoint with API key
curl -H "X-API-Key: your_api_key" http://192.168.1.100/api/live

# Expected response:
{
  "voltage": 230.5,
  "current": 2.3,
  "power": 450,
  "energy": 123.45,
  "pf": 0.98,
  "frequency": 50.0,
  "battery": 100,
  "device_id": "AA:BB:CC:DD:EE:FF"
}
```

### 5.3 Test Multi-Device

```tsx
// In browser console:
import { esp32Service } from './services/esp32Service';
import { deviceService } from './services/deviceService';

// Add multiple devices
esp32Service.addDevice('device1', 'http://192.168.1.100', 'key1');
esp32Service.addDevice('device2', 'http://192.168.1.101', 'key2');

// Switch between devices
esp32Service.setDefaultDevice('device1');
esp32Service.startPolling('device1');

// Get readings from specific device
const reading = await esp32Service.getLiveReading('device1');
console.log(reading);
```

## Phase 6: Deployment

### 6.1 Production Checklist

- [ ] API keys are stored securely (use Supabase secrets)
- [ ] HTTPS is enabled on ESP32 (optional but recommended)
- [ ] CORS is restricted to app domain only
- [ ] Rate limiting is enabled on ESP32
- [ ] Device health metrics are being recorded
- [ ] Error logging is configured
- [ ] Backup/restore procedures are documented

### 6.2 Security Hardening

1. **Rotate API Keys Regularly**
   ```tsx
   const newKey = await deviceService.rotateApiKey(deviceId);
   ```

2. **Monitor Device Health**
   ```tsx
   const health = await deviceService.getDeviceHealth(deviceId, 24);
   ```

3. **Audit API Key Usage**
   ```sql
   SELECT * FROM device_api_keys_audit 
   WHERE device_id = 'your-device-id'
   ORDER BY created_at DESC;
   ```

## Troubleshooting

### Device Not Found During Discovery

**Problem:** App can't find ESP32 on network

**Solutions:**
1. Check ESP32 is powered on and connected to WiFi
2. Verify ESP32 IP is in correct subnet (check router)
3. Try manual IP entry instead
4. Check firewall isn't blocking port 80

### API Key Authentication Fails

**Problem:** Getting 401 Unauthorized errors

**Solutions:**
1. Verify API key is correctly configured on ESP32
2. Check API key matches in Supabase database
3. Ensure `X-API-Key` header is being sent
4. Rotate API key and reconfigure ESP32

### Live Data Not Updating

**Problem:** Readings are stale or not updating

**Solutions:**
1. Check ESP32 is online (status indicator)
2. Verify PZEM sensor is connected and powered
3. Check ESP32 logs for sensor errors
4. Restart ESP32 and try again
5. Check network connectivity between app and ESP32

### Multiple Devices Conflict

**Problem:** Only one device works at a time

**Solutions:**
1. Ensure each device has unique API key
2. Verify each device has unique IP address
3. Check device registry in Supabase for duplicates
4. Use device selector to switch between devices

## API Reference

### Device Service

```tsx
// Get all devices
const devices = await deviceService.getDevices();

// Pair new device
const { device, apiKey } = await deviceService.pairDevice(
  'Living Room Monitor',
  'AA:BB:CC:DD:EE:FF',
  '192.168.1.100'
);

// Update device IP
await deviceService.updateDeviceIp(deviceId, '192.168.1.101');

// Update device status
await deviceService.updateDeviceStatus(deviceId, 'online');

// Rotate API key
const newKey = await deviceService.rotateApiKey(deviceId);

// Delete device
await deviceService.deleteDevice(deviceId);

// Discover devices
const discovered = await deviceService.discoverDevices('192.168.1');

// Record health metrics
await deviceService.recordHealthMetrics(deviceId, {
  uptime_seconds: 86400,
  wifi_signal_strength: -45,
  memory_free: 1024000,
  sync_success: true
});

// Get device health history
const health = await deviceService.getDeviceHealth(deviceId, 24);
```

### ESP32 Service

```tsx
// Add device
esp32Service.addDevice(deviceId, url, apiKey);

// Remove device
esp32Service.removeDevice(deviceId);

// Set default device
esp32Service.setDefaultDevice(deviceId);

// Get live reading
const reading = await esp32Service.getLiveReading(deviceId);

// Start polling
esp32Service.startPolling(deviceId, 2000);

// Stop polling
esp32Service.stopPolling(deviceId);

// Subscribe to readings
const unsubscribe = esp32Service.subscribe(
  (reading) => console.log(reading),
  deviceId
);

// Subscribe to status
const unsubscribeStatus = esp32Service.subscribeStatus(
  (status) => console.log(status),
  deviceId
);

// Get last reading
const lastReading = esp32Service.getLastReading(deviceId);

// Get status
const status = esp32Service.getStatus(deviceId);

// Test connection
const connected = await esp32Service.testConnection(deviceId);

// Get all devices
const devices = esp32Service.getDevices();
```

## Next Steps

1. **Phase 1 Complete:** Database tables created ✅
2. **Phase 2 Complete:** ESP32 firmware updated with auth
3. **Phase 3 Complete:** Consumer app services installed
4. **Phase 4 Complete:** Device pairing flow tested
5. **Phase 5 Complete:** Live data verified
6. **Phase 6 Complete:** Production deployment

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review ESP32 logs: `http://192.168.1.100/logs`
3. Check browser console for app errors
4. Review Supabase logs for database issues
5. Check device health metrics in Supabase

## References

- [ESP32 Heltec V4 Datasheet](https://docs.heltec.org/en/node/esp32/esp32_general_info/index.html)
- [PZEM-004T Documentation](https://github.com/mandulaj/PZEM-004T-v30)
- [Supabase RLS Policies](https://supabase.com/docs/guides/auth/row-level-security)
- [React Hooks Best Practices](https://react.dev/reference/react/hooks)
