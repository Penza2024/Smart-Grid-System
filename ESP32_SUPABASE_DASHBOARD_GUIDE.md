# ESP32 Supabase Dashboard Integration Guide

## Overview

The ESP32 firmware webpage (`dashboard.html`) has been enhanced to directly connect to your local Supabase instance (PostgREST API) to fetch real-time data including:

- **Notifications**: Unread alerts from the `notifications_log` table
- **Electricity Prices**: Current and historical rates from the `energy_prices` table
- **Energy Readings**: Raw sensor data from `raw_readings` table
- **Daily Aggregates**: Historical consumption data from `daily_aggregates` table
- **Devices**: Connected device information
- **Users**: System users

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│         ESP32 Firmware Webpage (dashboard.html)         │
│  - Runs on ESP32 at http://192.168.1.100               │
│  - Direct Supabase/PostgREST queries                   │
│  - Real-time notifications & prices                    │
└─────────────────────────────────────────────────────────┘
         │ HTTP GET requests
         ▼
┌─────────────────────────────────────────────────────────┐
│         Local PostgREST API (Port 3001)                 │
│  - Runs in Docker container                            │
│  - No authentication required (local network)          │
│  - Direct database access                              │
└─────────────────────────────────────────────────────────┘
         │ SQL queries
         ▼
┌─────────────────────────────────────────────────────────┐
│         PostgreSQL Database (Port 5432)                 │
│  - Stores all energy monitoring data                    │
│  - Tables: notifications_log, energy_prices, etc.      │
└─────────────────────────────────────────────────────────┘
```

## Features

### 1. Real-Time Notifications
- Fetches unread notifications from `notifications_log` table
- Displays with emoji indicators (💰 price alerts, ⚡ consumption, etc.)
- Shows timestamp and message
- Auto-loads on page load
- Filters: `read=eq.false` (unread only)

### 2. Electricity Prices
- Fetches latest energy prices from `energy_prices` table
- Shows price per kWh in ZMW
- Displays tariff type (residential, commercial, etc.)
- Shows timestamp of last update
- Auto-loads on page load
- Formatted display with proper currency

### 3. Energy Readings
- Fetches raw sensor data from `raw_readings` table
- Shows voltage, current, power, energy, power factor
- Displays battery voltage and cost
- Limit: 10 most recent readings
- Order: newest first

### 4. Daily Aggregates
- Fetches historical daily data from `daily_aggregates` table
- Shows daily consumption and cost
- Limit: 10 most recent days
- Useful for trend analysis

### 5. Devices & Users
- Lists all connected devices
- Shows user information
- Useful for system administration

## Configuration

### Supabase Connection Settings

The dashboard connects to your local Supabase instance:

```javascript
// In dashboard.html
const SUPABASE_URL = 'http://localhost:3001';  // PostgREST API
const API_URL = 'http://localhost:3001';       // Same endpoint
```

**No authentication required** - The local PostgREST API runs on your private network without auth.

### Starting the Services

```bash
# Start Docker containers (PostgreSQL + PostgREST)
docker-compose up -d

# Verify services are running
docker-compose ps

# Check logs
docker-compose logs -f postgrest
```

### Accessing the Dashboard

1. **From ESP32 Web Interface**:
   - Open browser: `http://192.168.1.100`
   - Dashboard loads automatically
   - Notifications and prices auto-load

2. **Direct Access**:
   - Open `dashboard.html` in browser
   - Ensure Docker services are running
   - Click buttons to load data

## API Endpoints Used

### Notifications
```
GET /notifications_log?select=id,type,message,read,created_at&read=eq.false&order=created_at.desc&limit=10
```

### Energy Prices
```
GET /energy_prices?select=id,price_per_kwh_zmw,tariff_type,created_at&order=created_at.desc&limit=10
```

### Raw Readings
```
GET /raw_readings?select=*&order=timestamp.desc&limit=10
```

