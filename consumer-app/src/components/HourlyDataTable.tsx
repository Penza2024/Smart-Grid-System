import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import { Download, Filter } from 'lucide-react';
import '../styles/components.css';

interface HourlyDataTableProps {
  deviceId: string;
}

interface HourlyData {
  time: string;
  usage: number;
  cost: number;
  power: number;
}

export function HourlyDataTable({ deviceId }: HourlyDataTableProps) {
  const [hourlyData, setHourlyData] = useState<HourlyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPrice, setCurrentPrice] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get hourly readings for today
        const readings = await dataService.getLatestReadings(deviceId, 24);
        const price = await dataService.getCurrentEnergyPrice();
        setCurrentPrice(price);

        // Group readings by hour and calculate hourly usage
        const hourlyMap = new Map<string, { usage: number; power: number; count: number }>();
        
        readings.forEach(reading => {
          const date = new Date(reading.timestamp);
          const hour = date.getHours();
          const timeStr = `${hour.toString().padStart(2, '0')}:00`;
          
          const existing = hourlyMap.get(timeStr) || { usage: 0, power: 0, count: 0 };
          existing.usage += reading.energy_kwh || 0;
          existing.power += reading.power_w || 0;
          existing.count += 1;
          hourlyMap.set(timeStr, existing);
        });

        // Convert to array and sort
        const data: HourlyData[] = Array.from(hourlyMap.entries())
          .map(([time, data]) => ({
            time,
            usage: data.usage,
            cost: data.usage * price,
            power: data.power / data.count,
          }))
          .sort((a, b) => a.time.localeCompare(b.time));

        setHourlyData(data);
      } catch (err) {
        console.error('Error fetching hourly data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [deviceId]);

  if (loading) {
    return <div className="loading">Loading hourly data...</div>;
  }

  const totalUsage = hourlyData.reduce((sum, d) => sum + d.usage, 0);
  const totalCost = hourlyData.reduce((sum, d) => sum + d.cost, 0);

  return (
    <div className="hourly-data-table">
      <div className="table-header">
        <h3>Hourly Usage Data</h3>
        <div className="table-controls">
          <button className="control-btn">
            <Filter size={18} />
            Filter
          </button>
          <button className="control-btn">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Usage (kWh)</th>
              <th>Avg Power (W)</th>
              <th>Cost (ZMW)</th>
            </tr>
          </thead>
          <tbody>
            {hourlyData.map((row, idx) => (
              <tr key={idx}>
                <td className="time-cell">{row.time}</td>
                <td className="usage-cell">{row.usage.toFixed(3)}</td>
                <td className="power-cell">{row.power.toFixed(0)}</td>
                <td className="cost-cell">ZMW {row.cost.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <div className="footer-stat">
          <span>Total Daily Usage</span>
          <strong>{totalUsage.toFixed(2)} kWh</strong>
        </div>
        <div className="footer-stat">
          <span>Total Daily Cost</span>
          <strong>ZMW {totalCost.toFixed(2)}</strong>
        </div>
      </div>
    </div>
  );
}
