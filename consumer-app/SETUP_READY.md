# Consumer App - Ready to Run

## Prerequisites
✅ Docker services running (PostgreSQL + PostgREST)
✅ Test data inserted into database
✅ Authentication function created
✅ Test user created: `METER-001` / `password123`

## Quick Start

### 1. Install Dependencies
```bash
cd consumer-app
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 3. Login
- **Meter Number:** `METER-001`
- **Password:** `password123`

## What's Working

✅ **Authentication** - Direct REST API authentication (no Supabase auth required)
✅ **Device Fetching** - Loads devices from database
✅ **Energy Overview** - Shows current power, today's usage, cost, and energy rate
✅ **Consumption Chart** - Displays power and energy trends
✅ **Buying Patterns** - Analyzes peak vs off-peak usage
✅ **Cost Calculator** - Calculates daily, monthly, and yearly costs
✅ **Historical Analysis** - Compares this month vs last month
✅ **CSV Export** - Exports data for 30/90/365 days
✅ **Mobile Responsive** - Works on all screen sizes

## Architecture

### Services
- `src/services/authService.ts` - REST API authentication
- `src/services/dataService.ts` - Energy data fetching

### Components
- `EnergyOverview` - Current metrics
- `ConsumptionChart` - Trend visualization
- `BuyingPatterns` - Usage analysis
- `CostCalculator` - Cost breakdown
- `HistoricalAnalysis` - Month-to-month comparison
- `CSVExport` - Data export
- `Header` - Navigation
- `NotificationsPanel` - Alerts

### Pages
- `LoginPage` - Authentication
- `DashboardPage` - Main dashboard

## API Endpoints Used

- `POST /rpc/authenticate_user` - Login
- `GET /devices` - List user devices
- `GET /raw_readings` - Get energy readings
- `GET /daily_aggregates` - Get daily summaries
- `GET /current_energy_price` - Get current price

## Environment Variables

```
VITE_API_URL=http://localhost:3001
```

## Troubleshooting

### "Failed to fetch" errors
- Ensure Docker services are running: `docker ps`
- Check PostgREST is on port 3001: `curl http://localhost:3001/devices`

### Login fails
- Verify test user exists: `psql -h localhost -U postgres -d postgres -c "SELECT * FROM users WHERE meter_number='METER-001';"`
- Check password is correct: `password123`

### No data showing
- Verify test data was inserted: `psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM raw_readings;"`
- Should show 96+ readings

## Next Steps

1. Add more test users to the database
2. Integrate with real ESP32 sensor data
3. Set up real energy pricing API
4. Deploy to production

---

**Status:** ✅ Ready to run
**Last Updated:** March 28, 2026
