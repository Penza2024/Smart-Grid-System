# Implementation Roadmap
## Complete Energy Monitoring System - Phase 2 Expansion

**Project:** Whole-House Single-Phase AC Energy Monitoring System  
**Status:** Building on Existing Infrastructure  
**Date:** March 27, 2026  
**Version:** 2.0

---

## EXECUTIVE SUMMARY

Your Smart Grid System is being extended from a **data visualization platform** to a **complete IoT monitoring solution** with hardware, wireless connectivity, and real-time data ingestion.

### What You Have (Phase 1 - Complete)
✅ React + Vite frontend with Leaflet map  
✅ Supabase PostgreSQL backend with RLS  
✅ 8 Lusaka neighborhoods configured  
✅ 5,376+ test readings with realistic patterns  
✅ Energy consumption charts (24h/7d/30d)  
✅ Device management & analytics dashboard  

### What You're Adding (Phase 2 - This Spec)
🔧 **Hardware Layer:** ESP32 Heltec V4 + PZEM-004T  
📡 **Wireless Layer:** LoRaWAN via ChirpStack  
🔌 **Data Ingestion:** Supabase Edge Functions  
💰 **Energy Pricing:** External API integration  
🔔 **Notifications:** Real-time alerts  
📊 **Analytics:** Daily/monthly aggregates  
📥 **Export:** CSV download functionality  

---

## DELIVERABLES

### 1. Technical Specification Document
**File:** `TECHNICAL_SPECIFICATION.md`

Complete technical specification covering:
- Hardware architecture & wiring diagrams
- ESP32 firmware design
- LoRaWAN configuration
- ChirpStack setup
- Supabase backend extensions
- Frontend enhancements
- Deployment guide
- Monitoring & maintenance

**Status:** ✅ Complete (10,000+ words)

### 2. ESP32 Firmware
**File:** `firmware/esp32_energy_monitor.ino`

Production-ready firmware featuring:
- PZEM-004T UART communication (Modbus RTU)
- LoRaWAN Class A OTAA join
- Cayenne LPP payload encoding
- OLED display with live readings
- Adaptive uplink (60s or on >5% change)
- Error recovery & watchdog
- OTA update support

**Status:** ✅ Complete (500+ lines, well-commented)

### 3. Build Configuration
**File:** `firmware/platformio.ini`

PlatformIO configuration for:
- ESP32 Heltec V4 board
- Required libraries (LoRaWan_APP, U8g2)
- Build flags & optimization
- Serial monitoring

**Status:** ✅ Complete

### 4. ChirpStack Device Profile
**File:** `chirpstack/device_profile_esp32_pzem.json`

Complete device profile with:
- EU868 region configuration
- Cayenne LPP payload decoder
- Measurement value definitions
- OTAA support

**Status:** ✅ Complete

### 5. Database Schema Extensions
**File:** `sql/energy_monitoring_extensions.sql`

SQL migration script with:
- `energy_prices` table (hourly updates)
- `daily_aggregates` table (performance optimization)
- `notifications_log` table (real-time alerts)
- RPC functions for aggregation & export
- Automatic triggers for daily calculations
- RLS policies for security
- Views for common queries

**Status:** ✅ Complete (400+ lines)

### 6. Supabase Edge Functions

**Function 1: ChirpStack Webhook Receiver**
**File:** `supabase/functions/ingest-chirpstack/index.ts`

Processes ChirpStack uplinks:
- Validates device credentials
- Decodes Cayenne LPP payload
- Inserts readings into PostgreSQL
- Triggers alert generation
- Handles errors gracefully

**Status:** ✅ Complete (150+ lines)

**Function 2: Energy Price Fetcher**
**File:** `supabase/functions/fetch-energy-prices/index.ts`

Hourly price updates:
- Fetches from external API (placeholder)
- Stores in `energy_prices` table
- Fallback to default rate
- Runs via Cron job

**Status:** ✅ Complete (100+ lines)

### 7. Frontend Components

