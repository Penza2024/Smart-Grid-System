# Consumer-Facing Energy Monitoring App Architecture

## Overview
A complete energy monitoring application for residential users to track consumption, costs, and trends.

## System Architecture

### 1. Authentication Layer
- Meter number + password login
- JWT token-based session management
- Row-level security (RLS) for data isolation

### 2. Frontend Architecture (React + Vite)
- Responsive design (mobile-first)
- Real-time data updates via Supabase subscriptions
- Progressive Web App (PWA) capabilities

### 3. Backend (Supabase PostgreSQL)
- User authentication and profiles
- Device/meter management
- Energy readings storage
- Cost calculations
- Historical data aggregation

### 4. Data Flow
User Login → Authentication → Device Access → Real-time Readings → Dashboard Display

## Component Structure

### Authentication Components
- LoginForm: Meter number + password input
- SessionManager: Token handling and refresh
- ProtectedRoute: Route guards for authenticated pages

### Dashboard Components
- EnergyOverview: Current consumption snapshot
- ConsumptionChart: 24h/7d/30d/1y trends
- CostCalculator: Real-time cost display
- BuyingPatterns: Peak/off-peak analysis
- HistoricalAnalysis: Year-over-year comparison

### Utility Components
- CSVExport: Data export functionality
- NotificationsPanel: Real-time alerts
- ResponsiveLayout: Mobile-optimized UI

## Database Schema

### Core Tables
- users (authentication)
- devices (meter information)
- raw_readings (sensor data)
- daily_aggregates (performance optimization)
- energy_prices (tariff data)
- notifications_log (user alerts)

## Security Implementation
- RLS policies for data isolation
- Encrypted password storage
- API key management
- Secure credential handling

## Responsive Design Strategy
- Mobile-first CSS approach
- Breakpoints: 320px, 768px, 1024px, 1440px
- Touch-friendly UI elements
- Optimized charts for small screens

## Performance Optimization
- Data aggregation (daily/monthly)
- Pagination for historical data
- Lazy loading of charts
- Caching strategies

## Deployment Architecture
- Frontend: Vercel/Netlify
- Backend: Supabase Cloud
- Real-time: WebSocket subscriptions
- Edge Functions: Data processing

## Key Features
1. Real-time consumption monitoring
2. Cost tracking and budgeting
3. Consumption trends and patterns
4. Peak usage alerts
5. Historical data analysis
6. CSV export capability
7. Mobile-responsive interface
8. Offline-first PWA support


---

## DETAILED ARCHITECTURE

### Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. User enters meter_number + password                     │
│     ↓                                                        │
│  2. Frontend sends to Supabase Auth                         │
│     ↓                                                        │
│  3. Supabase validates credentials                          │
│     ↓                                                        │
│  4. JWT token issued (valid 1 hour)                         │
│     ↓                                                        │
│  5. Refresh token stored (valid 7 days)                     │
│     ↓                                                        │
│  6. User redirected to dashboard                            │
│     ↓                                                        │
│  7. All subsequent requests include JWT                     │
│     ↓                                                        │
│  8. RLS policies enforce data isolation                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Data Isolation Strategy

