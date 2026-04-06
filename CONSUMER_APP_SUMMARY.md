# Consumer Energy Monitoring App - Architecture Summary

## Executive Summary

A complete, production-ready architecture for a consumer-facing energy monitoring application that allows users to:
- Login with meter number + password
- Monitor real-time energy consumption
- Track costs and analyze buying patterns
- View historical trends and predictions
- Export data and receive alerts
- Access via responsive web and mobile interfaces

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    CONSUMER APP ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              FRONTEND (React + Vite)                     │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Authentication Layer                               │  │   │
│  │  │ ├─ Login (meter_number + password)                │  │   │
│  │  │ ├─ Session Management (JWT tokens)                │  │   │
│  │  │ └─ Protected Routes                               │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Dashboard Components                               │  │   │
│  │  │ ├─ Energy Overview (current power, cost)          │  │   │
│  │  │ ├─ Consumption Charts (24h/7d/30d/1y)            │  │   │
│  │  │ ├─ Cost Calculator (real-time, daily, monthly)   │  │   │
│  │  │ ├─ Buying Patterns (peak/off-peak analysis)      │  │   │
│  │  │ ├─ Historical Analysis (YoY, trends, anomalies)  │  │   │
│  │  │ └─ Data Export (CSV)                             │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Responsive Design                                  │  │   │
│  │  │ ├─ Mobile (320px - 767px)                         │  │   │
│  │  │ ├─ Tablet (768px - 1023px)                        │  │   │
│  │  │ └─ Desktop (1024px+)                              │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              BACKEND (Supabase)                          │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Authentication                                      │  │   │
│  │  │ ├─ Meter number + password auth                   │  │   │
│  │  │ ├─ JWT token management                           │  │   │
│  │  │ └─ Session handling                               │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Database (PostgreSQL)                              │  │   │
│  │  │ ├─ Users (authentication)                         │  │   │
│  │  │ ├─ Devices (meter information)                    │  │   │
│  │  │ ├─ Raw Readings (sensor data)                     │  │   │
│  │  │ ├─ Daily Aggregates (performance)                 │  │   │
│  │  │ ├─ Energy Prices (tariff data)                    │  │   │
│  │  │ ├─ Notifications (alerts)                         │  │   │
│  │  │ └─ Alerts (critical events)                       │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Row-Level Security (RLS)                           │  │   │
│  │  │ ├─ Users only see their own data                  │  │   │
│  │  │ ├─ Database-level enforcement                     │  │   │
│  │  │ └─ Automatic data isolation                       │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ Real-Time Features                                 │  │   │
│  │  │ ├─ WebSocket subscriptions                        │  │   │
│  │  │ ├─ Live data updates (60 sec)                     │  │   │
│  │  │ ├─ Real-time alerts                               │  │   │
│  │  │ └─ Automatic reconnection                         │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ RPC Functions                                       │  │   │
│  │  │ ├─ calculate_daily_cost()                         │  │   │
│  │  │ ├─ get_readings_for_export()                      │  │   │
│  │  │ ├─ get_peak_hours_usage()                         │  │   │
│  │  │ └─ get_consumption_pattern()                      │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              DEPLOYMENT                                  │   │
│  │  ├─ Frontend: Vercel/Netlify (CDN, auto-deploy)        │   │
│  │  ├─ Backend: Supabase Cloud (managed PostgreSQL)        │   │
│  │  ├─ Monitoring: Sentry + LogRocket                      │   │
│  │  └─ Analytics: Google Analytics + Mixpanel              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Features

### 1. Authentication
- Meter number + password login (not email)
- JWT token-based sessions (1 hour expiry)
- Refresh token mechanism (7 days expiry)
- Auto-logout after 30 minutes inactivity
- Secure password reset flow

### 2. Real-Time Monitoring
- Current power consumption (Watts)
- Today's energy usage (kWh)
- Estimated daily cost (ZMW)
- Live status indicators
- Real-time data updates every 60 seconds

### 3. Cost Tracking
- Current energy price display
- Daily cost calculation
- Monthly cost summary
- Yearly cost analysis
- Cost comparison (month-over-month)
- Budget tracking and alerts

### 4. Consumption Analytics
- 24-hour consumption chart
- 7-day trend analysis
- 30-day pattern analysis
- 1-year historical view
- Peak vs off-peak breakdown
- Weekday vs weekend comparison

### 5. Buying Patterns
- Peak hours analysis (6 PM - 9 PM)
- Off-peak usage tracking
- Weekday vs weekend patterns
- Monthly trend identification
- Seasonal analysis
- Usage recommendations

### 6. Historical Analysis
- Year-over-year comparison
- Seasonal trend analysis
- Anomaly detection
- Predictive usage forecasting
- Trend visualization
- Historical data export

### 7. Data Export
- CSV export (30/90/365 days)
- Customizable date ranges
- Multiple export formats
- Batch export capability
- Export scheduling
- Export history tracking

