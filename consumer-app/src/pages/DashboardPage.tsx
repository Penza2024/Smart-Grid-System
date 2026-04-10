import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { LiveDataPanel } from '../components/LiveDataPanel';
import { EnergyOverview } from '../components/EnergyOverview';
import { ConsumptionChart } from '../components/ConsumptionChart';
import { BuyingPatterns } from '../components/BuyingPatterns';
import { CostCalculator } from '../components/CostCalculator';
import { HistoricalAnalysis } from '../components/HistoricalAnalysis';
import { CSVExport } from '../components/CSVExport';
import { NotificationsPanel } from '../components/NotificationsPanel';
import { Header } from '../components/Header';
import { HourlyDataTable } from '../components/HourlyDataTable';
import { HourlyGaugeChart } from '../components/HourlyGaugeChart';
import { PersonalizedInsights } from '../components/PersonalizedInsights';
import type { Device } from '../types';
import '../styles/dashboard.css';

export function DashboardPage() {
  const { user } = useAuth();
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '1y'>('24h');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const fetchDevices = async () => {
      if (!user) return;

      try {
        const deviceList = await dataService.getDevices();
        if (deviceList && deviceList.length > 0) {
          setDevices(deviceList);
          setSelectedDevice(deviceList[0]);
        }
      } catch (err) {
        console.error('Error fetching devices:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDevices();
  }, [user]);

  if (loading) {
    return <div className="loading-container">Loading your devices...</div>;
  }

  if (!selectedDevice) {
    return (
      <div className="no-devices-container">
        <h2>No devices found</h2>
        <p>Please contact support to add a meter to your account.</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Header
        deviceName={selectedDevice.name}
        onNotificationsClick={() => setShowNotifications(!showNotifications)}
      />

      <div className="dashboard-content">
        {showNotifications && (
          <div className="notifications-sidebar">
            <NotificationsPanel />
          </div>
        )}

        <main className="dashboard-main">
          {/* Live Data from ESP32 */}
          <section className="dashboard-section">
            <LiveDataPanel />
          </section>

          {/* Energy Overview with Budget Tracking */}
          <section className="dashboard-section">
            <EnergyOverview deviceId={selectedDevice.id} />
          </section>

          {/* Personalized Insights */}
          <section className="dashboard-section">
            <PersonalizedInsights deviceId={selectedDevice.id} />
          </section>

          {/* Hourly Data Visualization */}
          <section className="dashboard-section dashboard-grid-2">
            <div>
              <h2>Hourly Breakdown</h2>
              <HourlyGaugeChart deviceId={selectedDevice.id} />
            </div>
            <div>
              <h2>Hourly Usage Data</h2>
              <HourlyDataTable deviceId={selectedDevice.id} />
            </div>
          </section>

          {/* Time Range Selector */}
          <section className="time-range-selector">
            <button
              className={timeRange === '24h' ? 'active' : ''}
              onClick={() => setTimeRange('24h')}
            >
              Last 24 Hours
            </button>
            <button
              className={timeRange === '7d' ? 'active' : ''}
              onClick={() => setTimeRange('7d')}
            >
              Last 7 Days
            </button>
            <button
              className={timeRange === '30d' ? 'active' : ''}
              onClick={() => setTimeRange('30d')}
            >
              Last 30 Days
            </button>
            <button
              className={timeRange === '1y' ? 'active' : ''}
              onClick={() => setTimeRange('1y')}
            >
              Last Year
            </button>
          </section>

          {/* Consumption Chart */}
          <section className="dashboard-section">
            <h2>Consumption Trends</h2>
            <ConsumptionChart deviceId={selectedDevice.id} timeRange={timeRange} />
          </section>

          {/* Cost Calculator */}
          <section className="dashboard-section">
            <h2>Cost Analysis</h2>
            <CostCalculator deviceId={selectedDevice.id} />
          </section>

          {/* Buying Patterns */}
          <section className="dashboard-section">
            <h2>Consumption Patterns</h2>
            <BuyingPatterns deviceId={selectedDevice.id} />
          </section>

          {/* Historical Analysis */}
          <section className="dashboard-section">
            <h2>Historical Comparison</h2>
            <HistoricalAnalysis deviceId={selectedDevice.id} />
          </section>

          {/* Data Export */}
          <section className="dashboard-section">
            <h2>Export Data</h2>
            <CSVExport deviceId={selectedDevice.id} deviceName={selectedDevice.name} />
          </section>
        </main>
      </div>

      {/* Device Selector */}
      {devices.length > 1 && (
        <div className="device-selector">
          <h3>Your Meters</h3>
          {devices.map((device) => (
            <button
              key={device.id}
              className={`device-button ${selectedDevice.id === device.id ? 'active' : ''}`}
              onClick={() => setSelectedDevice(device)}
            >
              {device.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