```
┌─────────────────────────────────────────────────────────────┐
│              ROW-LEVEL SECURITY (RLS)                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  User A (meter_001)                                         │
│  ├─ Can see: Own devices, readings, costs                   │
│  ├─ Cannot see: Other users' data                           │
│  └─ RLS Policy: WHERE user_id = auth.uid()                 │
│                                                              │
│  User B (meter_002)                                         │
│  ├─ Can see: Own devices, readings, costs                   │
│  ├─ Cannot see: Other users' data                           │
│  └─ RLS Policy: WHERE user_id = auth.uid()                 │
│                                                              │
│  Database enforces at query level (not application)         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Frontend Component Hierarchy

```
App.tsx (Root)
├── AuthContext (Global auth state)
├── SensorsContext (Global sensor data)
│
├── LoginPage
│   ├── LoginForm
│   │   ├── MeterNumberInput
│   │   ├── PasswordInput
│   │   └── SubmitButton
│   └── ForgotPasswordLink
│
├── Dashboard (Protected Route)
│   ├── Header
│   │   ├── UserProfile
│   │   ├── NotificationBell
│   │   └── LogoutButton
│   │
│   ├── MainContent
│   │   ├── EnergyOverview
│   │   │   ├── CurrentConsumption
│   │   │   ├── CurrentCost
│   │   │   └── StatusIndicator
│   │   │
│   │   ├── ConsumptionCharts
│   │   │   ├── TimeRangeSelector (24h/7d/30d/1y)
│   │   │   ├── LineChart (consumption over time)
│   │   │   ├── BarChart (daily breakdown)
│   │   │   └── PieChart (peak vs off-peak)
│   │   │
│   │   ├── BuyingPatterns
│   │   │   ├── PeakHoursAnalysis
│   │   │   ├── OffPeakHoursAnalysis
│   │   │   ├── WeekdayVsWeekend
│   │   │   └── MonthlyTrends
│   │   │
│   │   ├── CostCalculator
│   │   │   ├── CurrentRate
│   │   │   ├── EstimatedCost
│   │   │   ├── BudgetComparison
│   │   │   └── SavingsOpportunities
│   │   │
│   │   ├── HistoricalAnalysis
│   │   │   ├── YearOverYearComparison
│   │   │   ├── SeasonalTrends
│   │   │   ├── AnomalyDetection
│   │   │   └── PredictedUsage
│   │   │
│   │   └── DataExport
│   │       ├── CSVExport
│   │       ├── DateRangeSelector
│   │       └── DownloadButton
│   │
│   ├── Sidebar
│   │   ├── DeviceList
│   │   ├── Settings
│   │   ├── Notifications
│   │   └── Help
│   │
│   └── Footer
│       ├── LastUpdateTime
│       ├── DataRefreshStatus
│       └── SupportLink
│
└── SettingsPage (Protected Route)
    ├── ProfileSettings
    ├── DeviceManagement
    ├── NotificationPreferences
    └── PrivacySettings
```

### Database Schema (Consumer App)

```sql
-- Users table (authentication)
users
├── id (UUID, PK)
├── email (unique)
├── meter_number (unique)
├── password_hash (encrypted)
├── name
├── phone
├── address
├── created_at
└── updated_at

-- Devices/Meters table
devices
├── id (UUID, PK)
├── user_id (FK → users)
├── meter_number (unique)
├── meter_type (single-phase/three-phase)
├── installation_date
├── location
├── latitude
├── longitude
├── status (active/inactive)
├── created_at
└── updated_at

-- Raw readings (sensor data)
raw_readings
├── id (UUID, PK)
├── device_id (FK → devices)
├── timestamp
├── voltage (V)
├── current (A)
├── power (W)
├── energy (kWh)
├── power_factor
├── frequency (Hz)
├── created_at
└── INDEX: (device_id, timestamp DESC)

-- Daily aggregates (performance)
daily_aggregates
├── id (UUID, PK)
├── device_id (FK → devices)
├── date
├── total_kwh
├── peak_power
├── avg_power
├── cost_estimated
├── peak_hours_usage
├── off_peak_usage
├── created_at
└── UNIQUE: (device_id, date)

-- Energy prices (tariff data)
energy_prices
├── id (UUID, PK)
├── timestamp
├── price_per_kwh_zmw
├── tariff_type (residential/commercial)
├── peak_hours (JSON)
├── off_peak_hours (JSON)
├── source_api
└── created_at

-- Notifications
notifications_log
├── id (UUID, PK)
├── user_id (FK → users)
├── device_id (FK → devices)
├── type (alert/info/warning)
├── message
├── read (boolean)
├── created_at
└── INDEX: (user_id, created_at DESC)

-- Alerts
alerts
├── id (UUID, PK)
├── device_id (FK → devices)
├── alert_type (overvoltage/overcurrent/anomaly)
├── severity (low/medium/high/critical)
├── message
├── resolved (boolean)
├── created_at
└── resolved_at
```

### API Endpoints (Supabase RPC Functions)

```
Authentication:
  POST /auth/v1/signup
  POST /auth/v1/signin
  POST /auth/v1/refresh
  POST /auth/v1/logout

Readings:
  GET /rest/v1/raw_readings?device_id=X&limit=100
  GET /rest/v1/daily_aggregates?device_id=X&date_range=30d
  RPC: get_readings_for_export(device_id, days_back)

Costs:
  RPC: calculate_daily_cost(device_id, date)
  RPC: get_monthly_cost(device_id, month)
  RPC: get_yearly_cost(device_id, year)

Patterns:
  RPC: get_peak_hours_usage(device_id, date_range)
  RPC: get_consumption_pattern(device_id, days_back)
  RPC: get_anomalies(device_id, sensitivity)

