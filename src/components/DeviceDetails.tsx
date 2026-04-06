import React, { useEffect, useState } from 'react';
import { EnergyCharts } from './EnergyCharts';
import type { Sensor } from '../App';

type Props = {
  device: Sensor;
  onBack: () => void;
};

export function DeviceDetails({ device, onBack }: Props): JSX.Element {
  const [currentReading, setCurrentReading] = useState(device);

  const statusColor = (() => {
    switch (device.status) {
      case 'ok':
        return '#00ff00';
      case 'warning':
        return '#ffaa00';
      case 'error':
        return '#ff0000';
      default:
        return '#3388ff';
    }
  })();

  const statusText = (() => {
    switch (device.status) {
      case 'ok':
        return 'Normal';
      case 'warning':
        return 'Warning';
      case 'error':
        return 'Critical';
      default:
        return 'Unknown';
    }
  })();

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid #ddd',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <button
          onClick={onBack}
          style={{
            background: '#1f2a44',
            color: '#fff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          ← Back to Map
        </button>
        <h1 style={{ margin: 0, fontSize: '20px', color: '#333', flex: 1, textAlign: 'center' }}>
          Device Details
        </h1>
        <div style={{ width: '80px' }}></div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
        {/* Device Info Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
          marginBottom: '24px'
        }}>
          {/* Device Name */}
          <div style={{
            background: '#fff',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${statusColor}`
          }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Device Name</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
              {device.name}
            </div>
          </div>

          {/* Device ID */}
          <div style={{
            background: '#fff',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            borderLeft: '4px solid #3fa9f5'
          }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Device ID</div>
            <div style={{
              fontSize: '13px',
              fontFamily: 'monospace',
              color: '#333',
              wordBreak: 'break-all'
            }}>
              {device.id}
            </div>
          </div>

          {/* Status */}
          <div style={{
            background: '#fff',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${statusColor}`
          }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Status</div>
            <div style={{
              fontSize: '16px',
              fontWeight: 'bold',
              color: statusColor
            }}>
              {statusText}
            </div>
          </div>

          {/* Location */}
          <div style={{
            background: '#fff',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            borderLeft: '4px solid #9c27b0'
          }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Location</div>
            <div style={{
              fontSize: '13px',
              color: '#333',
              fontFamily: 'monospace'
            }}>
              {device.latitude.toFixed(4)}, {device.longitude.toFixed(4)}
            </div>
          </div>

          {/* Last Seen */}
          {device.last_seen && (
            <div style={{
              background: '#fff',
              padding: '16px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              borderLeft: '4px solid #ff9800'
            }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Last Seen</div>
              <div style={{ fontSize: '13px', color: '#333' }}>
                {new Date(device.last_seen).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        {/* Electrical Parameters */}
        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '24px'
        }}>
          <h2 style={{ marginTop: 0, fontSize: '16px', color: '#333', marginBottom: '16px' }}>
            Electrical Parameters
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '16px'
          }}>
            {/* Voltage */}
            <div style={{
              padding: '12px',
              background: '#f9f9f9',
              borderRadius: '6px',
              borderLeft: (device.voltage !== undefined && (device.voltage < 200 || device.voltage > 260)) ? '3px solid #ff0000' : '3px solid #00ff00'
            }}>
              <div style={{ fontSize: '11px', color: '#666', marginBottom: '6px' }}>Voltage</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                {device.voltage ? `${device.voltage.toFixed(1)} V` : 'N/A'}
              </div>
              <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                Normal: 220-240V
              </div>
            </div>

            {/* Current */}
            <div style={{
              padding: '12px',
              background: '#f9f9f9',
              borderRadius: '6px',
              borderLeft: '3px solid #3fa9f5'
            }}>
              <div style={{ fontSize: '11px', color: '#666', marginBottom: '6px' }}>Current</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                {device.current ? `${device.current.toFixed(2)} A` : 'N/A'}
              </div>
              <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                Amperes
              </div>
            </div>

            {/* Power */}
            <div style={{
              padding: '12px',
              background: '#f9f9f9',
              borderRadius: '6px',
              borderLeft: '3px solid #ff9800'
            }}>
              <div style={{ fontSize: '11px', color: '#666', marginBottom: '6px' }}>Power</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                {device.power ? `${(device.power / 1000).toFixed(2)} kW` : 'N/A'}
              </div>
              <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                Kilowatts
              </div>
            </div>

            {/* Energy */}
            <div style={{
              padding: '12px',
              background: '#f9f9f9',
              borderRadius: '6px',
              borderLeft: '3px solid #4caf50'
            }}>
              <div style={{ fontSize: '11px', color: '#666', marginBottom: '6px' }}>Energy</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                {device.energy ? `${(device.energy / 1000).toFixed(2)} kWh` : 'N/A'}
              </div>
              <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                Kilowatt-hours
              </div>
            </div>

            {/* Battery Level */}
            {device.battery_level !== undefined && device.battery_level !== null && (
              <div style={{
                padding: '12px',
                background: '#f9f9f9',
                borderRadius: '6px',
                borderLeft: device.battery_level < 20 ? '3px solid #ff0000' : device.battery_level < 50 ? '3px solid #ffaa00' : '3px solid #00ff00'
              }}>
                <div style={{ fontSize: '11px', color: '#666', marginBottom: '6px' }}>Battery</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                  {device.battery_level.toFixed(1)}%
                </div>
                <div style={{
                  fontSize: '10px',
                  color: '#999',
                  marginTop: '4px'
                }}>
                  {device.battery_level < 20 ? '🔴 Low' : device.battery_level < 50 ? '🟡 Medium' : '🟢 Good'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Charts Section */}
        <div style={{
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <EnergyCharts deviceId={device.id} deviceName={device.name} />
        </div>
      </div>
    </div>
  );
}