### Daily Aggregates
```
GET /daily_aggregates?select=*&order=date.desc&limit=10
```

### Devices
```
GET /devices?select=*
```

### Users
```
GET /users?select=*
```

## Data Structures

### Notifications
```json
{
  "id": "uuid",
  "type": "price_alert|consumption_alert|device_alert|system_alert",
  "message": "Alert message text",
  "read": false,
  "created_at": "2024-04-08T10:30:00Z"
}
```

### Energy Prices
```json
{
  "id": "uuid",
  "price_per_kwh_zmw": 0.1234,
  "tariff_type": "residential|commercial|industrial",
  "created_at": "2024-04-08T10:30:00Z"
}
```

### Raw Readings
```json
{
  "id": "uuid",
  "device_id": "device-uuid",
  "timestamp": "2024-04-08T10:30:00Z",
  "voltage": 230.5,
  "current": 8.234,
  "power": 1896.3,
  "energy": 0.528,
  "power_factor": 0.98,
  "frequency": 50.0,
  "battery_voltage": 4.2,
  "cost": 0.065,
  "valid": true
}
```

## Usage Examples

### JavaScript - Fetch Notifications
```javascript
const notifications = await fetchFromSupabase('notifications_log', {
  select: 'id,type,message,read,created_at',
  filters: ['read=eq.false'],
  order: 'created_at.desc',
  limit: 10
});

notifications.forEach(notif => {
  console.log(`${notif.type}: ${notif.message}`);
});
```

### JavaScript - Fetch Current Price
```javascript
const prices = await fetchFromSupabase('energy_prices', {
  select: 'price_per_kwh_zmw,tariff_type,created_at',
  order: 'created_at.desc',
  limit: 1
});

const currentPrice = prices[0];
console.log(`Current price: ${currentPrice.price_per_kwh_zmw} ZMW/kWh`);
```

### JavaScript - Fetch Today's Readings
```javascript
const today = new Date().toISOString().split('T')[0];
const readings = await fetchFromSupabase('raw_readings', {
  select: 'timestamp,power,energy,cost',
  filters: [`timestamp=gte.${today}T00:00:00Z`],
  order: 'timestamp.desc',
  limit: 100
});
```

## Troubleshooting

### Dashboard Shows "Disconnected"
1. Check Docker services are running: `docker-compose ps`
2. Verify PostgREST is on port 3001: `curl http://localhost:3001/`
3. Check firewall isn't blocking port 3001
4. Restart services: `docker-compose restart postgrest`

### Notifications Not Loading
1. Verify `notifications_log` table exists: `curl http://localhost:3001/notifications_log`
2. Check table has data: `psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM notifications_log;"`
3. Verify RLS policies allow read access (if enabled)

### Prices Not Loading
1. Verify `energy_prices` table exists
2. Insert test data:
   ```sql
   INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
   VALUES (0.1234, 'residential');
   ```
3. Check query: `curl "http://localhost:3001/energy_prices?limit=1"`

### CORS Issues
- Local PostgREST doesn't require CORS headers
- If issues persist, check browser console for errors
- Verify API URL is correct in dashboard.html

### Slow Loading
1. Check database performance: `docker-compose logs postgrest`
2. Verify network connectivity: `ping localhost`
3. Reduce limit parameter if fetching too much data
4. Add indexes to frequently queried columns

## Advanced Configuration

### Auto-Refresh Notifications
Add to dashboard.html:
```javascript
// Auto-refresh notifications every 30 seconds
setInterval(() => {
  loadNotifications();
}, 30000);
```

### Auto-Refresh Prices
```javascript
// Auto-refresh prices every 5 minutes
setInterval(() => {
  loadPrices();
}, 300000);
```

### Custom Filters
```javascript
// Fetch high-priority notifications only
const urgent = await fetchFromSupabase('notifications_log', {
  select: 'id,type,message,created_at',
  filters: [
    'read=eq.false',
    'type=in.(price_alert,system_alert)'
  ],
  order: 'created_at.desc',
  limit: 5
});
```

