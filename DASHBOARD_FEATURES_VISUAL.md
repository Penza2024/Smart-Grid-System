# Dashboard Features - Visual Guide

## Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                    ⚡ Smart Grid Energy Monitor                  │
│                      Local Supabase Dashboard                    │
│                                                                   │
│  Status: 🟢 REST API: Connected    🟢 Database: Connected       │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  📊 Users            │  │  🔌 Devices          │  │  📈 Raw Readings     │
│  ─────────────────   │  │  ─────────────────   │  │  ─────────────────   │
│  [Load Users]        │  │  [Load Devices]      │  │  [Load Readings]     │
│  [Clear]             │  │  [Clear]             │  │  [Clear]             │
│                      │  │                      │  │                      │
│  Click to load...    │  │  Click to load...    │  │  Click to load...    │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘

┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  💰 Energy Prices    │  │  📅 Daily Aggregates │  │  🔔 Notifications    │
│  ─────────────────   │  │  ─────────────────   │  │  ─────────────────   │
│  [Load Prices]       │  │  [Load Aggregates]   │  │  [Load Notifications]│
│  [Clear]             │  │  [Clear]             │  │  [Clear]             │
│                      │  │                      │  │                      │
│  Residential         │  │  Click to load...    │  │  💰 price_alert      │
│  ZMW 0.1234/kWh      │  │                      │  │  Price increased     │
│  2024-04-08 10:30    │  │                      │  │  2024-04-08 10:30    │
│                      │  │                      │  │                      │
│  Commercial          │  │                      │  │  ⚡ consumption_alert│
│  ZMW 0.1456/kWh      │  │                      │  │  High power detected │
│  2024-04-08 09:15    │  │                      │  │  2024-04-08 09:15    │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
```

## Notifications Panel

### Display Format
```
┌─────────────────────────────────────────────────────────┐
│  🔔 Notifications                                       │
│  ─────────────────────────────────────────────────────  │
│  [Load Notifications] [Clear]                           │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 💰 price_alert                    2024-04-08    │   │
│  │ Electricity price increased to 0.1234 ZMW/kWh   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ ⚡ consumption_alert               2024-04-08    │   │
│  │ High power consumption detected: 2500W          │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 🔌 device_alert                   2024-04-08    │   │
│  │ Energy monitor battery low: 3.2V                │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ ⚠️ system_alert                   2024-04-08    │   │
│  │ Database sync completed successfully            │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Notification Types
- 💰 **price_alert** - Electricity price changes
- ⚡ **consumption_alert** - High power usage
- 🔌 **device_alert** - Device status issues
- ⚠️ **system_alert** - System events
- 📢 **other** - Generic notifications

## Prices Panel

### Display Format
```
┌─────────────────────────────────────────────────────────┐
│  💰 Energy Prices                                       │
│  ─────────────────────────────────────────────────────  │
│  [Load Prices] [Clear]                                  │
│                                                         │
│  Residential                                            │
│  ZMW 0.1234/kWh                                         │
│  2024-04-08 10:30:45                                    │
│                                                         │
│  Commercial                                             │
│  ZMW 0.1456/kWh                                         │
│  2024-04-08 09:15:30                                    │
│                                                         │
│  Industrial                                             │
│  ZMW 0.0987/kWh                                         │
│  2024-04-08 08:00:15                                    │
│                                                         │
│  Peak Hours                                             │
│  ZMW 0.1567/kWh                                         │
│  2024-04-08 07:45:00                                    │
│                                                         │
│  Off-Peak                                               │
│  ZMW 0.0876/kWh                                         │
│  2024-04-08 06:30:20                                    │
└─────────────────────────────────────────────────────────┘
```

### Price Information
- **Tariff Type**: residential, commercial, industrial, peak, off-peak
- **Price**: Per kWh in ZMW (Zambian Kwacha)
- **Timestamp**: When price was last updated
- **Format**: Formatted to 4 decimal places

## Status Indicators

### Connected State
```
┌─────────────────────────────────────────────────────────┐
│  ⚡ Smart Grid Energy Monitor                           │
│  Local Supabase Dashboard                               │
│                                                         │
│  🟢 REST API: Connected      🟢 Database: Connected     │
└─────────────────────────────────────────────────────────┘
```

### Disconnected State
```
┌─────────────────────────────────────────────────────────┐
│  ⚡ Smart Grid Energy Monitor                           │
│  Local Supabase Dashboard                               │
│                                                         │
│  🔴 REST API: Disconnected   🔴 Database: Disconnected  │
└─────────────────────────────────────────────────────────┘
```

## Data Loading States

