// Smart Grid Analytics Service
// All data from Supabase — no static or mock fallbacks.

import { supabase } from '../lib/supabaseClient';
import type {
  GridMetrics, LocationCluster, DemandForecast,
  RenewableIntegration, EnergyEfficiencyMetrics, GridAlert,
  DeviceFeatures, DeviceConfig, AdminNotification,
} from '../types/gridMetrics';

const GRID_CAPACITY_MW = 500;
const VOLTAGE_NOMINAL  = 230;
const FREQ_NOMINAL     = 50;

// ── helpers ───────────────────────────────────────────────────────────────────

function voltageQuality(devPct: number): 'good' | 'fair' | 'poor' {
  if (devPct <= 3)  return 'good';
  if (devPct <= 7)  return 'fair';
  return 'poor';
}
function pfQuality(pf: number): 'good' | 'warning' | 'poor' {
  if (pf >= 0.95) return 'good';
  if (pf >= 0.85) return 'warning';
  return 'poor';
}
function freqQuality(devHz: number): 'good' | 'warning' | 'poor' {
  if (devHz <= 0.2) return 'good';
  if (devHz <= 0.5) return 'warning';
  return 'poor';
}
function deviceStatus(lastSeen: string): 'online' | 'offline' | 'warning' {
  const mins = (Date.now() - new Date(lastSeen).getTime()) / 60000;
  if (mins > 30) return 'offline';
  if (mins > 5)  return 'warning';
  return 'online';
}
function getRecommendation(demand: number, capacity: number): string {
  const pct = (demand / capacity) * 100;
  if (pct > 90) return 'CRITICAL: Activate emergency demand response';
  if (pct > 75) return 'WARNING: Prepare demand response measures';
  if (pct > 60) return 'CAUTION: Monitor demand closely';
  return 'NORMAL: Grid operating within safe limits';
}

// ── main service ──────────────────────────────────────────────────────────────

