# 📖 Documentation Index

Your Smart Grid System comes with comprehensive documentation. Here's where to find what you need:

## 🚀 Getting Started

### **START HERE:** [`SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md)
- **Time to read:** 5 minutes
- **What it covers:** Quick start guide to send your first sensor reading
- **Best for:** Getting live data on the dashboard in minutes

### [`SYSTEM_COMPLETE.md`](./SYSTEM_COMPLETE.md)
- **Time to read:** 10 minutes
- **What it covers:** Complete system overview and current status
- **Best for:** Understanding what's working and what's next

---

## 📚 Detailed Guides

### [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md)
- **Time to read:** 20 minutes
- **What it covers:**
  - ChirpStack setup and configuration
  - Creating devices for 8 Lusaka residential areas
  - Postman collection setup
  - Data flow architecture
  - Troubleshooting
- **Best for:** Understanding the complete integration

### [`SQL_SETUP.md`](./SQL_SETUP.md)
- **Time to read:** 5 minutes
- **What it covers:**
  - Database schema creation
  - RPC function setup
  - Policy configuration
  - Troubleshooting database issues
- **Best for:** Database and backend setup

---

## 🔧 Configuration Files

### [`POSTMAN_SENSOR_SIMULATION.json`](./POSTMAN_SENSOR_SIMULATION.json)
- **What it is:** Postman collection
- **Contains:** Pre-configured requests for all 8 Lusaka areas
- **How to use:** 
  1. Open Postman
  2. Click "Import"
  3. Select this file
  4. Send requests to test
- **Best for:** Manual testing and debugging

### [`sensor-simulator.js`](./sensor-simulator.js)
- **What it is:** Node.js automation script
- **Does:** Sends simulated readings every 15 minutes (configurable)
- **How to use:**
  ```bash
  npm install  # Installs axios dependency
  npm run simulate  # Runs the simulator
  ```
- **Best for:** Continuous data generation

---

## 📋 Project Documentation

### [`README.md`](./README.md)
- Project overview
- Features and architecture

### [`PROJECT_STATUS.md`](./PROJECT_STATUS.md)
- Detailed project completion status
- Feature breakdown

### [`OBJECTIVES_STATUS.md`](./OBJECTIVES_STATUS.md)
- Project objectives and tracking

### [`SETUP_CHECKLIST.md`](./SETUP_CHECKLIST.md)
- Step-by-step setup instructions

---

## 🗄️ Database Files

### `/sql/migration.sql`
- Complete database schema
- Table definitions
- RLS policies
- Basic RPC functions

### `/sql/energy_functions.sql`
- Energy aggregation functions
- Hourly and daily totals
- Device-specific queries

---

## 💻 Source Code Structure

### `/src/App.tsx`
- Main React application
- Tab navigation (Map/Analytics/Charts)

### `/src/components/`
- `SensorMap.tsx` - Interactive Leaflet map
- `GridAnalytics.tsx` - Dashboard statistics
- `EnergyCharts.tsx` - Chart visualization
- `DeviceDetails.tsx` - Device detail page

### `/src/services/`
- `readings.ts` - Supabase RPC queries
- `edge.ts` - Edge function integration
- `energyHistory.ts` - Energy data aggregation

### `/src/context/`
- `SensorsContext.tsx` - React context for sensor data

---

## 🎯 Common Tasks

### **I want to...**

#### Send a test reading immediately
👉 Follow [`SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md) Step 2: Use Postman

#### Understand the data flow
👉 Read [`SYSTEM_COMPLETE.md`](./SYSTEM_COMPLETE.md) - Data Flow Architecture section

#### Run automated simulation
👉 See [`SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md) Step 3: Automate with Node.js

#### Change data interval from 15 to 5 minutes
👉 Run: `SEND_INTERVAL=300000 npm run simulate`

#### Set up ChirpStack from scratch
👉 Follow Part 1-3 of [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md)

