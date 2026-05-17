import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LocationCluster, DeviceFeatures } from '../types/gridMetrics';
import '../styles/map.css';

interface InteractiveMapProps {
  clusters:        LocationCluster[];
  esp32Devices?:   DeviceFeatures[];
  selectedCluster: LocationCluster | null;
  onSelectCluster: (cluster: LocationCluster) => void;
  onSelectDevice:  (deviceId: string) => void;
}

const STATUS_COLOR: Record<string, string> = {
  online:  '#16a34a',
  warning: '#d97706',
  offline: '#dc2626',
};

function esp32Icon(status: string) {
  const color = STATUS_COLOR[status] ?? '#6b7280';
  return L.divIcon({
    html: `<div style="
      width:32px;height:32px;border-radius:50%;
      background:${color};border:3px solid #fff;
      box-shadow:0 0 0 2px ${color},0 2px 8px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;
      font-size:14px;line-height:1;color:#fff;font-weight:700;
    ">⚡</div>`,
    iconSize:   [32, 32],
    iconAnchor: [16, 16],
    className:  '',
  });
}

export function InteractiveMap({
  clusters,
  esp32Devices = [],
  selectedCluster,
  onSelectCluster,
  onSelectDevice,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<L.Map | null>(null);
  const markersRef   = useRef<(L.Marker | L.CircleMarker)[]>([]);
  const legendRef    = useRef<L.Control | null>(null);

  // ── Initialize map once, clean up on unmount ──────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    mapRef.current = L.map(containerRef.current).setView([-15.3875, 28.3228], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // ── Update markers and legend whenever data changes ───────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // ── Cluster circle markers ────────────────────────────────────────────
    for (const cluster of clusters) {
      if (!cluster.latitude || !cluster.longitude) continue;
      const color  = cluster.totalDemand > 0.05 ? '#cc0000' : cluster.totalDemand > 0.02 ? '#ff6600' : '#00aa66';
      const radius = Math.max(8, Math.sqrt(cluster.totalDemand * 1e6) * 0.5);

      const m = L.circleMarker([cluster.latitude, cluster.longitude], {
        radius,
        fillColor:   color,
        color:       selectedCluster?.id === cluster.id ? '#0066cc' : color,
        weight:      selectedCluster?.id === cluster.id ? 3 : 2,
        opacity:     0.8,
        fillOpacity: 0.5,
      })
        .bindPopup(`
          <div class="map-popup">
            <h4>${cluster.name}</h4>
            <p><b>Devices:</b> ${cluster.deviceCount}</p>
            <p><b>Demand:</b> ${cluster.totalDemand.toFixed(4)} MW</p>
            <p><b>Peak:</b> ${cluster.peakDemand.toFixed(4)} MW</p>
          </div>`)
        .on('click', () => onSelectCluster(cluster))
        .addTo(map);

      markersRef.current.push(m);
    }

    // ── Individual devices for selected cluster ───────────────────────────
    if (selectedCluster) {
      for (const device of selectedCluster.devices) {
        if (!device.latitude || !device.longitude) continue;
        const dc = STATUS_COLOR[device.status] ?? '#6b7280';
        const m = L.circleMarker([device.latitude, device.longitude], {
          radius: 6, fillColor: dc, color: '#fff', weight: 2,
          opacity: 1, fillOpacity: 0.85,
        })
          .bindPopup(`
            <div class="device-popup">
              <h5>${device.name}</h5>
              <p>Power: ${device.currentPower.toFixed(0)} W</p>
              <p>Voltage: ${device.voltage.toFixed(1)} V</p>
              <p>PF: ${device.powerFactor.toFixed(2)}</p>
              <p>Status: <b>${device.status}</b></p>
            </div>`)
          .on('click', () => onSelectDevice(device.id))
          .addTo(map);
        markersRef.current.push(m);
      }
    }

    // ── ESP32 energy meter devices ────────────────────────────────────────
    for (const dev of esp32Devices) {
      const lat = dev.latitude  ?? -15.3875;
      const lng = dev.longitude ?? 28.3228;

      const m = L.marker([lat, lng], { icon: esp32Icon(dev.status), zIndexOffset: 1000 })
        .bindPopup(`
          <div class="device-popup">
            <h5>⚡ ${dev.device_name}</h5>
            <p><b>Power:</b> ${dev.avgPower.toFixed(0)} W avg / ${dev.peakPower.toFixed(0)} W peak</p>
            <p><b>Voltage:</b> ${dev.avgVoltage} V <small>(±${dev.voltageDevPct}%)</small></p>
            <p><b>PF:</b> ${dev.avgPowerFactor.toFixed(3)} — <b>${dev.pfQuality}</b></p>
            <p><b>Frequency:</b> ${dev.avgFrequency} Hz</p>
            <p><b>Energy:</b> ${dev.totalEnergy.toFixed(3)} kWh</p>
            <p><b>Cost:</b> K${dev.totalCost.toFixed(2)}</p>
            ${dev.ipAddress ? `<p><b>IP:</b> ${dev.ipAddress}</p>` : ''}
            ${dev.firmwareVersion ? `<p><b>FW:</b> ${dev.firmwareVersion}</p>` : ''}
            <p><b>Status:</b> <b style="color:${STATUS_COLOR[dev.status]}">${dev.status.toUpperCase()}</b></p>
            <p style="font-size:11px;color:#6b7280">Last seen: ${new Date(dev.lastSeen).toLocaleString()}</p>
          </div>`)
        .addTo(map);

      markersRef.current.push(m);
    }

    // ── Legend ─────────────────────────────────────────────────────────────
    if (legendRef.current) {
      map.removeControl(legendRef.current);
      legendRef.current = null;
    }
    const newLegend = new L.Control({ position: 'bottomright' });
    newLegend.onAdd = () => {
      const d = L.DomUtil.create('div');
      d.style.cssText = 'background:#fff;padding:10px 14px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.15);font-size:12px;line-height:1.8';
      d.innerHTML = `
        <b>Map Legend</b><br>
        <span style="color:#00aa66">●</span> Low demand cluster<br>
        <span style="color:#ff6600">●</span> Medium demand cluster<br>
        <span style="color:#cc0000">●</span> High demand cluster<br>
        <span style="color:#16a34a">⚡</span> ESP32 online<br>
        <span style="color:#d97706">⚡</span> ESP32 warning<br>
        <span style="color:#dc2626">⚡</span> ESP32 offline
      `;
      return d;
    };
    newLegend.addTo(map);
    legendRef.current = newLegend;

  }, [clusters, esp32Devices, selectedCluster, onSelectCluster, onSelectDevice]);

  return <div ref={containerRef} className="map-container" />;
}
