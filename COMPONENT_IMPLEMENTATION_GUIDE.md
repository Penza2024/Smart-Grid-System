# Component Implementation Guide

## Overview
Detailed implementation guide for all consumer app components with code examples and best practices.

## 1. Authentication Components

### LoginForm Component

```typescript
// src/components/LoginForm.tsx
import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [meterNumber, setMeterNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Authenticate with meter number as email
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: `${meterNumber}@meter.local`,
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (data.session) {
        onSuccess?.();
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <div className="form-group">
        <label htmlFor="meter">Meter Number</label>
        <input
          id="meter"
          type="text"
          value={meterNumber}
          onChange={(e) => setMeterNumber(e.target.value)}
          placeholder="e.g., METER-001"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />
      </div>

      {error && <div className="error-message">{error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>

      <a href="/forgot-password" className="forgot-link">
        Forgot password?
      </a>
    </form>
  );
}
```

### ProtectedRoute Component

```typescript
// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

## 2. Dashboard Components

### EnergyOverview Component

```typescript
// src/components/EnergyOverview.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface EnergyOverviewProps {
  deviceId: string;
}

export function EnergyOverview({ deviceId }: EnergyOverviewProps) {
  const [currentPower, setCurrentPower] = useState(0);
  const [currentCost, setCurrentCost] = useState(0);
  const [todayUsage, setTodayUsage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get latest reading
        const { data: readings } = await supabase
          .from('raw_readings')
          .select('power, energy')
          .eq('device_id', deviceId)
          .order('timestamp', { ascending: false })
          .limit(1)
          .single();

        if (readings) {
          setCurrentPower(readings.power || 0);
        }

        // Get today's aggregate
        const today = new Date().toISOString().split('T')[0];
        const { data: aggregate } = await supabase
          .from('daily_aggregates')
          .select('total_kwh, cost_estimated')
          .eq('device_id', deviceId)
          .eq('date', today)
          .single();

        if (aggregate) {
          setTodayUsage(aggregate.total_kwh || 0);
          setCurrentCost(aggregate.cost_estimated || 0);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Subscribe to real-time updates
    const subscription = supabase
      .from('raw_readings')
      .on('INSERT', (payload) => {
        if (payload.new.device_id === deviceId) {
          setCurrentPower(payload.new.power || 0);
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [deviceId]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="energy-overview">
      <div className="overview-card">
        <h3>Current Power</h3>
        <div className="value">{currentPower.toFixed(0)} W</div>
        <div className="unit">Watts</div>
      </div>

      <div className="overview-card">
        <h3>Today's Usage</h3>
        <div className="value">{todayUsage.toFixed(2)} kWh</div>
        <div className="unit">Kilowatt Hours</div>
      </div>

      <div className="overview-card">
        <h3>Estimated Cost</h3>
        <div className="value">ZMW {currentCost.toFixed(2)}</div>
        <div className="unit">Today</div>
      </div>
    </div>
  );
}
```

### ConsumptionChart Component

```typescript
// src/components/ConsumptionChart.tsx
import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { supabase } from '../lib/supabaseClient';

interface ConsumptionChartProps {
  deviceId: string;
  timeRange: '24h' | '7d' | '30d' | '1y';
}

export function ConsumptionChart({ deviceId, timeRange }: ConsumptionChartProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let daysBack = 1;
        if (timeRange === '7d') daysBack = 7;
        if (timeRange === '30d') daysBack = 30;
        if (timeRange === '1y') daysBack = 365;

        const { data: readings } = await supabase
          .from('raw_readings')
          .select('timestamp, power, energy')
          .eq('device_id', deviceId)
          .gte('timestamp', new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString())
          .order('timestamp', { ascending: true });

        if (readings) {
          const chartData = readings.map((r: any) => ({
            time: new Date(r.timestamp).toLocaleTimeString(),
            power: r.power,
            energy: r.energy,
          }));
          setData(chartData);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [deviceId, timeRange]);

  if (loading) return <div className="loading">Loading chart...</div>;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="power" stroke="#8884d8" name="Power (W)" />
        <Line type="monotone" dataKey="energy" stroke="#82ca9d" name="Energy (kWh)" />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

## 3. Analytics Components

### BuyingPatterns Component

```typescript
// src/components/BuyingPatterns.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface BuyingPatternsProps {
  deviceId: string;
}

export function BuyingPatterns({ deviceId }: BuyingPatternsProps) {
  const [peakUsage, setPeakUsage] = useState(0);
  const [offPeakUsage, setOffPeakUsage] = useState(0);
  const [weekdayAvg, setWeekdayAvg] = useState(0);
  const [weekendAvg, setWeekendAvg] = useState(0);

  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        // Get last 30 days of data
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

        const { data: readings } = await supabase
          .from('raw_readings')
          .select('timestamp, power')
          .eq('device_id', deviceId)
          .gte('timestamp', thirtyDaysAgo)
          .order('timestamp', { ascending: true });

        if (readings) {
          let peak = 0, offPeak = 0;
          let weekday = 0, weekend = 0;
          let weekdayCount = 0, weekendCount = 0;

          readings.forEach((r: any) => {
            const hour = new Date(r.timestamp).getHours();
            const day = new Date(r.timestamp).getDay();

            // Peak hours: 6 PM - 9 PM
            if (hour >= 18 && hour < 21) {
              peak += r.power || 0;
            } else {
              offPeak += r.power || 0;
            }

            // Weekday vs weekend
            if (day === 0 || day === 6) {
              weekend += r.power || 0;
              weekendCount++;
            } else {
              weekday += r.power || 0;
              weekdayCount++;
            }
          });

          setPeakUsage(peak / readings.length);
          setOffPeakUsage(offPeak / readings.length);
          setWeekdayAvg(weekday / weekdayCount);
          setWeekendAvg(weekend / weekendCount);
        }
      } catch (error) {
        console.error('Error fetching patterns:', error);
      }
    };

    fetchPatterns();
  }, [deviceId]);

  return (
    <div className="buying-patterns">
      <h3>Consumption Patterns</h3>

      <div className="pattern-card">
        <h4>Peak Hours (6 PM - 9 PM)</h4>
        <div className="value">{peakUsage.toFixed(0)} W</div>
        <div className="description">Average power during peak hours</div>
      </div>

      <div className="pattern-card">
        <h4>Off-Peak Hours</h4>
        <div className="value">{offPeakUsage.toFixed(0)} W</div>
        <div className="description">Average power during off-peak hours</div>
      </div>

      <div className="pattern-card">
        <h4>Weekday Average</h4>
        <div className="value">{weekdayAvg.toFixed(0)} W</div>
        <div className="description">Monday - Friday average</div>
      </div>

      <div className="pattern-card">
        <h4>Weekend Average</h4>
        <div className="value">{weekendAvg.toFixed(0)} W</div>
        <div className="description">Saturday - Sunday average</div>
      </div>
    </div>
  );
}
```

### HistoricalAnalysis Component

```typescript
// src/components/HistoricalAnalysis.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface HistoricalAnalysisProps {
  deviceId: string;
}

export function HistoricalAnalysis({ deviceId }: HistoricalAnalysisProps) {
  const [thisMonth, setThisMonth] = useState(0);
  const [lastMonth, setLastMonth] = useState(0);
  const [thisYear, setThisYear] = useState(0);
  const [lastYear, setLastYear] = useState(0);

  useEffect(() => {
    const fetchHistorical = async () => {
      try {
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
        const thisYearStart = new Date(now.getFullYear(), 0, 1).toISOString();
        const lastYearStart = new Date(now.getFullYear() - 1, 0, 1).toISOString();

        // This month
        const { data: thisMonthData } = await supabase
          .from('daily_aggregates')
          .select('total_kwh')
          .eq('device_id', deviceId)
          .gte('date', thisMonthStart)
          .lte('date', now.toISOString());

        const thisMonthTotal = thisMonthData?.reduce((sum, d) => sum + (d.total_kwh || 0), 0) || 0;
        setThisMonth(thisMonthTotal);

        // Last month
        const { data: lastMonthData } = await supabase
          .from('daily_aggregates')
          .select('total_kwh')
          .eq('device_id', deviceId)
          .gte('date', lastMonthStart)
          .lt('date', thisMonthStart);

        const lastMonthTotal = lastMonthData?.reduce((sum, d) => sum + (d.total_kwh || 0), 0) || 0;
        setLastMonth(lastMonthTotal);

        // This year
        const { data: thisYearData } = await supabase
          .from('daily_aggregates')
          .select('total_kwh')
          .eq('device_id', deviceId)
          .gte('date', thisYearStart)
          .lte('date', now.toISOString());

        const thisYearTotal = thisYearData?.reduce((sum, d) => sum + (d.total_kwh || 0), 0) || 0;
        setThisYear(thisYearTotal);

        // Last year
        const { data: lastYearData } = await supabase
          .from('daily_aggregates')
          .select('total_kwh')
          .eq('device_id', deviceId)
          .gte('date', lastYearStart)
          .lt('date', thisYearStart);

        const lastYearTotal = lastYearData?.reduce((sum, d) => sum + (d.total_kwh || 0), 0) || 0;
        setLastYear(lastYearTotal);
      } catch (error) {
        console.error('Error fetching historical data:', error);
      }
    };

    fetchHistorical();
  }, [deviceId]);

  const monthChange = lastMonth ? ((thisMonth - lastMonth) / lastMonth * 100).toFixed(1) : 0;
  const yearChange = lastYear ? ((thisYear - lastYear) / lastYear * 100).toFixed(1) : 0;

  return (
    <div className="historical-analysis">
      <h3>Historical Comparison</h3>

      <div className="comparison-card">
        <h4>This Month vs Last Month</h4>
        <div className="values">
          <div className="current">
            <span className="label">This Month:</span>
            <span className="value">{thisMonth.toFixed(2)} kWh</span>
          </div>
          <div className="previous">
            <span className="label">Last Month:</span>
            <span className="value">{lastMonth.toFixed(2)} kWh</span>
          </div>
        </div>
        <div className={`change ${monthChange > 0 ? 'increase' : 'decrease'}`}>
          {monthChange > 0 ? '↑' : '↓'} {Math.abs(monthChange)}%
        </div>
      </div>

      <div className="comparison-card">
        <h4>This Year vs Last Year</h4>
        <div className="values">
          <div className="current">
            <span className="label">This Year:</span>
            <span className="value">{thisYear.toFixed(2)} kWh</span>
          </div>
          <div className="previous">
            <span className="label">Last Year:</span>
            <span className="value">{lastYear.toFixed(2)} kWh</span>
          </div>
        </div>
        <div className={`change ${yearChange > 0 ? 'increase' : 'decrease'}`}>
          {yearChange > 0 ? '↑' : '↓'} {Math.abs(yearChange)}%
        </div>
      </div>
    </div>
  );
}
```

## 4. Utility Components

### CSVExport Component

```typescript
// src/components/CSVExport.tsx
import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface CSVExportProps {
  deviceId: string;
  deviceName: string;
}

export function CSVExport({ deviceId, deviceName }: CSVExportProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async (days: number) => {
    setExporting(true);
    try {
      const { data, error } = await supabase.rpc('get_readings_for_export', {
        p_device_id: deviceId,
        p_days_back: days,
      });

      if (error) throw error;

      // Convert to CSV
      const headers = ['Timestamp', 'Voltage (V)', 'Current (A)', 'Power (W)', 'Energy (kWh)', 'Power Factor', 'Frequency (Hz)', 'Battery (%)'];
      const rows = data.map((row: any) => [
        new Date(row.timestamp).toISOString(),
        row.voltage?.toFixed(2) || '',
        row.current?.toFixed(2) || '',
        row.power?.toFixed(2) || '',
        row.energy?.toFixed(4) || '',
        row.power_factor?.toFixed(2) || '',
        row.frequency?.toFixed(1) || '',
        row.battery_level?.toFixed(0) || '',
      ]);

      const csv = [headers, ...rows].map(row => row.join(',')).join('\n');

      // Download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${deviceName}_${days}d_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="csv-export">
      <h3>Export Data</h3>
      <div className="export-buttons">
        <button onClick={() => handleExport(30)} disabled={exporting}>
          Last 30 Days
        </button>
        <button onClick={() => handleExport(90)} disabled={exporting}>
          Last 90 Days
        </button>
        <button onClick={() => handleExport(365)} disabled={exporting}>
          Last Year
        </button>
      </div>
      {exporting && <div className="exporting">Exporting...</div>}
    </div>
  );
}
```

### NotificationsPanel Component

```typescript
// src/components/NotificationsPanel.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export function NotificationsPanel() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (data) {
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read).length);
      }
    };

    fetchNotifications();

    // Subscribe to real-time updates
    const subscription = supabase
      .from('notifications_log')
      .on('INSERT', (payload) => {
        setNotifications(prev => [payload.new, ...prev].slice(0, 50));
        setUnreadCount(prev => prev + 1);
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const markAsRead = async (id: string) => {
    await supabase
      .from('notifications_log')
      .update({ read: true })
      .eq('id', id);

    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="notifications-panel">
      <h3>Notifications {unreadCount > 0 && <span className="badge">{unreadCount}</span>}</h3>
      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="empty">No notifications</div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} className={`notification ${notif.type} ${notif.read ? 'read' : 'unread'}`}>
              <div className="notification-content">
                <p className="message">{notif.message}</p>
                <small className="time">{new Date(notif.created_at).toLocaleString()}</small>
              </div>
              {!notif.read && (
                <button onClick={() => markAsRead(notif.id)} className="mark-read">
                  ✓
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
```

---

## Styling Guidelines

### Mobile-First CSS

```css
/* Base styles (mobile) */
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
}

.overview-card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.overview-card .value {
  font-size: 2rem;
  font-weight: bold;
  color: #2c3e50;
  margin: 0.5rem 0;
}

/* Tablet (768px+) */
@media (min-width: 768px) {
  .dashboard {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }

  .overview-card {
    padding: 1.5rem;
  }
}

/* Desktop (1024px+) */
@media (min-width: 1024px) {
  .dashboard {
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
  }

  .overview-card {
    padding: 2rem;
  }
}

/* Touch-friendly buttons */
button {
  min-height: 48px;
  min-width: 48px;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

button:active {
  transform: scale(0.98);
}

/* Responsive charts */
.chart-container {
  width: 100%;
  height: 300px;
}

@media (min-width: 768px) {
  .chart-container {
    height: 400px;
  }
}

@media (min-width: 1024px) {
  .chart-container {
    height: 500px;
  }
}
```

---

**Document Version:** 1.0  
**Status:** Ready for Implementation  
**Last Updated:** March 27, 2026