Prices:
  GET /rest/v1/energy_prices?limit=1&order=timestamp.desc
  RPC: get_price_history(days_back)

Notifications:
  GET /rest/v1/notifications_log?user_id=X&limit=50
  PATCH /rest/v1/notifications_log?id=X (mark as read)
```

### Real-Time Features

```
Supabase Subscriptions:
├── raw_readings (new data every 60 seconds)
├── energy_prices (updates hourly)
├── notifications_log (alerts in real-time)
└── alerts (critical events immediately)

WebSocket Connection:
├── Auto-reconnect on disconnect
├── Exponential backoff retry
├── Heartbeat every 30 seconds
└── Graceful degradation if offline
```

### Mobile Responsiveness

```
Breakpoints:
├── Mobile (320px - 767px)
│   ├── Single column layout
│   ├── Stacked cards
│   ├── Bottom navigation
│   ├── Touch-friendly buttons (48px min)
│   └── Simplified charts
│
├── Tablet (768px - 1023px)
│   ├── Two column layout
│   ├── Side-by-side cards
│   ├── Horizontal navigation
│   └── Full charts
│
└── Desktop (1024px+)
    ├── Three column layout
    ├── Grid layout
    ├── Top navigation
    └── Advanced analytics

Mobile-First CSS:
├── Base styles for mobile
├── @media (min-width: 768px) for tablet
├── @media (min-width: 1024px) for desktop
└── Touch events for mobile interactions
```

### Cost Calculation Logic

```
Daily Cost Calculation:
├── Get daily energy consumption (kWh)
├── Get current tariff rate (ZMW/kWh)
├── Apply peak/off-peak multipliers
├── Calculate: cost = energy × rate × multiplier
├── Store in daily_aggregates
└── Display on dashboard

Monthly Cost:
├── Sum all daily costs
├── Apply fixed charges (if any)
├── Apply taxes/levies
├── Display with breakdown

Estimated Cost (Real-time):
├── Current power (W)
├── Multiply by hours remaining in day
├── Convert to kWh
├── Multiply by current rate
├── Add to today's cost so far
└── Display as "Estimated daily cost"
```

### Buying Patterns Analysis

```
Peak Hours Analysis:
├── Identify peak hours (typically 6-9 PM)
├── Calculate usage during peak hours
├── Calculate cost during peak hours
├── Compare to off-peak usage
├── Show percentage of daily consumption

Weekday vs Weekend:
├── Aggregate weekday consumption
├── Aggregate weekend consumption
├── Calculate average per day
├── Show comparison chart
├── Identify patterns

Monthly Trends:
├── Calculate daily average per month
├── Show month-over-month comparison
├── Identify seasonal patterns
├── Predict next month usage
└── Suggest optimization opportunities
```

### Historical Data Analysis

```
Year-Over-Year Comparison:
├── Get same month from previous year
├── Compare daily consumption
├── Calculate percentage change
├── Show trend chart
├── Identify growth/reduction

Seasonal Trends:
├── Group data by season (Q1-Q4)
├── Calculate average per season
├── Show seasonal pattern
├── Predict next season
└── Suggest seasonal adjustments

Anomaly Detection:
├── Calculate rolling average
├── Identify outliers (>2σ)
├── Flag unusual consumption
├── Suggest investigation
└── Alert user if critical

Predictive Usage:
├── Use historical data
├── Apply trend analysis
├── Predict next 7/30 days
├── Show confidence interval
└── Suggest budget planning
```

### Error Handling & Offline Support

```
Network Errors:
├── Detect connection loss
├── Show offline indicator
├── Queue actions for retry
├── Sync when reconnected
└── Notify user of status

Data Validation:
├── Validate meter number format
├── Validate password strength
├── Validate date ranges
├── Validate numeric inputs
└── Show clear error messages

Fallback Strategies:
├── Cache last 7 days of data
├── Show cached data when offline
├── Disable real-time updates
├── Queue notifications
└── Sync when online
```

### Security Measures

```
Authentication:
├── Meter number + password (not email)
├── Password hashing (bcrypt)
├── JWT tokens (1 hour expiry)
├── Refresh tokens (7 days expiry)
└── Secure token storage (httpOnly cookies)

Data Protection:
├── RLS policies (database level)
├── HTTPS only (no HTTP)
├── API key rotation
├── Encrypted sensitive data
└── Audit logging

