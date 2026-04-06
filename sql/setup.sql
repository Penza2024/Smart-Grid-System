-- Smart Grid System: Supabase schema + RLS + RPC

create extension if not exists "uuid-ossp";

do $$ begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type user_role as enum ('admin', 'engineer', 'client');
  end if;
  if not exists (select 1 from pg_type where typname = 'device_status') then
    create type device_status as enum ('active', 'inactive', 'error');
  end if;
  if not exists (select 1 from pg_type where typname = 'alert_type') then
    create type alert_type as enum ('overvoltage', 'overcurrent', 'gps_loss', 'offline');
  end if;
  if not exists (select 1 from pg_type where typname = 'alert_severity') then
    create type alert_severity as enum ('low', 'medium', 'high', 'critical');
  end if;
end $$;

create table if not exists public.users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  full_name text,
  role user_role not null default 'client',
  organization text,
  created_at timestamptz not null default now()
);

create table if not exists public.devices (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  device_name text not null,
  dev_eui text unique,
  app_eui text,
  app_key text,
  latitude double precision,
  longitude double precision,
  status device_status not null default 'active',
  firmware_version text,
  installed_at timestamptz,
  last_seen timestamptz
);
create index if not exists devices_user_idx on public.devices(user_id);

create table if not exists public.readings (
  id bigserial primary key,
  device_id uuid not null references public.devices(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  voltage double precision,
  current double precision,
  power double precision,
  energy double precision,
  latitude double precision,
  longitude double precision,
  snr double precision,
  rssi double precision,
  battery_level double precision,
  raw_payload text
);
create index if not exists readings_device_time_idx on public.readings(device_id, recorded_at desc);

create table if not exists public.alerts (
  id uuid primary key default uuid_generate_v4(),
  device_id uuid not null references public.devices(id) on delete cascade,
  alert_type alert_type not null,
  message text,
  severity alert_severity not null default 'low',
  triggered_at timestamptz not null default now(),
  resolved boolean not null default false,
  resolved_at timestamptz
);
create index if not exists alerts_device_time_idx on public.alerts(device_id, triggered_at desc);

create table if not exists public.locations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  latitude double precision,
  longitude double precision,
  region_code text,
  created_at timestamptz not null default now()
);

create table if not exists public.device_location_history (
  id bigserial primary key,
  device_id uuid not null references public.devices(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  timestamp timestamptz not null default now()
);
create index if not exists dlh_device_time_idx on public.device_location_history(device_id, timestamp desc);

create table if not exists public.settings (
  key text primary key,
  value text not null,
  description text,
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.devices enable row level security;
alter table public.readings enable row level security;
alter table public.alerts enable row level security;

-- Public read policies for devices and readings
create policy if not exists devices_public_read on public.devices
  for select using (true);

create policy if not exists readings_public_read on public.readings
  for select using (true);

create policy if not exists users_admin_all on public.users
  for all using (exists (select 1 from public.users u where u.id = id and u.role = 'admin'));

create policy if not exists devices_admin_all on public.devices
  for all using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

create policy if not exists readings_admin_all on public.readings
  for all using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

create policy if not exists alerts_admin_all on public.alerts
  for all using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

create policy if not exists devices_owner_rw on public.devices
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy if not exists readings_owner_r on public.readings
  for select using (exists (
    select 1 from public.devices d where d.id = device_id and d.user_id = auth.uid()
  ));

create policy if not exists alerts_owner_r on public.alerts
  for select using (exists (
    select 1 from public.devices d where d.id = device_id and d.user_id = auth.uid()
  ));

create or replace function public.get_latest_readings_with_coords()
returns table (
  device_id uuid,
  device_name text,
  latitude double precision,
  longitude double precision,
  power double precision,
  voltage double precision,
  current double precision,
  energy double precision,
  battery_level double precision,
  recorded_at timestamptz
) language sql stable as $$
  select d.id as device_id,
         d.device_name,
         r.latitude,
         r.longitude,
         r.power,
         r.voltage,
         r.current,
         r.energy,
         r.battery_level,
         r.recorded_at
  from public.devices d
  join lateral (
    select r.* from public.readings r
    where r.device_id = d.id and r.latitude is not null and r.longitude is not null
    order by r.recorded_at desc
    limit 1
  ) r on true;
$$;

-- Return latest readings for devices whose last reading includes coordinates inside provided bbox
create or replace function public.get_latest_readings_in_bbox(
  lat_min double precision,
  lat_max double precision,
  lon_min double precision,
  lon_max double precision
) returns table (
  device_id uuid,
  device_name text,
  latitude double precision,
  longitude double precision,
  power double precision,
  voltage double precision,
  current double precision,
  energy double precision,
  battery_level double precision,
  recorded_at timestamptz
) language sql stable as $$
  select d.id as device_id,
         d.device_name,
         r.latitude,
         r.longitude,
         r.power,
         r.voltage,
         r.current,
         r.energy,
         r.battery_level,
         r.recorded_at
  from public.devices d
  join lateral (
    select r.* from public.readings r
    where r.device_id = d.id and r.latitude is not null and r.longitude is not null
      and r.latitude between lat_min and lat_max
      and r.longitude between lon_min and lon_max
    order by r.recorded_at desc
    limit 1
  ) r on true;
$$;

