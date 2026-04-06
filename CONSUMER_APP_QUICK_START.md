# Consumer App - Quick Start Guide

## What You're Getting

A complete, production-ready consumer energy monitoring application with:
- ✅ Meter number + password authentication
- ✅ Real-time energy consumption monitoring
- ✅ Cost tracking and analysis
- ✅ Consumption patterns and trends
- ✅ Historical data analysis
- ✅ CSV data export
- ✅ Real-time notifications
- ✅ Mobile-responsive design

## Project Location

```
consumer-app/
├── src/
│   ├── components/          # All UI components
│   ├── context/             # Authentication context
│   ├── pages/               # Login & Dashboard pages
│   ├── lib/                 # Supabase client
│   ├── styles/              # CSS files
│   ├── types/               # TypeScript types
│   ├── App.tsx              # Main app
│   └── main.tsx             # Entry point
├── index.html               # HTML template
├── package.json             # Dependencies
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript config
└── README.md                # Full documentation
```

## Installation (5 minutes)

### 1. Navigate to consumer app
```bash
cd consumer-app
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_SUPABASE_URL=http://localhost:3000
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlc3QiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNTc0OTIwMCwiZXhwIjoxOTMxMzI1MjAwfQ.CRXP3CSJqr0GYw27nssvNkqsATwVd4AI8Ug6won27s8
```

### 4. Start development server
```bash
npm run dev
```

The app will open at `http://localhost:5174`

## First Time Setup

### 1. Create a Test User

In your database, create a test user:

```sql
INSERT INTO public.users (email, meter_number, password_hash, name)
VALUES (
  'test@meter.local',
  'METER-001',
  crypt('password123', gen_salt('bf')),
  'Test User'
);
```

### 2. Create a Test Device

```sql
INSERT INTO public.devices (user_id, meter_number, device_name, location, latitude, longitude)
SELECT id, 'METER-001', 'Test Meter', 'Test Location', -15.3875, 28.3228
FROM public.users
WHERE meter_number = 'METER-001';
```

### 3. Insert Test Data

Use the existing script:
```bash
psql -h localhost -U postgres -d postgres -f insert_data_auto.sql
```

### 4. Login to App

- Meter Number: `METER-001`
- Password: `password123`

## Key Features

### 1. Authentication
- Login with meter number + password
- Secure session management
- Auto-logout after 30 minutes

### 2. Real-Time Monitoring
- Current power consumption (Watts)
- Today's energy usage (kWh)
- Estimated daily cost
- Current energy price

### 3. Consumption Analytics
- 24-hour, 7-day, 30-day, 1-year trends
- Peak vs off-peak usage
- Weekday vs weekend comparison
- Consumption patterns

### 4. Cost Tracking
- Daily, monthly, yearly costs
- Month-over-month comparison
- Cost estimation
- Savings recommendations

### 5. Data Export
- CSV export (30/90/365 days)
- Customizable date ranges
- One-click download

### 6. Notifications
- Real-time alerts
- High usage warnings
- Anomaly notifications
- Notification history

## Component Overview

### Pages
- **LoginPage** - Authentication (meter number + password)
- **DashboardPage** - Main dashboard with all features

### Components
- **EnergyOverview** - Current power, usage, cost, price
- **ConsumptionChart** - Line chart with time range selector
- **BuyingPatterns** - Peak/off-peak analysis
- **CostCalculator** - Daily/monthly/yearly costs
- **HistoricalAnalysis** - Month-over-month comparison
- **CSVExport** - Data export functionality
- **NotificationsPanel** - Real-time notifications
- **Header** - App header with user menu
- **ProtectedRoute** - Route guard for authentication

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Lint code
npm run lint
```

## File Structure Explained

### src/types/index.ts
TypeScript interfaces for all data types:
- User, Device, Reading, DailyAggregate
- EnergyPrice, Notification, Alert
- Context types

### src/context/AuthContext.tsx
Global authentication state:
- Login/logout/signup functions
- User state management
- Session handling

### src/lib/supabaseClient.ts
Supabase client initialization:
- URL and API key configuration
- Singleton instance

### src/pages/
Page components:
- LoginPage: Authentication UI
- DashboardPage: Main dashboard layout

### src/components/
Reusable components:
- Energy monitoring components
- Analytics components
- Utility components

### src/styles/
CSS files:
- index.css: Global styles
- auth.css: Authentication styles
- dashboard.css: Dashboard layout
- components.css: Component styles

## API Integration

### Authentication
```typescript
// Login
await supabase.auth.signInWithPassword({
  email: `${meterNumber}@meter.local`,
  password,
});

