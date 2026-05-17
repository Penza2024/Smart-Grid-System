# 🗺️ Lusaka Sensor Map - Setup & Implementation Guide

## Overview

This guide explains how to set up and use the interactive sensor map that displays sensor positions across five different areas in Lusaka with real-time statistics.

---

## 📁 Files Created

### 1. Seed Data
**File**: `sql/lusaka_sensors_seed.sql`
- Creates 5 test users (one for each area)
- Creates 22 sensors across 5 Lusaka areas
- Generates 24 hours of realistic power readings
- Creates daily aggregates with statistics

### 2. React Component
**File**: `smart-grid-react/src/components/SensorMap.tsx`
- Interactive map component using Leaflet
- Displays sensor markers with status indicators
- Shows area boundaries with color coding
- Detailed sensor information panel
- Real-time statistics display

### 3. Styling
**File**: `smart-grid-react/src/styles/sensor-map.css`
- Professional map styling
- Responsive design
- Animated markers and popups
- Legend and details panel styling

### 4. Service Layer
**File**: `smart-grid-react/src/services/sensorService.ts`
- Fetch all sensors with statistics
- Fetch sensors by area
- Get detailed sensor information
- Retrieve historical readings
- Area statistics calculation
- Real-time subscription support

---

## 🚀 Quick Start

### Step 1: Insert Seed Data

Copy and paste the contents of `sql/lusaka_sensors_seed.sql` into your Supabase SQL editor:

```bash
# Or run via command line if using local Supabase
psql -U postgres -d postgres -f sql/lusaka_sensors_seed.sql
```

This will create:
- 5 test users
- 22 sensors across 5 areas
- 528 raw readings (24 hours × 22 sensors)
- 22 daily aggregates

### Step 2: Import Component

In your dashboard component:

```typescript
import { SensorMap } from '../components/SensorMap';
import { fetchAllSensors } from '../services/sensorService';
import { useState, useEffect } from 'react';

export function Dashboard() {
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    const loadSensors = async () => {
      const data = await fetchAllSensors();
      setSensors(data);
    };
    loadSensors();
  }, []);

  return (
    <SensorMap 
      sensors={sensors}
      onSelectSensor={(sensor) => console.log('Selected:', sensor)}
    />
  );
}
```

### Step 3: Add Styling

Ensure the CSS file is imported in your main component or global styles:

```typescript
import '../styles/sensor-map.css';
```

---

## 🗺️ Lusaka Areas & Sensors

