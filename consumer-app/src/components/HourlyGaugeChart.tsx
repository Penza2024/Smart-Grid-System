import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import '../styles/components.css';

interface HourlyGaugeChartProps {
  deviceId: string;
}

interface PeakHourData {
  hour: string;
  usage: number;
  percentage: number;
}

export function HourlyGaugeChart({ deviceId }: HourlyGaugeChartProps) {
  const [peakHours, setPeakHours] = useState<PeakHourData[]>([]);
  const [totalUsage, setTotalUsage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [peakHour, setPeakHour] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get hourly readings for today
        const readings = await dataService.getLatestReadings(deviceId, 24);

        // Group readings by hour
        const hourlyMap = new Map<string, number>();
        
        readings.forEach(reading => {
          const date = new Date(reading.timestamp);
          const hour = date.getHours();
          const timeStr = `${hour.toString().padStart(2, '0')}:00`;
          
          const existing = hourlyMap.get(timeStr) || 0;
          hourlyMap.set(timeStr, existing + (reading.energy_kwh || 0));
        });

        // Convert to array and calculate percentages
        const total = Array.from(hourlyMap.values()).reduce((a, b) => a + b, 0);
        const data: PeakHourData[] = Array.from(hourlyMap.entries())
          .map(([hour, usage]) => ({
            hour,
            usage,
            percentage: (usage / total) * 100,
          }))
          .sort((a, b) => b.usage - a.usage)
          .slice(0, 8); // Top 8 hours

        const maxHour = data[0];
        setPeakHour(maxHour?.hour || '');
        setPeakHours(data);
        setTotalUsage(total);
      } catch (err) {
        console.error('Error fetching gauge data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [deviceId]);

  if (loading) {
    return <div className="loading">Loading chart...</div>;
  }

  // Create SVG gauge chart
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const totalPercentage = peakHours.reduce((sum, h) => sum + h.percentage, 0);
  const strokeDashoffset = circumference - (totalPercentage / 100) * circumference;

  return (
    <div className="hourly-gauge-chart">
      <div className="gauge-container">
        <svg width="200" height="200" viewBox="0 0 200 200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="20"
          />
          
          {/* Progress circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#14b8a6"
            strokeWidth="20"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            transform="rotate(-90 100 100)"
          />

          {/* Center text */}
          <text
            x="100"
            y="95"
            textAnchor="middle"
            fontSize="24"
            fontWeight="bold"
            fill="#1f2937"
          >
            {totalPercentage.toFixed(0)}%
          </text>
          <text
            x="100"
            y="115"
            textAnchor="middle"
            fontSize="12"
            fill="#6b7280"
          >
            Peak Hours
          </text>
        </svg>

        <div className="gauge-info">
          <div className="info-item">
            <span className="info-label">Peak Hour</span>
            <span className="info-value">{peakHour}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Usage</span>
            <span className="info-value">{totalUsage.toFixed(2)} kWh</span>
          </div>
        </div>
      </div>

      {/* Peak hours breakdown */}
      <div className="peak-hours-list">
        <h4>Peak Hours Breakdown</h4>
        {peakHours.map((hour, idx) => (
          <div key={idx} className="peak-hour-item">
            <div className="hour-label">{hour.hour}</div>
            <div className="hour-bar">
              <div 
                className="hour-fill"
                style={{ width: `${hour.percentage}%` }}
              />
            </div>
            <div className="hour-value">{hour.usage.toFixed(2)} kWh</div>
          </div>
        ))}
      </div>

      <div className="gauge-insight">
        <p>
          Your peak consumption occurs around <strong>{peakHour}</strong>. 
          Consider shifting non-essential loads to off-peak hours to reduce costs.
        </p>
      </div>
    </div>
  );
}
