# ⚡ Sensor Map - Quick Start (5 minutes)

## 🎯 What You'll Get

An interactive map showing 22 sensors across 5 areas in Lusaka with:
- Real-time sensor positions
- Power consumption statistics
- Area-based color coding
- Status indicators (online/warning/offline)
- Detailed information panel

---

## 📋 Step-by-Step Setup

### Step 1: Insert Seed Data (2 minutes)

1. Open Supabase SQL Editor
2. Copy entire contents of `sql/lusaka_sensors_seed.sql`
3. Paste into SQL editor
4. Click "Run"
5. Wait for completion

**What gets created:**
- 5 test users (area managers)
- 22 sensors across 5 areas
- 528 power readings (24 hours)
- 22 daily statistics

### Step 2: Add Component to Dashboard (2 minutes)

In your dashboard component file:

```typescript
// Add imports
import { SensorMap } from '../components/SensorMap';
import { fetchAllSensors } from '../services/sensorService';
import { useState, useEffect } from 'react';

// Add to component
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
    <div>
      <h1>Lusaka Sensor Network</h1>
      <SensorMap sensors={sensors} />
    </div>
  );
}
```

### Step 3: Verify Installation (1 minute)

1. Start your dev server: `npm run dev`
2. Navigate to dashboard
3. Look for map with colored markers
4. Click on a marker to see details

---

## 🗺️ What You'll See

### Map Display
- **Lusaka Central** (Orange): 4 sensors in CBD
- **Lusaka North** (Dark Blue): 5 sensors in Northmead/Kabulonga
- **Lusaka South** (Cyan): 4 sensors in Emmasdale/Woodlands
- **Lusaka East** (Gold): 5 sensors in Chainama/Munali
- **Lusaka West** (Green): 4 sensors in Lilayi/Kanyama

### Sensor Markers
- **Color**: Indicates area
- **Dot**: Shows status (cyan=online, amber=warning, red=offline)
- **Icon**: 📡 (satellite dish)
- **Hover**: Scales up for visibility

### Click on Marker
Shows detailed panel with:
- Sensor name and location
- Current power consumption
- Daily usage statistics
- Peak and average power
- Last update time
- Status indicator

---

## 📊 Sample Data

Each sensor has realistic 24-hour data:

| Time | Power | Usage |
|------|-------|-------|
| 6-9 AM | 5-7 kW | Morning peak |
| 10-5 PM | 3.5-5 kW | Day normal |
| 6-9 PM | 6-8.5 kW | Evening peak |
| 10-5 AM | 2-3 kW | Night low |

---

## 🎨 Customization

### Change Area Colors

Edit `smart-grid-react/src/components/SensorMap.tsx`:

```typescript
const areas = {
  'Lusaka Central': { lat: -15.3875, lng: 28.3228, color: '#YOUR_COLOR' },
  // ... other areas
};
```

### Change Map Center

```typescript
mapRef.current = L.map('sensor-map-container').setView(
  [-15.3875, 28.3228], // [latitude, longitude]
  11 // zoom level
);
```

### Change Marker Size

Edit `smart-grid-react/src/styles/sensor-map.css`:

```css
.sensor-marker-content {
  width: 50px; /* Change from 40px */
  height: 50px;
}
```

---

## 🔍 Files Overview

| File | Purpose |
|------|---------|
| `sql/lusaka_sensors_seed.sql` | Database seed data |
| `smart-grid-react/src/components/SensorMap.tsx` | Map component |
| `smart-grid-react/src/styles/sensor-map.css` | Map styling |
| `smart-grid-react/src/services/sensorService.ts` | Data fetching |

---

## ✅ Verification Checklist

- [ ] Seed data inserted successfully
- [ ] Component files created
- [ ] Component imported in dashboard
- [ ] Dev server running
- [ ] Map displays on page
- [ ] Markers visible on map
- [ ] Can click markers
- [ ] Details panel shows
- [ ] Statistics display correctly

---

## 🐛 Quick Troubleshooting

### Map Not Showing
```bash
# Check if Leaflet is installed
npm list leaflet

# If not installed
npm install leaflet
```

### No Sensors Visible
```typescript
// Check if data is loading
useEffect(() => {
  fetchAllSensors().then(data => {
    console.log('Sensors:', data); // Should show array
    setSensors(data);
  });
}, []);
```

### Markers Not Clickable
- Check browser console for errors
- Verify CSS is imported
- Check z-index in CSS

### Details Panel Not Showing
- Verify onClick handler is attached
- Check state management
- Look for JavaScript errors in console

---

## 📱 Responsive Behavior

- **Desktop**: Map 70%, panel 30%
- **Tablet**: Stacked vertically
- **Mobile**: Full-width map, panel below

---

## 🚀 Next Steps

1. ✅ Insert seed data
2. ✅ Add component to dashboard
3. ✅ Verify map displays
4. 📊 Add real sensor data
5. 🔄 Implement real-time updates
6. 🎨 Customize colors/styling
7. 📈 Add analytics/charts
8. 🔔 Add alerts for offline sensors

---

## 💡 Tips

- **Zoom in/out**: Use mouse wheel or +/- buttons
- **Pan map**: Click and drag
- **View legend**: Check bottom-left corner
- **See all sensors**: Zoom out to see all areas
- **Filter by area**: Use area colors in legend

---

## 📞 Need Help?

1. Check `LUSAKA_SENSOR_MAP_SETUP.md` for detailed guide
2. Review API reference in setup guide
3. Check browser console for errors
4. Verify database connection
5. Check Supabase logs

---

**Time to Setup**: ~5 minutes
**Difficulty**: Easy
**Status**: ✅ Ready to Deploy

