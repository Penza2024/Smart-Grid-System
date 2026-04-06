import { supabase } from '../lib/supabaseClient';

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

export async function fetchLatestReadingsWithCoords(): Promise<LatestReading[]> {
  if (!supabase) {
    throw new Error('Supabase not configured');
  }
  
  // eslint-disable-next-line no-console
  console.log('[RPC] Calling get_latest_readings_with_coords...');
  
  const { data, error } = await supabase.rpc('get_latest_readings_with_coords');
  
  if (error) {
    // eslint-disable-next-line no-console
    console.error('[RPC] ✗ Error:', error);
    throw error;
  }
  
  // eslint-disable-next-line no-console
  console.log('[RPC] ✓ Success, received', data?.length || 0, 'records');
  return data as LatestReading[];
}

export async function fetchLatestReadingsInBBox(latMin: number, latMax: number, lonMin: number, lonMax: number): Promise<LatestReading[]> {
  if (!supabase) throw new Error('Supabase not configured');
  
  // eslint-disable-next-line no-console
  console.log('[RPC] Calling get_latest_readings_in_bbox with bbox:', { latMin, latMax, lonMin, lonMax });
  
  const { data, error } = await supabase.rpc('get_latest_readings_in_bbox', { lat_min: latMin, lat_max: latMax, lon_min: lonMin, lon_max: lonMax });
  
  if (error) {
    // eslint-disable-next-line no-console
    console.error('[RPC] ✗ Error:', error);
    throw error;
  }
  
  // eslint-disable-next-line no-console
  console.log('[RPC] ✓ Success, received', data?.length || 0, 'records');
  return data as LatestReading[];
}

