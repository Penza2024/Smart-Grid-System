# Consumer App Optimization - Visual Guide

## Dashboard Layout Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                          HEADER                                 │
│  Device Name: "Main Meter" | Notifications | Settings           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    LIVE DATA PANEL                              │
│  Real-time power from ESP32: 1,250W | Voltage: 230V | Freq: 50Hz│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   ENERGY OVERVIEW (ENHANCED)                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────┐│
│  │ Current      │ │ Today's      │ │ Today's      │ │ Energy  ││
│  │ Power        │ │ Usage        │ │ Cost         │ │ Rate    ││
│  │ 1,250 W      │ │ 45.32 kWh    │ │ ZMW 6.80     │ │ ZMW 0.15││
│  └──────────────┘ └──────────────┘ └──────────────┘ └─────────┘│
│                                                                  │
│  MONTHLY BUDGET TRACKING                                        │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────┐│
│  │ Monthly      │ │ Monthly      │ │ Budget       │ │ Days    ││
│  │ Usage        │ │ Spend        │ │ Remaining    │ │ Left    ││
│  │ 1,245 kWh    │ │ ZMW 186.75   │ │ ZMW 313.25   │ │ 15 days ││
│  └──────────────┘ └──────────────┘ └──────────────┘ └─────────┘│
│                                                                  │
│  Budget Used: 37% ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│  Status: ✅ On Track                                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              PERSONALIZED INSIGHTS (NEW)                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ✅ Great Job!                                               ││
│  │ You used 12% less energy today than yesterday.              ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 💡 Peak Hour Savings                                        ││
│  │ Shift heavy appliance usage to off-peak hours to reduce     ││
│  │ costs.                                                      ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 💡 Appliance Tips                                           ││
│  │ Unplug devices when not in use. Phantom power can account   ││
│  │ for 5-10% of your bill.                                     ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  Quick Stats: Today: 45.32 kWh | Weekly Avg: 42.15 kWh        │
│               Monthly Avg: 40.16 kWh                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           HOURLY BREAKDOWN (2-COLUMN GRID - NEW)                │
│  ┌──────────────────────────┬──────────────────────────────────┐│
│  │   HOURLY GAUGE CHART     │   HOURLY DATA TABLE              ││
│  │                          │                                  ││
│  │        ╭─────╮           │  Time  │ Usage │ Power │ Cost   ││
│  │      ╱         ╲         │  ────────────────────────────    ││
│  │    ╱             ╲       │  00:00 │ 1.23  │ 1250  │ 0.18   ││
│  │   │      75%      │      │  01:00 │ 0.98  │ 1000  │ 0.15   ││
│  │   │   Peak Hours  │      │  02:00 │ 0.87  │ 890   │ 0.13   ││
│  │    ╲             ╱       │  ...   │ ...   │ ...   │ ...    ││
│  │      ╲         ╱         │  23:00 │ 1.45  │ 1450  │ 0.22   ││
│  │        ╰─────╯           │                                  ││
│  │                          │  Total: 45.32 kWh | ZMW 6.80    ││
│  │ Peak Hour: 14:00         │                                  ││
│  │ Total Usage: 45.32 kWh   │                                  ││
│  │                          │                                  ││
│  │ Peak Hours Breakdown:    │                                  ││
│  │ 14:00 ████████████ 2.34  │                                  ││
│  │ 13:00 █████████░░ 1.98   │                                  ││
│  │ 15:00 ████████░░░ 1.87   │                                  ││
│  │ 12:00 ███████░░░░ 1.65   │                                  ││
│  │ 16:00 ██████░░░░░ 1.45   │                                  ││
│  │ 11:00 █████░░░░░░ 1.23   │                                  ││
│  │ 17:00 ████░░░░░░░ 0.98   │                                  ││
│  │ 10:00 ███░░░░░░░░ 0.87   │                                  ││
│  │                          │                                  ││
│  │ 💡 Your peak consumption │                                  ││
│  │ occurs around 14:00.     │                                  ││
│  │ Consider shifting        │                                  ││
│  │ non-essential loads to   │                                  ││
│  │ off-peak hours to reduce │                                  ││
│  │ costs.                   │                                  ││
│  └──────────────────────────┴──────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              TIME RANGE SELECTOR                                │
│  [24h] [7d] [30d] [1y]                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           CONSUMPTION TRENDS (Existing Feature)                 │
│  Chart showing consumption over selected time range             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           COST ANALYSIS (Existing Feature)                      │
│  Breakdown of costs by time period                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           CONSUMPTION PATTERNS (Existing Feature)               │
│  Analysis of usage patterns                                     │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           HISTORICAL COMPARISON (Existing Feature)              │
│  Compare current period with previous periods                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           DATA EXPORT (Existing Feature)                        │
│  Export data to CSV format                                      │
└─────────────────────────────────────────────────────────────────┘
```

## Budget Tracking Visual

### Budget Status Indicators

```
BUDGET TRACKING STATES

