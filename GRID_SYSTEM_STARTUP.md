# ZESCO Grid Management System - Startup Guide

## System Overview

The ZESCO Grid Management System is a professional-grade real-time electricity grid monitoring and optimization platform. It provides grid operators with comprehensive analytics, predictive insights, and actionable recommendations for managing peak demand, integrating renewable energy, and optimizing grid efficiency.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Supabase account with remote database configured
- Environment variables configured

## Installation & Startup

### Step 1: Install Dependencies

```bash
cd smart-grid-react
npm install
```

This installs:
- React 18.2 - UI framework
- Vite 5.0 - Build tool
- Recharts 2.10 - Data visualization
- Lucide React - Icon library
- Supabase JS - Database client

### Step 2: Verify Environment Configuration

Ensure `.env.local` in the root directory contains:

```
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL
```

### Step 3: Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:5173`

### Step 4: Access the Dashboard

Open your browser and navigate to:
```
http://localhost:5173
```

You should see:
- ZESCO Grid Management header
- Navigation bar with Dashboard, Analytics, Alerts, Settings
- Real-time grid metrics
- Active alerts (if any)
- 24-hour demand forecast
- Renewable energy integration status
- Energy efficiency metrics
- Geographic load distribution

## System Architecture

### Frontend Stack
- **React 18.2**: Component-based UI framework
- **Vite 5.0**: Lightning-fast build tool
- **TypeScript**: Type-safe development
- **Recharts**: Professional data visualizations
- **Lucide React**: Consistent icon system

### Backend Integration
- **Supabase**: PostgreSQL database with real-time capabilities
- **REST API**: Data fetching and aggregation
- **RLS Policies**: Row-level security for data isolation

### Data Flow
```
Devices (ESP32) → Supabase Database
                      ↓
            Grid Analytics Service
                      ↓
        Grid Management Dashboard
                      ↓
            Real-time Visualizations
```

## Key Features

### 1. Real-Time Grid Metrics
- Total demand (MW)
- Peak demand (MW)
- Grid load percentage
- Demand trend analysis
- Grid stability status

### 2. Critical Alert System
- Grid overload detection (>90% load)
- Low renewable generation alerts (<30%)
- Power factor issues (<0.85)
- Demand anomalies

### 3. 24-Hour Demand Forecast
- Hourly predictions with confidence levels
- Renewable availability projection
- Grid capacity headroom
- Automated recommendations

### 4. Renewable Energy Integration
- Solar, wind, hydro capacity tracking
- Current generation monitoring
- Utilization rate analysis
- Integration health assessment

### 5. Energy Efficiency Analysis
- Power factor monitoring
- Peak load distribution
- Off-peak utilization tracking
- Demand response capacity

### 6. Geographic Load Distribution
- Device clustering by location
- Area-specific demand metrics
- Device status monitoring
- Renewable integration potential

## Professional UI Features

### Design System
- **Color Palette**: Professional blue/cyan theme
- **Typography**: Clear hierarchy with 6 font sizes
- **Spacing**: Consistent 8px grid system
- **Shadows**: Depth and elevation indicators
- **Transitions**: Smooth 150-350ms animations

### Responsive Design
- Desktop: Full feature set
- Tablet: Optimized grid layouts
- Mobile: Stacked single-column layout

### Accessibility
- Semantic HTML structure
- ARIA labels for interactive elements
- Keyboard navigation support
- High contrast color ratios
- Focus indicators

## Configuration

### Grid Capacity
Edit `src/services/gridAnalyticsService.ts`:
```typescript
const GRID_CAPACITY_MW = 500; // Adjust to your grid
```

### Alert Thresholds
Modify in `getGridAlerts()` method:
```typescript
if (metrics.gridLoadPercentage > 90) { ... } // Critical
if (renewable.utilizationRate < 30) { ... } // Warning
if (efficiency.averagePowerFactor < 0.85) { ... } // Warning
```

### Renewable Capacities
Update in `getRenewableIntegration()`:
```typescript
const solarCapacity = 100;    // MW
const windCapacity = 80;      // MW
const hydroCapacity = 120;    // MW
```

## Data Refresh Strategy

- Grid metrics: Every 60 seconds
- Location clusters: Every 2 minutes
- Demand forecast: Every 5 minutes
- Alerts: Real-time (event-driven)
- Dashboard: Every 60 seconds

## Performance Optimization

### Database Queries
- Indexes on device_id, timestamp
- Aggregation at database level
- 24-48 hour historical data limit
- Materialized views for complex queries

### Frontend Optimization
- Code splitting by route
- Lazy loading of components
- Memoization of expensive calculations
- Efficient re-render prevention

### Caching Strategy
- Grid metrics: 30 seconds
- Location clusters: 2 minutes
- Forecasts: 5 minutes
- Real-time alerts: No cache

## Troubleshooting

### Dashboard Shows No Data
1. Check Supabase connection in browser console
2. Verify devices have latitude/longitude
3. Ensure raw_readings table has recent data
4. Check RLS policies allow data access

### Slow Performance
1. Check database query performance
2. Reduce refresh interval if needed
3. Implement data caching
4. Use browser DevTools to profile

### Alerts Not Appearing
1. Verify alert thresholds in gridAnalyticsService
2. Check grid metrics calculation
3. Review alert generation logic
4. Check browser console for errors

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Deploy to Production
```bash
# Build
npm run build

# Preview production build locally
npm run preview

# Deploy to your hosting platform
# (Vercel, Netlify, AWS, etc.)
```

## Monitoring & Maintenance

### Daily Tasks
- Review active alerts
- Check grid stability status
- Monitor renewable integration

### Weekly Tasks
- Analyze demand trends
- Review efficiency metrics
- Check data quality

### Monthly Tasks
- Analyze performance trends
- Update forecasting models
- Review and adjust thresholds

### Quarterly Tasks
- Comprehensive system review
- Update renewable capacity data
- Calibrate alert thresholds
- Plan infrastructure upgrades

## Support & Documentation

### Documentation Files
- `SMART_GRID_MANAGEMENT_GUIDE.md` - Complete user guide
- `GRID_METRICS_AND_DECISIONS.md` - Metrics explanation
- `GRID_DASHBOARD_INTEGRATION.md` - Integration guide
- `GRID_DASHBOARD_QUICK_REFERENCE.md` - Quick reference

### Code Structure
```
smart-grid-react/src/
├── components/
│   ├── GridManagementDashboard.tsx
│   └── Navigation.tsx
├── services/
│   └── gridAnalyticsService.ts
├── types/
│   └── gridMetrics.ts
├── lib/
│   └── supabaseClient.ts
├── styles/
│   ├── app.css
│   ├── navigation.css
│   └── grid-dashboard.css
├── App.tsx
└── main.tsx
```

## Next Steps

1. Start the development server: `npm run dev`
2. Access the dashboard at `http://localhost:5173`
3. Review active alerts and grid metrics
4. Configure thresholds for your grid
5. Set up monitoring and alerting
6. Deploy to production

## System Requirements

### Minimum
- 2GB RAM
- 100MB disk space
- Modern browser (Chrome, Firefox, Safari, Edge)
- 5 Mbps internet connection

### Recommended
- 4GB+ RAM
- 500MB disk space
- Latest browser version
- 10+ Mbps internet connection

## License & Support

ZESCO Grid Management System
Version 1.0.0
Built for ZESCO Limited

For support or questions, contact your system administrator.

---

**Ready to manage your smart grid!** Start the application with `npm run dev`
