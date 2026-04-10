import React, { useState } from 'react';
import { deviceService, DeviceDiscoveryResult } from '../services/deviceService';
import { esp32Service } from '../services/esp32Service';
import '../styles/device-pairing.css';

interface DevicePairingProps {
  onPaired?: (deviceId: string) => void;
  onCancel?: () => void;
}

export const DevicePairing: React.FC<DevicePairingProps> = ({ onPaired, onCancel }) => {
  const [step, setStep] = useState<'discover' | 'manual' | 'confirm'>('discover');
  const [discovering, setDiscovering] = useState(false);
  const [discovered, setDiscovered] = useState<DeviceDiscoveryResult[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DeviceDiscoveryResult | null>(null);
  const [deviceName, setDeviceName] = useState('');
  const [manualIp, setManualIp] = useState('192.168.1.100');
  const [pairing, setPairing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);

  const handleDiscover = async () => {
    setDiscovering(true);
    setError(null);
    try {
      const results = await deviceService.discoverDevices();
      setDiscovered(results);
      if (results.length === 0) {
        setError('No ESP32 devices found on network. Try manual entry.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Discovery failed');
    } finally {
      setDiscovering(false);
    }
  };

  const handleSelectDiscovered = (device: DeviceDiscoveryResult) => {
    setSelectedDevice(device);
    setDeviceName(device.device_name);
    setStep('confirm');
  };

  const handleManualEntry = async () => {
    setError(null);
    setPairing(true);

    try {
      // Test connection first
      const testUrl = `http://${manualIp}`;
      const response = await fetch(`${testUrl}/api/status`, {
        signal: AbortSignal.timeout(3000),
      });

      if (!response.ok) {
        throw new Error('Cannot connect to device at this IP');
      }

      const statusData = await response.json();
      setSelectedDevice({
        ip: manualIp,
        mac: statusData.mac_address || 'unknown',
        device_id: statusData.device_id || 'unknown',
        device_name: deviceName || statusData.device_name || 'ESP32 Device',
        firmware_version: statusData.firmware_version || 'unknown',
      });

      setStep('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setPairing(false);
    }
  };

  const handleConfirmPairing = async () => {
    if (!selectedDevice) return;

    setError(null);
    setPairing(true);

    try {
      const { device, apiKey: newApiKey } = await deviceService.pairDevice(
        deviceName || selectedDevice.device_name,
        selectedDevice.device_id,
        selectedDevice.ip,
        selectedDevice.mac,
        selectedDevice.firmware_version
      );

      // Add to esp32Service
      esp32Service.addDevice(device.id, `http://${selectedDevice.ip}`, newApiKey);
      esp32Service.setDefaultDevice(device.id);

      setApiKey(newApiKey);
      setStep('confirm');

      // Call callback after short delay
      setTimeout(() => {
        onPaired?.(device.id);
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pairing failed');
    } finally {
      setPairing(false);
    }
  };

  return (
    <div className="device-pairing-modal">
      <div className="pairing-content">
        <h2>Pair ESP32 Device</h2>

        {error && <div className="error-message">{error}</div>}

        {step === 'discover' && (
          <div className="pairing-step">
            <p>Discover ESP32 devices on your network</p>
            <button
              onClick={handleDiscover}
              disabled={discovering}
              className="btn-primary"
            >
              {discovering ? 'Discovering...' : 'Scan Network'}
            </button>

            {discovered.length > 0 && (
              <div className="discovered-devices">
                <h3>Found Devices:</h3>
                {discovered.map((device) => (
                  <div
                    key={device.device_id}
                    className="device-item"
                    onClick={() => handleSelectDiscovered(device)}
                  >
                    <div className="device-info">
                      <strong>{device.device_name}</strong>
                      <small>{device.ip}</small>
                      <small>v{device.firmware_version}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setStep('manual')}
              className="btn-secondary"
            >
              Manual Entry
            </button>
          </div>
        )}

        {step === 'manual' && (
          <div className="pairing-step">
            <p>Enter ESP32 IP address manually</p>
            <input
              type="text"
              placeholder="192.168.1.100"
              value={manualIp}
              onChange={(e) => setManualIp(e.target.value)}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Device Name (optional)"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="input-field"
            />
            <button
              onClick={handleManualEntry}
              disabled={pairing}
              className="btn-primary"
            >
              {pairing ? 'Connecting...' : 'Connect'}
            </button>
            <button
              onClick={() => setStep('discover')}
              className="btn-secondary"
            >
              Back
            </button>
          </div>
        )}

        {step === 'confirm' && selectedDevice && (
          <div className="pairing-step">
            <h3>Confirm Device Details</h3>
            <div className="device-details">
              <p>
                <strong>Name:</strong> {deviceName || selectedDevice.device_name}
              </p>
              <p>
                <strong>IP Address:</strong> {selectedDevice.ip}
              </p>
              <p>
                <strong>Device ID:</strong> {selectedDevice.device_id}
              </p>
              <p>
                <strong>Firmware:</strong> v{selectedDevice.firmware_version}
              </p>
            </div>

            {apiKey && (
              <div className="api-key-display">
                <p>
                  <strong>API Key (save this securely):</strong>
                </p>
                <code>{apiKey}</code>
                <small>
                  This key is needed to configure the ESP32 for secure communication
                </small>
              </div>
            )}

            {!apiKey && (
              <>
                <button
                  onClick={handleConfirmPairing}
                  disabled={pairing}
                  className="btn-primary"
                >
                  {pairing ? 'Pairing...' : 'Pair Device'}
                </button>
                <button
                  onClick={() => {
                    setStep('discover');
                    setSelectedDevice(null);
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        )}

        {onCancel && (
          <button onClick={onCancel} className="btn-close">
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
