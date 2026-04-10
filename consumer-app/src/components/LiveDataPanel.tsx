import React, { useEffect, useState } from 'react';
import { esp32Service, LiveReading, ESP32Status } from '../services/esp32Service';

export const LiveDataPanel: React.FC = () => {
  const [liveReading, setLiveReading] = useState<LiveReading | null>(null);
  const [status, setStatus] = useState<ESP32Status>({ connected: false, lastUpdate: null, deviceId: null });
  const [esp32Ip, setEsp32Ip] = useState('192.168.1.100');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Initialize ESP32 service with default device if env var is set
    const esp32Url = import.meta.env.VITE_ESP32_URL || `http://${esp32Ip}`;
    esp32Service.addDevice('default', esp32Url, '');
    esp32Service.setDefaultDevice('default');

    // Subscribe to live readings
    const unsubscribeReadings = esp32Service.subscribe((reading) => {
      setLiveReading(reading);
    });

    // Subscribe to status updates
    const unsubscribeStatus = esp32Service.subscribeStatus((newStatus) => {
      setStatus(newStatus);
    });

    // Start polling
    esp32Service.startPolling('default', 2000); // Poll every 2 seconds

    // Cleanup
    return () => {
      unsubscribeReadings();
      unsubscribeStatus();
      esp32Service.stopPolling('default');
    };
  }, []);

  const handleIpChange = () => {
    // Add device with the new IP address
    esp32Service.addDevice('default', `http://${esp32Ip}`, '');
    esp32Service.setDefaultDevice('default');
    esp32Service.startPolling('default', 2000);
    setShowSettings(false);
  };

  const getTimeSinceUpdate = () => {
    if (!status.lastUpdate) return 'Never';
    const seconds = Math.floor((Date.now() - new Date(status.lastUpdate).getTime()) / 1000);
    if (seconds < 5) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    return `${Math.floor(seconds / 60)}m ago`;
  };

  return (
    <div className="live-data-panel">
      <div className="panel-header">
        <div className="header-left">
          <h3>Live Energy Monitor</h3>
          <div className={`status-indicator ${status.connected ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"></span>
            {status.connected ? 'Connected' : 'Disconnected'}
          </div>
        </div>
        <button 
          className="settings-btn"
          onClick={() => setShowSettings(!showSettings)}
          title="ESP32 Settings"
        >
          ⚙️
        </button>
      </div>

      {showSettings && (
        <div className="settings-panel">
          <label>
            ESP32 IP Address:
            <input
              type="text"
              value={esp32Ip}
              onChange={(e) => setEsp32Ip(e.target.value)}
              placeholder="192.168.1.100"
            />
          </label>
          <button onClick={handleIpChange}>Update</button>
          <button onClick={() => setShowSettings(false)}>Cancel</button>
        </div>
      )}

      {!status.connected && (
        <div className="connection-warning">
          <p>⚠️ Cannot connect to ESP32 device</p>
          <p className="hint">Make sure the device is powered on and connected to your network</p>
          <button onClick={() => setShowSettings(true)}>Configure IP Address</button>
        </div>
      )}

      {liveReading && (
        <div className="live-readings">
          <div className="reading-grid">
            <div className="reading-card primary">
              <div className="reading-label">Power</div>
              <div className="reading-value">{liveReading.power_w.toFixed(0)}</div>
              <div className="reading-unit">W</div>
            </div>

            <div className="reading-card">
              <div className="reading-label">Voltage</div>
              <div className="reading-value">{liveReading.voltage.toFixed(1)}</div>
              <div className="reading-unit">V</div>
            </div>

            <div className="reading-card">
              <div className="reading-label">Current</div>
              <div className="reading-value">{liveReading.current.toFixed(2)}</div>
              <div className="reading-unit">A</div>
            </div>

            <div className="reading-card">
              <div className="reading-label">Energy</div>
              <div className="reading-value">{liveReading.energy_kwh.toFixed(3)}</div>
              <div className="reading-unit">kWh</div>
            </div>

            <div className="reading-card">
              <div className="reading-label">Power Factor</div>
              <div className="reading-value">{liveReading.power_factor.toFixed(2)}</div>
              <div className="reading-unit"></div>
            </div>

            <div className="reading-card">
              <div className="reading-label">Frequency</div>
              <div className="reading-value">{liveReading.frequency.toFixed(1)}</div>
              <div className="reading-unit">Hz</div>
            </div>
          </div>

          <div className="live-footer">
            <span className="update-time">Updated: {getTimeSinceUpdate()}</span>
            {liveReading.battery < 100 && (
              <span className="battery-level">Battery: {liveReading.battery}%</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