### Pagination
```javascript
// Fetch page 2 (10 items per page)
const page2 = await fetchFromSupabase('notifications_log', {
  select: '*',
  limit: 10,
  offset: 10  // Skip first 10 items
});
```

## Security Considerations

### Local Network Only
- PostgREST runs without authentication on local network
- Only accessible from devices on same WiFi
- Not exposed to internet

### Production Deployment
For production, consider:
1. Enable PostgREST authentication
2. Use Supabase cloud with proper API keys
3. Implement rate limiting
4. Add HTTPS/SSL
5. Use VPN for remote access

### Data Privacy
- Notifications may contain sensitive information
- Prices are typically public
- Readings are device-specific
- Implement proper RLS policies in production

## Integration with ESP32 Firmware

The ESP32 firmware also fetches from Supabase:

### Firmware Functions
```cpp
// Fetch notifications (runs every 5 minutes)
void fetchSupabaseNotifications() {
  // Queries notifications_log table
  // Caches up to 10 unread notifications
  // Updates display on OLED
}

// Fetch electricity prices (runs every 10 minutes)
void fetchSupabasePrice() {
  // Queries energy_prices table
  // Updates livePrice variable
  // Syncs to config for OLED display
}

// Sync data to Supabase (runs every 15 minutes)
void syncToSupabase() {
  // Posts sensor readings to energy_readings table
  // Automatic cloud backup
}
```

### Configuration
Set Supabase credentials on ESP32:
```bash
curl -X POST http://192.168.1.100/api/config \
  -H "Content-Type: application/json" \
  -H "X-API-Token: YOUR_WS_TOKEN" \
  -d '{
    "supabaseUrl": "http://localhost:3001",
    "supabaseAnonKey": "local-key",
    "cloudSyncEnabled": true,
    "cloudSyncInterval": 15
  }'
```

## Database Schema Reference

### notifications_log Table
```sql
CREATE TABLE notifications_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### energy_prices Table
```sql
CREATE TABLE energy_prices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  price_per_kwh_zmw FLOAT NOT NULL,
  tariff_type TEXT DEFAULT 'residential',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### raw_readings Table
```sql
CREATE TABLE raw_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  voltage FLOAT,
  current FLOAT,
  power FLOAT,
  energy FLOAT,
  power_factor FLOAT,
  frequency FLOAT,
  battery_voltage FLOAT,
  cost FLOAT,
  valid BOOLEAN DEFAULT true
);
```

## Next Steps

1. **Test the Dashboard**: Open `dashboard.html` and verify data loads
2. **Insert Test Data**: Add sample notifications and prices
3. **Monitor Performance**: Check response times and optimize queries
4. **Set Up Auto-Refresh**: Configure periodic data updates
5. **Integrate with Mobile App**: Use same API endpoints in React app
6. **Deploy to Production**: Move to cloud Supabase when ready

## Support & Debugging

### Check API Connectivity
```bash
# Test PostgREST API
curl http://localhost:3001/

# Test specific table
curl http://localhost:3001/notifications_log

# Test with filters
curl "http://localhost:3001/energy_prices?limit=1"
```

### View Database Logs
```bash
# Check PostgREST logs
docker-compose logs postgrest

# Check PostgreSQL logs
docker-compose logs postgres
```

### Query Database Directly
```bash
# Connect to PostgreSQL
psql -h localhost -U postgres -d postgres

# List tables
\dt

# Query notifications
SELECT * FROM notifications_log LIMIT 10;

# Query prices
SELECT * FROM energy_prices LIMIT 10;
```

## References

- [PostgREST Documentation](https://postgrest.org/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase Documentation](https://supabase.com/docs)
- [ESP32 Firmware Guide](./esp%20firmware/SETUP_GUIDE.md)
