import React from 'react';
import type { Sensor } from '../App';

type Props = {
  sensors: Sensor[];
};

export function GridAnalytics({ sensors }: Props): JSX.Element {
  // Calculate grid statistics
  const totalSensors = sensors.length;
  const normalCount = sensors.filter(s => s.status === 'ok').length;
  const warningCount = sensors.filter(s => s.status === 'warning').length;
  const errorCount = sensors.filter(s => s.status === 'error').length;

  const avgVoltage = sensors.length > 0
    ? (sensors.reduce((sum, s) => sum + (s.voltage ?? 0), 0) / sensors.length).toFixed(2)
    : '0.00';

  const avgCurrent = sensors.length > 0
    ? (sensors.reduce((sum, s) => sum + (s.current ?? 0), 0) / sensors.length).toFixed(2)
    : '0.00';

  const totalPower = sensors.length > 0
    ? (sensors.reduce((sum, s) => sum + (s.power ?? 0), 0)).toFixed(2)
    : '0.00';

  const totalEnergy = sensors.length > 0
    ? (sensors.reduce((sum, s) => sum + (s.energy ?? 0), 0)).toFixed(2)
    : '0.00';

  const avgBattery = sensors.filter(s => s.battery_level !== undefined && s.battery_level !== null).length > 0
    ? (sensors
        .filter(s => s.battery_level !== undefined && s.battery_level !== null)
        .reduce((sum, s) => sum + (s.battery_level ?? 0), 0) /
        sensors.filter(s => s.battery_level !== undefined && s.battery_level !== null).length).toFixed(2)
    : 'N/A';

  const voltageStats = sensors
    .filter(s => s.voltage !== undefined && s.voltage !== null)
    .map(s => s.voltage as number);
  const minVoltage = voltageStats.length > 0 ? Math.min(...voltageStats).toFixed(2) : '0.00';
  const maxVoltage = voltageStats.length > 0 ? Math.max(...voltageStats).toFixed(2) : '0.00';

  const currentStats = sensors
    .filter(s => s.current !== undefined && s.current !== null)
    .map(s => s.current as number);
  const minCurrent = currentStats.length > 0 ? Math.min(...currentStats).toFixed(2) : '0.00';
  const maxCurrent = currentStats.length > 0 ? Math.max(...currentStats).toFixed(2) : '0.00';

  return (
    <div style={{ padding: '20px', background: '#f5f5f5', height: '100%', overflowY: 'auto' }}>
      <h2 style={{ marginTop: 0, color: '#333' }}>Grid Analytics Dashboard</h2>

      {/* Status Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {/* Total Sensors */}
        <div style={{
          background: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #3fa9f5'
        }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Total Sensors</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#333' }}>{totalSensors}</div>
        </div>

        {/* Normal Status */}
        <div style={{
          background: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #00ff00'
        }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Normal</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#00aa00' }}>
            {normalCount} <span style={{ fontSize: '14px', color: '#999' }}>({((normalCount / totalSensors) * 100).toFixed(1)}%)</span>
          </div>
        </div>

        {/* Warning Status */}
        <div style={{
          background: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #ffaa00'
        }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Warning</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ff8800' }}>
            {warningCount} <span style={{ fontSize: '14px', color: '#999' }}>({((warningCount / totalSensors) * 100).toFixed(1)}%)</span>
          </div>
        </div>

        {/* Error Status */}
        <div style={{
          background: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #ff0000'
        }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>Critical</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#cc0000' }}>
            {errorCount} <span style={{ fontSize: '14px', color: '#999' }}>({((errorCount / totalSensors) * 100).toFixed(1)}%)</span>
          </div>
        </div>
      </div>

      {/* Voltage Statistics */}
      <div style={{
        background: '#fff',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '16px'
      }}>
        <h3 style={{ marginTop: 0, fontSize: '16px', color: '#333' }}>Voltage Statistics (V)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Average</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3fa9f5' }}>{avgVoltage}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Min / Max</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#666' }}>
              {minVoltage} / {maxVoltage}
            </div>
          </div>
        </div>
      </div>

      {/* Current Statistics */}
      <div style={{
        background: '#fff',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '16px'
      }}>
        <h3 style={{ marginTop: 0, fontSize: '16px', color: '#333' }}>Current Statistics (A)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Average</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3fa9f5' }}>{avgCurrent}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Min / Max</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#666' }}>
              {minCurrent} / {maxCurrent}
            </div>
          </div>
        </div>
      </div>

      {/* Power Statistics */}
      <div style={{
        background: '#fff',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '16px'
      }}>
        <h3 style={{ marginTop: 0, fontSize: '16px', color: '#333' }}>Power & Energy</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Total Power</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3fa9f5' }}>{totalPower} W</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Total Energy</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3fa9f5' }}>{totalEnergy} Wh</div>
          </div>
        </div>
      </div>

      {/* Battery Statistics */}
      {avgBattery !== 'N/A' && (
        <div style={{
          background: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, fontSize: '16px', color: '#333' }}>Battery</h3>
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Average Battery Level</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3fa9f5' }}>{avgBattery}%</div>
          </div>
        </div>
      )}
    </div>
  );
}
