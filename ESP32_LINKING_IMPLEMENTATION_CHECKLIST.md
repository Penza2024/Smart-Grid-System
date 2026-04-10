# ESP32 to Consumer App Linking - Implementation Checklist

## Phase 1: Database Setup ✅

- [ ] Run SQL migration: `sql/device_registry.sql`
  ```bash
  supabase db push sql/device_registry.sql
  ```
- [ ] Verify tables created in Supabase:
  - [ ] `esp32_devices`
  - [ ] `device_health`
  - [ ] `device_api_keys_audit`
- [ ] Test RLS policies are working
- [ ] Verify hash_api_key() function exists
- [ ] Verify verify_api_key() function exists

## Phase 2: ESP32 Firmware Updates

### 2.1 Authentication
- [ ] Add `isReqAuthed()` function to check X-API-Key header
- [ ] Update `/api/live` endpoint to require auth
- [ ] Update `/api/status` endpoint to require auth
- [ ] Update `/api/config` endpoint to require auth
- [ ] Update `/api/history/*` endpoints to require auth
- [ ] Add API key to config structure
- [ ] Add API key configuration via `/api/config` POST

### 2.2 Device Status
- [ ] Add `/api/status` endpoint returning:
  - [ ] device_id (MAC address)
  - [ ] device_name
  - [ ] firmware_version
  - [ ] mac_address
  - [ ] ip_address
  - [ ] uptime_seconds
  - [ ] status ("online")

### 2.3 Time Synchronization
- [ ] Add NTP sync in setup()
- [ ] Use `configTime()` to sync with NTP servers
- [ ] Update timestamp generation to use NTP time
- [ ] Add time sync status to `/api/status`

### 2.4 Data Validation
- [ ] Add `isValidReading()` function
- [ ] Validate voltage range (150-300V)
- [ ] Validate current range (0-100A)
- [ ] Validate power factor (0-1)
- [ ] Validate frequency (48-52Hz)
- [ ] Only send valid readings to app

### 2.5 Testing
- [ ] Test `/api/status` without API key (should fail)
- [ ] Test `/api/status` with API key (should succeed)
- [ ] Test `/api/live` with valid API key
- [ ] Test `/api/live` with invalid API key
- [ ] Verify timestamps are accurate
- [ ] Verify readings are validated

## Phase 3: Consumer App Installation

### 3.1 New Services
- [ ] Copy `consumer-app/src/services/deviceService.ts`
- [ ] Update `consumer-app/src/services/esp32Service.ts`
- [ ] Verify imports are correct
- [ ] Test service initialization

### 3.2 New Components
- [ ] Copy `consumer-app/src/components/DevicePairing.tsx`
- [ ] Copy `consumer-app/src/components/LiveDataPanelV2.tsx`
- [ ] Copy `consumer-app/src/styles/device-pairing.css`
- [ ] Verify CSS is imported in components

### 3.3 Dashboard Integration
- [ ] Update `consumer-app/src/pages/DashboardPage.tsx`
- [ ] Replace `<LiveDataPanel />` with `<LiveDataPanelV2 />`
- [ ] Test dashboard loads without errors
- [ ] Verify no console errors

### 3.4 Environment Setup
- [ ] Add to `.env.local`:
  ```env
  VITE_ESP32_URL=http://192.168.1.100
  VITE_DEVICE_DISCOVERY_SUBNET=192.168.1
  ```
- [ ] Verify env vars are loaded

## Phase 4: Device Pairing Flow

### 4.1 Network Discovery
- [ ] Test device discovery on local network
- [ ] Verify ESP32 is found in scan
- [ ] Test manual IP entry fallback
- [ ] Verify connection test works

### 4.2 Device Registration
- [ ] Test pairing flow creates device in Supabase
- [ ] Verify API key is generated
- [ ] Verify API key is displayed to user
- [ ] Verify device appears in device list

### 4.3 API Key Configuration
- [ ] Display API key clearly after pairing
- [ ] Provide instructions for ESP32 configuration
- [ ] Test ESP32 accepts API key via `/api/config`
- [ ] Verify ESP32 requires API key after configuration

### 4.4 Multi-Device Support
- [ ] Test pairing second device
- [ ] Verify both devices appear in list
- [ ] Test switching between devices
- [ ] Verify live data updates for selected device

## Phase 5: Live Data Testing