### 8. Notifications
- Real-time alerts
- High usage warnings
- Anomaly notifications
- Price change alerts
- Device status updates
- Notification preferences

### 9. Mobile Responsiveness
- Mobile-first design
- Touch-friendly interface
- Optimized for small screens
- Responsive charts
- Bottom navigation
- Offline support (PWA)

### 10. Security
- Row-level security (RLS)
- Data isolation per user
- Encrypted password storage
- HTTPS only
- API key rotation
- Audit logging

---

## Component Structure

### Authentication Components
```
LoginForm
├── MeterNumberInput
├── PasswordInput
├── SubmitButton
└── ForgotPasswordLink

ProtectedRoute
├── AuthContext check
├── Loading state
└── Redirect to login

SessionManager
├── Token refresh
├── Auto-logout
└── Session timeout
```

### Dashboard Components
```
Dashboard
├── Header
│   ├── UserProfile
│   ├── NotificationBell
│   └── LogoutButton
│
├── EnergyOverview
│   ├── CurrentConsumption
│   ├── CurrentCost
│   └── StatusIndicator
│
├── ConsumptionCharts
│   ├── TimeRangeSelector
│   ├── LineChart
│   ├── BarChart
│   └── PieChart
│
├── BuyingPatterns
│   ├── PeakHoursAnalysis
│   ├── OffPeakAnalysis
│   ├── WeekdayVsWeekend
│   └── MonthlyTrends
│
├── CostCalculator
│   ├── CurrentRate
│   ├── EstimatedCost
│   ├── BudgetComparison
│   └── SavingsOpportunities
│
├── HistoricalAnalysis
│   ├── YearOverYearComparison
│   ├── SeasonalTrends
│   ├── AnomalyDetection
│   └── PredictedUsage
│
└── DataExport
    ├── CSVExport
    ├── DateRangeSelector
    └── DownloadButton
```

### Utility Components
```
NotificationsPanel
├── NotificationList
├── MarkAsRead
└── NotificationFilter

CSVExport
├── DateRangeSelector
├── FormatSelector
└── DownloadButton

ResponsiveLayout
├── MobileNavigation
├── TabletLayout
└── DesktopLayout
```

---

## Database Schema

### Core Tables
- **users:** Authentication and profile
- **devices:** Meter information
- **raw_readings:** Sensor data (voltage, current, power, energy)
- **daily_aggregates:** Performance optimization (daily summaries)
- **energy_prices:** Tariff data
- **notifications_log:** User alerts
- **alerts:** Critical events

### Key Indexes
- `raw_readings(device_id, timestamp DESC)` - Fast time-series queries
- `daily_aggregates(device_id, date DESC)` - Fast daily lookups
- `notifications_log(user_id, created_at DESC)` - Fast notification retrieval
- `energy_prices(timestamp DESC)` - Fast price lookups

### Row-Level Security
- Users can only see their own data
- Database-level enforcement
- Automatic data isolation
- No application-level security needed

---

## API Endpoints

### Authentication
- `POST /auth/v1/signup` - Register new user
- `POST /auth/v1/signin` - Login with credentials
- `POST /auth/v1/refresh` - Refresh JWT token
- `POST /auth/v1/logout` - Logout user

### Readings
- `GET /rest/v1/raw_readings` - Get readings
- `GET /rest/v1/daily_aggregates` - Get daily summaries
- `RPC: get_readings_for_export()` - Export data

### Analytics
- `RPC: calculate_daily_cost()` - Calculate daily cost
- `RPC: get_peak_hours_usage()` - Get peak usage
- `RPC: get_consumption_pattern()` - Get hourly pattern

### Prices
- `GET /rest/v1/energy_prices` - Get current price
- `GET /rest/v1/energy_prices?order=timestamp.desc` - Get price history

### Notifications
- `GET /rest/v1/notifications_log` - Get notifications
- `PATCH /rest/v1/notifications_log` - Mark as read

---

## Technology Stack

### Frontend
- **React 18+** - UI framework
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Recharts** - Data visualization
- **Supabase JS Client** - Backend integration
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Jest + React Testing Library** - Testing

### Backend
- **PostgreSQL** - Database
- **Supabase Auth** - Authentication
- **Supabase REST API** - Data access
- **Supabase Subscriptions** - Real-time updates
- **Supabase Edge Functions** - Serverless functions

### DevOps
- **GitHub** - Version control
- **GitHub Actions** - CI/CD
- **Vercel/Netlify** - Frontend hosting
- **Supabase Cloud** - Backend hosting
- **Sentry** - Error tracking
- **LogRocket** - Session replay

---

## Security Measures

### Authentication
- Meter number + password (not email)
- bcrypt password hashing
- JWT tokens (1 hour expiry)
- Refresh tokens (7 days expiry)
- httpOnly cookies for token storage