#### Fix database errors
👉 Check ["Troubleshooting" section in `SQL_SETUP.md`](./SQL_SETUP.md#troubleshooting)

#### Debug dashboard not showing data
👉 See ["Troubleshooting" section in `SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md#-troubleshooting)

#### Deploy to production
👉 Sections in [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md) Part 8

---

## 📊 Lusaka Residential Areas

Your system simulates 8 real areas:

| Area | Coordinates | DevEUI |
|------|-------------|--------|
| Kabulonga | -17.7845, 25.2815 | 0080000000000001 |
| Libala | -17.8521, 25.2940 | 0080000000000002 |
| Woodlands | -17.8156, 25.3012 | 0080000000000003 |
| Rhodes Park | -17.8423, 25.3245 | 0080000000000004 |
| Avondale | -17.7923, 25.2563 | 0080000000000005 |
| Lusaka West | -17.8634, 25.1892 | 0080000000000006 |
| Munali | -17.9156, 25.2834 | 0080000000000007 |
| Garden City | -17.7834, 25.3156 | 0080000000000008 |

See [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md) for details.

---

## 🔗 External Resources

### ChirpStack
- **Homepage:** https://www.chirpstack.io/
- **API Docs:** https://www.chirpstack.io/api/
- **Docker Setup:** https://www.chirpstack.io/guides/docker/

### Supabase
- **Homepage:** https://supabase.com/
- **Docs:** https://supabase.com/docs/
- **Realtime:** https://supabase.com/docs/guides/realtime
- **Edge Functions:** https://supabase.com/docs/guides/functions

### React & Mapping
- **Leaflet:** https://leafletjs.com/
- **React-Leaflet:** https://react-leaflet.js.org/
- **React Docs:** https://react.dev/
- **Chart.js:** https://www.chartjs.org/

### LoRaWAN
- **LoRa Alliance:** https://lora-alliance.org/
- **LoRaWAN Spec:** https://lora-alliance.org/lorawan-specifications/
- **Zambia Frequencies:** 915 MHz (AU915 region)

---

## 📱 Dashboard Features

### Map View
- Interactive Leaflet map centered on Lusaka
- Color-coded device markers (OK/Warning/Error)
- Click markers to see device details
- Real-time status indicators

### Analytics Dashboard
- Grid statistics (voltage, current, power averages)
- Device status breakdown
- Battery level monitoring
- Real-time updates

### Energy Charts
- 24-hour hourly trends (line chart)
- 7-day daily totals (bar chart)
- 30-day daily totals (bar chart)
- Time range selector buttons

### Device Details
- Device information card
- Real-time electrical parameters
- Device-specific energy charts
- Back button to map

---

## 🛠️ Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React | 18.3 |
| **Build** | Vite | 5.4 |
| **Language** | TypeScript | 5.5 |
| **Mapping** | Leaflet + React-Leaflet | 1.9 + 4.2 |
| **Charts** | Chart.js + react-chartjs-2 | Latest |
| **Backend** | Supabase | Latest |
| **Database** | PostgreSQL | 15+ |
| **API** | PostgREST + Edge Functions | Latest |
| **Server** | LoRaWAN ChirpStack | 4.0+ |
| **Testing** | Vitest | 1.1 |

---

## 💾 File Organization

```
Smart Grid System/
├── README.md
├── SYSTEM_COMPLETE.md ⭐ 
├── SENSOR_DATA_QUICKSTART.md ⭐
├── CHIRPSTACK_SIMULATION_GUIDE.md
├── SQL_SETUP.md
├── PROJECT_STATUS.md
├── DOCUMENTATION_INDEX.md (this file)
├── sensor-simulator.js
├── POSTMAN_SENSOR_SIMULATION.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
│
├── sql/
│   ├── migration.sql
│   ├── energy_functions.sql
│   └── setup.sql
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── styles.css
│   ├── components/
│   │   ├── SensorMap.tsx
│   │   ├── GridAnalytics.tsx
│   │   ├── EnergyCharts.tsx
│   │   ├── DeviceDetails.tsx
│   │   ├── heatUtils.ts
│   │   └── __tests__/
│   ├── services/
│   │   ├── readings.ts
│   │   ├── edge.ts
│   │   └── energyHistory.ts
│   ├── context/
│   │   └── SensorsContext.tsx
│   └── lib/
│       └── supabaseClient.ts
│
├── supabase/
│   └── functions/
│       ├── data/
│       ├── ingest-chirpstack/
│       └── deno.jsonc
│
└── .env.local (not in git - contains secrets)
```

---

## 🎓 Learning Path

### For Total Beginners
1. Read [`SYSTEM_COMPLETE.md`](./SYSTEM_COMPLETE.md) - Overview
2. Follow [`SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md) - Option 1 (Manual)
3. Watch data appear on dashboard
4. Read tech stack section below

### For Developers
1. Review [`SYSTEM_COMPLETE.md`](./SYSTEM_COMPLETE.md) - Architecture
2. Follow [`SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md) - Option 3 (Node.js)
3. Review source code in `/src`
4. Read [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md) - Parts 5-8

### For DevOps/Infrastructure
1. Read [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md) - Complete
2. Review [`SQL_SETUP.md`](./SQL_SETUP.md) - Database setup
3. Check `/supabase/functions` - Edge function deployment
4. Plan production infrastructure

---

## ✨ Pro Tips

1. **Version your data intervals:** Keep config in `.env` for easy switching
2. **Monitor Supabase:** Check Edge Function logs for ingestion errors
3. **Use Postman collection:** Easy to share with team members
4. **Automate with Node.js:** Let it run overnight, check results morning
5. **Scale gradually:** Start 15min, then 5min, then production intervals
6. **Archive demo data:** Keep simulation runs in a database table
7. **Set alerts:** Create RLS policies to trigger on unusual readings

---

## 🆘 Getting Help

### Check These First
1. ✅ [`SENSOR_DATA_QUICKSTART.md`](./SENSOR_DATA_QUICKSTART.md#-troubleshooting) - Troubleshooting
2. ✅ [`CHIRPSTACK_SIMULATION_GUIDE.md`](./CHIRPSTACK_SIMULATION_GUIDE.md#troubleshooting) - More troubleshooting
3. ✅ Browser console (F12) - JavaScript errors
4. ✅ Supabase logs - Backend errors

### Still Stuck?
1. Check error message carefully
2. Verify all prerequisites are installed
3. Ensure ports are not conflicting
4. Try restarting all services
5. Check firewall/network settings
6. Review environment variables

---

## 📞 Contact & Support

This system was built with ❤️ for Lusaka Smart Grid project.

For issues or questions:
1. Check documentation first
2. Review source code comments
3. Check browser/server logs
4. Consult external resources above

---

**Last Updated:** November 19, 2025  
**Version:** 1.0 Complete  
**Status:** ✅ Production Ready