State 1: OK (< 80%)
┌─────────────────────────────────────────┐
│ Budget Used: 45%                        │
│ ████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ Status: ✅ On Track                     │
│ Remaining: ZMW 275.00                   │
└─────────────────────────────────────────┘

State 2: WARNING (80-100%)
┌─────────────────────────────────────────┐
│ Budget Used: 85%                        │
│ ████████████████░░░░░░░░░░░░░░░░░░░░░░ │
│ Status: ⚠️  Approaching Limit           │
│ Remaining: ZMW 75.00 | 15 days left     │
└─────────────────────────────────────────┘

State 3: EXCEEDED (> 100%)
┌─────────────────────────────────────────┐
│ Budget Used: 115%                       │
│ ████████████████████████░░░░░░░░░░░░░░ │
│ Status: 🔴 Budget Exceeded              │
│ Over Budget: ZMW 75.00                  │
└─────────────────────────────────────────┘
```

## Hourly Gauge Chart Visual

```
CIRCULAR GAUGE VISUALIZATION

        ╭─────────────────╮
      ╱                     ╲
    ╱                         ╲
   │                           │
   │        ╭─────────╮        │
   │      ╱             ╲      │
   │    ╱                 ╲    │
   │   │                   │   │
   │   │      75%          │   │
   │   │   Peak Hours      │   │
   │    ╲                 ╱    │
   │      ╲             ╱      │
   │        ╰─────────╯        │
   │                           │
    ╲                         ╱
      ╲                     ╱
        ╰─────────────────╯

Peak Hour: 14:00
Total Usage: 45.32 kWh
```

## Insight Cards Visual

```
PERSONALIZED INSIGHTS CARDS

┌─────────────────────────────────────────┐
│ ✅ Great Job!                           │
│ You used 12% less energy today than     │
│ yesterday.                              │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ ⚠️  Higher Usage                        │
│ Your usage is 8% higher than yesterday. │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 💡 Peak Hour Savings                    │
│ Shift heavy appliance usage to off-peak │
│ hours (typically 10 PM - 6 AM) to       │
│ reduce costs.                           │
└─────────────────────────────────────────┘
```

## Mobile Responsive Layout

```
MOBILE VIEW (375px width)

┌─────────────────────────────────────────┐
│ Header                                  │
├─────────────────────────────────────────┤
│ Live Data Panel                         │
├─────────────────────────────────────────┤
│ Energy Overview Cards (Stacked)         │
│ ┌─────────────────────────────────────┐ │
│ │ Current Power: 1,250W               │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ Today's Usage: 45.32 kWh            │ │
│ └─────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│ Budget Tracking (Full Width)            │
├─────────────────────────────────────────┤
│ Personalized Insights (Stacked)         │
├─────────────────────────────────────────┤
│ Hourly Gauge Chart (Full Width)         │
├─────────────────────────────────────────┤
│ Hourly Data Table (Scrollable)          │
├─────────────────────────────────────────┤
│ Time Range Selector                     │
├─────────────────────────────────────────┤
│ Other Sections...                       │
└─────────────────────────────────────────┘
```

## Color Scheme

```
PRIMARY COLORS
┌─────────────────────────────────────────┐
│ Teal (Primary)      #14b8a6             │
│ ████████████████████████████████████    │
│                                         │
│ Green (Success)     #22c55e             │
│ ████████████████████████████████████    │
│                                         │
│ Amber (Warning)     #f59e0b             │
│ ████████████████████████████████████    │
│                                         │
│ Red (Error)         #ef4444             │
│ ████████████████████████████████████    │
└─────────────────────────────────────────┘

