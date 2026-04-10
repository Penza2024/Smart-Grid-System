# ESP32 Dashboard Supabase Integration - Summary

## What Was Done

The ESP32 firmware webpage (`dashboard.html`) has been successfully enhanced to connect directly to your local Supabase instance (PostgREST API) to fetch real-time data.

## Key Changes

### 1. Dashboard HTML (`dashboard.html`)
- ✅ Added direct Supabase/PostgREST integration
- ✅ Implemented `fetchFromSupabase()` helper function
- ✅ Enhanced notifications panel with formatted display
- ✅ Enhanced prices panel with currency formatting
- ✅ Auto-loads notifications and prices on page load
- ✅ Added status indicators (connected/disconnected)
- ✅ Removed authentication requirements (local network)

### 2. New Features

#### Real-Time Notifications
```javascript
// Fetches unread notifications from notifications_log table
// Displays with emoji indicators and timestamps
// Auto-loads on page load
// Filters: read=eq.false (unread only)
```

#### Electricity Prices
```javascript
// Fetches latest prices from energy_prices table
// Shows price per kWh in ZMW
// Displays tariff type (residential, commercial, etc.)
// Auto-loads on page load
```

#### Other Data
- Raw Readings (sensor data)
- Daily Aggregates (historical consumption)
- Devices (connected devices)
- Users (system users)

## Architecture

```
Dashboard (dashboard.html)
    ↓ HTTP GET requests
PostgREST API (localhost:3001)
    ↓ SQL queries
PostgreSQL Database (localhost:5432)
    ├── notifications_log
    ├── energy_prices
    ├── raw_readings
    ├── daily_aggregates
    ├── devices
    └── users
```

## Configuration

### Supabase Connection
```javascript
const SUPABASE_URL = 'http://localhost:3001';  // PostgREST API
const API_URL = 'http://localhost:3001';       // Same endpoint
```

**No authentication required** - Local PostgREST runs without auth on private network.

### Starting Services
```bash
docker-compose up -d
```

### Accessing Dashboard
- **From ESP32**: `http://192.168.1.100`
- **Direct**: Open `dashboard.html` in browser

## API Endpoints

All requests to: `http://localhost:3001`

### Notifications
```
GET /notifications_log?select=id,type,message,read,created_at&read=eq.false&order=created_at.desc&limit=10
```

### Prices
```
GET /energy_prices?select=id,price_per_kwh_zmw,tariff_type,created_at&order=created_at.desc&limit=10
```

### Readings
```
GET /raw_readings?select=*&order=timestamp.desc&limit=10
```

### Aggregates
```
GET /daily_aggregates?select=*&order=date.desc&limit=10
```

## Data Structures

### Notification
```json
{
  "id": "uuid",
  "type": "price_alert|consumption_alert|device_alert|system_alert",
  "message": "Alert message",
  "read": false,
  "created_at": "2024-04-08T10:30:00Z"
}
```

### Price
```json
{
  "id": "uuid",
  "price_per_kwh_zmw": 0.1234,
  "tariff_type": "residential|commercial|industrial",
  "created_at": "2024-04-08T10:30:00Z"
}
```

## Files Created/Modified

### Modified
- `dashboard.html` - Enhanced with Supabase integration

### Created
- `ESP32_SUPABASE_DASHBOARD_GUIDE.md` - Detailed documentation
- `DASHBOARD_QUICK_START.md` - Quick reference guide
- `DASHBOARD_TEST_DATA.sql` - Sample data for testing
- `DASHBOARD_INTEGRATION_SUMMARY.md` - This file

## Testing

### 1. Insert Test Data
```bash
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA.sql
```

### 2. Open Dashboard
```bash
# Open dashboard.html in browser
# Or access from ESP32: http://192.168.1.100
```

### 3. Verify Data Loads
- Notifications panel should show unread alerts
- Prices panel should show latest rates
- Status indicators should show "Connected"

### 4. Test API Endpoints
```bash
# Get notifications
curl "http://localhost:3001/notifications_log?limit=5"

# Get prices
curl "http://localhost:3001/energy_prices?limit=5"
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
```

### JavaScript - Fetch Current Price
```javascript
const prices = await fetchFromSupabase('energy_prices', {
  select: 'price_per_kwh_zmw,tariff_type,created_at',
  order: 'created_at.desc',
  limit: 1
});

const currentPrice = prices[0].price_per_kwh_zmw;
```

### JavaScript - Auto-Refresh
```javascript
// Auto-refresh notifications every 30 seconds
setInterval(() => {
  loadNotifications();
}, 30000);

// Auto-refresh prices every 5 minutes
setInterval(() => {
  loadPrices();
}, 300000);
```

## Troubleshooting

### Dashboard Shows "Disconnected"
```bash
# Check services
docker-compose ps

# Restart PostgREST
docker-compose restart postgrest

# Test API
curl http://localhost:3001/
```

### No Data Appears
```bash
# Check if tables exist
curl http://localhost:3001/notifications_log

# Insert test data
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA.sql
```

### CORS Issues
- Local PostgREST doesn't require CORS
- Check browser console for actual error
- Verify API URL is correct

## Integration with ESP32 Firmware

The ESP32 firmware also fetches from Supabase:

### Firmware Functions
```cpp
void fetchSupabaseNotifications()  // Every 5 minutes
void fetchSupabasePrice()          // Every 10 minutes
void syncToSupabase()              // Every 15 minutes
```

### Configuration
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

## Next Steps

1. ✅ **Test Dashboard**: Open `dashboard.html` and verify data loads
2. ✅ **Insert Test Data**: Run `DASHBOARD_TEST_DATA.sql`
3. ✅ **Configure Auto-Refresh**: Add periodic update intervals
4. ✅ **Customize Display**: Modify notification/price formatting
5. ⏳ **Deploy to Production**: Move to cloud Supabase when ready
6. ⏳ **Mobile Integration**: Use same API endpoints in React app
7. ⏳ **Advanced Features**: Add filtering, sorting, pagination

## Performance Considerations

### Query Optimization
- Limit results to necessary fields
- Use filters to reduce data transfer
- Add database indexes for frequently queried columns

### Caching
- Cache notifications for 30 seconds
- Cache prices for 5 minutes
- Implement local storage for offline access

### Rate Limiting
- Limit API calls to prevent overload
- Use exponential backoff for retries
- Monitor response times

## Security Notes

### Local Network
- PostgREST runs without authentication
- Only accessible from devices on same WiFi
- Not exposed to internet

### Production
- Enable PostgREST authentication
- Use Supabase cloud with API keys
- Implement rate limiting
- Add HTTPS/SSL
- Use VPN for remote access

## Support & Documentation

- **Quick Start**: See `DASHBOARD_QUICK_START.md`
- **Detailed Guide**: See `ESP32_SUPABASE_DASHBOARD_GUIDE.md`
- **Test Data**: See `DASHBOARD_TEST_DATA.sql`
- **ESP32 Setup**: See `esp firmware/SETUP_GUIDE.md`

## Summary

The ESP32 dashboard now has full Supabase integration for:
- ✅ Real-time notifications
- ✅ Electricity prices
- ✅ Energy readings
- ✅ Historical data
- ✅ Device management
- ✅ User management

All data is fetched directly from your local Supabase instance with no authentication required on the local network.
