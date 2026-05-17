import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { utilityAnalyticsService } from '../services/utilityAnalyticsService';
import type {
  DemandForecast, GridHealthMetrics, AnomalyDetection,
  PeakDemandEvent, RenewableIntegration, PricingStrategy,
  DemandResponseProgram, GridCapacityPlanning, CustomerConsumptionSummary,
} from '../services/utilityAnalyticsService';
import '../styles/utility-dashboard.css';

export function UtilityDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'demand' | 'health' | 'anomalies' | 'renewable' | 'pricing' | 'capacity'>('overview');
  const [dashboardMetrics, setDashboardMetrics] = useState({
    gridHealth: 0, forecastAccuracy: 0, renewablePercentage: 0,
    capacityUtilization: 0, unresolvedAnomalies: 0, recentPeakEvents: 0,
  });
  const [forecast, setForecast] = useState<DemandForecast[]>([]);
  const [peakEvents, setPeakEvents] = useState<PeakDemandEvent[]>([]);
  const [gridHealth, setGridHealth] = useState<GridHealthMetrics[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyDetection[]>([]);
  const [anomalyTrends, setAnomalyTrends] = useState<{ type: string; count: number; severity: string }[]>([]);
  const [renewable, setRenewable] = useState<RenewableIntegration[]>([]);
  const [pricingStrategies, setPricingStrategies] = useState<PricingStrategy[]>([]);
  const [drPrograms, setDrPrograms] = useState<DemandResponseProgram[]>([]);
  const [capacityPlanning, setCapacityPlanning] = useState<GridCapacityPlanning[]>([]);
  const [topConsumers, setTopConsumers] = useState<CustomerConsumptionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [metrics, forecastData, peakEventsData, healthData, anomaliesData,
          anomalyTrendsData, renewableData, pricingData, drData, capacityData, consumersData] =
          await Promise.all([
            utilityAnalyticsService.getUtilityDashboardMetrics(),
            utilityAnalyticsService.getDemandForecast(7),
            utilityAnalyticsService.getPeakDemandEvents(30),
            utilityAnalyticsService.getGridHealthMetrics(7),
            utilityAnalyticsService.getUnresolvedAnomalies(),
            utilityAnalyticsService.getAnomalyTrends(),
            utilityAnalyticsService.getRenewableIntegration(7),
            utilityAnalyticsService.getPricingStrategies(),
            utilityAnalyticsService.getDemandResponsePrograms(),
            utilityAnalyticsService.getCapacityPlanning(),
            utilityAnalyticsService.getTopConsumers(10),
          ]);
        setDashboardMetrics(metrics);
        setForecast(forecastData);
        setPeakEvents(peakEventsData);
        setGridHealth(healthData);
        setAnomalies(anomaliesData);
        setAnomalyTrends(anomalyTrendsData);
        setRenewable(renewableData);
        setPricingStrategies(pricingData);
        setDrPrograms(drData);
        setCapacityPlanning(capacityData);
        setTopConsumers(consumersData);
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 300_000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="utility-loading">
      <div className="spinner" />
      Loading utility analytics…
    </div>
  );

  const TABS = ['overview', 'demand', 'health', 'anomalies', 'renewable', 'pricing', 'capacity'] as const;

  return (
    <div className="utility-dashboard">
      <div className="utility-header">
        <div className="header-content">
          <h1>ZESCO Grid Analytics</h1>
          <p>Real-time utility insights and operational intelligence</p>
        </div>
      </div>

      <div className="utility-tabs">
        {TABS.map(tab => (
          <button
            key={tab}
            className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="tab-content">
          <div className="metrics-grid">
            {[
              { label: 'Grid Health Score', value: `${dashboardMetrics.gridHealth.toFixed(1)}/100`, bar: dashboardMetrics.gridHealth },
              { label: 'Forecast Accuracy', value: `${dashboardMetrics.forecastAccuracy.toFixed(1)}%`, bar: dashboardMetrics.forecastAccuracy },
              { label: 'Renewable %', value: `${dashboardMetrics.renewablePercentage.toFixed(1)}%`, bar: dashboardMetrics.renewablePercentage },
              { label: 'Capacity Utilization', value: `${dashboardMetrics.capacityUtilization.toFixed(1)}%`, bar: dashboardMetrics.capacityUtilization },
              { label: 'Unresolved Anomalies', value: String(dashboardMetrics.unresolvedAnomalies), bar: null, alert: true },
              { label: 'Peak Events (7d)', value: String(dashboardMetrics.recentPeakEvents), bar: null },
            ].map(({ label, value, bar, alert }) => (
              <div key={label} className={`metric-card${alert ? ' alert' : ''}`}>
                <div className="metric-label">{label}</div>
                <div className="metric-value">{value}</div>
                {bar !== null && (
                  <div className="metric-bar">
                    <div className="metric-fill" style={{ width: `${Math.min(bar, 100)}%` }} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="section">
            <h2>Top 10 Consumers</h2>
            <div className="consumers-table">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th><th>Devices</th><th>Total kWh</th>
                    <th>Avg Power (W)</th><th>Peak Power (W)</th><th>Est. Cost (ZMW)</th>
                  </tr>
                </thead>
                <tbody>
                  {topConsumers.map((c, i) => (
                    <tr key={i}>
                      <td>{c.email}</td><td>{c.device_count}</td>
                      <td>{c.total_consumption_kwh.toFixed(2)}</td>
                      <td>{c.avg_power_w.toFixed(0)}</td>
                      <td>{c.peak_power_w.toFixed(0)}</td>
                      <td>{c.estimated_cost_zmw.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DEMAND */}
      {activeTab === 'demand' && (
        <div className="tab-content">
          <div className="section">
            <h2>7-Day Demand Forecast</h2>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={forecast}>
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0066CC" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0066CC" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="forecast_date" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis label={{ value: 'Demand (MW)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280' } }} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                <Area type="monotone" dataKey="predicted_demand_mw" stroke="#0066CC" strokeWidth={2} fillOpacity={1} fill="url(#colorDemand)" name="Predicted Demand" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="section">
            <h2>Peak Demand Events (Last 30 Days)</h2>
            <div className="events-list">
              {peakEvents.slice(0, 10).map((ev, i) => (
                <div key={i} className="event-card">
                  <div className="event-header">
                    <span className="event-date">{ev.event_date} {ev.event_hour}:00</span>
                    <span className="event-demand">{ev.peak_demand_mw.toFixed(2)} MW</span>
                  </div>
                  <div className="event-details">
                    <div className="detail"><strong>Factors:</strong> {ev.contributing_factors.join(', ')}</div>
                    <div className="detail"><strong>Actions:</strong> {ev.response_actions.join(', ')}</div>
                    <div className="detail"><strong>Cost Impact:</strong> ZMW {ev.cost_impact_zmw.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HEALTH */}
      {activeTab === 'health' && (
        <div className="tab-content">
          <div className="section">
            <h2>Grid Health Metrics (7 Days)</h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={gridHealth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="measurement_date" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis yAxisId="left" label={{ value: 'Power Factor', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280' } }} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Frequency (Hz)', angle: 90, position: 'insideRight', style: { fontSize: 12, fill: '#6B7280' } }} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Line yAxisId="left" type="monotone" dataKey="power_factor_avg" stroke="#0066CC" strokeWidth={2} dot={false} name="Power Factor" />
                <Line yAxisId="right" type="monotone" dataKey="frequency_hz" stroke="#00AA66" strokeWidth={2} dot={false} name="Frequency (Hz)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="section">
            <h2>Equipment Stress Levels</h2>
            <div className="stress-grid">
              {gridHealth.slice(0, 24).map((m, i) => (
                <div key={i} className={`stress-card stress-${m.equipment_stress_level.toLowerCase()}`}>
                  <div className="stress-time">{m.measurement_date} {m.measurement_hour}:00</div>
                  <div className="stress-level">{m.equipment_stress_level}</div>
                  <div className="stress-details">
                    <div>Voltage: {m.voltage_stability_score.toFixed(2)}</div>
                    <div>Loss: {m.line_loss_percentage.toFixed(2)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ANOMALIES */}
      {activeTab === 'anomalies' && (
        <div className="tab-content">
          <div className="section">
            <h2>Anomaly Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={anomalyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                <Bar dataKey="count" fill="#FF6B35" radius={[4, 4, 0, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="section">
            <h2>Unresolved Anomalies ({anomalies.length})</h2>
            <div className="anomalies-list">
              {anomalies.map((a) => (
                <div key={a.id} className={`anomaly-card anomaly-${a.severity.toLowerCase()}`}>
                  <div className="anomaly-header">
                    <span className="anomaly-type">{a.anomaly_type}</span>
                    <span className="anomaly-severity">{a.severity}</span>
                  </div>
                  <div className="anomaly-body">
                    <p>{a.description}</p>
                    <div className="anomaly-meta">
                      <span>Confidence: {(a.confidence_score * 100).toFixed(0)}%</span>
                      <span>Detected: {new Date(a.detected_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RENEWABLE */}
      {activeTab === 'renewable' && (
        <div className="tab-content">
          <div className="section">
            <h2>Renewable Generation Mix (7 Days)</h2>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={renewable}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="measurement_date" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis label={{ value: 'Generation (MW)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280' } }} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Area type="monotone" dataKey="solar_generation_mw" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.7} name="Solar" />
                <Area type="monotone" dataKey="wind_generation_mw" stackId="1" stroke="#0066CC" fill="#0066CC" fillOpacity={0.7} name="Wind" />
                <Area type="monotone" dataKey="hydro_generation_mw" stackId="1" stroke="#00AA66" fill="#00AA66" fillOpacity={0.7} name="Hydro" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="section">
            <h2>Renewable % Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={renewable}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="measurement_date" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <YAxis label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280' } }} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                <Line type="monotone" dataKey="renewable_percentage" stroke="#00AA66" strokeWidth={2} dot={false} name="Renewable %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* PRICING */}
      {activeTab === 'pricing' && (
        <div className="tab-content">
          <div className="section">
            <h2>Active Pricing Strategies</h2>
            <div className="pricing-grid">
              {pricingStrategies.map((s) => (
                <div key={s.id} className="pricing-card">
                  <h3>{s.strategy_name}</h3>
                  <p>{s.description}</p>
                  <div className="pricing-details">
                    <div className="detail"><span className="label">Base Rate:</span> <span className="value">ZMW {s.base_rate_zmw.toFixed(2)}/kWh</span></div>
                    <div className="detail"><span className="label">Peak Multiplier:</span> <span className="value">{s.peak_multiplier.toFixed(2)}x</span></div>
                    <div className="detail"><span className="label">Off-Peak Discount:</span> <span className="value">{(s.off_peak_discount * 100).toFixed(0)}%</span></div>
                    <div className="detail"><span className="label">Peak Hours:</span> <span className="value">{s.peak_hours}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section">
            <h2>Demand Response Programs</h2>
            <div className="programs-grid">
              {drPrograms.map((p) => (
                <div key={p.id} className="program-card">
                  <h3>{p.program_name}</h3>
                  <p>{p.description}</p>
                  <div className="program-details">
                    <div className="detail"><span className="label">Target Reduction:</span> <span className="value">{p.target_reduction_mw.toFixed(2)} MW</span></div>
                    <div className="detail"><span className="label">Incentive:</span> <span className="value">ZMW {p.incentive_per_kwh_zmw.toFixed(3)}/kWh</span></div>
                    <div className="detail"><span className="label">Enrolled Customers:</span> <span className="value">{p.enrolled_customers}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CAPACITY */}
      {activeTab === 'capacity' && (
        <div className="tab-content">
          <div className="section">
            <h2>Grid Capacity Planning</h2>
            <div className="capacity-grid">
              {capacityPlanning.map((r) => (
                <div key={r.id} className={`capacity-card priority-${r.priority_level.toLowerCase()}`}>
                  <h3>{r.region_name}</h3>
                  <div className="capacity-metrics">
                    <div className="metric"><span className="label">Current Capacity:</span> <span className="value">{r.current_capacity_mw.toFixed(2)} MW</span></div>
                    <div className="metric"><span className="label">Peak Demand:</span> <span className="value">{r.peak_demand_mw.toFixed(2)} MW</span></div>
                    <div className="metric"><span className="label">Utilization:</span> <span className="value">{r.utilization_percentage.toFixed(1)}%</span></div>
                    <div className="metric"><span className="label">Projected Growth:</span> <span className="value">{r.projected_growth_percentage.toFixed(1)}%</span></div>
                    <div className="metric"><span className="label">Investment:</span> <span className="value">ZMW {r.recommended_investment_zmw.toFixed(0)}</span></div>
                    <div className="metric"><span className="label">Priority:</span> <span className="value">{r.priority_level}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