**CSV Export Component**
**File:** `src/components/CSVExport.tsx`

Features:
- Export last 30/90/365 days
- Direct Supabase RPC query
- Automatic file download
- Proper CSV formatting

**Status:** ✅ Complete (50+ lines)

**Notifications Panel**
**File:** `src/components/NotificationsPanel.tsx`

Features:
- Real-time notification display
- Supabase Realtime subscription
- Alert type filtering
- Timestamp display

**Status:** ✅ Complete (50+ lines)

**Energy Price Display**
**File:** `src/components/EnergyCharts.tsx` (enhancement)

Features:
- Current energy rate display
- Automatic hourly updates
- Cost calculation integration

**Status:** ✅ Complete (30+ lines)

### 8. Setup & Implementation Guides

**Complete Setup Guide**
**File:** `SETUP_GUIDE_COMPLETE.md`

Step-by-step instructions for:
- Phase 1: Hardware Assembly (30 min)
- Phase 2: Firmware Flashing (20 min)
- Phase 3: ChirpStack Setup (45 min)
- Phase 4: Supabase Configuration (30 min)
- Phase 5: Frontend Enhancements (20 min)
- Phase 6: Testing & Verification (30 min)
- Phase 7: Production Deployment (30 min)

**Total Time:** 2.5-3 hours

**Status:** ✅ Complete (500+ lines)

**Implementation Roadmap**
**File:** `IMPLEMENTATION_ROADMAP.md` (this document)

High-level overview and timeline.

**Status:** ✅ Complete

---

## ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────┐
│                    HARDWARE LAYER                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Main Supply (230V/50Hz)                              │   │
│  │  ├─ CT Clamp (PZEM-004T)                             │   │
│  │  └─ Voltage Terminals (PZEM-004T)                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                    │                                         │
│         ┌──────────▼──────────┐                              │
│         │   PZEM-004T v3.0    │                              │
│         │  (Energy Sensor)    │                              │
│         │  Modbus RTU UART    │                              │
│         └──────────┬──────────┘                              │
│                    │                                         │
└────────────────────┼─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  MICROCONTROLLER LAYER                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ESP32 Heltec V4                                      │   │
│  │  ├─ UART2: PZEM-004T communication                   │   │
│  │  ├─ LoRa: SX1276/SX1278 (built-in)                   │   │
│  │  ├─ OLED: I2C display (live readings)                │   │
│  │  └─ Watchdog: Crash recovery                         │   │
│  └──────────────────────────────────────────────────────┘   │
│                    │                                         │
└────────────────────┼─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  WIRELESS LAYER                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ LoRaWAN Class A OTAA                                 │   │
│  │  ├─ Frequency: EU868 (868-926 MHz configurable)      │   │
│  │  ├─ Payload: Cayenne LPP (~20 bytes)                 │   │
│  │  ├─ Uplink: Every 60s or on >5% change              │   │
│  │  └─ Airtime: ~50ms (excellent duty cycle)            │   │
│  └──────────────────────────────────────────────────────┘   │
│                    │                                         │
└────────────────────┼─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  GATEWAY LAYER                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Raspberry Pi 4/5 + LoRa Hat (RAK2287/Dragino LPS8)   │   │
│  │  ├─ ChirpStack Network Server                        │   │
│  │  ├─ ChirpStack Application Server                    │   │
│  │  ├─ ChirpStack Join Server                           │   │
│  │  └─ MQTT Broker                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                    │                                         │
└────────────────────┼─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  BACKEND LAYER                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Supabase Cloud                                       │   │
│  │  ├─ PostgreSQL Database                              │   │
│  │  │  ├─ readings (raw sensor data)                    │   │
│  │  │  ├─ daily_aggregates (performance)                │   │
│  │  │  ├─ energy_prices (hourly updates)                │   │
│  │  │  ├─ notifications_log (alerts)                    │   │
│  │  │  └─ devices, users, alerts (existing)             │   │
│  │  │                                                    │   │
│  │  ├─ Edge Functions                                   │   │
│  │  │  ├─ ingest-chirpstack (webhook receiver)          │   │
│  │  │  └─ fetch-energy-prices (hourly cron)             │   │
│  │  │                                                    │   │
│  │  ├─ RLS Policies (row-level security)                │   │
│  │  ├─ RPC Functions (aggregation, export)              │   │
│  │  └─ Realtime Subscriptions (notifications)           │   │
│  └──────────────────────────────────────────────────────┘   │
│                    │                                         │
└────────────────────┼─────────────────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  FRONTEND LAYER                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ React + Vite Dashboard                               │   │
│  │  ├─ Live Map (Leaflet with sensor markers)           │   │
│  │  ├─ Energy Charts (24h/7d/30d consumption)           │   │
│  │  ├─ Device Details (drill-down analytics)            │   │
│  │  ├─ CSV Export (30/90/365 days)                      │   │
│  │  ├─ Notifications Panel (real-time alerts)           │   │
│  │  ├─ Energy Price Display (current rate)              │   │
│  │  └─ Grid Analytics (system-wide statistics)          │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## IMPLEMENTATION TIMELINE

