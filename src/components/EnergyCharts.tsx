import React, { useEffect, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { fetchDeviceHistory, fetchHourlyAggregation, fetchDailyTotals } from '../services/energyHistory';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type TimeRange = '24h' | '7d' | '30d';

type Props = {
  deviceId?: string;
  deviceName?: string;
};

export function EnergyCharts({ deviceId, deviceName }: Props): JSX.Element {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hourly data
  const [hourlyData, setHourlyData] = useState<{ time: string; consumption: number }[]>([]);
  
  // Daily data
  const [dailyData, setDailyData] = useState<{ date: string; totalEnergy: number }[]>([]);

  useEffect(() => {
    loadData();
  }, [timeRange, deviceId]);

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      if (timeRange === '24h') {
        // Load hourly data (grid-wide for now)
        const hours = 24;
        const agg = await fetchHourlyAggregation(hours);

        const formatted = agg.map((a: any) => {
          const hour = new Date(a.hour || a.recorded_at);
          return {
            time: hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            consumption: (a.avg_power || a.power || 0) / 1000 // Convert to kW
          };
        });

        setHourlyData(formatted);
      } else {
        // Load daily data
        const days = timeRange === '7d' ? 7 : 30;
        const totals = await fetchDailyTotals(days);
        
        const formatted = totals.map((t: any) => {
          const date = t.date || t.recorded_at?.split('T')[0];
          return {
            date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            totalEnergy: (t.total_energy || 0) / 1000 // Convert to kWh
          };
        });

        setDailyData(formatted);
      }
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error('[EnergyCharts] Error loading data:', e);
      setError(e?.message || 'Failed to load energy data');
    } finally {
      setLoading(false);
    }
  }

  const chartData24h = {
    labels: hourlyData.map((d) => d.time),
    datasets: [
      {
        label: deviceName ? `${deviceName} - Power (kW)` : 'Grid Average Power (kW)',
        data: hourlyData.map((d) => d.consumption),
        borderColor: '#3fa9f5',
        backgroundColor: 'rgba(63, 169, 245, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: '#3fa9f5',
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }
    ]
  };

  const chartDataDaily = {
    labels: dailyData.map((d) => d.date),
    datasets: [
      {
        label: deviceName ? `${deviceName} - Energy (kWh)` : 'Grid Total Energy (kWh)',
        data: dailyData.map((d) => d.totalEnergy),
        backgroundColor: 'rgba(63, 169, 245, 0.6)',
        borderColor: '#3fa9f5',
        borderWidth: 2,
        borderRadius: 4
      }
    ]
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#333',
          font: { size: 12, weight: 'normal' }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#3fa9f5',
        borderWidth: 1,
        titleFont: { size: 13, weight: 'bold' },
        bodyFont: { size: 12 },
        displayColors: true,
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || '';
            if (label) label += ': ';
            if (context.parsed.y !== null) {
              label += context.parsed.y.toFixed(2);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
          drawBorder: false
        },
        ticks: {
          color: '#666',
          font: { size: 11 }
        }
      },
      x: {
        grid: {
          display: false,
          drawBorder: false
        },
        ticks: {
          color: '#666',
          font: { size: 11 }
        }
      }
    }
  };

  return (
    <div style={{ padding: '20px', background: '#f5f5f5', minHeight: '100%' }}>
      <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#333' }}>Energy Consumption Charts</h2>

      {/* Time Range Selector */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '8px' }}>
        {(['24h', '7d', '30d'] as TimeRange[]).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            style={{
              padding: '8px 16px',
              background: timeRange === range ? '#3fa9f5' : '#fff',
              color: timeRange === range ? '#fff' : '#333',
              border: timeRange === range ? 'none' : '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
          >
            {range === '24h' ? 'Last 24 Hours' : range === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
          </button>
        ))}
      </div>

      {error && (
        <div style={{
          background: '#fee',
          color: '#c33',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '20px',
          fontSize: '13px'
        }}>
          ⚠️ {error}
        </div>
      )}

      {loading && (
        <div style={{
          background: '#fff',
          padding: '40px',
          textAlign: 'center',
          borderRadius: '8px',
          color: '#666'
        }}>
          Loading chart data...
        </div>
      )}

      {!loading && !error && (
        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '20px'
        }}>
          {timeRange === '24h' ? (
            <>
              <h3 style={{ marginTop: 0, fontSize: '14px', color: '#333', marginBottom: '20px' }}>
                Hourly Power Consumption
              </h3>
              <div style={{ position: 'relative', height: '300px' }}>
                <Line data={chartData24h} options={chartOptions} />
              </div>
            </>
          ) : (
            <>
              <h3 style={{ marginTop: 0, fontSize: '14px', color: '#333', marginBottom: '20px' }}>
                Daily Energy Totals
              </h3>
              <div style={{ position: 'relative', height: '300px' }}>
                <Bar data={chartDataDaily} options={chartOptions} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
