import React, { useEffect, useState } from 'react';
import { esp32Service, LiveReading, ESP32Status } from '../services/esp32Service';
import { deviceService, ESP32Device } from '../services/deviceService';
import { DevicePairing } from './DevicePairing';
import '../styles/live-data-panel.css';

export const LiveDataPanelV2: React.FC = () => {
  const [devices, setDevices] = useState<ESP32Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [liveReading, setLiveReading] = useState<LiveReading | null>(null);
  const [status, setStatus] = useState<ESP32Status>({ connected: false, lastUpdate: null, deviceId: null });
  const [showPairing, setShowPairing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load devices on mount
  useEffect(() => {
    const loadDevices = async () => {
      try {
        const deviceList = await deviceService.getDevices();
        setDevices(deviceList);

        if (deviceList.length > 0) {
          // Select first device
          const firstDevice = deviceList[0];
          setSelectedDeviceId(firstDevice.id);

          // Add to esp32Service if not already there
          if (!esp32Service.getDevices().includes(firstDevice.id)) {
            esp32Service.addDevice(
              firstDevice.id,
              `http://${firstDevice.ip_address}`,
              '' // API key would be stored securely
            );
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load devices');
      } finally {
        setLoading(false);
      }
    };

    loadDevices();
  }, []);

  // Subscribe to live data when device changes
  useEffect(() => {
    if (!selectedDeviceId) return;

    // Subscribe to readings
    const unsubscribeReadings = esp32Service.subscribe(
      (reading) => setLiveReading(reading),
      selectedDeviceId
    );

    // Subscribe to status
    const unsubscribeStatus = esp32Service.subscribeStatus(
      (newStatus) => setStatus(newStatus),
      selectedDeviceId
    );

    // Start polling
    esp32Service.startPolling(selectedDeviceId, 2000);

    return () => {
      unsubscribeReadings();
      unsubscribeStatus();
      esp32Service.stopPolling(selectedDeviceId);
    };
  }, [selectedDeviceId]);

  const handleDeviceSelect = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
  };

  const handlePaired = async (deviceId: string) => {
    setShowPairing(false);
    // Reload devices
    const deviceList = await deviceService.getDevices();
    setDevices(deviceList);
    setSelectedDeviceId(deviceId);
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (confirm('Are you sure you want to remove this device?')) {
      try {
        await deviceService.deleteDevice(deviceId);
        esp32Service.removeDevice(deviceId);

        const updated = devices.filter((d) => d.id !== deviceId);
        setDevices(updated);

        if (selectedDeviceId === deviceId) {
          setSelectedDeviceId(updated.length > 0 ? updated[0].id : null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete device');
      }
    }
  };

  const getTimeSinceUpdate = () => {
    if (!status.lastUpdate) return 'Never';
    const seconds = Math.floor((Date.now() - new Date(status.lastUpdate).getTime()) / 1000);
    if (seconds < 5) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    return `${Math.floor(seconds / 60)}m ago`;
  };

  const getStatusColor = () => {
    if (status.connected) return '#4CAF50';
    return '#f44336';
  };

  if (loading) {
    return <div className="live-data-panel loading">Loading devices...</div>;
  }

  if (devices.length === 0) {
    return (
      <div className="live-data-panel no-devices">
        <h3>No Devices Paired</h3>
        <p>Pair an ESP32 device to view live energy data</p>
        <button onClick={() => setShowPairing(true)} className="btn-pair">
          Pair Device
        </button>
        {showPairing && (
          <DevicePairing
            onPaired={handlePaired}
            onCancel={() => setShowPairing(false)}
          />
        )}
      </div>
    );
  }

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  return (
    <div className="live-data-panel">
      <div className="panel-header">
        <div className="header-left">
          <h3>Live Energy Monitor</h3>
          <div className="status-indicator" style={{ backgroundColor: getStatusColor() }} />
          <span className="status-text">
            {status.connected ? 'Connected' : 'Offline'}
          </span>
        </div>
        <div className="header-right">
          <button
            onClick={() => setShowPairing(true)}
            className="btn-icon"
            title="Pair new device"
          >
            +
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {devices.length > 1 && (
        <div className="device-selector">
          {devices.map((device) => (
            <button
              key={device.id}
              onClick={() => handleDeviceSelect(device.id)}
              className={`device-tab ${selectedDeviceId === device.id ? 'active' : ''}`}
              title={device.device_name}
            >
              {device.device_name}
              <span className={`status-dot ${device.status}`} />
            </button>
          ))}
        </div>
      )}

      {selectedDevice && (
        <div className="device-info">
          <div className="info-row">
            <span className="label">Device:</span>
            <span className="value">{selectedDevice.device_name}</span>
          </div>
          <div className="info-row">
            <span className="label">IP:</span>
            <span className="value">{selectedDevice.ip_address || 'Unknown'}</span>
          </div>
          <div className="info-row">
            <span className="label">Last Update:</span>
            <span className="value">{getTimeSinceUpdate()}</span>
          </div>
        </div>
      )}

      {liveReading && (
        <div className="readings-grid">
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
            <div className="reading-label">Power</div>
            <div className="reading-value">{liveReading.power_w.toFixed(0)}</div>
            <div className="reading-unit">W</div>
          </div>

          <div className="reading-card">
            <div className="reading-label">Energy</div>
            <div className="reading-value">{liveReading.energy_kwh.toFixed(2)}</div>
            <div className="reading-unit">kWh</div>
          </div>

          <div className="reading-card">
            <div className="reading-label">Power Factor</div>
            <div className="reading-value">{liveReading.power_factor.toFixed(2)}</div>
            <div className="reading-unit">PF</div>
          </div>

          <div className="reading-card">
            <div className="reading-label">Frequency</div>
            <div className="reading-value">{liveReading.frequency.toFixed(1)}</div>
            <div className="reading-unit">Hz</div>
          </div>
        </div>
      )}

      {!liveReading && status.connected && (
        <div className="loading-readings">Waiting for data...</div>
      )}

      {!status.connected && (
        <div className="connection-error">
          <p>Unable to connect to device</p>
          {status.error && <small>{status.error}</small>}
        </div>
      )}

      {selectedDevice && (
        <div className="device-actions">
          <button
            onClick={() => handleDeleteDevice(selectedDevice.id)}
            className="btn-delete"
          >
            Remove Device
          </button>
        </div>
      )}

      {showPairing && (
        <DevicePairing
          onPaired={handlePaired}
          onCancel={() => setShowPairing(false)}
        />
      )}
    </div>
  );
};
