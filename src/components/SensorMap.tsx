import React, { useMemo, useRef, useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Sensor } from '../App';
import { useSensors } from '../context/SensorsContext';

type Props = {
  sensors: Sensor[];
  initialCenter: { lat: number; lng: number };
  initialZoom?: number;
  onDeviceSelect?: (device: Sensor) => void;
};

// Helper to determine color based on voltage
function getVoltageColor(voltage?: number): string {
  if (voltage === undefined || voltage === null) return '#3388ff'; // Default blue
  if (voltage < 200 || voltage > 260) return '#ff0000'; // Red (critical)
  if (voltage < 220 || voltage > 240) return '#ffaa00'; // Yellow (warning)
  return '#00ff00'; // Green (normal)
}

// Create colored marker icons
export function SensorMap({ sensors, initialCenter, initialZoom = 13, onDeviceSelect }: Props): JSX.Element {
  const { refresh, error } = useSensors();
  const mapRef = useRef<any>(null);
  const lastRefreshRef = useRef<{ lat: number; lng: number; lat2: number; lng2: number } | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastZoomRef = useRef<number>(initialZoom);

  function MapEventsHandler() {
    useMapEvents({
      dragend: (ev) => {
        // Only trigger refresh on pan/drag, not on zoom
        const map = ev.target;
        const currentZoom = map.getZoom();
        
        // If zoom changed, it might have been a scroll wheel zoom, so skip
        if (currentZoom !== lastZoomRef.current) {
          lastZoomRef.current = currentZoom;
          return;
        }
        
        const bounds = map.getBounds();
        const southWest = bounds.getSouthWest();
        const northEast = bounds.getNorthEast();
        
        // Check if bounds have actually changed significantly (require at least 0.01 degree movement)
        const newBounds = { lat: southWest.lat, lng: southWest.lng, lat2: northEast.lat, lng2: northEast.lng };
        const hasMoved = !lastRefreshRef.current || 
          Math.abs(lastRefreshRef.current.lat - newBounds.lat) > 0.01 ||
          Math.abs(lastRefreshRef.current.lng - newBounds.lng) > 0.01 ||
          Math.abs(lastRefreshRef.current.lat2 - newBounds.lat2) > 0.01 ||
          Math.abs(lastRefreshRef.current.lng2 - newBounds.lng2) > 0.01;
        
        if (hasMoved) {
          lastRefreshRef.current = newBounds;
          
          // Debounce the refresh call
          if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = setTimeout(() => {
            void refresh({ latMin: southWest.lat, latMax: northEast.lat, lonMin: southWest.lng, lonMax: northEast.lng });
          }, 800);
        }
      },
      zoom: (ev) => {
        // Track zoom changes to detect if dragend was caused by zoom
        const map = ev.target;
        lastZoomRef.current = map.getZoom();
      }
    });
    return null;
  }
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <MapContainer center={[initialCenter.lat, initialCenter.lng]} zoom={initialZoom} scrollWheelZoom className="map-root" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
        <MapEventsHandler />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {sensors.map((s) => {
          const color = getVoltageColor(s.voltage);
          const statusText = s.status === 'ok' ? 'Normal' : s.status === 'warning' ? 'Warning' : s.status === 'error' ? 'Critical' : 'Unknown';
          const radius = 5; // Larger dot for better clickability

          return (
            <CircleMarker
              key={s.id}
              center={[s.latitude, s.longitude]}
              radius={radius}
              pathOptions={{ color: color, fillColor: color, fillOpacity: 0.9, weight: 1, stroke: true }}
              eventHandlers={{
                click: () => {
                  onDeviceSelect?.(s);
                }
              }}>
              <Popup>
                <div style={{ minWidth: '200px', fontSize: '12px' }}>
                  <strong style={{ fontSize: '13px' }}>{s.name}</strong>
                  <hr style={{ margin: '6px 0', borderColor: '#ddd' }} />
                  <div><strong>ID:</strong> {s.id}</div>
                  <div><strong>Status:</strong> <span style={{ 
                    color: color,
                    fontWeight: 'bold'
                  }}>{statusText}</span></div>
                  {s.voltage !== undefined && s.voltage !== null && (
                    <div><strong>Voltage:</strong> <span style={{ 
                      color: color,
                      fontWeight: 'bold'
                    }}>{s.voltage} V</span></div>
                  )}
                  {s.current !== undefined && s.current !== null && (
                    <div><strong>Current:</strong> <span style={{ 
                      color: '#333',
                      fontWeight: 'bold'
                    }}>{s.current} A</span></div>
                  )}
                  {s.power !== undefined && s.power !== null && (
                    <div><strong>Power:</strong> <span style={{ fontWeight: 'bold' }}>{s.power} W</span></div>
                  )}
                  {s.energy !== undefined && s.energy !== null && (
                    <div><strong>Energy:</strong> <span style={{ fontWeight: 'bold' }}>{s.energy} Wh</span></div>
                  )}
                  {s.battery_level !== undefined && s.battery_level !== null && (
                    <div><strong>Battery:</strong> <span style={{ fontWeight: 'bold' }}>{s.battery_level}%</span></div>
                  )}
                  {s.last_seen && (
                    <div><strong>Last seen:</strong> <span style={{ fontWeight: 'bold' }}>{new Date(s.last_seen).toLocaleString()}</span></div>
                  )}
                  <div style={{ marginTop: '6px', fontSize: '11px', color: '#666' }}>
                    {s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Fixed overlays that don't zoom with the map */}
      {error && (
        <div style={{
          position: 'fixed',
          top: '70px',
          left: '10px',
          zIndex: 1000,
          background: 'rgba(255, 100, 100, 0.95)',
          padding: '8px',
          borderRadius: '6px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          fontSize: '11px',
          maxWidth: '250px',
          border: '1px solid #ff0000',
          color: '#c41c3b'
        }}>
          ⚠️ Error: {error}
        </div>
      )}
      <div style={{
        position: 'fixed',
        top: '70px',
        right: '10px',
        zIndex: 1000,
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '8px',
        borderRadius: '6px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        fontSize: '11px',
        maxWidth: '200px'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '6px', borderBottom: '1px solid #ddd', paddingBottom: '4px' }}>
          Voltage Status
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '3px' }}>
          <div style={{ width: '12px', height: '12px', background: '#00ff00', borderRadius: '50%', marginRight: '6px', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}></div>
          <span style={{ fontSize: '10px' }}>Normal (220-240V)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '3px' }}>
          <div style={{ width: '12px', height: '12px', background: '#ffaa00', borderRadius: '50%', marginRight: '6px', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}></div>
          <span style={{ fontSize: '10px' }}>Warning (200-220V or 240-260V)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: '12px', height: '12px', background: '#ff0000', borderRadius: '50%', marginRight: '6px', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}></div>
          <span style={{ fontSize: '10px' }}>Critical (&lt;200V or &gt;260V)</span>
        </div>
        <div style={{ marginTop: '6px', borderTop: '1px solid #eee', paddingTop: '4px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '3px', fontSize: '10px' }}>Info</div>
          <div style={{ fontSize: '9px', color: '#555', lineHeight: '1.3' }}>Click dots for details or open popup.</div>
        </div>
      </div>

      {/* Legend: fixed bottom-left */}
      <div style={{
        position: 'fixed',
        left: 8,
        bottom: 8,
        padding: 6,
        background: 'rgba(255,255,255,0.95)',
        borderRadius: 4,
        boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
        fontSize: 10,
        zIndex: 1000
      }}>
        <div style={{ fontWeight: 600, marginBottom: 4, fontSize: '10px' }}>Legend</div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#00ff00' }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffaa00' }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff0000' }} />
          </div>
          <span style={{ fontSize: '9px', color: '#555' }}>= Normal | Warning | Critical</span>
        </div>
      </div>
    </div>
  );
}

