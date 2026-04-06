import React, { useMemo, useState } from 'react';
import { SensorMap } from './components/SensorMap';
import { GridAnalytics } from './components/GridAnalytics';
import { EnergyCharts } from './components/EnergyCharts';
import { DeviceDetails } from './components/DeviceDetails';
import { useSensors } from './context/SensorsContext';

export type Sensor = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  status?: 'ok' | 'warning' | 'error';
  voltage?: number;
  current?: number;
  energy?: number | null;
  battery_level?: number | null;
  power?: number | null;
  last_seen?: string | null;
};

export default function App(): JSX.Element {
  const { sensors, loading, error } = useSensors();
  const [view, setView] = useState<'map' | 'analytics' | 'charts' | 'device-details'>('map');
  const [selectedDevice, setSelectedDevice] = useState<Sensor | null>(null);

  // Center on Lusaka, Zambia if sensors exist, otherwise use Lusaka coordinates
  const center = useMemo(() => {
    if (sensors.length > 0) {
      // Calculate center point from all sensors or use first one
      const avgLat = sensors.reduce((sum, s) => sum + s.latitude, 0) / sensors.length;
      const avgLng = sensors.reduce((sum, s) => sum + s.longitude, 0) / sensors.length;
      return { lat: avgLat, lng: avgLng };
    }
    // Default to Lusaka center
    return { lat: -15.3875, lng: 28.3228 };
  }, [sensors]);

  return (
    <div className="app-root">
      <header className="app-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Smart Grid Sensors - Lusaka</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setView('map')}
            style={{
              padding: '8px 16px',
              background: view === 'map' ? '#3fa9f5' : '#1f2a44',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: view === 'map' ? '600' : '400',
              transition: 'all 0.2s ease'
            }}
          >
            📍 Map
          </button>
          <button
            onClick={() => setView('analytics')}
            style={{
              padding: '8px 16px',
              background: view === 'analytics' ? '#3fa9f5' : '#1f2a44',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: view === 'analytics' ? '600' : '400',
              transition: 'all 0.2s ease'
            }}
          >
            📊 Analytics
          </button>
          <button
            onClick={() => setView('charts')}
            style={{
              padding: '8px 16px',
              background: view === 'charts' ? '#3fa9f5' : '#1f2a44',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: view === 'charts' ? '600' : '400',
              transition: 'all 0.2s ease'
            }}
          >
            📈 Charts
          </button>
        </div>
      </header>
      <main className="app-main">
        {loading ? (
          <div style={{ padding: 16 }}>Loading grid data…</div>
        ) : (
          <>
            {view === 'map' ? (
              <SensorMap 
                sensors={sensors} 
                initialCenter={center}
                onDeviceSelect={(device) => {
                  setSelectedDevice(device);
                  setView('device-details');
                }}
              />
            ) : view === 'analytics' ? (
              <GridAnalytics sensors={sensors} />
            ) : view === 'charts' ? (
              <EnergyCharts />
            ) : view === 'device-details' && selectedDevice ? (
              <DeviceDetails
                device={selectedDevice}
                onBack={() => {
                  setView('map');
                  setSelectedDevice(null);
                }}
              />
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}

