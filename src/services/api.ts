// Direct REST API service for local Supabase
// Bypasses Supabase client library to work with simple REST API

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export type LatestReading = {
  device_id: string;
  device_name: string;
  latitude: number | null;
  longitude: number | null;
  power: number | null;
  voltage?: number | null;
  current?: number | null;
  energy?: number | null;
  battery_level?: number | null;
  recorded_at: string;
};

/**
 * Fetch latest readings with device coordinates
 * Queries the REST API directly
 */
export async function fetchLatestReadingsWithCoords(): Promise<LatestReading[]> {
  try {
    // eslint-disable-next-line no-console
    console.log('[API] Fetching latest readings from', API_URL);
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Add authorization header if we have a key
    if (SUPABASE_KEY) {
      headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
    }
    
    // Query raw_readings with device info
    const response = await fetch(
      `${API_URL}/raw_readings?select=*&order=timestamp.desc&limit=100`,
      {
        headers
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const readings = await response.json();
    
    // Fetch devices to get coordinates
    const devicesResponse = await fetch(
      `${API_URL}/devices`,
      {
        headers
      }
    );

    if (!devicesResponse.ok) {
      throw new Error(`HTTP ${devicesResponse.status}: Failed to fetch devices`);
    }

    const devices = await devicesResponse.json();
    const deviceMap = new Map(devices.map((d: any) => [d.id, d]));

    // Group readings by device and get latest
    const latestByDevice = new Map<string, any>();
    
    for (const reading of readings) {
      if (!latestByDevice.has(reading.device_id)) {
        const device = deviceMap.get(reading.device_id);
        if (device) {
          latestByDevice.set(reading.device_id, {
            device_id: reading.device_id,
            device_name: device.name,
            latitude: device.latitude,
            longitude: device.longitude,
            power: reading.power_w,
            voltage: reading.voltage,
            current: reading.current,
            energy: reading.energy_kwh,
            battery_level: null,
            recorded_at: reading.timestamp
          });
        }
      }
    }

    const result = Array.from(latestByDevice.values());
    // eslint-disable-next-line no-console
    console.log('[API] ✓ Fetched', result.length, 'devices with latest readings');
    
    return result;
  } catch (error: any) {
    // eslint-disable-next-line no-console
    console.error('[API] ✗ Error fetching readings:', error?.message || error);
    throw error;
  }
}

/**
 * Fetch latest readings in bounding box
 */
export async function fetchLatestReadingsInBBox(
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number
): Promise<LatestReading[]> {
  try {
    // eslint-disable-next-line no-console
    console.log('[API] Fetching readings in bbox:', { latMin, latMax, lonMin, lonMax });
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Add authorization header if we have a key
    if (SUPABASE_KEY) {
      headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
    }
    
    // Fetch all devices first
    const devicesResponse = await fetch(
      `${API_URL}/devices`,
      {
        headers
      }
    );

    if (!devicesResponse.ok) {
      throw new Error(`HTTP ${devicesResponse.status}: Failed to fetch devices`);
    }

    const devices = await devicesResponse.json();
    
    // Filter devices in bbox
    const devicesInBBox = devices.filter((d: any) => 
      d.latitude >= latMin && 
      d.latitude <= latMax && 
      d.longitude >= lonMin && 
      d.longitude <= lonMax
    );

    if (devicesInBBox.length === 0) {
      // eslint-disable-next-line no-console
      console.log('[API] No devices in bbox');
      return [];
    }

    // Fetch latest readings for these devices
    const deviceIds = devicesInBBox.map((d: any) => d.id);
    const readingsResponse = await fetch(
      `${API_URL}/raw_readings?order=timestamp.desc&limit=1000`,
      {
        headers
      }
    );

    if (!readingsResponse.ok) {
      throw new Error(`HTTP ${readingsResponse.status}: Failed to fetch readings`);
    }

    const readings = await readingsResponse.json();
    
    // Group by device and get latest
    const latestByDevice = new Map<string, any>();
    
    for (const reading of readings) {
      if (deviceIds.includes(reading.device_id) && !latestByDevice.has(reading.device_id)) {
        const device = devicesInBBox.find((d: any) => d.id === reading.device_id);
        if (device) {
          latestByDevice.set(reading.device_id, {
            device_id: reading.device_id,
            device_name: device.name,
            latitude: device.latitude,
            longitude: device.longitude,
            power: reading.power_w,
            voltage: reading.voltage,
            current: reading.current,
            energy: reading.energy_kwh,
            battery_level: null,
            recorded_at: reading.timestamp
          });
        }
      }
    }

    const result = Array.from(latestByDevice.values());
    // eslint-disable-next-line no-console
    console.log('[API] ✓ Fetched', result.length, 'devices in bbox');
    
    return result;
  } catch (error: any) {
    // eslint-disable-next-line no-console
    console.error('[API] ✗ Error fetching readings in bbox:', error?.message || error);
    throw error;
  }
}
