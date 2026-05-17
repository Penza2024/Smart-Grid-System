# Smart Grid Consumer App

A modern, responsive energy monitoring application for consumers to track their electricity usage, costs, and consumption patterns.

## Features

✅ **User Authentication**
- Meter number + password login
- Secure session management
- Auto-logout after inactivity

✅ **Real-Time Monitoring**
- Current power consumption (Watts)
- Today's energy usage (kWh)
- Estimated daily cost
- Live energy price display

✅ **Consumption Analytics**
- 24-hour, 7-day, 30-day, and yearly trends
- Peak vs off-peak usage analysis
- Weekday vs weekend comparison
- Consumption pattern visualization

✅ **Cost Tracking**
- Daily, monthly, and yearly cost breakdown
- Month-over-month comparison
- Cost estimation and budgeting
- Savings recommendations

✅ **Data Export**
- CSV export (30/90/365 days)
- Customizable date ranges
- Batch export capability

✅ **Notifications**
- Real-time alerts
- High usage warnings
- Anomaly notifications
- Notification preferences

✅ **Mobile Responsive**
- Mobile-first design
- Touch-friendly interface
- Optimized for all screen sizes
- Progressive Web App (PWA) support

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript
- **UI Components:** Recharts, Lucide Icons
- **Backend:** Supabase (PostgreSQL, Auth, Real-time)
- **Styling:** CSS3 with CSS Variables
- **Build:** Vite
- **Testing:** Vitest, React Testing Library

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase project (local or cloud)

### Installation

1. **Clone the repository**
```bash
cd consumer-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
VITE_SUPABASE_URL=http://localhost:3000
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

4. **Start development server**
```bash
npm run dev
```

The app will open at `http://localhost:5174`

## Project Structure

```
consumer-app/
├── src/
│   ├── components/          # React components
│   │   ├── EnergyOverview.tsx
│   │   ├── ConsumptionChart.tsx
│   │   ├── BuyingPatterns.tsx
│   │   ├── CostCalculator.tsx
│   │   ├── HistoricalAnalysis.tsx
│   │   ├── CSVExport.tsx
│   │   ├── NotificationsPanel.tsx
│   │   ├── Header.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/             # React Context
│   │   └── AuthContext.tsx
│   ├── pages/               # Page components
│   │   ├── LoginPage.tsx
│   │   └── DashboardPage.tsx
│   ├── lib/                 # Utilities
│   │   └── supabaseClient.ts
│   ├── styles/              # CSS files
│   │   ├── index.css
│   │   ├── auth.css
│   │   ├── dashboard.css
│   │   └── components.css
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
├── index.html               # HTML template
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Usage

### Login

1. Enter your meter number (e.g., `METER-001`)
2. Enter your password
3. Click "Login"

### Dashboard

Once logged in, you'll see:

- **Energy Overview:** Current power, today's usage, estimated cost, energy rate
- **Consumption Trends:** Charts showing usage over selected time period
- **Cost Analysis:** Daily, monthly, and yearly cost breakdown
- **Consumption Patterns:** Peak/off-peak analysis and recommendations
- **Historical Comparison:** Month-over-month and year-over-year trends
- **Data Export:** Download your data as CSV

### Time Range Selection

Use the buttons to switch between:
- Last 24 Hours
- Last 7 Days
- Last 30 Days
- Last Year

### Notifications

Click the bell icon to view:
- Real-time alerts
- High usage warnings
- Anomaly notifications
- Device status updates

## Development

### Available Scripts

```bash
# Start development server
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

### Code Style

- ESLint for code quality
- Prettier for code formatting
- TypeScript for type safety

### Component Development

Each component follows this structure:

```typescript
import React from 'react';
import { supabase } from '../lib/supabaseClient';
import '../styles/components.css';

interface ComponentProps {
  deviceId: string;
}

export function ComponentName({ deviceId }: ComponentProps) {
  // Component logic
  return (
    // JSX
  );
}
```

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

// Get daily aggregates
const { data } = await supabase
  .from('daily_aggregates')
  .select('*')
  .eq('device_id', deviceId);

// Call RPC functions
const { data } = await supabase.rpc('get_peak_hours_usage', {
  p_device_id: deviceId,
  p_days_back: 30,
});
```

### Real-Time Subscriptions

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

The app uses CSS variables for theming:

```css
--primary: #3b82f6
--success: #10b981
--warning: #f59e0b
--danger: #ef4444
--gray-50 to --gray-900
```

### Responsive Design

Mobile-first approach with breakpoints:
- Mobile: 320px - 767px
- Tablet: 768px - 1023px
- Desktop: 1024px+

## Performance

- Code splitting with lazy loading
- Image optimization
- CSS minification
- Service worker caching
- Database query optimization
- Real-time subscriptions with auto-reconnect

## Security

- Row-level security (RLS) at database level
- JWT token-based authentication
- HTTPS only
- Secure password storage
- Auto-logout on inactivity
- Session timeout warnings

## Testing

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
npm run test:e2e
```

### Coverage

Target: >80% code coverage

## Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel (Free Tier)

See the main project docs for full instructions:
- [`docs/07_vercel_deployment.md`](../docs/07_vercel_deployment.md) — Vercel-specific guide
- [`README.md`](../README.md#vercel-deployment-free-tier) — Quick deployment section

Quick steps:
1. Push repo to GitHub
2. Vercel → Add New Project → Import repo → Root directory: `consumer-app`
3. Framework: Vite, Build: `npm run build`, Output: `dist`
4. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` as env vars
5. Deploy

### Environment Variables

Set these in your deployment platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL`
- `VITE_APP_NAME`

## Troubleshooting

### Login Issues

- Verify meter number format (e.g., `METER-001`)
- Check password is correct
- Ensure Supabase is running

### Data Not Showing

- Check device has readings in database
- Verify RLS policies are configured
- Check browser console for errors

### Real-Time Updates Not Working

- Verify WebSocket connection
- Check Supabase subscriptions are enabled
- Restart the app

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

MIT

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the documentation
3. Contact support

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] AI-powered recommendations
- [ ] Comparative analytics
- [ ] Smart home integration
- [ ] Demand response
- [ ] Community benchmarking
- [ ] Gamification

## Changelog

### v1.0.0 (Initial Release)
- User authentication
- Real-time monitoring
- Consumption analytics
- Cost tracking
- Data export
- Notifications
- Mobile responsive design
