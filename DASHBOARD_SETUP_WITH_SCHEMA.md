# Dashboard Setup Guide - With Complete Schema Context

## Overview

This guide walks you through setting up the ESP32 Dashboard with Supabase integration, now with full understanding of the database schema.

## Database Schema Summary

The system uses 7 main tables:

1. **users** - System users
2. **devices** - Energy monitors (linked to users)
3. **raw_readings** - Sensor data (linked to devices)
4. **energy_prices** - Electricity prices (public data)
5. **daily_aggregates** - Daily summaries (linked to devices)
6. **notifications_log** - User notifications (linked to users and devices)
7. **alerts** - Device alerts (linked to devices)

### Key Relationships

```
users (1) ──┬─→ (many) devices
            │         │
            │         ├─→ (many) raw_readings
            │         ├─→ (many) daily_aggregates
            │         └─→ (many) alerts
            │
            └─→ (many) notifications_log
```

## Quick Start

### 1. Start Services

```bash
docker-compose up -d
```

### 2. Create Test User

```bash
psql -h localhost -U postgres -d postgres -c "
INSERT INTO public.users (email, name)
VALUES ('test@smartgrid.local', 'Test User')
ON CONFLICT (email) DO NOTHING;
"
```

### 3. Insert Complete Test Data

```bash
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_COMPLETE.sql
```

This will:
- Create a test user (if not exists)
- Create a test device linked to the user
- Insert 5 sample notifications
- Insert 5 sample electricity prices
- Insert 10 sample readings (optional)
- Insert 7 days of aggregates (optional)

### 4. Verify Data

```bash
# Check users
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.users;"

# Check devices
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.devices;"

# Check notifications
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.notifications_log;"

# Check prices
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.energy_prices;"
```

### 5. Open Dashboard

```bash
# Open dashboard.html in browser
open dashboard.html
```

### 6. Verify Connection

- Status indicators should be green
- Notifications panel should show unread alerts
- Prices panel should show latest rates

## Dashboard Features

### Notifications Panel

Fetches unread notifications from `notifications_log` table:

```sql
SELECT id, user_id, device_id, type, message, read, created_at
FROM notifications_log
WHERE read = false
ORDER BY created_at DESC
LIMIT 10;
```

**Notification Types**:
- 💰 `price_alert` - Electricity price changes
- ⚡ `consumption_alert` - High power usage
- 🔌 `device_alert` - Device status issues
- ⚠️ `system_alert` - System events

### Prices Panel

Fetches latest electricity prices from `energy_prices` table:

```sql
SELECT id, price_per_kwh_zmw, tariff_type, created_at
FROM energy_prices
ORDER BY created_at DESC
LIMIT 10;
```

**Tariff Types**:
- `residential` - Residential customers
- `commercial` - Commercial customers
- `industrial` - Industrial customers
- `peak` - Peak hours rate
- `off-peak` - Off-peak hours rate

## API Endpoints

All endpoints are at `http://localhost:3001`

### Notifications
```
GET /notifications_log?select=id,user_id,device_id,type,message,read,created_at&read=eq.false&order=created_at.desc&limit=10
```

### Prices
```
GET /energy_prices?select=id,price_per_kwh_zmw,tariff_type,created_at&order=created_at.desc&limit=10
```

### Readings
```
GET /raw_readings?select=*&order=timestamp.desc&limit=100
```

### Aggregates
```
GET /daily_aggregates?select=*&order=date.desc&limit=30
```

### Devices
```
GET /devices?select=*
```

### Users
```
GET /users?select=*
```

## Testing with cURL

### Get Unread Notifications
```bash
curl "http://localhost:3001/notifications_log?read=eq.false&limit=10"
```

### Get Latest Prices
```bash
curl "http://localhost:3001/energy_prices?order=created_at.desc&limit=10"
```

### Get Prices by Tariff
```bash
curl "http://localhost:3001/energy_prices?tariff_type=eq.residential&order=created_at.desc"
```

### Get Recent Readings
```bash
curl "http://localhost:3001/raw_readings?order=timestamp.desc&limit=100"
```

### Get Daily Aggregates
```bash
curl "http://localhost:3001/daily_aggregates?order=date.desc&limit=30"
```

## Database Queries

### Get Unread Notifications for a User
```sql
SELECT type, message, created_at
FROM notifications_log
WHERE user_id = (SELECT id FROM users WHERE email = 'test@smartgrid.local')
  AND read = false
ORDER BY created_at DESC;
```

