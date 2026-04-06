import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Sensor } from '../App';
import { fetchLatestReadingsWithCoords, fetchLatestReadingsInBBox, type LatestReading } from '../services/api';

type SensorsContextType = {
  sensors: Sensor[];
  loading: boolean;
  error: string | null;
  refresh: (bbox?: { latMin: number; latMax: number; lonMin: number; lonMax: number } | undefined) => Promise<void>;
};

const SensorsContext = createContext<SensorsContextType | undefined>(undefined);

export const SensorsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (bbox?: { latMin: number; latMax: number; lonMin: number; lonMax: number }) => {
    setLoading(true);
    setError(null);
    
    try {
      // eslint-disable-next-line no-console
      console.log('[SensorsContext] Loading sensors...');
      
      let data: LatestReading[] | null = null;
      
      try {
        if (bbox) {
          // eslint-disable-next-line no-console
          console.log('[SensorsContext] Fetching readings in bbox:', bbox);
          data = await fetchLatestReadingsInBBox(bbox.latMin, bbox.latMax, bbox.lonMin, bbox.lonMax);
        } else {
          // eslint-disable-next-line no-console
          console.log('[SensorsContext] Fetching all readings...');
          data = await fetchLatestReadingsWithCoords();
        }
        // eslint-disable-next-line no-console
        console.log('[SensorsContext] ✓ API succeeded, got', data?.length || 0, 'readings');
      } catch (apiErr: any) {
        // eslint-disable-next-line no-console
        console.error('[SensorsContext] API failed:', apiErr?.message || apiErr);
        throw apiErr;
      }
      
      const mapped: Sensor[] = (data || [])
        .filter((d) => d.latitude != null && d.longitude != null)
        .map((d) => {
          // Map voltage and current if available from readings
          const voltage = (d as any).voltage ?? null;
          const current = (d as any).current ?? null;
          const energy = (d as any).energy ?? null;
          const battery_level = (d as any).battery_level ?? null;
          const power = (d as any).power ?? null;
          const recordedAt = (d as any).recorded_at ?? null;
          let status: 'ok' | 'warning' | 'error' = 'ok';
          if (voltage !== null) {
            if (voltage < 200 || voltage > 260) status = 'error';
            else if (voltage < 220 || voltage > 240) status = 'warning';
          }
          return {
            id: d.device_id,
            name: d.device_name,
            latitude: d.latitude as number,
            longitude: d.longitude as number,
            status,
            voltage,
            current,
            energy,
            battery_level,
            power,
            last_seen: recordedAt
          };
        });
      
      // eslint-disable-next-line no-console
      console.log('[SensorsContext] ✓ Mapped', mapped.length, 'sensors');
      setSensors(mapped);
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error('[SensorsContext] ✗ Failed to fetch readings:', e?.message || e);
      setSensors([]);
      setError(e?.message ?? 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <SensorsContext.Provider value={{ sensors, loading, error, refresh: load }}>
      {children}
    </SensorsContext.Provider>
  );
};

export function useSensors(): SensorsContextType {
  const ctx = useContext(SensorsContext);
  if (!ctx) throw new Error('useSensors must be used within a SensorsProvider');
  return ctx;
}


