const API_URL = import.meta.env.VITE_SUPABASE_URL
  ? `${import.meta.env.VITE_SUPABASE_URL}/rest/v1`
  : 'https://flfrkvrgfotiygkthqig.supabase.co/rest/v1';

const API_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export interface DemandForecast {
  forecast_date: string;
  forecast_hour: number;
  predicted_demand_mw: number;
  confidence_interval_low: number;
  confidence_interval_high: number;
  actual_demand_mw?: number;
  forecast_accuracy?: number;
}

export interface GridHealthMetrics {
  measurement_date: string;
  measurement_hour: number;
  frequency_hz: number;
  voltage_stability_score: number;
  power_factor_avg: number;
  line_loss_percentage: number;
  equipment_stress_level: string;
}

export interface AnomalyDetection {
  id: string;
  device_id: string;
  anomaly_type: string;
  severity: string;
  description: string;
  confidence_score: number;
  detected_at: string;
  investigated: boolean;
}

export interface PeakDemandEvent {
  id: string;
  event_date: string;
  event_hour: number;
  peak_demand_mw: number;
  contributing_factors: string[];
  response_actions: string[];
  cost_impact_zmw: number;
}

export interface RenewableIntegration {
  measurement_date: string;
  measurement_hour: number;
  solar_generation_mw: number;
  wind_generation_mw: number;
  hydro_generation_mw: number;
  total_renewable_mw: number;
  renewable_percentage: number;
  grid_demand_mw: number;
  battery_charge_level_mwh: number;
}

export interface PricingStrategy {
  id: string;
  strategy_name: string;
  description: string;
  base_rate_zmw: number;
  peak_multiplier: number;
  off_peak_discount: number;
  peak_hours: string;
  off_peak_hours: string;
  active: boolean;
}

export interface DemandResponseProgram {
  id: string;
  program_name: string;
  description: string;
  target_reduction_mw: number;
  incentive_per_kwh_zmw: number;
  enrolled_customers: number;
  active: boolean;
}

export interface GridCapacityPlanning {
  id: string;
  region_name: string;
  current_capacity_mw: number;
  peak_demand_mw: number;
  utilization_percentage: number;
  projected_growth_percentage: number;
  recommended_investment_zmw: number;
  priority_level: string;
}

export interface CustomerConsumptionSummary {
  user_id: string;
  email: string;
  device_count: number;
  total_consumption_kwh: number;
  avg_power_w: number;
  peak_power_w: number;
  last_reading_date: string;
  estimated_cost_zmw: number;
}

const headers = () => ({
  'Content-Type': 'application/json',
  apikey: API_KEY,
  Authorization: `Bearer ${API_KEY}`,
});