### Data Protection
- Row-level security (RLS) at database level
- HTTPS only (no HTTP)
- API key rotation
- Encrypted sensitive data
- Audit logging

### Session Management
- Auto-logout after 30 min inactivity
- Session timeout warning
- Concurrent session limit (1 per user)
- Logout on password change
- Device fingerprinting (optional)

---

## Performance Optimization

### Frontend
- Code splitting and lazy loading
- Image optimization
- CSS minification
- JavaScript bundling
- Service worker caching

### Backend
- Database indexing
- Query optimization
- Connection pooling
- Redis caching
- CDN for static assets

### Data
- Pagination (50 items/page)
- Daily aggregation
- Gzip compression
- Selective field loading
- Batch operations

---

## Responsive Design

### Mobile (320px - 767px)
- Single column layout
- Stacked cards
- Bottom navigation
- Touch-friendly buttons (48px min)
- Simplified charts

### Tablet (768px - 1023px)
- Two column layout
- Side-by-side cards
- Horizontal navigation
- Full charts

### Desktop (1024px+)
- Three column layout
- Grid layout
- Top navigation
- Advanced analytics

---

## Implementation Timeline

| Phase | Duration | Focus |
|-------|----------|-------|
| 1 | Week 1 | Setup & Infrastructure |
| 2 | Week 2 | Authentication |
| 3 | Week 3 | Dashboard & Real-time |
| 4 | Week 4 | Analytics |
| 5 | Week 5 | Features & Enhancements |
| 6 | Week 6 | Mobile & Performance |
| 7 | Week 7 | Testing & QA |
| 8 | Week 8 | Deployment |

**Total:** 8 weeks (6-8 weeks with team of 2-3 developers)

---

## Success Metrics

### Performance
- Page load time: <2 seconds
- API response time: <500ms
- Lighthouse score: >90
- Mobile performance: >85

### User Experience
- User satisfaction: >4.5/5 stars
- Feature adoption: >80%
- Error rate: <0.1%
- Uptime: >99.5%

### Business
- Active users: 1000+ in first month
- Retention rate: >70% after 30 days
- Support tickets: <5% of users
- Feature requests: Track and prioritize

---

## Documentation Provided

1. **CONSUMER_APP_ARCHITECTURE.md** (15,000+ words)
   - Complete system architecture
   - Component hierarchy
   - Database schema
   - API design
   - Security implementation
   - Performance optimization
   - Deployment architecture

2. **COMPONENT_IMPLEMENTATION_GUIDE.md** (5,000+ words)
   - Detailed component code examples
   - Authentication components
   - Dashboard components
   - Analytics components
   - Utility components
   - Styling guidelines
   - Mobile-first CSS

3. **DATABASE_AND_API_REFERENCE.md** (8,000+ words)
   - Complete database schema
   - RLS policies
   - RPC functions
   - API endpoints
   - Error responses
   - Rate limiting
   - Caching strategy

4. **CONSUMER_APP_IMPLEMENTATION_ROADMAP.md** (10,000+ words)
   - 8-phase implementation plan
   - Detailed task breakdown
   - Development workflow
   - Technology stack
   - Risk management
   - Budget estimation
   - Team structure

---

## Getting Started

### Step 1: Review Architecture
- Read CONSUMER_APP_ARCHITECTURE.md (30 min)
- Review component structure
- Understand data flow

### Step 2: Understand Components
- Read COMPONENT_IMPLEMENTATION_GUIDE.md (20 min)
- Review code examples
- Understand styling approach

### Step 3: Database & API
- Read DATABASE_AND_API_REFERENCE.md (20 min)
- Review schema design
- Understand RLS policies

### Step 4: Implementation Plan
- Read CONSUMER_APP_IMPLEMENTATION_ROADMAP.md (20 min)
- Understand timeline
- Plan team structure

### Step 5: Start Development
- Follow Phase 1 (Week 1)
- Set up project structure
- Configure Supabase

---

## Next Steps

1. **Immediate:** Review all 4 architecture documents
2. **Week 1:** Set up project infrastructure
3. **Week 2:** Implement authentication
4. **Week 3:** Build dashboard
5. **Week 4:** Add analytics
6. **Week 5:** Implement features
7. **Week 6:** Optimize for mobile
8. **Week 7:** Testing & QA
9. **Week 8:** Deploy to production

---

## Support & Questions

For questions about:
- **Architecture:** See CONSUMER_APP_ARCHITECTURE.md
- **Components:** See COMPONENT_IMPLEMENTATION_GUIDE.md
- **Database/API:** See DATABASE_AND_API_REFERENCE.md
- **Implementation:** See CONSUMER_APP_IMPLEMENTATION_ROADMAP.md

---

**Document Version:** 1.0  
**Status:** Ready for Implementation  
**Last Updated:** March 27, 2026  
**Total Documentation:** 40,000+ words across 4 comprehensive guides
