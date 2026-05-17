import { supabase } from '../lib/supabaseClient';

export interface SensorData {
  id:           string;
  name:         string;
  location:     string;
  latitude:     number;
  longitude:    number;
  area:         string;
  voltage:      number;
  current:      number;
  currentPower: number;
  dailyUsage:   number;
  peakPower:    number;
  avgPower:     number;
  powerFactor:  number;
  frequency:    number;
  battery_pct:  number;
  status:       'online' | 'warning' | 'offline';
  lastUpdate:   string;
}

export async function fetchAllSensors(): Promise<SensorData[]> {
  try {
    // 1. Fetch all ESP-registered devices in a single query
    const { data: devices, error } = await supabase
      .from('devices')
      .select('id, name, location, latitude, longitude, status, last_seen_at, ip_address')
      .like('location', '%Lusaka%');

    if (error || !devices || devices.length === 0) return [];

    const ids = devices.map((d) => d.id);
    const today = new Date().toISOString().split('T')[0];

    // 2. Batch-fetch latest reading per device in a SINGLE query
    //    raw_readings is ordered by timestamp desc; we take the newest per device_id
    //    using a subquery via Supabase's filter + limit trick: fetch last N per device
    const { data: readings } = await supabase
      .from('raw_readings')
      .select('device_id, voltage, current, power_w, energy_kwh, power_factor, frequency, battery_voltage, timestamp')
      .in('device_id', ids)
      .order('timestamp', { ascending: false })
      .limit(ids.length * 2); // 2 per device is generous; we pick the first per id below

    // 3. Batch-fetch today's daily aggregates in a SINGLE query
    const { data: aggregates } = await supabase
      .from('daily_aggregates')
      .select('device_id, total_energy_kwh, avg_power_w, peak_power_w')
      .in('device_id', ids)
      .eq('date', today);

    // Index by device_id for O(1) lookup
    const readingMap = new Map<string, NonNullable<typeof readings>[number]>();
    for (const r of readings ?? []) {
      if (!readingMap.has(r.device_id)) readingMap.set(r.device_id, r);
    }
    const aggMap = new Map<string, NonNullable<typeof aggregates>[number]>();
    for (const a of aggregates ?? []) aggMap.set(a.device_id, a);

    return devices.map((device) => {
      const r   = readingMap.get(device.id);
      const agg = aggMap.get(device.id);
      const vbat = r?.battery_voltage ?? 0;

      return {
        id:           device.id,
        name:         device.name,
        location:     device.location     || 'Lusaka, Zambia',
        latitude:     device.latitude     ?? -15.3875,
        longitude:    device.longitude    ?? 28.3228,
        area:         extractArea(device.location || ''),
        voltage:      r?.voltage          ?? 0,
        current:      r?.current          ?? 0,
        currentPower: r?.power_w          ?? 0,
        dailyUsage:   agg?.total_energy_kwh ?? 0,
        peakPower:    agg?.peak_power_w   ?? 0,
        avgPower:     agg?.avg_power_w    ?? 0,
        powerFactor:  r?.power_factor     ?? 0,
        frequency:    r?.frequency        ?? 0,
        battery_pct:  vbat > 0 ? Math.min(100, Math.max(0, ((vbat - 3.0) / 1.2) * 100)) : 0,
        status:       determineStatus(r, device.last_seen_at),
        lastUpdate:   r?.timestamp
          ? new Date(r.timestamp).toLocaleTimeString()
          : 'N/A',
      };
    });
  } catch (e) {
    console.error('[sensorService]', e);
    return [];
  }
}

function extractArea(location: string): string {
  if (location.includes('Central')) return 'Lusaka Central';
  if (location.includes('North'))   return 'Lusaka North';
  if (location.includes('South'))   return 'Lusaka South';
  if (location.includes('East'))    return 'Lusaka East';
  if (location.includes('West'))    return 'Lusaka West';
  return 'Lusaka Central';
}

function determineStatus(
  reading: { power_factor?: number | null; frequency?: number | null; timestamp?: string } | undefined,
  lastSeenAt: string | null
): 'online' | 'warning' | 'offline' {
  const ts = reading?.timestamp ?? lastSeenAt;
  if (!ts) return 'offline';

  const ageMin = (Date.now() - new Date(ts).getTime()) / 60_000;
  if (ageMin > 5) return 'offline';

  const pf   = reading?.power_factor ?? 1;
  const freq = reading?.frequency    ?? 50;
  if ((pf > 0 && pf < 0.85) || freq < 49.0 || freq > 51.0) return 'warning';

  return 'online';
}
