# Smart Grid Sensors Web

React + Vite app that displays sensor locations on a map using Leaflet.

## Prerequisites
- Node.js 18+

## Setup
```bash
npm install
npm run dev
```

Then open the URL shown (default `http://localhost:5173`).

## Backend (Supabase)
1) Create a Supabase project.
2) In Project → SQL Editor, run the SQL in `sql/setup.sql`.
3) Set env in your local `.env` or shell (see `env.example.txt`):
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```
4) Optional: Deploy the Edge Function for ChirpStack ingestion. From a Supabase CLI project, add `supabase/functions/ingest-chirpstack/index.ts` and run:
```
supabase functions deploy ingest-chirpstack
```
5) Ensure `devices.dev_eui` matches your LoRa devices so inserts work.

## Structure
- `src/components/SensorMap.tsx`: Leaflet map with markers
- `src/App.tsx`: Example sensor data and page layout
- `src/lib/supabaseClient.ts`: Supabase client
- `src/services/readings.ts`: Fetch latest readings (RPC)
- `sql/setup.sql`: Schema, RLS, and RPC function
- `supabase/functions/ingest-chirpstack/index.ts`: Edge Function for ChirpStack

## Customizing
Replace the `initialSensors` array in `src/App.tsx` with your real sensor list:
```ts
{
  id: 'unique-id',
  name: 'Sensor name',
  latitude: 12.34,
  longitude: 56.78,
  status: 'ok' | 'warning' | 'error'
}
```
