-- Fix: Consumer Auth Schema — run once in Supabase SQL Editor
-- Adds missing columns, verify_password function, and test user.

-- 1. pgcrypto (needed for crypt / gen_salt)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Add missing columns to users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS meter_number  TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS name          TEXT,
  ADD COLUMN IF NOT EXISTS full_name     TEXT,
  ADD COLUMN IF NOT EXISTS role          TEXT NOT NULL DEFAULT 'client';

-- 3. verify_password RPC (called by authenticate-consumer edge function)
CREATE OR REPLACE FUNCTION public.verify_password(p_hash TEXT, p_password TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT p_hash IS NOT NULL AND p_hash = crypt(p_password, p_hash);
$$;

GRANT EXECUTE ON FUNCTION public.verify_password(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.verify_password(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_password(TEXT, TEXT) TO service_role;

-- 4. Allow anon to SELECT users (edge function uses service_role but this is good practice)
GRANT SELECT ON public.users TO anon;
GRANT SELECT ON public.users TO authenticated;

-- 5. Test consumer: login with METER-001 / password123
INSERT INTO public.users (email, full_name, name, meter_number, password_hash, role)
VALUES (
  'consumer@smartgrid.local',
  'Chanda Mwale',
  'Chanda Mwale',
  'METER-001',
  crypt('password123', gen_salt('bf')),
  'client'
)
ON CONFLICT (email) DO UPDATE SET
  meter_number  = EXCLUDED.meter_number,
  password_hash = EXCLUDED.password_hash,
  name          = EXCLUDED.name,
  full_name     = EXCLUDED.full_name;

-- Verify
SELECT id, email, meter_number, name, role,
       (password_hash IS NOT NULL) AS has_password
FROM public.users
WHERE meter_number IS NOT NULL;
