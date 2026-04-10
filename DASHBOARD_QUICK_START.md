# Dashboard Quick Start

## What's New

The ESP32 dashboard (`dashboard.html`) now connects directly to your Supabase instance to fetch:
- **Real-time notifications** from the database
- **Current electricity prices** 
- **Historical energy data**
- **Device and user information**

## Getting Started

### 1. Start Services
```bash
docker-compose up -d
```

### 2. Open Dashboard
- **Option A**: Open `dashboard.html` in your browser
- **Option B**: Access from ESP32: `http://192.168.1.100`

### 3. View Data
- **Notifications** auto-load on page load (unread only)
- **Prices** auto-load on page load (latest 10)
- Click buttons to load other data:
  - Users
  - Devices
  - Raw Readings
  - Daily Aggregates

## Key Features

### Notifications Panel
- Shows unread alerts only
- Displays type, message, and timestamp
- Emoji indicators for alert types:
  - 💰 Price alerts
  - ⚡ Consumption alerts
  - 🔌 Device alerts
  - ⚠️ System alerts

### Prices Panel
- Shows latest electricity prices
- Displays price per kWh in ZMW
- Shows tariff type (residential, commercial, etc.)
- Formatted with proper currency

### Status Indicators
- Green dot = Connected to database
- Red dot = Connection failed
- Shows at top of page

## API Endpoints

All requests go to: `http://localhost:3001`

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

## Troubleshooting

### Dashboard Shows "Disconnected"
```bash
# Check if services are running
docker-compose ps

# Restart services
docker-compose restart postgrest
```

### No Data Appears
```bash
# Check if tables exist
curl http://localhost:3001/notifications_log

# Insert test data
psql -h localhost -U postgres -d postgres
INSERT INTO notifications_log (type, message) VALUES ('test', 'Test notification');
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type) VALUES (0.1234, 'residential');
```

### CORS Errors
- Local PostgREST doesn't require CORS
- Check browser console for actual error
- Verify API URL is correct: `http://localhost:3001`

## Database Connection

**PostgreSQL**:
- Host: `localhost`
- Port: `5432`
- User: `postgres`
- Password: `postgres`
- Database: `postgres`

**PostgREST API**:
- URL: `http://localhost:3001`
- No authentication required (local network)

## Next Steps

1. Insert test notifications and prices
2. Configure auto-refresh intervals
3. Customize notification display
4. Add more data sources
5. Deploy to production

## Files Modified

- `dashboard.html` - Enhanced with Supabase integration
- `ESP32_SUPABASE_DASHBOARD_GUIDE.md` - Detailed documentation
- `DASHBOARD_QUICK_START.md` - This file

## Support

For detailed information, see: `ESP32_SUPABASE_DASHBOARD_GUIDE.md`