async function get<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${API_URL}${path}`, { headers: headers() });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export const utilityAnalyticsService = {
  async getDemandForecast(days = 7): Promise<DemandForecast[]> {
    const end = new Date();
    end.setDate(end.getDate() + days);
    return get<DemandForecast>(
      `/demand_forecast?forecast_date=gte.${new Date().toISOString().split('T')[0]}&forecast_date=lte.${end.toISOString().split('T')[0]}&order=forecast_date.asc,forecast_hour.asc`
    );
  },

  async getForecastAccuracy(days = 30): Promise<number> {
    const start = new Date();
    start.setDate(start.getDate() - days);
    const data = await get<DemandForecast>(
      `/demand_forecast?forecast_date=gte.${start.toISOString().split('T')[0]}&actual_demand_mw=not.is.null`
    );
    const accs = data.filter(f => f.forecast_accuracy != null).map(f => f.forecast_accuracy!);
    return accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : 0;
  },

  async getGridHealthMetrics(days = 7): Promise<GridHealthMetrics[]> {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return get<GridHealthMetrics>(
      `/grid_health_metrics?measurement_date=gte.${start.toISOString().split('T')[0]}&order=measurement_date.desc,measurement_hour.desc`
    );
  },

  async getGridHealthScore(): Promise<number> {
    const metrics = await this.getGridHealthMetrics(1);
    if (!metrics.length) return 0;
    const latest = metrics.slice(0, 24);
    const avgVS = latest.reduce((s, m) => s + m.voltage_stability_score, 0) / latest.length;
    const avgPF = latest.reduce((s, m) => s + m.power_factor_avg, 0) / latest.length;
    const avgEff = 100 - latest.reduce((s, m) => s + m.line_loss_percentage, 0) / latest.length;
    return (avgVS * 0.4 + avgPF * 100 * 0.3 + avgEff * 0.3) / 100;
  },

  async getUnresolvedAnomalies(): Promise<AnomalyDetection[]> {
    return get<AnomalyDetection>(`/anomaly_detection_log?investigated=eq.false&order=detected_at.desc`);
  },

  async getAnomalies(days = 7): Promise<AnomalyDetection[]> {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return get<AnomalyDetection>(`/anomaly_detection_log?detected_at=gte.${start.toISOString()}&order=detected_at.desc`);
  },

  async getAnomalyTrends(): Promise<{ type: string; count: number; severity: string }[]> {
    const anomalies = await this.getAnomalies(30);
    const trends = new Map<string, { count: number; severity: string }>();
    anomalies.forEach(a => {
      const curr = trends.get(a.anomaly_type) || { count: 0, severity: a.severity };
      trends.set(a.anomaly_type, { count: curr.count + 1, severity: a.severity });
    });
    return Array.from(trends.entries()).map(([type, d]) => ({ type, count: d.count, severity: d.severity }));
  },

  async getPeakDemandEvents(days = 30): Promise<PeakDemandEvent[]> {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return get<PeakDemandEvent>(
      `/peak_demand_events?event_date=gte.${start.toISOString().split('T')[0]}&order=event_date.desc,event_hour.desc`
    );
  },

  async getRenewableIntegration(days = 7): Promise<RenewableIntegration[]> {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return get<RenewableIntegration>(
      `/renewable_integration?measurement_date=gte.${start.toISOString().split('T')[0]}&order=measurement_date.desc,measurement_hour.desc`
    );
  },

  async getRenewablePercentage(): Promise<number> {
    const data = await this.getRenewableIntegration(1);
    return data.length ? data[0].renewable_percentage || 0 : 0;
  },

  async getPricingStrategies(): Promise<PricingStrategy[]> {
    return get<PricingStrategy>(`/pricing_strategy?active=eq.true`);
  },

  async getDemandResponsePrograms(): Promise<DemandResponseProgram[]> {
    return get<DemandResponseProgram>(`/demand_response_program?active=eq.true`);
  },

  async getCapacityPlanning(): Promise<GridCapacityPlanning[]> {
    return get<GridCapacityPlanning>(`/grid_capacity_planning?order=priority_level.asc`);
  },

  async getCapacityUtilization(): Promise<number> {
    const planning = await this.getCapacityPlanning();
    if (!planning.length) return 0;
    return planning.reduce((s, p) => s + p.utilization_percentage, 0) / planning.length;
  },

  async getTopConsumers(limit = 10): Promise<CustomerConsumptionSummary[]> {
    try {
      const res = await fetch(`${API_URL}/rpc/get_customer_consumption_summary`, { headers: headers() });
      if (!res.ok) return [];
      const data: CustomerConsumptionSummary[] = await res.json();
      return data.sort((a, b) => b.total_consumption_kwh - a.total_consumption_kwh).slice(0, limit);
    } catch {
      return [];
    }
  },

  async getUtilityDashboardMetrics() {
    const [gridHealth, forecastAccuracy, renewablePercentage, capacityUtilization, anomalies, peakEvents] =
      await Promise.all([
        this.getGridHealthScore(),
        this.getForecastAccuracy(),
        this.getRenewablePercentage(),
        this.getCapacityUtilization(),
        this.getUnresolvedAnomalies(),
        this.getPeakDemandEvents(7),
      ]);
    return {
      gridHealth,
      forecastAccuracy,
      renewablePercentage,
      capacityUtilization,
      unresolvedAnomalies: anomalies.length,
      recentPeakEvents: peakEvents.length,
    };
  },
};
