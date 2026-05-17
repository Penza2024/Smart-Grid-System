import type { GridMetrics } from '../types/gridMetrics';
import '../styles/real-time-metrics.css';

interface Props { metrics: GridMetrics; }

export function RealTimeMetrics({ metrics }: Props) {
  return (
    <div className="real-time-metrics">
      <h2>Grid Status Overview</h2>
      <div className="metrics-grid">
        <div className={`metric-card metric-${metrics.gridStability}`}>
          <div className="metric-label">Grid Load</div>
          <div className="metric-value">{metrics.gridLoadPercentage.toFixed(1)}%</div>
          <div className="metric-status">{metrics.gridStability}</div>
          <div className="metric-bar">
            <div className="metric-fill" style={{ width: `${Math.min(metrics.gridLoadPercentage, 100)}%` }} />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Total Demand</div>
          <div className="metric-value">{metrics.totalDemand.toFixed(1)} MW</div>
          <div className={`metric-trend ${metrics.demandTrend}`}>
            {metrics.demandTrend === 'increasing' && '↑ Increasing'}
            {metrics.demandTrend === 'decreasing' && '↓ Decreasing'}
            {metrics.demandTrend === 'stable' && '→ Stable'}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Peak Demand</div>
          <div className="metric-value">{metrics.peakDemand.toFixed(1)} MW</div>
          <div className="metric-subtext">Today's peak</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Average Demand</div>
          <div className="metric-value">{metrics.averageDemand.toFixed(1)} MW</div>
          <div className="metric-subtext">24-hour average</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Renewable %</div>
          <div className="metric-value">{metrics.renewablePercentage.toFixed(1)}%</div>
          <div className="metric-subtext">Target: 30%</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Grid Capacity</div>
          <div className="metric-value">500 MW</div>
          <div className="metric-subtext">Total capacity</div>
        </div>
      </div>
    </div>
  );
}
