-- Smart Grid System - Energy Monitoring Extensions
-- Extends existing schema with energy prices, aggregates, and notifications
-- Run this after sql/setup.sql

-- ============================================================================
-- ENERGY PRICES TABLE
-- ============================================================================

create table if not exists public.energy_prices (
  id uuid primary key default uuid_generate_v4(),
  timestamp timestamptz not null default now(),
  price_per_kwh_zmw double precision not null,
  tariff_type text default 'residential',
  source_api text default 'zesco_api',
  created_at timestamptz not null default now()
);

create index if not exists energy_prices_timestamp_idx on public.energy_prices(timestamp desc);

-- Insert initial price (fallback)
insert into public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
values (1.25, 'residential', 'fallback')
on conflict do nothing;

-- ============================================================================
-- DAILY AGGREGATES TABLE
-- ============================================================================

create table if not exists public.daily_aggregates (
  id uuid primary key default uuid_generate_v4(),
  device_id uuid not null references public.devices(id) on delete cascade,
  date date not null,
  total_kwh double precision,
  peak_power double precision,
  avg_power double precision,
  cost_estimated double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(device_id, date)
);

create index if not exists daily_agg_device_date_idx on public.daily_aggregates(device_id, date desc);
create index if not exists daily_agg_date_idx on public.daily_aggregates(date desc);

-- ============================================================================
-- NOTIFICATIONS LOG TABLE
-- ============================================================================

create table if not exists public.notifications_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade,
  device_id uuid references public.devices(id) on delete cascade,
  type text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notif_user_created_idx on public.notifications_log(user_id, created_at desc);
create index if not exists notif_device_created_idx on public.notifications_log(device_id, created_at desc);
create index if not exists notif_read_idx on public.notifications_log(read, created_at desc);

-- ============================================================================
-- RPC FUNCTIONS FOR AGGREGATION
-- ============================================================================

-- Calculate daily aggregates for a device and date
create or replace function public.calculate_daily_aggregates(
  p_device_id uuid,
  p_date date
) returns void language plpgsql as $
declare
  v_total_kwh double precision;
  v_peak_power double precision;
  v_avg_power double precision;
  v_price double precision;
  v_cost double precision;
begin
  -- Get latest energy price for the date
  select price_per_kwh_zmw into v_price
  from public.energy_prices
  where timestamp <= (p_date + interval '1 day')
  order by timestamp desc
  limit 1;

  -- Default price if not found
  v_price := coalesce(v_price, 1.25);

  -- Calculate metrics from readings
  select
    max(energy) - min(energy),
    max(power),
    avg(power)
  into v_total_kwh, v_peak_power, v_avg_power
  from public.readings
  where device_id = p_device_id
    and date(recorded_at) = p_date;

  -- Calculate estimated cost
  v_cost := coalesce(v_total_kwh, 0) * v_price;

  -- Insert or update aggregate
  insert into public.daily_aggregates (device_id, date, total_kwh, peak_power, avg_power, cost_estimated)
  values (p_device_id, p_date, v_total_kwh, v_peak_power, v_avg_power, v_cost)
  on conflict (device_id, date) do update set
    total_kwh = v_total_kwh,
    peak_power = v_peak_power,
    avg_power = v_avg_power,
    cost_estimated = v_cost,
    updated_at = now();
end;
$;

-- Get readings for CSV export
create or replace function public.get_readings_for_export(
  p_device_id uuid,
  p_days_back integer default 30
) returns table (
  timestamp timestamptz,
  voltage double precision,
  current double precision,
  power double precision,
  energy double precision,
  power_factor double precision,
  frequency double precision,
  battery_level double precision
) language sql stable as $
  select 
    recorded_at,
    voltage,
    current,
    power,
    energy,
    0.95,  -- Placeholder for power factor
    50.0,  -- Placeholder for frequency
    battery_level
  from public.readings
  where device_id = p_device_id
    and recorded_at > now() - (p_days_back || ' days')::interval
  order by recorded_at desc;
$;

-- Get daily consumption summary
create or replace function public.get_daily_summary(
  p_device_id uuid,
  p_days_back integer default 30
) returns table (
  date date,
  total_kwh double precision,
  peak_power double precision,
  avg_power double precision,
  cost_estimated double precision
) language sql stable as $
  select
    date,
    total_kwh,
    peak_power,
    avg_power,
    cost_estimated
  from public.daily_aggregates
  where device_id = p_device_id
    and date > now()::date - (p_days_back || ' days')::interval
  order by date desc;
$;

