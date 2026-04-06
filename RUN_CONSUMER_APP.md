# Run Consumer App - Quick Start

## Prerequisites Check

### 1. Docker Services Running
```bash
docker ps
```

Should show:
- `supabase_postgres` (PostgreSQL on 5432)
- `supabase_rest` (PostgREST on 3001)

If not running:
```bash
docker-compose up -d
```

### 2. Test Data in Database
```bash
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM raw_readings;"
```

Should show: `96` or more readings

If not, insert test data:
```bash
psql -h localhost -U postgres -d postgres -f insert_data_auto.sql
```

### 3. Test User Exists
```bash
psql -h localhost -U postgres -d postgres -c "SELECT meter_number FROM users WHERE meter_number='METER-001';"
```

Should show: `METER-001`

---

## Start the App

### Step 1: Install Dependencies (first time only)
```bash
cd consumer-app
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

The app will start at: `http://localhost:5173`

### Step 3: Login
- **Meter Number:** `METER-001`
- **Password:** `password123`

---

## What You'll See

After login, the dashboard shows:

### Energy Overview
- Current Power (Watts)
- Today's Usage (kWh)
- Estimated Cost (ZMW)
- Energy Rate (ZMW/kWh)

### Consumption Trends
- Line chart showing power and energy over time
- Time range selector (24h, 7d, 30d, 1y)

### Cost Analysis
- Daily cost
- Monthly cost
- Yearly cost

### Consumption Patterns
- Peak hours usage (6 PM - 9 PM)
- Off-peak hours usage
- Recommendations

### Historical Comparison
- This month vs last month
- Percentage change

### Export Data
- Download CSV for 30/90/365 days

---

## Troubleshooting

### "Failed to fetch" Error
**Problem:** App can't connect to API
**Solution:**
```bash
# Check if PostgREST is running
curl http://localhost:3001/devices

# If not, start Docker
docker-compose up -d

# Wait 10 seconds and try again
sleep 10
curl http://localhost:3001/devices
```

### Login Fails
**Problem:** Invalid credentials
**Solution:**
```bash
# Verify test user exists
psql -h localhost -U postgres -d postgres \
  -c "SELECT meter_number, password FROM users WHERE meter_number='METER-001';"

# Should show: METER-001 | password123
```

### No Data Showing
**Problem:** Dashboard is empty
**Solution:**
```bash
# Check if readings exist
psql -h localhost -U postgres -d postgres \
  -c "SELECT COUNT(*) FROM raw_readings;"

# If 0, insert test data
psql -h localhost -U postgres -d postgres -f insert_data_auto.sql

# Refresh browser
```

### Port Already in Use
**Problem:** `Port 5173 is already in use`
**Solution:**
```bash
# Kill the process using port 5173
lsof -ti:5173 | xargs kill -9

# Or use a different port
npm run dev -- --port 5174
```

---

## API Endpoints

The app uses these REST API endpoints:

```
POST /rpc/authenticate_user
  - Login with meter number and password

GET /devices?user_id=eq.{user_id}
  - Get user's devices

GET /raw_readings?device_id=eq.{device_id}&order=timestamp.desc&limit=24
  - Get latest readings

GET /raw_readings?device_id=eq.{device_id}&timestamp=gte.{start}&timestamp=lte.{end}
  - Get readings for date range

GET /daily_aggregates?device_id=eq.{device_id}&date=gte.{start_date}
  - Get daily summaries

GET /current_energy_price?limit=1
  - Get current energy price
```

---

## Development

### File Structure
```
consumer-app/
├── src/
│   ├── components/          # React components
│   ├── pages/              # Page components
│   ├── context/            # React context
│   ├── services/           # API services
│   ├── styles/             # CSS files
│   ├── types/              # TypeScript types
│   ├── App.tsx             # Main app
│   └── main.tsx            # Entry point
├── public/                 # Static files
├── index.html              # HTML template
├── vite.config.ts          # Vite config
├── tsconfig.json           # TypeScript config
├── package.json            # Dependencies
└── .env                    # Environment variables
```

### Key Services
- `src/services/authService.ts` - Authentication
- `src/services/dataService.ts` - Data fetching

### Key Components
- `EnergyOverview` - Current metrics
- `ConsumptionChart` - Trend chart
- `BuyingPatterns` - Usage analysis
- `CostCalculator` - Cost breakdown
- `HistoricalAnalysis` - Comparisons
- `CSVExport` - Data export

---

## Environment Variables

File: `consumer-app/.env`

```
VITE_API_URL=http://localhost:3001
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  meter_number TEXT UNIQUE,
  password TEXT,
  name TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Devices Table
```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name TEXT,
  location TEXT,
  device_type TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Raw Readings Table
```sql
CREATE TABLE raw_readings (
  id UUID PRIMARY KEY,
  device_id UUID REFERENCES devices(id),
  timestamp TIMESTAMP,
  voltage NUMERIC,
  current NUMERIC,
  power_w NUMERIC,
  energy_kwh NUMERIC,
  power_factor NUMERIC,
  frequency NUMERIC,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Daily Aggregates Table
```sql
CREATE TABLE daily_aggregates (
  id UUID PRIMARY KEY,
  device_id UUID REFERENCES devices(id),
  date DATE,
  total_energy_kwh NUMERIC,
  avg_power_w NUMERIC,
  peak_power_w NUMERIC,
  min_power_w NUMERIC,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## Next Steps

1. ✅ Start the app: `npm run dev`
2. ✅ Login with `METER-001` / `password123`
3. ✅ View the dashboard
4. ✅ Test all features
5. Add more test users to database
6. Integrate with real ESP32 sensor data
7. Deploy to production

---

**Status:** ✅ Ready to run
**Last Updated:** March 28, 2026
