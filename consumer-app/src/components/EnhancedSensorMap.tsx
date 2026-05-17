import { useRef, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Circle, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { LocationCluster, DeviceLocation } from '../types/gridMetrics';

type MapMode = 'sensors' | 'clusters';

interface EnhancedSensorMapProps {
  devices: DeviceLocation[];
  clusters: LocationCluster[];
  selectedCluster: LocationCluster | null;
  onSelectDevice?: (device: DeviceLocation) => void;
  onSelectCluster?: (cluster: LocationCluster) => void;
}

const LUSAKA_CENTER: [number, number] = [-15.3875, 28.3228];

const AREAS: Record<string, { lat: number; lng: number; color: string }> = {
  'Lusaka Central': { lat: -15.3875, lng: 28.3228, color: '#FF6B35' },
  'Lusaka North':   { lat: -15.3500, lng: 28.3500, color: '#004E89' },
  'Lusaka South':   { lat: -15.4200, lng: 28.3000, color: '#06B6D4' },
  'Lusaka East':    { lat: -15.3900, lng: 28.3800, color: '#F7B801' },
  'Lusaka West':    { lat: -15.3700, lng: 28.2700, color: '#10B981' },
};

function getVoltageColor(voltage?: number): string {
  if (voltage == null) return '#3388ff';
  if (voltage < 200 || voltage > 260) return '#ff0000';
  if (voltage < 220 || voltage > 240) return '#ffaa00';
  return '#00ff00';
}

function getDemandColor(demand: number): string {
  if (demand > 50) return '#cc0000';
  if (demand > 30) return '#ff6600';
  return '#00aa66';
}

function BboxRefresh({ onRefresh }: {
  onRefresh: (bbox: { latMin: number; latMax: number; lonMin: number; lonMax: number }) => void;
}) {
  const lastBboxRef = useRef<{ lat: number; lng: number; lat2: number; lng2: number } | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastZoomRef = useRef<number>(11);

  useMapEvents({
    dragend: (ev) => {
      const map = ev.target;
      if (map.getZoom() !== lastZoomRef.current) {
        lastZoomRef.current = map.getZoom();
        return;
      }
      const bounds = map.getBounds();
      const sw = bounds.getSouthWest();
      const ne = bounds.getNorthEast();
      const nb = { lat: sw.lat, lng: sw.lng, lat2: ne.lat, lng2: ne.lng };
      const moved = !lastBboxRef.current ||
        Math.abs(lastBboxRef.current.lat - nb.lat) > 0.01 ||
        Math.abs(lastBboxRef.current.lng - nb.lng) > 0.01;
      if (moved) {
        lastBboxRef.current = nb;
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
          onRefresh({ latMin: sw.lat, latMax: ne.lat, lonMin: sw.lng, lonMax: ne.lng });
        }, 800);
      }
    },
    zoom: (ev) => { lastZoomRef.current = ev.target.getZoom(); },
  });
  return null;
}