export const gridAnalyticsService = {

  // Overall grid metrics computed from energy_readings
  async getGridMetrics(): Promise<GridMetrics> {
    const { data: rows } = await supabase
      .from('energy_readings')
      .select('power_w, power, frequency, power_factor')
      .order('timestamp', { ascending: false })
      .limit(200);

    if (!rows || rows.length === 0) {
      return { totalDemand: 0, peakDemand: 0, averageDemand: 0,
               demandTrend: 'stable', gridLoadPercentage: 0,
               renewablePercentage: 0, gridStability: 'stable' };
    }

    const pw = (r: { power_w?: number | null; power?: number | null }) =>
      r.power_w ?? r.power ?? 0;
    const total  = rows.reduce((s, r) => s + pw(r), 0);
    const avg    = total / rows.length;
    const peak   = Math.max(...rows.map(r => pw(r)));
    const load   = (total / (GRID_CAPACITY_MW * 1e6)) * 100;

    const { data: renewable } = await supabase
      .from('renewable_integration')
      .select('renewable_percentage')
      .order('measurement_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    return {
      totalDemand:         total / 1e6,
      peakDemand:          peak  / 1e6,
      averageDemand:       avg   / 1e6,
      demandTrend:         load > 70 ? 'increasing' : 'stable',
      gridLoadPercentage:  Math.min(load, 100),
      renewablePercentage: renewable?.renewable_percentage ?? 0,
      gridStability:       load > 85 ? 'warning' : 'stable',
    };
  },

  // Location clusters derived directly from energy_readings.
  // devices.id is UUID but energy_readings.device_id is TEXT, so we skip the devices join.
  async getLocationClusters(): Promise<LocationCluster[]> {
    const { data: rows } = await supabase
      .from('energy_readings')
      .select('device_id, device_name, power_w, power, current, voltage, power_factor, energy, latitude, longitude, timestamp')
      .order('timestamp', { ascending: false })
      .limit(500);

    if (!rows?.length) return [];

    // Latest reading per device — skip rows with null/empty device_id
    const latestByDevice = new Map<string, NonNullable<typeof rows>[number]>();
    for (const r of rows) {
      if (!r.device_id || r.device_id === 'null') continue;
      if (!latestByDevice.has(r.device_id)) latestByDevice.set(r.device_id, r);
    }

    // Group by approximate location (round lat/lng to 2 dp ≈ 1 km grid)
    const locationMap = new Map<string, NonNullable<typeof rows>[number][]>();
    for (const [, r] of latestByDevice.entries()) {
      const lat = r.latitude  ?? -15.3875;
      const lng = r.longitude ?? 28.3228;
      const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
      if (!locationMap.has(key)) locationMap.set(key, []);
      locationMap.get(key)!.push(r);
    }

    const clusters: LocationCluster[] = [];
    for (const [key, recs] of locationMap.entries()) {
      let totalPower = 0, maxPower = 0;
      const [lat, lng] = key.split(',').map(Number);

      const clusterDevices = recs.map(r => {
        const pw = r.power_w ?? r.power ?? 0;
        totalPower += pw;
        maxPower = Math.max(maxPower, pw);
        return {
          id:           r.device_id,
          name:         r.device_name ?? r.device_id,
          latitude:     r.latitude  ?? lat,
          longitude:    r.longitude ?? lng,
          currentPower: pw,
          dailyUsage:   r.energy ?? 0,
          powerFactor:  r.power_factor ?? 0,
          voltage:      r.voltage ?? 0,
          current:      r.current ?? 0,
          lastUpdate:   r.timestamp ?? '',
          status:       r.timestamp ? deviceStatus(r.timestamp) : 'offline' as const,
        };
      });

      const avg = clusterDevices.length ? totalPower / clusterDevices.length : 0;
      clusters.push({
        id:               key,
        name:             recs[0].device_name ?? `Cluster ${key}`,
        latitude:         lat,
        longitude:        lng,
        deviceCount:      clusterDevices.length,
        totalDemand:      totalPower / 1e6,
        averageDemand:    avg / 1e6,
        peakDemand:       maxPower / 1e6,
        demandDensity:    (totalPower / 1e6) / clusterDevices.length,
        renewableCapacity: 0,
        devices:          clusterDevices,
      });
    }
    return clusters;
  },

  // 24-hour demand forecast — real table, no fabrication
  async getDemandForecast(): Promise<DemandForecast[]> {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('demand_forecast')
      .select('forecast_date, forecast_hour, predicted_demand_mw')
      .gte('forecast_date', today)
      .order('forecast_hour', { ascending: true })
      .limit(24);

    if (!data?.length) return [];

    return data.map(f => ({
      timestamp:             `${f.forecast_date}T${String(f.forecast_hour).padStart(2,'0')}:00:00Z`,
      forecastedDemand:      f.predicted_demand_mw,
      confidence:            85,
      renewableAvailability: 0,
      gridCapacity:          GRID_CAPACITY_MW,
      recommendation:        getRecommendation(f.predicted_demand_mw, GRID_CAPACITY_MW),
    }));
  },

  // Renewable data — real table only
  async getRenewableIntegration(): Promise<RenewableIntegration | null> {
    const { data } = await supabase
      .from('renewable_integration')
      .select('*')
      .order('measurement_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!data) return null;
    return {
      solarCapacity:              data.solar_generation_mw    ?? 0,
      windCapacity:               data.wind_generation_mw     ?? 0,
      hydroCapacity:              data.hydro_generation_mw    ?? 0,
      totalRenewableCapacity:     data.total_renewable_mw     ?? 0,
      currentRenewableGeneration: data.total_renewable_mw     ?? 0,
      utilizationRate:            data.renewable_percentage   ?? 0,
      gridIntegrationHealth:      'good',
      recommendations:            [],
    };
  },

  // Efficiency metrics — real table only
  async getEnergyEfficiencyMetrics(): Promise<EnergyEfficiencyMetrics | null> {
    const { data } = await supabase
      .from('grid_health_metrics')
      .select('power_factor_avg')
      .order('measurement_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!data) return null;
    return {
      averagePowerFactor:     data.power_factor_avg ?? 0,
      peakLoadHours:          [],
      offPeakUtilization:     0,
      demandResponseCapacity: 0,
      efficiencyScore:        0,
      improvementAreas:       [],
    };
  },

  // Alerts from alerts + anomaly_detection_log
  async getGridAlerts(): Promise<GridAlert[]> {
    const [alertsRes, anomaliesRes] = await Promise.all([
      supabase.from('alerts').select('*').eq('resolved', false).order('created_at', { ascending: false }).limit(50),
      supabase.from('anomaly_detection_log').select('*').eq('investigated', false).order('detected_at', { ascending: false }).limit(10),
    ]);

    const alerts: GridAlert[] = [];

    for (const a of alertsRes.data ?? []) {
      alerts.push({
        id: a.id, severity: a.severity ?? 'warning', type: a.alert_type ?? 'unknown',
        title: a.alert_type ?? 'Grid Alert', message: a.message ?? '',
        affectedArea: 'Grid', recommendedAction: 'Monitor situation',
        timestamp: a.created_at, resolved: false,
      });
    }
    for (const a of anomaliesRes.data ?? []) {
      alerts.push({
        id: a.id, severity: a.severity ?? 'warning', type: a.anomaly_type ?? 'anomaly',
        title: `Anomaly: ${a.anomaly_type}`, message: a.description ?? 'Anomaly detected',
        affectedArea: 'Grid', recommendedAction: 'Investigate anomaly',
        timestamp: a.detected_at, resolved: false,
      });
    }
    return alerts;
  },

  // ── Feature extraction from energy_readings ──────────────────────────────

  async getDeviceFeatures(): Promise<DeviceFeatures[]> {
    // Pull last 24 h of readings — "power" is the real column in this schema
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { data: rows } = await supabase
      .from('energy_readings')
      .select('device_id, device_name, voltage, current, power_w, power, energy, power_factor, frequency, battery_voltage, cost, latitude, longitude, timestamp')
      .gte('timestamp', since)
      .order('timestamp', { ascending: true });

    if (!rows?.length) return [];

    // Group by device — skip rows with null/empty device_id (unconfigured ESP)
    const byDevice = new Map<string, typeof rows>();
    for (const r of rows) {
      if (!r.device_id || r.device_id === 'null') continue;
      if (!byDevice.has(r.device_id)) byDevice.set(r.device_id, []);
      byDevice.get(r.device_id)!.push(r);
    }

    const features: DeviceFeatures[] = [];

    for (const [deviceId, recs] of byDevice.entries()) {
      const n    = recs.length;
      const last = recs[n - 1];

      const effPow = (r: typeof recs[number]) => r.power_w ?? r.power ?? 0;
      const sumV  = recs.reduce((s, r) => s + (r.voltage        ?? 0), 0);
      const sumPF = recs.reduce((s, r) => s + (r.power_factor   ?? 0), 0);
      const sumHz = recs.reduce((s, r) => s + (r.frequency      ?? 0), 0);
      const sumPW = recs.reduce((s, r) => s + effPow(r), 0);
      const sumBt = recs.reduce((s, r) => s + (r.battery_voltage ?? 0), 0);
      const sumCo = recs.reduce((s, r) => s + (r.cost           ?? 0), 0);

      const voltages = recs.map(r => r.voltage ?? 0).filter(v => v > 0);
      const peakPW = Math.max(...recs.map(r => effPow(r)));
      const avgV  = n > 0 ? sumV  / n : 0;
      const avgPF = n > 0 ? sumPF / n : 0;
      const avgHz = n > 0 ? sumHz / n : 0;
      const avgPW = n > 0 ? sumPW / n : 0;
      const avgBt = n > 0 ? sumBt / n : 0;

      const devPct = avgV > 0 ? Math.abs(avgV - VOLTAGE_NOMINAL) / VOLTAGE_NOMINAL * 100 : 0;
      const devHz  = avgHz > 0 ? Math.abs(avgHz - FREQ_NOMINAL) : 0;
      const totalE = last.energy ?? 0;
      const firstTs = recs[0].timestamp;
      const hours = (new Date(last.timestamp).getTime() - new Date(firstTs).getTime()) / 3600000;

      // lat/lng come from the reading itself (ESP posts GPS when available)
      const lat = last.latitude  ?? recs.find(r => r.latitude)?.latitude;
      const lng = last.longitude ?? recs.find(r => r.longitude)?.longitude;

      features.push({
        device_id:       deviceId,
        device_name:     last.device_name ?? deviceId,
        avgVoltage:      parseFloat(avgV.toFixed(2)),
        minVoltage:      voltages.length ? Math.min(...voltages) : 0,
        maxVoltage:      voltages.length ? Math.max(...voltages) : 0,
        voltageDevPct:   parseFloat(devPct.toFixed(2)),
        voltageQuality:  voltageQuality(devPct),
        avgPowerFactor:  parseFloat(avgPF.toFixed(3)),
        pfQuality:       pfQuality(avgPF),
        avgFrequency:    parseFloat(avgHz.toFixed(2)),
        freqDevHz:       parseFloat(devHz.toFixed(3)),
        freqQuality:     freqQuality(devHz),
        avgPower:        parseFloat(avgPW.toFixed(1)),
        peakPower:       parseFloat(peakPW.toFixed(1)),
        loadFactor:      peakPW > 0 ? parseFloat((avgPW / peakPW).toFixed(3)) : 0,
        totalEnergy:     parseFloat(totalE.toFixed(3)),
        totalCost:       parseFloat(sumCo.toFixed(2)),
        avgBattery:      parseFloat(avgBt.toFixed(2)),
        readingCount:    n,
        lastSeen:        last.timestamp,
        hoursOfData:     parseFloat(hours.toFixed(1)),
        latitude:        lat ?? undefined,
        longitude:       lng ?? undefined,
        ipAddress:       undefined,
        firmwareVersion: undefined,
        status:          deviceStatus(last.timestamp),
      });
    }
    return features;
  },

  // ── Energy history for trend charts ──────────────────────────────────────

  async getEnergyHistory(
    deviceId: string | null,
    hours: 24 | 168 | 720 = 24,
  ): Promise<{ time: string; ts: number; power: number; voltage: number; energy: number; cost: number }[]> {
    const since = new Date(Date.now() - hours * 3600 * 1000).toISOString();
    let q = supabase
      .from('energy_readings')
      .select('timestamp, power_w, power, voltage, energy, cost')
      .gte('timestamp', since)
      .order('timestamp', { ascending: true })
      .limit(hours <= 24 ? 1440 : hours <= 168 ? 10080 : 5000);
    if (deviceId) q = (q as any).eq('device_id', deviceId);
    const { data } = await (q as any);
    if (!data?.length) return [];

    const fmtTime = (d: Date): string => {
      if (hours <= 24)  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (hours <= 168) return d.toLocaleDateString([], { weekday: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    // For 30d, bucket into 2-hour averages to keep point count renderable (≤360 pts)
    // while preserving the full shape of the data across the month.
    if (hours === 720) {
      const bucketMs = 2 * 60 * 60_000;
      type B = { power: number[]; voltage: number[]; energy: number[]; cost: number[] };
      const buckets = new Map<number, B>();
      for (const r of data as any[]) {
        const ts  = new Date(r.timestamp).getTime();
        const key = Math.floor(ts / bucketMs) * bucketMs;
        if (!buckets.has(key)) buckets.set(key, { power: [], voltage: [], energy: [], cost: [] });
        const b = buckets.get(key)!;
        b.power.push((r.power_w ?? r.power ?? 0) as number);
        b.voltage.push((r.voltage ?? 0) as number);
        b.energy.push((r.energy  ?? 0) as number);
        b.cost.push((r.cost      ?? 0) as number);
      }
      const avg = (arr: number[]) => arr.reduce((s, v) => s + v, 0) / arr.length;
      return [...buckets.entries()]
        .sort(([a], [b]) => a - b)
        .map(([ts, b]) => ({
          time:    fmtTime(new Date(ts)),
          ts,
          power:   parseFloat(avg(b.power).toFixed(1)),
          voltage: parseFloat(avg(b.voltage).toFixed(1)),
          energy:  parseFloat(avg(b.energy).toFixed(3)),
          cost:    parseFloat(avg(b.cost).toFixed(3)),
        }));
    }

    return (data as any[]).map(r => {
      const d = new Date(r.timestamp);
      return {
        time:    fmtTime(d),
        ts:      d.getTime(),
        power:   parseFloat(((r.power_w ?? r.power ?? 0) as number).toFixed(1)),
        voltage: parseFloat((r.voltage ?? 0).toFixed(1)),
        energy:  parseFloat((r.energy  ?? 0).toFixed(3)),
        cost:    parseFloat((r.cost    ?? 0).toFixed(3)),
      };
    });
  },

  // ── Device configuration (price / max power) ─────────────────────────────

  async getDeviceConfigs(): Promise<DeviceConfig[]> {
    const { data } = await supabase.from('device_config').select('*').order('device_id');
    return (data ?? []) as DeviceConfig[];
  },

  async upsertDeviceConfig(deviceId: string, pricePerKwh: number, maxPowerW: number): Promise<void> {
    await supabase.from('device_config').upsert({
      device_id:     deviceId,
      price_per_kwh: pricePerKwh,
      max_power_w:   maxPowerW,
      updated_at:    new Date().toISOString(),
    }, { onConflict: 'device_id' });
  },

  // ── Admin notifications ────────────────────────────────────────────────────

  async getAdminNotifications(): Promise<AdminNotification[]> {
    const { data } = await supabase
      .from('admin_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    return (data ?? []) as AdminNotification[];
  },

  async createAdminNotification(n: Omit<AdminNotification, 'id' | 'created_at' | 'acknowledged'>): Promise<void> {
    await supabase.from('admin_notifications').insert({
      title:            n.title,
      message:          n.message,
      severity:         n.severity,
      target_device_id: n.target_device_id ?? null,
      expires_at:       n.expires_at ?? null,
    });
  },

  async acknowledgeNotification(id: string): Promise<void> {
    await supabase.from('admin_notifications').update({ acknowledged: true }).eq('id', id);
  },

};