### Week 1: Planning & Procurement
- [ ] Review technical specification
- [ ] Procure hardware components
- [ ] Set up development environment
- [ ] Create ChirpStack test instance

**Deliverables:** BOM verified, hardware ordered

### Week 2: Hardware & Firmware
- [ ] Assemble ESP32 + PZEM-004T
- [ ] Test PZEM communication
- [ ] Flash firmware to ESP32
- [ ] Verify OLED display
- [ ] Test LoRaWAN join

**Deliverables:** Working hardware, firmware running

### Week 3: ChirpStack & Integration
- [ ] Install ChirpStack on Raspberry Pi
- [ ] Create device profile
- [ ] Create application & device
- [ ] Configure HTTP integration
- [ ] Test webhook delivery

**Deliverables:** ChirpStack operational, webhooks working

### Week 4: Backend & Database
- [ ] Run SQL migration scripts
- [ ] Deploy Edge Functions
- [ ] Set up Cron jobs
- [ ] Test data ingestion
- [ ] Verify aggregation triggers

**Deliverables:** Backend fully operational, data flowing

### Week 5: Frontend & Features
- [ ] Add CSV export component
- [ ] Add notifications panel
- [ ] Add energy price display
- [ ] Integrate with existing dashboard
- [ ] Test all features

**Deliverables:** Frontend complete, all features working

### Week 6: Testing & Optimization
- [ ] End-to-end testing
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Documentation review
- [ ] User acceptance testing

**Deliverables:** System tested, optimized, documented

### Week 7: Production Deployment
- [ ] Deploy to production
- [ ] Configure monitoring
- [ ] Set up backups
- [ ] Train users
- [ ] Go live

**Deliverables:** System live, monitoring active

---

## KEY METRICS & TARGETS

### Performance Targets
| Metric | Target | Status |
|--------|--------|--------|
| LoRaWAN Uplink Success | >95% | Design |
| Data Latency | <5 min | Design |
| Dashboard Load Time | <2s | Design |
| API Response Time | <500ms | Design |
| Database Query Time | <100ms | Design |

### Reliability Targets
| Metric | Target | Status |
|--------|--------|--------|
| System Uptime | >99.5% | Design |
| Data Retention | 1 year | Design |
| Backup Frequency | Daily | Design |
| Recovery Time | <1 hour | Design |

### Scalability Targets
| Metric | Target | Status |
|--------|--------|--------|
| Devices Supported | 100+ | Design |
| Readings/Day | 144,000+ | Design |
| Database Size | <100GB/year | Design |
| Concurrent Users | 50+ | Design |

---

## RISK MITIGATION

### Technical Risks

**Risk:** LoRaWAN coverage gaps
- **Mitigation:** Site survey before deployment, fallback to WiFi
- **Contingency:** Deploy additional gateways