-- Get monthly consumption summary
create or replace function public.get_monthly_summary(
  p_device_id uuid,
  p_months_back integer default 12
) returns table (
  month text,
  total_kwh double precision,
  peak_power double precision,
  avg_power double precision,
  cost_estimated double precision
) language sql stable as $
  select
    to_char(date, 'YYYY-MM') as month,
    sum(total_kwh) as total_kwh,
    max(peak_power) as peak_power,
    avg(avg_power) as avg_power,
    sum(cost_estimated) as cost_estimated
  from public.daily_aggregates
  where device_id = p_device_id
    and date > now()::date - (p_months_back || ' months')::interval
  group by to_char(date, 'YYYY-MM')
  order by month desc;
$;

-- Create notification
create or replace function public.create_notification(
  p_user_id uuid,
  p_device_id uuid,
  p_type text,
  p_message text
) returns uuid language plpgsql as $
declare
  v_notification_id uuid;
begin
  insert into public.notifications_log (user_id, device_id, type, message)
  values (p_user_id, p_device_id, p_type, p_message)
  returning id into v_notification_id;
  
  return v_notification_id;
end;
$;

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC AGGREGATION
-- ============================================================================

-- Trigger to calculate daily aggregates when new readings are inserted
create or replace function public.trigger_calculate_daily_aggregate()
returns trigger language plpgsql as $
begin
  perform public.calculate_daily_aggregates(new.device_id, date(new.recorded_at));
  return new;
end;
$;

drop trigger if exists readings_daily_aggregate_trigger on public.readings;
create trigger readings_daily_aggregate_trigger
after insert on public.readings
for each row
execute function public.trigger_calculate_daily_aggregate();

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

alter table public.energy_prices enable row level security;
alter table public.daily_aggregates enable row level security;
alter table public.notifications_log enable row level security;

-- Energy prices: public read
create policy if not exists energy_prices_public_read on public.energy_prices
  for select using (true);

-- Daily aggregates: public read
create policy if not exists daily_agg_public_read on public.daily_aggregates
  for select using (true);

-- Notifications: users can read their own
create policy if not exists notif_user_read on public.notifications_log
  for select using (user_id = auth.uid() or user_id is null);

-- Notifications: admin can insert
create policy if not exists notif_admin_insert on public.notifications_log
  for insert with check (
    exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin')
  );

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Current energy price
create or replace view public.current_energy_price as
select
  price_per_kwh_zmw,
  tariff_type,
  source_api,
  timestamp
from public.energy_prices
order by timestamp desc
limit 1;

-- Device consumption summary (last 7 days)
create or replace view public.device_consumption_summary as
select
  d.id,
  d.device_name,
  sum(da.total_kwh) as total_kwh_7d,
  max(da.peak_power) as peak_power_7d,
  avg(da.avg_power) as avg_power_7d,
  sum(da.cost_estimated) as cost_7d
from public.devices d
left join public.daily_aggregates da on d.id = da.device_id
  and da.date > now()::date - interval '7 days'
group by d.id, d.device_name;

-- Recent alerts
create or replace view public.recent_alerts as
select
  a.id,
  a.device_id,
  d.device_name,
  a.alert_type,
  a.message,
  a.severity,
  a.triggered_at,
  a.resolved
from public.alerts a
join public.devices d on a.device_id = d.id
where a.triggered_at > now() - interval '7 days'
order by a.triggered_at desc;

-- ============================================================================
-- SAMPLE DATA (for testing)
-- ============================================================================

-- Insert sample energy prices for testing
insert into public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
values
  (1.25, 'residential', 'zesco_api'),
  (1.30, 'residential', 'zesco_api'),
  (1.35, 'residential', 'zesco_api')
on conflict do nothing;

-- ============================================================================
-- DOCUMENTATION
-- ============================================================================

/*
USAGE EXAMPLES:

1. Calculate daily aggregates for a device:
   SELECT public.calculate_daily_aggregates('device-uuid'::uuid, '2025-03-27'::date);

2. Get readings for CSV export (last 30 days):
   SELECT * FROM public.get_readings_for_export('device-uuid'::uuid, 30);

3. Get daily summary (last 7 days):
   SELECT * FROM public.get_daily_summary('device-uuid'::uuid, 7);

4. Get monthly summary (last 12 months):
   SELECT * FROM public.get_monthly_summary('device-uuid'::uuid, 12);

5. Create notification:
   SELECT public.create_notification('user-uuid'::uuid, 'device-uuid'::uuid, 'alert', 'Overcurrent detected');

6. Get current energy price:
   SELECT * FROM public.current_energy_price;

7. Get device consumption summary:
   SELECT * FROM public.device_consumption_summary;

8. Get recent alerts:
   SELECT * FROM public.recent_alerts;
*/
