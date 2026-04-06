-- Energy Aggregation RPC Functions for Smart Grid System
-- These functions aggregate power and energy readings for charting

-- Drop old versions if they exist with different signatures
DROP FUNCTION IF EXISTS public.get_device_hourly_energy(uuid, timestamptz, integer) CASCADE;
DROP FUNCTION IF EXISTS public.get_device_daily_energy(uuid, timestamptz, integer) CASCADE;

-- Hourly average power aggregation (used for 24-hour chart)
CREATE OR REPLACE FUNCTION public.get_hourly_energy_aggregation(
  start_time timestamptz,
  hours integer DEFAULT 24
) RETURNS TABLE (
  hour timestamptz,
  avg_power double precision,
  total_energy double precision,
  device_count integer
) LANGUAGE sql STABLE AS $$
  SELECT 
    date_trunc('hour', r.recorded_at) AS hour,
    ROUND(AVG(r.power)::numeric, 2)::double precision AS avg_power,
    ROUND(SUM(r.energy)::numeric, 2)::double precision AS total_energy,
    COUNT(DISTINCT r.device_id)::integer AS device_count
  FROM public.readings r
  WHERE r.recorded_at >= start_time
    AND r.power IS NOT NULL
  GROUP BY date_trunc('hour', r.recorded_at)
  ORDER BY hour DESC;
$$;

-- Daily energy totals (used for 7-day and 30-day charts)
CREATE OR REPLACE FUNCTION public.get_daily_energy_totals(
  start_date timestamptz,
  days integer DEFAULT 30
) RETURNS TABLE (
  day date,
  total_energy double precision,
  avg_power double precision,
  peak_power double precision,
  device_count integer
) LANGUAGE sql STABLE AS $$
  SELECT 
    (r.recorded_at AT TIME ZONE 'UTC')::date AS day,
    ROUND(SUM(r.energy)::numeric, 2)::double precision AS total_energy,
    ROUND(AVG(r.power)::numeric, 2)::double precision AS avg_power,
    ROUND(MAX(r.power)::numeric, 2)::double precision AS peak_power,
    COUNT(DISTINCT r.device_id)::integer AS device_count
  FROM public.readings r
  WHERE r.recorded_at >= start_date
    AND (r.energy IS NOT NULL OR r.power IS NOT NULL)
  GROUP BY (r.recorded_at AT TIME ZONE 'UTC')::date
  ORDER BY day DESC;
$$;

-- Device-specific hourly energy (for device details page)
CREATE OR REPLACE FUNCTION public.get_device_hourly_energy(
  p_device_id uuid,
  start_time timestamptz,
  hours integer DEFAULT 24
) RETURNS TABLE (
  hour timestamptz,
  power double precision,
  energy double precision,
  voltage double precision,
  current double precision
) LANGUAGE sql STABLE AS $$
  SELECT 
    date_trunc('hour', r.recorded_at) AS hour,
    ROUND(AVG(r.power)::numeric, 2)::double precision AS power,
    ROUND(SUM(r.energy)::numeric, 2)::double precision AS energy,
    ROUND(AVG(r.voltage)::numeric, 2)::double precision AS voltage,
    ROUND(AVG(r.current)::numeric, 2)::double precision AS current
  FROM public.readings r
  WHERE r.device_id = p_device_id
    AND r.recorded_at >= start_time
  GROUP BY date_trunc('hour', r.recorded_at)
  ORDER BY hour DESC;
$$;

-- Device-specific daily energy (for device history)
CREATE OR REPLACE FUNCTION public.get_device_daily_energy(
  p_device_id uuid,
  start_date timestamptz,
  days integer DEFAULT 30
) RETURNS TABLE (
  day date,
  total_energy double precision,
  avg_power double precision,
  peak_power double precision,
  peak_voltage double precision,
  min_voltage double precision
) LANGUAGE sql STABLE AS $$
  SELECT 
    (r.recorded_at AT TIME ZONE 'UTC')::date AS day,
    ROUND(SUM(r.energy)::numeric, 2)::double precision AS total_energy,
    ROUND(AVG(r.power)::numeric, 2)::double precision AS avg_power,
    ROUND(MAX(r.power)::numeric, 2)::double precision AS peak_power,
    ROUND(MAX(r.voltage)::numeric, 2)::double precision AS peak_voltage,
    ROUND(MIN(r.voltage)::numeric, 2)::double precision AS min_voltage
  FROM public.readings r
  WHERE r.device_id = p_device_id
    AND r.recorded_at >= start_date
  GROUP BY (r.recorded_at AT TIME ZONE 'UTC')::date
  ORDER BY day DESC;
$$;