### Loading
```
┌─────────────────────────────────────────────────────────┐
│  💰 Energy Prices                                       │
│  ─────────────────────────────────────────────────────  │
│  [Load Prices] [Clear]                                  │
│                                                         │
│  Loading...                                             │
└─────────────────────────────────────────────────────────┘
```

### No Data
```
┌─────────────────────────────────────────────────────────┐
│  💰 Energy Prices                                       │
│  ─────────────────────────────────────────────────────  │
│  [Load Prices] [Clear]                                  │
│                                                         │
│  No prices found                                        │
└─────────────────────────────────────────────────────────┘
```

### Error
```
┌─────────────────────────────────────────────────────────┐
│  💰 Energy Prices                                       │
│  ─────────────────────────────────────────────────────  │
│  [Load Prices] [Clear]                                  │
│                                                         │
│  Supabase fetch failed: HTTP 404: Not Found             │
└─────────────────────────────────────────────────────────┘
```

## Color Scheme

### Status Colors
- 🟢 **Green** - Connected/Success
- 🔴 **Red** - Disconnected/Error
- 🟡 **Yellow** - Loading/Warning

### UI Colors
- **Primary**: #667eea (Purple-blue)
- **Secondary**: #764ba2 (Purple)
- **Background**: Gradient (purple to darker purple)
- **Cards**: White
- **Text**: Dark gray (#333)
- **Borders**: Light gray (#eee)

## Responsive Design

### Desktop (1200px+)
```
┌─────────────────────────────────────────────────────────┐
│  Card 1          Card 2          Card 3                 │
│  ─────────────   ─────────────   ─────────────          │
│  Content         Content         Content                │
│                                                         │
│  Card 4          Card 5          Card 6                 │
│  ─────────────   ─────────────   ─────────────          │
│  Content         Content         Content                │
└─────────────────────────────────────────────────────────┘
```

### Tablet (600px-1200px)
```
┌─────────────────────────────────────────────────────────┐
│  Card 1          Card 2                                 │
│  ─────────────   ─────────────                          │
│  Content         Content                                │
│                                                         │
│  Card 3          Card 4                                 │
│  ─────────────   ─────────────                          │
│  Content         Content                                │
│                                                         │
│  Card 5          Card 6                                 │
│  ─────────────   ─────────────                          │
│  Content         Content                                │
└─────────────────────────────────────────────────────────┘
```

### Mobile (<600px)
```
┌─────────────────────────────────────────────────────────┐
│  Card 1                                                 │
│  ─────────────────────────────────────────────────────  │
│  Content                                                │
│                                                         │
│  Card 2                                                 │
│  ─────────────────────────────────────────────────────  │
│  Content                                                │
│                                                         │
│  Card 3                                                 │
│  ─────────────────────────────────────────────────────  │
│  Content                                                │
└─────────────────────────────────────────────────────────┘
```

## Interaction Flow

### 1. Page Load
```
User opens dashboard.html
    ↓
Check API status (green/red indicator)
    ↓
Auto-load notifications (if available)
    ↓
Auto-load prices (if available)
    ↓
Display dashboard with data
```

### 2. Load Notifications
```
User clicks "Load Notifications"
    ↓
Show "Loading..." message
    ↓
Fetch from /notifications_log (unread only)
    ↓
Format with emoji and timestamps
    ↓
Display in card
```

### 3. Load Prices
```
User clicks "Load Prices"
    ↓
Show "Loading..." message
    ↓
Fetch from /energy_prices (latest 10)
    ↓
Format with currency and timestamps
    ↓
Display in card
```

### 4. Error Handling
```
API request fails
    ↓
Show error message with details
    ↓
User can retry by clicking button again
    ↓
Or check troubleshooting guide
```

## Keyboard Shortcuts

- **Tab** - Navigate between buttons
- **Enter** - Click focused button
- **Scroll** - View more data in cards

## Accessibility Features

- ✅ Semantic HTML structure
- ✅ Color contrast meets WCAG standards
- ✅ Keyboard navigation support
- ✅ Clear error messages
- ✅ Loading state indicators
- ✅ Responsive design for all screen sizes

## Performance Metrics

### Load Times
- Page load: < 1 second
- API response: < 500ms
- Notification fetch: < 1 second
- Price fetch: < 1 second

### Data Limits
- Notifications: 10 most recent unread
- Prices: 10 most recent
- Readings: 10 most recent
- Aggregates: 10 most recent days

## Browser Compatibility

- ✅ Chrome/Chromium (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements

- 📊 Real-time charts and graphs
- 🔄 Auto-refresh intervals
- 📱 Mobile app integration
- 🔐 User authentication
- 💾 Data export (CSV, JSON)
- 🔔 Push notifications
- 📈 Advanced analytics
- 🎨 Dark mode theme