**Risk:** PZEM-004T communication errors
- **Mitigation:** Implement CRC validation, retry logic
- **Contingency:** Add error recovery, watchdog timer

**Risk:** Database performance degradation
- **Mitigation:** Partition by month, create indexes
- **Contingency:** Archive old data, optimize queries

### Operational Risks

**Risk:** Firmware bugs in production
- **Mitigation:** Extensive testing, staged rollout
- **Contingency:** OTA update capability, rollback plan

**Risk:** Data loss
- **Mitigation:** Daily backups, replication
- **Contingency:** Restore from backup, manual recovery

**Risk:** Security breach
- **Mitigation:** RLS policies, API key rotation
- **Contingency:** Incident response plan, audit logs

---

## SUCCESS CRITERIA

### Phase 1 (Existing) - ✅ Complete
- [x] React dashboard deployed
- [x] Supabase backend operational
- [x] 8 neighborhoods configured
- [x] 5,376+ test readings
- [x] Charts and analytics working

### Phase 2 (This Spec) - In Progress
- [ ] Hardware assembled and tested
- [ ] Firmware flashed and running
- [ ] ChirpStack operational
- [ ] Data flowing to Supabase
- [ ] Frontend features complete
- [ ] System tested end-to-end
- [ ] Documentation complete
- [ ] Ready for production

### Phase 3 (Future) - Planned
- [ ] Production deployment
- [ ] Real LoRaWAN devices
- [ ] Live energy price API
- [ ] Mobile app integration
- [ ] Advanced analytics
- [ ] Predictive maintenance

---

## BUDGET ESTIMATE

### Hardware
- ESP32 Heltec V4: $25-35
- PZEM-004T v3.0: $30-40
- Raspberry Pi 4/5: $50-80
- LoRa Hat (RAK2287): $80-120
- Antenna & Cables: $20-30
- Enclosure & Misc: $30-50

**Total Hardware:** $235-355

### Cloud Services (Monthly)
- Supabase (Pro): $25/month
- ChirpStack Hosting: $50-100/month (or self-hosted)
- Domain & SSL: $10-20/month

**Total Cloud:** $85-145/month

### Development Time
- Hardware Assembly: 2 hours
- Firmware Development: 8 hours
- ChirpStack Setup: 4 hours
- Backend Development: 6 hours
- Frontend Development: 4 hours
- Testing & Deployment: 4 hours

**Total Development:** 28 hours (~$1,400-2,800 at $50-100/hour)

---

## NEXT STEPS

1. **Review:** Share this roadmap with stakeholders
2. **Approve:** Get sign-off on timeline and budget
3. **Procure:** Order hardware components
4. **Setup:** Prepare development environment
5. **Execute:** Follow implementation timeline
6. **Monitor:** Track progress against milestones
7. **Deploy:** Go live with production system

---

## SUPPORT & RESOURCES

### Documentation
- Technical Specification: `TECHNICAL_SPECIFICATION.md`
- Setup Guide: `SETUP_GUIDE_COMPLETE.md`
- This Roadmap: `IMPLEMENTATION_ROADMAP.md`

### Code Files
- Firmware: `firmware/esp32_energy_monitor.ino`
- Device Profile: `chirpstack/device_profile_esp32_pzem.json`
- Database Schema: `sql/energy_monitoring_extensions.sql`
- Edge Functions: `supabase/functions/*/index.ts`
- Frontend Components: `src/components/*.tsx`

### External Resources
- ESP32 Heltec V4: https://github.com/HelTecAutomation/Heltec_ESP32
- PZEM-004T: https://github.com/mandulaj/PZEM-004T-v30
- ChirpStack: https://www.chirpstack.io/
- Supabase: https://supabase.com/docs
- LoRaWAN: https://lora-alliance.org/

---

**Document Version:** 1.0  
**Last Updated:** March 27, 2026  
**Status:** Ready for Implementation  
**Next Review:** After Phase 1 completion