NEUTRAL COLORS
┌─────────────────────────────────────────┐
│ Gray 50 (Background)  #f9fafb           │
│ Gray 100              #f3f4f6           │
│ Gray 200              #e5e7eb           │
│ Gray 300              #d1d5db           │
│ Gray 600              #4b5563           │
│ Gray 700              #374151           │
│ Gray 900 (Text)       #111827           │
└─────────────────────────────────────────┘
```

## Component Hierarchy

```
DashboardPage
│
├── Header
│   ├── Device Name
│   ├── Notifications Button
│   └── Settings Button
│
├── LiveDataPanel
│   ├── Current Power
│   ├── Voltage
│   ├── Current
│   └── Frequency
│
├── EnergyOverview (ENHANCED)
│   ├── Current Power Card
│   ├── Today's Usage Card
│   ├── Today's Cost Card
│   ├── Energy Rate Card
│   └── Monthly Budget Section
│       ├── Budget Stats Grid
│       ├── Progress Bar
│       └── Budget Alerts
│
├── PersonalizedInsights (NEW)
│   ├── Insight Cards
│   │   ├── Positive Insights
│   │   ├── Warning Insights
│   │   └── Tip Insights
│   └── Quick Stats
│
├── Hourly Breakdown Grid (NEW)
│   ├── HourlyGaugeChart
│   │   ├── SVG Gauge
│   │   ├── Peak Hour Info
│   │   ├── Peak Hours List
│   │   └── Energy Insight
│   │
│   └── HourlyDataTable
│       ├── Table Header
│       ├── Table Body
│       ├── Table Footer
│       └── Control Buttons
│
├── TimeRangeSelector
│   ├── 24h Button
│   ├── 7d Button
│   ├── 30d Button
│   └── 1y Button
│
├── ConsumptionChart
├── CostCalculator
├── BuyingPatterns
├── HistoricalAnalysis
├── CSVExport
│
└── DeviceSelector
    └── Device Buttons
```

## Data Flow Diagram

```
ESP32 Device
    │
    ├─ PZEM-004T Power Meter
    │   ├─ Voltage
    │   ├─ Current
    │   ├─ Power (W)
    │   └─ Energy (kWh)
    │
    ▼
WiFi Connection
    │
    ▼
Backend API
    │
    ├─ POST /api/readings
    ├─ GET /api/readings/latest
    ├─ GET /api/aggregates/daily
    └─ GET /api/energy-price
    │
    ▼
Supabase Database
    │
    ├─ readings table
    ├─ daily_aggregates table
    └─ energy_prices table
    │
    ▼
Data Service Layer
    │
    ├─ getLatestReadings()
    ├─ getDailyAggregates()
    └─ getCurrentEnergyPrice()
    │
    ▼
React Components
    │
    ├─ EnergyOverview
    ├─ HourlyDataTable
    ├─ HourlyGaugeChart
    ├─ PersonalizedInsights
    └─ Other Components
    │
    ▼
User Interface
    │
    └─ Dashboard Display
```

## Performance Metrics

```
PERFORMANCE TARGETS

Load Time
┌─────────────────────────────────────────┐
│ Initial Load:        < 2 seconds        │
│ Component Render:    < 500ms            │
│ Data Fetch:          < 1 second         │
│ API Response:        < 500ms            │
└─────────────────────────────────────────┘

Memory Usage
┌─────────────────────────────────────────┐
│ App Memory:          < 50MB             │
│ Component Memory:    < 10MB             │
│ Data Cache:          < 5MB              │
└─────────────────────────────────────────┘

Network
┌─────────────────────────────────────────┐
│ API Calls:           Optimized          │
│ Data Compression:    Enabled            │
│ Batch Requests:      Implemented        │
│ Cache Strategy:      Implemented        │
└─────────────────────────────────────────┘
```

## Browser Support Matrix

```
BROWSER COMPATIBILITY

Desktop Browsers
┌─────────────────────────────────────────┐
│ Chrome (latest)      ✅ Full Support    │
│ Firefox (latest)     ✅ Full Support    │
│ Safari (latest)      ✅ Full Support    │
│ Edge (latest)        ✅ Full Support    │
└─────────────────────────────────────────┘

Mobile Browsers
┌─────────────────────────────────────────┐
│ iOS Safari           ✅ Full Support    │
│ Chrome Mobile        ✅ Full Support    │
│ Firefox Mobile       ✅ Full Support    │
│ Samsung Internet     ✅ Full Support    │
└─────────────────────────────────────────┘

Devices
┌─────────────────────────────────────────┐
│ Desktop (1920x1080)  ✅ Optimized       │
│ Laptop (1366x768)    ✅ Optimized       │
│ Tablet (768x1024)    ✅ Optimized       │
│ Mobile (375x667)     ✅ Optimized       │
└─────────────────────────────────────────┘
```

---

This visual guide provides a comprehensive overview of the optimized consumer app's layout, features, and design.
