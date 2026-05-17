// Direct REST API service for energy history
// Fetches all data from the local database

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export type EnergyReading = {
  device_id: string;
  device_name: string;
  voltage: number | null;
  current: number | null;
  power: number | null;
  energy: number | null;
  recorded_at: string;
};

/**
 * Fetch historical energy readings for a specific device over a time range
 */
export async function fetchDeviceHistory(
  deviceId: string,
  hoursBack: number = 24
): Promise<EnergyReading[]> {
  const startTime = new Date();
  startTime.setHours(startTime.getHours() - hoursBack);

  // eslint-disable-next-line no-console
  console.log(`[Energy History] Fetching readings for ${deviceId} from last ${hoursBack} hours...`);

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Add authorization header if we have a key
    if (SUPABASE_KEY) {
      headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
    }

    const response = await fetch(
      `${API_URL}/raw_readings?device_id=eq.${deviceId}&timestamp=gte.${startTime.toISOString()}&order=timestamp.asc`,
      {
        headers
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch device history`);
    }

    const data = await response.json();
    
    // Map raw_readings to EnergyReading format
    const readings: EnergyReading[] = data.map((r: any) => ({
      device_id: r.device_id,
      device_name: r.device_name || 'Unknown Device',
      voltage: r.voltage,
      current: r.current,
      power: r.power_w,
      energy: r.energy_kwh,
      recorded_at: r.timestamp
    }));

    // eslint-disable-next-line no-console
    console.log(`[Energy History] ✓ Retrieved ${readings.length} readings`);
    return readings;
  } catch (e: any) {
    // eslint-disable-next-line no-console
    console.error('[Energy History] ✗ Error:', e?.message || e);
    throw e;
  }
}

/**
 * Fetch aggregated hourly consumption data for all devices
 */
export async function fetchHourlyAggregation(hoursBack: number = 24): Promise<any[]> {
  const startTime = new Date();
  startTime.setHours(startTime.getHours() - hoursBack);

  // eslint-disable-next-line no-console
  console.log(`[Energy History] Fetching hourly aggregation for last ${hoursBack} hours...`);

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Add authorization header if we have a key
    if (SUPABASE_KEY) {
      headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
    }

    const response = await fetch(
      `${API_URL}/raw_readings?timestamp=gte.${startTime.toISOString()}&order=timestamp.asc`,
      {
        headers
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch hourly data`);
    }

    const data = await response.json();
    
    // Group by hour and calculate average power
    const hourlyMap = new Map<string, { power: number[]; count: number }>();
    
    for (const reading of data) {
      const date = new Date(reading.timestamp);
      const hourKey = date.toISOString().substring(0, 13) + ':00:00Z'; // Round to hour
      
      if (!hourlyMap.has(hourKey)) {
        hourlyMap.set(hourKey, { power: [], count: 0 });
      }
      
      const hour = hourlyMap.get(hourKey)!;
      if (reading.power_w) {
        hour.power.push(reading.power_w);
      }
      hour.count++;
    }

    // Convert to array format
    const result = Array.from(hourlyMap.entries()).map(([hour, stats]) => ({
      hour,
      avg_power: stats.power.length > 0 ? stats.power.reduce((a, b) => a + b, 0) / stats.power.length : 0,
      recorded_at: hour
    }));

    // eslint-disable-next-line no-console
    console.log(`[Energy History] ✓ Retrieved ${result.length} hourly aggregations`);
    return result;
  } catch (e: any) {
    // eslint-disable-next-line no-console
    console.error('[Energy History] ✗ Error:', e?.message || e);
    throw e;
  }
}

/**
 * Fetch daily consumption totals
 */
export async function fetchDailyTotals(daysBack: number = 30): Promise<any[]> {
  const startTime = new Date();
  startTime.setDate(startTime.getDate() - daysBack);
  startTime.setHours(0, 0, 0, 0);

  // eslint-disable-next-line no-console
  console.log(`[Energy History] Fetching daily totals for last ${daysBack} days...`);

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Add authorization header if we have a key
    if (SUPABASE_KEY) {
      headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
    }

    const response = await fetch(
      `${API_URL}/raw_readings?timestamp=gte.${startTime.toISOString()}&order=timestamp.asc`,
      {
        headers
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch daily data`);
    }

    const data = await response.json();
    
    // Group by day and sum energy
    const dailyMap = new Map<string, number>();
    
    for (const reading of data) {
      const date = new Date(reading.timestamp);
      const dayKey = date.toISOString().substring(0, 10); // YYYY-MM-DD
      
      if (!dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, 0);
      }
      
      if (reading.energy_kwh) {
        dailyMap.set(dayKey, dailyMap.get(dayKey)! + reading.energy_kwh);
      }
    }

    // Convert to array format
    const result = Array.from(dailyMap.entries()).map(([date, total_energy]) => ({
      date,
      total_energy: Math.round(total_energy * 1000) // Convert to Wh
    }));

    // eslint-disable-next-line no-console
    console.log(`[Energy History] ✓ Retrieved ${result.length} daily totals`);
    return result;
  } catch (e: any) {
    // eslint-disable-next-line no-console
    console.error('[Energy History] ✗ Error:', e?.message || e);
    throw e;
  }
}
