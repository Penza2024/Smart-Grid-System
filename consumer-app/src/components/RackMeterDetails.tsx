import type { LocationCluster } from '../types/gridMetrics';
import '../styles/rack-meter.css';

interface Props {
  cluster: LocationCluster;
  selectedDeviceId: string | null;
  onSelectDevice: (id: string) => void;
}

export function RackMeterDetails({ cluster, selectedDeviceId, onSelectDevice }: Props) {
  const device = cluster.devices.find(d => d.id === selectedDeviceId) || cluster.devices[0];

  return (
    <div className="rack-meter-details">
      <h2>Rack Meter Statistics — {cluster.name}</h2>

      <div className="device-selector">
        {cluster.devices.map((d) => (
          <button
            key={d.id}
            className={`device-button ${device?.id === d.id ? 'active' : ''}`}
            onClick={() => onSelectDevice(d.id)}
          >
            {d.name}
          </button>
        ))}
      </div>

      {device && (
        <div className="meter-statistics">
          <div className="stats-grid">
            {[
              { label: 'Voltage', value: `${device.voltage.toFixed(1)} V`, sub: 'Nominal: 230 V' },
              { label: 'Current', value: `${device.current.toFixed(2)} A`, sub: 'Real-time' },
              { label: 'Power', value: `${device.currentPower.toFixed(0)} W`, sub: 'Active Power' },
              { label: 'Daily Usage', value: `${device.dailyUsage.toFixed(2)} kWh`, sub: 'Today' },
              { label: 'Power Factor', value: device.powerFactor.toFixed(2), sub: 'Target: 0.95' },
              {
                label: 'Status',
                value: device.status.toUpperCase(),
                sub: `Last: ${new Date(device.lastUpdate).toLocaleTimeString()}`,
                statusClass: `status-${device.status}`,
              },
            ].map(({ label, value, sub, statusClass }) => (
              <div key={label} className="stat-card">
                <div className="stat-label">{label}</div>
                <div className={`stat-value${statusClass ? ` ${statusClass}` : ''}`}>{value}</div>
                <div className="stat-status">{sub}</div>
              </div>
            ))}
          </div>

          <div className="device-location">
            <h3>Location</h3>
            <p>Latitude: {device.latitude.toFixed(6)}</p>
            <p>Longitude: {device.longitude.toFixed(6)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
