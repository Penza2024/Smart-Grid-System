import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { dataService } from '../services/dataService';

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

        const startDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString();
        const endDate = new Date().toISOString();

        const readings = await dataService.getReadingsByDateRange(deviceId, startDate, endDate);

        if (readings) {
          const chartData = readings.map((r: any) => ({
            time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            power: Math.round(r.power_w || 0),
            energy: (r.energy_kwh || 0).toFixed(2),
          }));
          setData(chartData);
        }
      } catch (err) {
        console.error('Error fetching chart data:', err);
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
        <Line type="monotone" dataKey="power" stroke="#3b82f6" name="Power (W)" />
        <Line type="monotone" dataKey="energy" stroke="#10b981" name="Energy (kWh)" />
      </LineChart>
    </ResponsiveContainer>
  );
}