Session Management:
├── Auto-logout after 30 min inactivity
├── Session timeout warning
├── Concurrent session limit (1 per user)
├── Logout on password change
└── Device fingerprinting (optional)
```

### Performance Optimization

```
Frontend:
├── Code splitting (lazy loading)
├── Image optimization
├── CSS minification
├── JavaScript bundling
├── Caching strategies

Backend:
├── Database indexing
├── Query optimization
├── Connection pooling
├── Caching (Redis)
├── CDN for static assets

Data:
├── Pagination (50 items/page)
├── Aggregation (daily/monthly)
├── Compression (gzip)
├── Selective field loading
└── Batch operations
```

### Deployment Architecture

```
Frontend Deployment:
├── Build: npm run build
├── Output: dist/ folder
├── Deploy to: Vercel/Netlify
├── CDN: Cloudflare
├── SSL: Let's Encrypt
└── Domain: energy-monitor.local

Backend Deployment:
├── Database: Supabase Cloud
├── Auth: Supabase Auth
├── Functions: Supabase Edge Functions
├── Storage: Supabase Storage
├── Monitoring: Supabase Logs
└── Backups: Automated daily

Environment Variables:
├── VITE_SUPABASE_URL
├── VITE_SUPABASE_ANON_KEY
├── VITE_API_ENDPOINT
├── VITE_APP_NAME
└── VITE_APP_VERSION
```

### Testing Strategy

```
Unit Tests:
├── Authentication logic
├── Cost calculations
├── Data validation
├── Utility functions
└── Component rendering

Integration Tests:
├── Login flow
├── Data fetching
├── Real-time updates
├── Export functionality
└── Error handling

E2E Tests:
├── Complete user journey
├── Dashboard functionality
├── Data accuracy
├── Mobile responsiveness
└── Performance metrics

Test Coverage Target: >80%
```

### Monitoring & Analytics

```
User Analytics:
├── Login frequency
├── Feature usage
├── Session duration
├── Device types
└── Geographic distribution

Performance Metrics:
├── Page load time
├── API response time
├── Database query time
├── Error rate
└── Uptime percentage

Business Metrics:
├── Active users
├── Retention rate
├── Feature adoption
├── Support tickets
└── User satisfaction
```

### Future Enhancements

```
Phase 2:
├── Mobile app (React Native)
├── Smart recommendations
├── Budget alerts
├── Comparative analytics
└── Integration with smart home

Phase 3:
├── AI-powered insights
├── Predictive maintenance
├── Demand response
├── Community benchmarking
└── Gamification

Phase 4:
├── IoT device integration
├── Advanced forecasting
├── Automated optimization
├── Multi-property support
└── API for third-party apps
```

---

## IMPLEMENTATION CHECKLIST

### Phase 1: Authentication (Week 1)
- [ ] Design login UI
- [ ] Implement meter number + password auth
- [ ] Set up JWT token management
- [ ] Create protected routes
- [ ] Implement session timeout
- [ ] Add password reset flow

### Phase 2: Dashboard (Week 2)
- [ ] Create dashboard layout
- [ ] Implement real-time consumption display
- [ ] Add current cost display
- [ ] Create time range selector
- [ ] Implement consumption charts
- [ ] Add responsive design

### Phase 3: Analytics (Week 3)
- [ ] Implement buying patterns analysis
- [ ] Create historical data views
- [ ] Add year-over-year comparison
- [ ] Implement anomaly detection
- [ ] Add predictive usage
- [ ] Create trend analysis

### Phase 4: Features (Week 4)
- [ ] Implement CSV export
- [ ] Add notifications system
- [ ] Create alert management
- [ ] Implement settings page
- [ ] Add user profile management
- [ ] Create help/support section

### Phase 5: Optimization (Week 5)
- [ ] Performance testing
- [ ] Mobile optimization
- [ ] Caching implementation
- [ ] Database optimization
- [ ] Error handling
- [ ] Offline support

### Phase 6: Testing & Deployment (Week 6)
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests
- [ ] Security audit
- [ ] Performance audit
- [ ] Production deployment

---

## SUCCESS METRICS

- Page load time: <2 seconds
- API response time: <500ms
- Mobile responsiveness: 100% on all devices
- Data accuracy: 99.9%
- Uptime: 99.5%
- User satisfaction: >4.5/5 stars
- Feature adoption: >80%
- Error rate: <0.1%

---

**Document Version:** 1.0  
**Status:** Ready for Implementation  
**Last Updated:** March 27, 2026