export function EnhancedSensorMap({
  devices,
  clusters,
  selectedCluster,
  onSelectDevice,
  onSelectCluster,
}: EnhancedSensorMapProps) {
  const [mode, setMode] = useState<MapMode>('sensors');

  return (
    <div style={{ position: 'relative', width: '100%', height: '600px', borderRadius: '0.75rem', overflow: 'hidden' }}>
      {/* Mode toggle */}
      <div style={{
        position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
        zIndex: 1000, display: 'flex', background: 'white',
        borderRadius: '6px', border: '1px solid #e5e7eb',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)', overflow: 'hidden',
      }}>
        {(['sensors', 'clusters'] as MapMode[]).map((m, i) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              padding: '8px 22px',
              background: mode === m ? '#FF6B35' : 'white',
              color: mode === m ? 'white' : '#374151',
              border: 'none',
              borderLeft: i > 0 ? '1px solid #e5e7eb' : 'none',
              cursor: 'pointer',
              fontWeight: mode === m ? 600 : 400,
              fontSize: '13px',
              fontFamily: 'inherit',
            }}
          >
            {m === 'sensors' ? '⚡ Sensors' : '🗺 Clusters'}
          </button>
        ))}
      </div>

      <MapContainer
        center={LUSAKA_CENTER}
        zoom={11}
        scrollWheelZoom
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* ── SENSORS MODE ── */}
        {mode === 'sensors' && (
          <>
            <BboxRefresh onRefresh={() => { /* parent refreshes via clusters data */ }} />
            {devices.map((device) => {
              const color = getVoltageColor(device.voltage);
              return (
                <CircleMarker
                  key={device.id}
                  center={[device.latitude, device.longitude]}
                  radius={6}
                  pathOptions={{ color, fillColor: color, fillOpacity: 0.9, weight: 1 }}
                  eventHandlers={{ click: () => onSelectDevice?.(device) }}
                >
                  <Popup>
                    <div style={{ minWidth: 180, fontSize: 12 }}>
                      <strong style={{ fontSize: 13 }}>{device.name}</strong>
                      <hr style={{ margin: '5px 0' }} />
                      <div><b>Status:</b> <span style={{ color, fontWeight: 'bold' }}>{device.status.toUpperCase()}</span></div>
                      <div><b>Voltage:</b> {device.voltage.toFixed(1)} V</div>
                      <div><b>Current:</b> {device.current.toFixed(2)} A</div>
                      <div><b>Power:</b> {device.currentPower.toFixed(0)} W</div>
                      <div><b>Power Factor:</b> {device.powerFactor.toFixed(2)}</div>
                      <div><b>Daily Usage:</b> {device.dailyUsage.toFixed(2)} kWh</div>
                      <div style={{ marginTop: 5, fontSize: 11, color: '#888' }}>
                        {device.latitude.toFixed(4)}, {device.longitude.toFixed(4)}
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </>
        )}

        {/* ── CLUSTERS MODE ── */}
        {mode === 'clusters' && (
          <>
            {/* Area background circles */}
            {Object.entries(AREAS).map(([name, area]) => (
              <Circle
                key={name}
                center={[area.lat, area.lng]}
                radius={2000}
                pathOptions={{ color: area.color, fillColor: area.color, fillOpacity: 0.08, weight: 1.5 }}
              >
                <Popup><strong>{name}</strong></Popup>
              </Circle>
            ))}

            {/* Cluster demand bubbles */}
            {clusters.map((cluster) => {
              const color = getDemandColor(cluster.totalDemand);
              const radius = Math.max(10, Math.sqrt(cluster.totalDemand + 1) * 4);
              const isSelected = selectedCluster?.id === cluster.id;
              return (
                <CircleMarker
                  key={cluster.id}
                  center={[cluster.latitude, cluster.longitude]}
                  radius={radius}
                  pathOptions={{
                    color: isSelected ? '#0066cc' : color,
                    fillColor: color,
                    fillOpacity: 0.65,
                    weight: isSelected ? 3 : 2,
                  }}
                  eventHandlers={{ click: () => onSelectCluster?.(cluster) }}
                >
                  <Popup>
                    <div style={{ minWidth: 180, fontSize: 12 }}>
                      <strong style={{ fontSize: 13 }}>{cluster.name}</strong>
                      <hr style={{ margin: '5px 0' }} />
                      <div><b>Devices:</b> {cluster.deviceCount}</div>
                      <div><b>Demand:</b> {cluster.totalDemand.toFixed(2)} MW</div>
                      <div><b>Peak:</b> {cluster.peakDemand.toFixed(2)} MW</div>
                      <div><b>Average:</b> {cluster.averageDemand.toFixed(2)} MW</div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}

            {/* Individual device markers for selected cluster */}
            {selectedCluster?.devices.map((device) => {
              const dc = device.status === 'online' ? '#00cc00' : device.status === 'warning' ? '#ff6600' : '#cc0000';
              return (
                <CircleMarker
                  key={`dev-${device.id}`}
                  center={[device.latitude, device.longitude]}
                  radius={5}
                  pathOptions={{ color: '#fff', fillColor: dc, fillOpacity: 0.9, weight: 2 }}
                  eventHandlers={{ click: () => onSelectDevice?.(device) }}
                >
                  <Popup>
                    <div style={{ minWidth: 160, fontSize: 12 }}>
                      <strong>{device.name}</strong>
                      <hr style={{ margin: '5px 0' }} />
                      <div><b>Power:</b> {device.currentPower.toFixed(0)} W</div>
                      <div><b>Daily:</b> {device.dailyUsage.toFixed(2)} kWh</div>
                      <div><b>Status:</b> <span style={{ color: dc, fontWeight: 'bold' }}>{device.status}</span></div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </>
        )}
      </MapContainer>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 30, right: 10, zIndex: 1000,
        background: 'rgba(255,255,255,0.96)', borderRadius: 6,
        padding: '10px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        fontSize: 11, minWidth: 165, border: '1px solid #e5e7eb',
      }}>
        {mode === 'sensors' ? (
          <>
            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 12 }}>Voltage Status</div>
            {[
              { color: '#00ff00', label: 'Normal (220–240 V)' },
              { color: '#ffaa00', label: 'Warning (200–220 / 240–260 V)' },
              { color: '#ff0000', label: 'Critical (<200 or >260 V)' },
              { color: '#3388ff', label: 'Unknown' },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                <span>{label}</span>
              </div>
            ))}
          </>
        ) : (
          <>
            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 12 }}>Demand Level</div>
            {[
              { color: '#cc0000', label: 'High (>50 MW)' },
              { color: '#ff6600', label: 'Medium (30–50 MW)' },
              { color: '#00aa66', label: 'Normal (<30 MW)' },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                <span>{label}</span>
              </div>
            ))}
            <div style={{ margin: '8px 0 6px', borderTop: '1px solid #eee', paddingTop: 6, fontWeight: 700, fontSize: 12 }}>Areas</div>
            {Object.entries(AREAS).map(([name, area]) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: area.color, flexShrink: 0 }} />
                <span>{name}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