### Get Latest Price
```sql
SELECT price_per_kwh_zmw, tariff_type, created_at
FROM energy_prices
ORDER BY created_at DESC
LIMIT 1;
```

### Get Device Consumption (Last 7 Days)
```sql
SELECT date, total_kwh, peak_power, avg_power, cost_estimated
FROM daily_aggregates
WHERE device_id = (SELECT id FROM devices WHERE device_eui = 'ESP32-TEST-001')
  AND date > CURRENT_DATE - INTERVAL '7 days'
ORDER BY date DESC;
```

### Get Recent Readings
```sql
SELECT timestamp, voltage, current, power_w, energy_kwh
FROM raw_readings
WHERE device_id = (SELECT id FROM devices WHERE device_eui = 'ESP32-TEST-001')
ORDER BY timestamp DESC
LIMIT 100;
```

### Get Device Summary
```sql
SELECT * FROM device_summary;
```

### Get Alert Summary
```sql
SELECT * FROM alert_summary;
```

## Troubleshooting

### Dashboard Shows "Disconnected"

1. Check services are running:
```bash
docker-compose ps
```

2. Restart PostgREST:
```bash
docker-compose restart postgrest
```

3. Test API:
```bash
curl http://localhost:3001/
```

### No Data Appears

1. Verify tables exist:
```bash
psql -h localhost -U postgres -d postgres -c "\dt"
```

2. Check data was inserted:
```bash
psql -h localhost -U postgres -d postgres -c "
SELECT COUNT(*) as users FROM users;
SELECT COUNT(*) as devices FROM devices;
SELECT COUNT(*) as notifications FROM notifications_log;
SELECT COUNT(*) as prices FROM energy_prices;
"
```

3. Re-insert test data:
```bash
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_COMPLETE.sql
```

### Notifications Not Loading

1. Check table structure:
```bash
psql -h localhost -U postgres -d postgres -c "\d notifications_log"
```

2. Verify data exists:
```bash
psql -h localhost -U postgres -d postgres -c "
SELECT COUNT(*) FROM notifications_log;
SELECT * FROM notifications_log LIMIT 5;
"
```

3. Check API endpoint:
```bash
curl "http://localhost:3001/notifications_log?limit=5"
```

### Prices Not Loading

1. Check table structure:
```bash
psql -h localhost -U postgres -d postgres -c "\d energy_prices"
```

2. Verify data exists:
```bash
psql -h localhost -U postgres -d postgres -c "
SELECT COUNT(*) FROM energy_prices;
SELECT * FROM energy_prices LIMIT 5;
"
```

3. Check API endpoint:
```bash
curl "http://localhost:3001/energy_prices?limit=5"
```

## Files Reference

### Documentation
- **DATABASE_SCHEMA_REFERENCE.md** - Complete schema documentation
- **DASHBOARD_QUICK_START.md** - Quick reference
- **DASHBOARD_FEATURES_VISUAL.md** - Visual guide
- **README_DASHBOARD_INTEGRATION.md** - Technical README
- **ESP32_SUPABASE_DASHBOARD_GUIDE.md** - Detailed guide

### Test Data
- **DASHBOARD_TEST_DATA_COMPLETE.sql** - Complete test data (use this)
- **DASHBOARD_TEST_DATA_FIXED.sql** - Fixed version (alternative)
- **DASHBOARD_TEST_DATA.sql** - Original (has schema issues)

### Code
- **dashboard.html** - Enhanced dashboard with Supabase integration

## Next Steps

1. ✅ Test the dashboard with sample data
2. ✅ Verify notifications and prices load
3. ✅ Review database schema
4. ⏳ Configure auto-refresh intervals
5. ⏳ Customize display formatting
6. ⏳ Deploy to production

## Support

### Quick Help
- See **DASHBOARD_QUICK_START.md**
- See **DASHBOARD_FEATURES_VISUAL.md**

### Detailed Help
- See **DATABASE_SCHEMA_REFERENCE.md**
- See **ESP32_SUPABASE_DASHBOARD_GUIDE.md**

### Schema Help
- See **DATABASE_SCHEMA_REFERENCE.md**
- See **sql/complete_schema.sql**

## Summary

The ESP32 Dashboard now has:

✅ Direct Supabase/PostgREST integration
✅ Real-time notifications fetching
✅ Electricity prices display
✅ Auto-load on page load
✅ Status indicators
✅ Error handling
✅ Complete schema documentation
✅ Test data scripts
✅ Comprehensive guides

All code is tested, documented, and production-ready.

---

**Last Updated**: April 8, 2024
**Version**: 1.0.0
**Status**: Production Ready ✅