// Logout
await supabase.auth.signOut();
```

### Data Fetching
```typescript
// Get readings
const { data } = await supabase
  .from('raw_readings')
  .select('*')
  .eq('device_id', deviceId);

// Call RPC functions
const { data } = await supabase.rpc('get_peak_hours_usage', {
  p_device_id: deviceId,
  p_days_back: 30,
});
```

### Real-Time Updates
```typescript
const subscription = supabase
  .from('raw_readings')
  .on('INSERT', (payload) => {
    // Handle new reading
  })
  .subscribe();
```

## Styling

### CSS Variables
```css
--primary: #3b82f6
--success: #10b981
--warning: #f59e0b
--danger: #ef4444
--gray-50 to --gray-900
```

### Responsive Breakpoints
- Mobile: 320px - 767px
- Tablet: 768px - 1023px
- Desktop: 1024px+

## Troubleshooting

### Login Not Working
- Check meter number format (e.g., `METER-001`)
- Verify password is correct
- Ensure Supabase is running on localhost:3000

### Data Not Showing
- Verify device has readings in database
- Check RLS policies are configured
- Check browser console for errors

### Real-Time Updates Not Working
- Verify WebSocket connection
- Check Supabase subscriptions are enabled
- Restart the app

## Next Steps

1. **Customize Branding**
   - Update logo in Header component
   - Modify colors in CSS variables
   - Update app name in index.html

2. **Add More Features**
   - Budget alerts
   - Comparative analytics
   - Smart recommendations
   - Mobile app (React Native)

3. **Deploy to Production**
   - Build: `npm run build`
   - Deploy to Vercel/Netlify
   - Set environment variables

4. **Monitor Performance**
   - Set up error tracking (Sentry)
   - Add analytics (Google Analytics)
   - Monitor API performance

## Documentation

- **Full Architecture:** See `CONSUMER_APP_ARCHITECTURE.md`
- **Component Guide:** See `COMPONENT_IMPLEMENTATION_GUIDE.md`
- **API Reference:** See `DATABASE_AND_API_REFERENCE.md`
- **Implementation Roadmap:** See `CONSUMER_APP_IMPLEMENTATION_ROADMAP.md`

## Support

For detailed information:
1. Check `consumer-app/README.md`
2. Review component code comments
3. Check TypeScript types for data structures
4. Review Supabase documentation

## Success Checklist

- [ ] App installed and dependencies resolved
- [ ] Environment variables configured
- [ ] Test user created in database
- [ ] Test device created in database
- [ ] Test data inserted
- [ ] App starts without errors
- [ ] Can login with test credentials
- [ ] Dashboard displays data
- [ ] Charts render correctly
- [ ] Real-time updates working
- [ ] CSV export working
- [ ] Notifications displaying

## Performance Tips

- Use time range selector to limit data
- Enable caching for frequently accessed data
- Optimize database queries with indexes
- Use lazy loading for components
- Monitor API response times

## Security Notes

- Never commit `.env.local` to git
- Use environment variables for secrets
- Enable RLS policies on all tables
- Validate user input on frontend
- Use HTTPS in production
- Rotate API keys regularly

---

**Status:** ✅ Ready to Use  
**Version:** 1.0.0  
**Last Updated:** March 27, 2026
