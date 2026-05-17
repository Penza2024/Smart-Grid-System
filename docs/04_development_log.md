# Development Log

Chronological record of what was built, when, and by whom.

---

## Phase 1 — Initial Setup and Database (2026-04-06)

**Commit:** `c6b979d` — 2026-04-06 13:49:56 +0200

### What was built:
- Project scaffolded from scratch
- Supabase local Docker stack configured (`docker-compose.yml`, `kong.yml`)
- Initial PostgreSQL schema written (`sql/schema_simple.sql`, `sql/setup.sql`)
- ESP32 firmware baseline committed (`firmware/esp32_energy_monitor.ino`, `firmware/platformio.ini`)
- Grid management React app created (`src/`) with:
  - `SensorMap.tsx` — Leaflet map of Lusaka sensor locations
  - `GridAnalytics.tsx` — grid-wide stats panel
  - `EnergyCharts.tsx` — Chart.js time-series
  - `DeviceDetails.tsx` — per-device panel
  - `SensorsContext.tsx` — shared sensor state provider
- Consumer app scaffolded (`consumer-app/`) with:
  - Login page (meter-number auth)
  - Dashboard page
  - Initial components: ConsumptionChart, CostCalculator, HistoricalAnalysis, LiveDataPanel, NotificationsPanel
  - Auth context and auth service
  - Supabase client setup
- ChirpStack HTTP integration configured (`chirpstack/device_profile_esp32_pzem.json`)
- Edge Function: `supabase/functions/ingest-chirpstack/index.ts` — receives LoRa uplinks from ChirpStack
- Data insertion scripts for Lusaka seed data
- Sensor simulator script for development testing
- `.gitignore`, `.vscode/settings.json` configured

### Architecture decisions made:
- Remote Supabase (not local Docker) chosen for production simplicity
- Meter-number login chosen over email auth (matches ZESCO customer ID model)
- ChirpStack as LoRaWAN server (open source, self-hostable)
- Leaflet for maps (lighter than Google Maps, no API key)

---

## Phase 2 — Consumer App + Authentication Fix (2026-04-06 to 2026-04-10)

**Commit:** `a1ccfb3` — 2026-04-10 05:50:07 +0200

### What was built:

**Consumer app enhancements:**
- `DevicePairing.tsx` — pair ESP32 devices to consumer accounts
- `HourlyDataTable.tsx` — tabular hourly readings view
- `HourlyGaugeChart.tsx` — gauge-style hourly chart
- `LiveDataPanelV2.tsx` — redesigned live data panel
- `PersonalizedInsights.tsx` — personalised energy insight cards
- `deviceService.ts` — device management service layer
- Updated `EnergyOverview.tsx` and `LiveDataPanel.tsx`
- CSS overhaul: `components.css`, `dashboard.css`, `device-pairing.css`

**ESP32 firmware updates (`ESP32_FIRMWARE_UPDATES.cpp`):**
- Consumer app integration patch
- API key authentication (`X-API-Key` header enforcement)
- NTP time synchronisation on boot
- Device ID from MAC address
- New local HTTP endpoints for consumer app polling

**Dashboard (`dashboard.html`):**
- Updated to include correct `apikey` header in all Supabase REST calls

**Infrastructure:**
- Pi Zero 2W setup scripts (`pi-zero-setup.sh`, `pi-zero-diagnostics.sh`) for gateway deployment
- SSH automation scripts (`ssh-pi-connect.sh`, `setup-ssh-keys.sh`, `connect-pi.expect`)

### Problems encountered and fixed — see `05_bugs_and_fixes.md` for full detail:
- All Supabase REST calls were missing `apikey` header → silent 401 failures
- Auth service calling wrong endpoint (missing RPC function)
- Energy price endpoint and field name wrong
- Schema mismatches between DB columns and frontend field names
- Missing tables (`daily_aggregates`, `energy_prices`, `notifications_log`)
- Placeholder anon keys in both `.env.local` files

---

## Phase 3 — Grid Analytics and Sensor Map (2026-05-12)

**Session:** 2026-05-12 (architecture audit and debugging session)

### What was built / fixed:

**Architecture audit:**
- Full audit of all API calls, schema, and Edge Functions
- Identified 10+ blockers preventing consumer app from working
- Created `sql/consumer_app_setup.sql` to fix schema mismatches
- Created `supabase/functions/authenticate-consumer/index.ts` Edge Function

**Grid management app (`src/`) additions:**
- `GridAnalytics.tsx` — grid-wide demand forecasting
- `heatUtils.ts` + tests (`__tests__/heatUtils.test.ts`) — heat-map intensity calculations

**Consumer app (`consumer-app/src/`) additions:**
- `GridDashboardPage.tsx` — replaced old DashboardPage
- `GridManagementDashboard.tsx` — combined grid + consumer view
- `UtilityDashboard.tsx` — utility operator analytics
- `RealTimeMetrics.tsx` — live gauges
- `EnhancedSensorMap.tsx` — upgraded sensor map with clustering
- `GridDemandForecast.tsx` — demand forecast chart
- `GridNavigation.tsx` — navigation bar
- `GridNotificationsPanel.tsx` — improved notifications
- `RackMeterDetails.tsx` — detailed per-meter view
- `CSVExport.tsx` — data export

**Services added:**
- `consumer-app/src/services/gridAnalyticsService.ts`
- `consumer-app/src/services/sensorService.ts`
- `consumer-app/src/services/utilityAnalyticsService.ts`
- `consumer-app/src/services/authService.ts` (rewritten with correct endpoint)

**SQL additions:**
- `sql/grid_analytics_tables.sql` — grid analytics extended schema
- `sql/utility_analytics_schema_remote.sql` — utility analytics for Supabase remote
- `sql/lusaka_sensors_seed.sql` — Lusaka area seed data
- `sql/fix_sensor_map_rls.sql` — RLS fix for sensor map public read
- `sql/remote_migration.sql` — migration tailored for remote Supabase
- `sql/device_registry.sql` — device registry helpers
- `setup-esp32-supabase.sql` — ESP32 device registration helpers

---

## Phase 4 — Deployment and Wrap-up (2026-05-15)

**Session:** 2026-05-15 (current)

### What was done:
- Full project documentation compiled into `docs/` folder
- All redundant AI-generated status/guide .md files removed from project root
- Architecture, firmware, schema, bugs, and deployment documented in structured form
- Git history reviewed for version timestamps
- Memory files updated

---

## Key Decisions Timeline

| Date | Decision | Reason |
|------|----------|--------|
| 2026-04-06 | Use remote Supabase, not local Docker | Simpler deployment; no infrastructure to maintain |
| 2026-04-06 | Meter-number login, not email | Matches ZESCO customer model; no email required |
| 2026-04-06 | ChirpStack for LoRaWAN | Open source, matches university lab equipment |
| 2026-04-06 | Leaflet for maps | No API key needed; better for academic/open deployment |
| 2026-04-10 | Separate consumer-app directory | Different auth model and UI requirements from grid app |
| 2026-05-12 | Custom authenticate-consumer Edge Function | Supabase Auth doesn't support meter-number login natively |
| 2026-05-12 | raw_readings VIEW instead of schema change | Avoids breaking existing ingest pipeline; maps field names at query time |