### 5.1 Single Device
- [ ] Pair one ESP32 device
- [ ] Verify live readings display
- [ ] Check all fields update (voltage, current, power, etc.)
- [ ] Verify connection status indicator
- [ ] Test polling interval (2 seconds)

### 5.2 Multiple Devices
- [ ] Pair second device
- [ ] Switch between devices in UI
- [ ] Verify readings update for each device
- [ ] Test simultaneous polling of multiple devices
- [ ] Verify no data mixing between devices

### 5.3 Error Handling
- [ ] Disconnect ESP32 from network
- [ ] Verify app shows "Offline" status
- [ ] Verify app doesn't crash
- [ ] Reconnect ESP32
- [ ] Verify app reconnects automatically
- [ ] Test with invalid API key
- [ ] Verify 401 error is handled gracefully

### 5.4 Performance
- [ ] Monitor network traffic (should be ~2KB per poll)
- [ ] Check CPU usage on app (should be minimal)
- [ ] Check memory usage (should be stable)
- [ ] Test with 5+ minute continuous polling
- [ ] Verify no memory leaks

## Phase 6: Production Deployment

### 6.1 Security
- [ ] Enable HTTPS on ESP32 (optional)
- [ ] Restrict CORS to app domain only
- [ ] Enable rate limiting on ESP32
- [ ] Implement API key rotation schedule
- [ ] Store API keys securely (use Supabase secrets)
- [ ] Audit API key usage regularly

### 6.2 Monitoring
- [ ] Set up device health metrics recording
- [ ] Create dashboard for device status
- [ ] Set up alerts for offline devices
- [ ] Monitor API key rotation audit log
- [ ] Track device uptime and reliability

### 6.3 Documentation
- [ ] Document device pairing procedure
- [ ] Document API key rotation procedure
- [ ] Document troubleshooting steps
- [ ] Create user guide for consumers
- [ ] Document API endpoints and schemas

### 6.4 Backup & Recovery
- [ ] Document device registry backup procedure
- [ ] Test device registry restore
- [ ] Document API key recovery procedure
- [ ] Create disaster recovery plan
- [ ] Test recovery procedures

## Phase 7: Verification Checklist

### 7.1 Functionality
- [ ] Device discovery works
- [ ] Device pairing works
- [ ] Live data displays correctly
- [ ] Multi-device support works
- [ ] Error handling works
- [ ] Reconnection works automatically

### 7.2 Performance
- [ ] App responds quickly
- [ ] No lag in live data updates
- [ ] No memory leaks
- [ ] Network usage is reasonable
- [ ] CPU usage is minimal

### 7.3 Security
- [ ] API keys are required
- [ ] Invalid keys are rejected
- [ ] CORS is restricted
- [ ] Rate limiting works
- [ ] No sensitive data in logs

### 7.4 User Experience
- [ ] Pairing flow is intuitive
- [ ] Error messages are clear
- [ ] Status indicators are visible
- [ ] Device switching is smooth
- [ ] No confusing UI elements

## Quick Start Commands

```bash
# 1. Apply database migration
supabase db push sql/device_registry.sql

# 2. Start consumer app
cd consumer-app
npm run dev

# 3. Test device discovery (in browser console)
const devices = await deviceService.discoverDevices('192.168.1');
console.log(devices);

# 4. Test ESP32 endpoint
curl -H "X-API-Key: your_api_key" http://192.168.1.100/api/live

# 5. Monitor device health
SELECT * FROM device_health 
WHERE device_id = 'your-device-id' 
ORDER BY timestamp DESC LIMIT 10;
```

## Troubleshooting Quick Links

| Issue | Solution |
|-------|----------|
| Device not found | Check WiFi connection, try manual IP entry |
| API key fails | Verify key in Supabase, rotate if needed |
| Live data not updating | Check ESP32 online status, restart if needed |
| Multiple devices conflict | Ensure unique API keys and IPs |
| App crashes | Check browser console for errors |
| Slow performance | Check network latency, reduce polling frequency |

## Success Criteria

✅ All items in this checklist completed
✅ Device discovery works on local network
✅ Device pairing creates entry in Supabase
✅ Live data displays in real-time
✅ Multi-device support functional
✅ Error handling graceful
✅ No console errors or warnings
✅ Performance acceptable
✅ Security requirements met
✅ Documentation complete

## Next Phase

Once all items are checked, proceed to:
- [ ] Advanced features (data aggregation, analytics)
- [ ] Cloud sync optimization
- [ ] Mobile app support
- [ ] Historical data analysis
- [ ] Predictive analytics
