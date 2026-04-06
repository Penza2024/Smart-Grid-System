# QUICK START: POPULATE DATABASE WITH ONE WEEK OF DATA

## ⚡ 5-Minute Setup

### Step 1: Get Your Supabase Keys (2 minutes)

Go to [Supabase Dashboard](https://app.supabase.com) → Your Project → Settings → API

Copy these three values:
```
VITE_SUPABASE_URL          = https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY     = eyJhbGci... (copy entire key)
SUPABASE_SERVICE_ROLE_KEY  = eyJhbGci... (copy the secret one)
```

### Step 2: Create `.env.local` File (1 minute)

Create a file named `.env.local` in your project root (`/Users/mapalopenza/Smart Grid System/`) with:

```bash
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
```

### Step 3: Install Dependencies (1 minute)

```bash
npm install @supabase/supabase-js
```

### Step 4: Run Data Insertion (1 minute)

```bash
node insert-week-data.js
```

**You should see:**
```
📊 Step 1: Creating/Verifying Admin User...
  ✅ Admin user exists: uuid

📱 Step 2: Registering 8 Devices...
  ✅ Device exists: Kabulonga
  ✅ Device exists: Libala
  ... (6 more)

📈 Step 3: Generating 7 Days of Readings...
  📍 Kabulonga: Inserting 672 readings...
  ✅ Kabulonga: Complete (672 readings, 8 alerts)
  ... (7 more neighborhoods)

✨ DATA INSERTION COMPLETE

Summary:
  📊 Total readings inserted: 5,376
  🚨 Total alerts generated: 64
  📍 Devices configured: 8
```

## ✅ What Gets Inserted

| Item | Count | Details |
|------|-------|---------|
| **Neighborhoods** | 8 | Kabulonga, Libala, Woodlands, Rhodes Park, Avondale, Lusaka West, Munali, Garden City |
| **Devices** | 8 | 1 smart meter per neighborhood with real GPS coordinates |
| **Readings** | 5,376 | 7 days × 24 hours × 4 readings/hour (15-min intervals) |
| **Alerts** | 50-80 | Overvoltage, overcurrent, offline events |
| **Location History** | 56 | Daily location tracking for 8 devices over 7 days |

## 📊 Sample Data Points Per Reading

Each reading includes:
- ⏱️ Timestamp (15-minute intervals)
- 🔌 Voltage (210-240V, realistic patterns)
- 🔋 Current (2-15A, time-of-day variation)
- 📈 Power (calculated from V×I)
- ⚡ Energy (kWh consumed in 15 minutes)
- 📍 Latitude/Longitude (exact neighborhood coordinates)
- 📡 Signal Quality (SNR, RSSI)
- 🔋 Battery Level (85-95%)

## 🚀 Verify It Worked

### Option 1: Check in Supabase Dashboard

1. Go to Supabase Dashboard → Your Project → SQL Editor
2. Run this query:

```sql
SELECT 
  d.device_name,
  COUNT(r.id) as reading_count,
  MIN(r.recorded_at) as first_reading,
  MAX(r.recorded_at) as last_reading
FROM readings r
JOIN devices d ON r.device_id = d.id
GROUP BY d.device_name
ORDER BY d.device_name;
```

**Expected Result:**
```
device_name          | reading_count | first_reading              | last_reading
─────────────────────┼───────────────┼────────────────────────────┼──────────────────────────
Smart Meter - Avon.. | 672           | 2025-11-18 00:00:00+00     | 2025-11-25 00:00:00+00
Smart Meter - Gard.. | 672           | 2025-11-18 00:00:00+00     | 2025-11-25 00:00:00+00
Smart Meter - Kab..  | 672           | 2025-11-18 00:00:00+00     | 2025-11-25 00:00:00+00
... (5 more)
```

### Option 2: Check Total Count

```sql
SELECT COUNT(*) as total_readings FROM readings;
-- Expected: 5376
```

### Option 3: View Latest Reading

```sql
SELECT * FROM get_latest_readings_with_coords() LIMIT 1;
-- Shows latest reading with all details
```

## 🎨 View Data in Dashboard

### Start React App
```bash
npm run dev
```

### Open Dashboard
Visit: **http://localhost:5173**

### What You'll See

**Map View:**
- ✅ 8 green markers for all neighborhoods
- ✅ Zoom/pan to explore areas
- ✅ Click markers for device details

**Energy Charts:**
- ✅ 24-hour chart: Last 24 hours with 15-minute granularity
- ✅ 7-day chart: Daily consumption for the week
- ✅ 30-day chart: Monthly view (shows your 7 days of data)

**Analytics:**
- ✅ Total power consumption
- ✅ Peak demand
- ✅ Device status
- ✅ Alert count

**Device Details:**
- ✅ Individual neighborhood consumption
- ✅ Time-of-day patterns
- ✅ Real-time readings
- ✅ Performance metrics

## 🔧 Troubleshooting

### ❌ Error: "SUPABASE_SERVICE_ROLE_KEY not set"

**Solution:** Add to `.env.local`:
```bash
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

Get it from: Supabase Dashboard → Settings → API → Copy `service_role` (the secret key, not the anon key)

### ❌ Error: "ENOENT: no such file or directory, open '.env.local'"

**Solution:** Create the file manually or use the setup helper:
```bash
node setup-env.js
```

This will prompt you for your credentials and create `.env.local` automatically.

### ❌ Error: "Invalid API key"

**Solutions:**
1. Verify you copied the FULL key (including all characters)
2. Check you didn't accidentally use the wrong key type
3. Try regenerating keys in Supabase Dashboard

### ❌ Data not showing in dashboard

**Checklist:**
- [ ] Run: `node insert-week-data.js`
- [ ] Verify: No errors in terminal
- [ ] Check: `SELECT COUNT(*) FROM readings;` returns 5376
- [ ] Refresh: Browser cache (Ctrl+Shift+Delete)
- [ ] Restart: `npm run dev`

## 📝 Sample Data Characteristics

### Morning Peak (08:00)
```
Voltage: 225-235V
Current: 7-9A
Power:   1,500-1,800W
```

### Evening Peak (19:00) - Highest Usage
```
Voltage: 220-230V
Current: 11-13A
Power:   2,300-2,800W
```

### Midnight (00:00) - Lowest Usage
```
Voltage: 235-240V
Current: 1.5-2.5A
Power:   300-500W
```

## 🎯 What to Do Next

1. **Review Dashboard**
   - Verify all 8 neighborhoods show on map
   - Check energy consumption patterns
   - Confirm alerts are generated

2. **Analyze Patterns**
   - Morning peaks (cooking, heating)
   - Evening peaks (highest consumption)
   - Midnight valleys (minimum load)
   - Time-of-day variation

3. **Test Features**
   - Click devices for details
   - Change chart time ranges
   - Sort by consumption
   - Filter by alert type

4. **Share Results**
   - Screenshot dashboard
   - Export data for analysis
   - Document system capabilities

## 💡 Advanced Options

### Generate More Data

Edit `insert-week-data.js`:
```javascript
const DAYS_OF_DATA = 7;      // Change to 14, 30, etc.
const INTERVAL_MINUTES = 15; // Change to 5, 30, 60
```

Then run again:
```bash
node insert-week-data.js
```

### Use Setup Helper

Run interactive setup:
```bash
node setup-env.js
```

This will:
- ✅ Prompt for Supabase credentials
- ✅ Create `.env.local` automatically
- ✅ Validate all required keys
- ✅ Confirm project name

## 📞 Support

**For environment issues:**
```bash
node setup-env.js
```

**For data insertion issues:**
```bash
node insert-week-data.js 2>&1 | head -20
```

**For dashboard issues:**
- Clear browser cache: Ctrl+Shift+Delete
- Check browser console: F12 → Console tab
- Verify readings exist: Query Supabase

## ✨ Success!

Once complete, your system will have:
- ✅ 8 devices registered across Lusaka
- ✅ 5,376 realistic sensor readings
- ✅ 7 days of historical data
- ✅ 50+ automated alerts
- ✅ Location tracking
- ✅ Full dashboard functionality

**You're ready to present this as a working Smart Grid System! 🎉**

---

**Document:** QUICK_START_SETUP.md  
**Created:** November 25, 2025  
**Project:** Smart Energy Metering System  
**Student:** Astone Banda (202104965)