### Area 1: Lusaka Central (CBD)
**Center**: -15.3875, 28.3228
**Color**: Orange (#FF6B35)
**Sensors**: 4
- Central-Sensor-01: Main Street
- Central-Sensor-02: Finance Park
- Central-Sensor-03: Government Complex
- Central-Sensor-04: Shopping District

### Area 2: Lusaka North
**Center**: -15.3500, 28.3500
**Color**: Dark Blue (#004E89)
**Sensors**: 5
- North-Sensor-01: Northmead Industrial
- North-Sensor-02: Kabulonga Residential
- North-Sensor-03: University Area
- North-Sensor-04: Hospital District
- North-Sensor-05: Tech Park

### Area 3: Lusaka South
**Center**: -15.4200, 28.3000
**Color**: Cyan (#06B6D4)
**Sensors**: 4
- South-Sensor-01: Emmasdale Residential
- South-Sensor-02: Woodlands Shopping
- South-Sensor-03: Emmasdale Industrial
- South-Sensor-04: Woodlands Residential

### Area 4: Lusaka East
**Center**: -15.3900, 28.3800
**Color**: Gold (#F7B801)
**Sensors**: 5
- East-Sensor-01: Chainama Residential
- East-Sensor-02: Munali Industrial
- East-Sensor-03: Chainama Market
- East-Sensor-04: Munali Commercial
- East-Sensor-05: Chainama Hospital

### Area 5: Lusaka West
**Center**: -15.3700, 28.2700
**Color**: Green (#10B981)
**Sensors**: 4
- West-Sensor-01: Lilayi Residential
- West-Sensor-02: Kanyama Industrial
- West-Sensor-03: Lilayi Market
- West-Sensor-04: Kanyama Commercial
- West-Sensor-05: Lilayi Substation

---

## 📊 Sensor Statistics

Each sensor displays:

### Real-Time Data
- **Current Power**: Live power consumption (kW)
- **Status**: Online, Warning, or Offline
- **Last Update**: Timestamp of last reading

### Daily Statistics
- **Daily Usage**: Total energy consumed today (kWh)
- **Peak Power**: Maximum power during the day (kW)
- **Average Power**: Average power consumption (kW)

### Location Information
- **Area**: Which Lusaka area
- **Address**: Specific location
- **Coordinates**: GPS coordinates

---

## 🎨 Map Features

### Interactive Markers
- **Color-coded by area**: Each area has a unique color
- **Status indicator**: Colored dot shows online/warning/offline status
- **Hover effects**: Markers scale up on hover
- **Click to select**: Click marker to see detailed panel

### Area Boundaries
- **2km radius circles**: Show coverage area for each region
- **Color-coded**: Match the area's color scheme
- **Transparent fill**: Allows seeing underlying map

### Legend
- **Area colors**: Shows which color represents which area
- **Status indicators**: Shows what each status color means
- **Always visible**: Located in bottom-left corner

### Details Panel
- **Slides in from right**: Smooth animation
- **Scrollable content**: For long lists
- **Close button**: Click X to close
- **Real-time updates**: Shows latest data

---

## 🔧 API Reference

### fetchAllSensors()
Fetch all sensors with their latest statistics.

```typescript
const sensors = await fetchAllSensors();
// Returns: SensorData[]
```

### fetchSensorsByArea(area: string)
Fetch sensors for a specific area.

```typescript
const sensors = await fetchSensorsByArea('Lusaka Central');
// Returns: SensorData[]
```

### fetchSensorDetails(sensorId: string)
Get detailed information for a single sensor.

```typescript
const sensor = await fetchSensorDetails(sensorId);
// Returns: SensorData | null
```

### fetchSensorReadings(sensorId: string, startDate: Date, endDate: Date)
Get historical readings for a sensor.

```typescript
const readings = await fetchSensorReadings(
  sensorId,
  new Date('2024-04-20'),
  new Date('2024-04-22')
);
// Returns: RawReading[]
```

### fetchAreaStatistics(area: string)
Get aggregated statistics for an area.

```typescript
const stats = await fetchAreaStatistics('Lusaka Central');
// Returns: {
//   area: string,
//   sensorCount: number,
//   totalDailyUsage: number,
//   totalPeakPower: number,
//   averagePower: number,
//   estimatedCost: number
// }
```

### subscribeToSensorUpdates(sensorId: string, callback)
Subscribe to real-time updates for a sensor.

```typescript
const subscription = subscribeToSensorUpdates(sensorId, (data) => {
  console.log('New reading:', data);
});

// Unsubscribe when done
subscription.unsubscribe();
```

---

## 📱 Responsive Design

### Desktop (1024px+)
- Map takes up 70% of width
- Details panel on right side (30%)
- Full legend visible
- All statistics displayed

### Tablet (768px - 1024px)
- Map and panel stack vertically
- Panel height reduced
- Legend remains visible
- Touch-friendly markers

### Mobile (< 768px)
- Full-width map
- Details panel below map
- Compact legend
- Larger touch targets

---

## 🔄 Real-Time Updates

The sensor map supports real-time updates through Supabase subscriptions:

```typescript
import { subscribeToSensorUpdates } from '../services/sensorService';

useEffect(() => {
  const subscription = subscribeToSensorUpdates(sensorId, (newReading) => {
    // Update sensor data with new reading
    setSensors(prev => prev.map(s => 
      s.id === sensorId 
        ? { ...s, currentPower: newReading.power_w }
        : s
    ));
  });

  return () => subscription.unsubscribe();
}, [sensorId]);
```

---

## 🎯 Status Indicators

### Online (Cyan - #06B6D4)
- Last reading within 30 minutes
- Power factor ≥ 0.9
- Frequency 49.5-50.5 Hz

### Warning (Amber - #F59E0B)
- Power factor < 0.9
- Frequency outside normal range
- Recent anomalies detected

### Offline (Red - #EF4444)
- No reading in last 30 minutes
- Device not responding
- Connection lost

---

## 📈 Data Visualization

### Power Consumption Patterns
The seed data includes realistic power patterns:
- **Morning Peak (6-9 AM)**: 5-7 kW
- **Day Normal (10-17)**: 3.5-5 kW
- **Evening Peak (18-21)**: 6-8.5 kW
- **Night Low (22-5)**: 2-3 kW

### Sensor Types
- **Residential**: Lower consumption, steady pattern
- **Industrial**: Higher consumption, variable pattern
- **Commercial**: Medium consumption, business hours peak
- **Hospital**: 24/7 high consumption
- **Market**: Variable, peak during business hours

---

## 🔐 Security

The sensor map respects Supabase Row Level Security (RLS):
- Users can only see sensors they have access to
- Area managers see their area's sensors
- Authenticated users see public sensors
- Anonymous users see limited data

---

## 🐛 Troubleshooting

### Map Not Loading
1. Check browser console for errors
2. Verify Leaflet CSS is imported
3. Ensure map container has height
4. Check Supabase connection

### No Sensors Showing
1. Verify seed data was inserted
2. Check database connection
3. Ensure user has read permissions
4. Check browser console for errors

### Markers Not Clickable
1. Verify Leaflet is properly loaded
2. Check CSS z-index values
3. Ensure event handlers are attached
4. Check for JavaScript errors

### Details Panel Not Updating
1. Verify sensor data is being fetched
2. Check state management
3. Ensure component re-renders on data change
4. Check for async/await issues

---

## 📚 Example Usage

### Complete Dashboard Component

```typescript
import React, { useState, useEffect } from 'react';
import { SensorMap } from '../components/SensorMap';
import { fetchAllSensors, fetchAreaStatistics } from '../services/sensorService';

export function SensorDashboard() {
  const [sensors, setSensors] = useState([]);
  const [areaStats, setAreaStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const sensorsData = await fetchAllSensors();
        setSensors(sensorsData);

        // Load statistics for first area
        if (sensorsData.length > 0) {
          const stats = await fetchAreaStatistics(sensorsData[0].area);
          setAreaStats(stats);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div>Loading sensors...</div>;

  return (
    <div className="sensor-dashboard">
      <h1>Lusaka Sensor Network</h1>
      <SensorMap 
        sensors={sensors}
        onSelectSensor={(sensor) => {
          console.log('Selected sensor:', sensor);
        }}
      />
      {areaStats && (
        <div className="area-stats">
          <h3>{areaStats.area}</h3>
          <p>Sensors: {areaStats.sensorCount}</p>
          <p>Daily Usage: {areaStats.totalDailyUsage.toFixed(2)} kWh</p>
          <p>Estimated Cost: {areaStats.estimatedCost.toFixed(2)} ZMW</p>
        </div>
      )}
    </div>
  );
}
```

---

## 🎓 Next Steps

1. **Insert seed data** into your database
2. **Import SensorMap component** into your dashboard
3. **Test with sample data** to verify functionality
4. **Customize colors** to match your branding
5. **Add real sensor data** from your devices
6. **Implement real-time updates** for live monitoring
7. **Add filtering** by area or status
8. **Create alerts** for offline sensors

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the API reference
3. Check browser console for errors
4. Verify database connection
5. Check Supabase logs

---

**Status**: ✅ Ready for Deployment
**Last Updated**: April 22, 2026
**Version**: 1.0.0

