# Figures and Tables Reference Guide

## LIST OF FIGURES (Page iii)

| # | Figure Title | Chapter | Section | Purpose |
|---|---|---|---|---|
| 1 | System Architecture Overview | 3 | 3.1.1 | Layered system design with all components |
| 2 | LoRaWAN Network Topology for Lusaka Deployment | 3 | 3.2 | Network layout showing gateway and 8 devices |
| 3 | Hardware Integration (ESP32 + PZEM-004T) | 3 | 3.2 | Component soldering and assembly |
| 4 | Raspberry Pi Gateway Configuration | 3 | 3.2 | Gateway hardware setup with LoRaWAN HAT |
| 5 | React Dashboard Map View with 8 Device Locations | 5 | Results | Interactive map showing all Lusaka areas |
| 6 | Energy Charts (24-hour, 7-day, 30-day views) | 5 | Results | Time-series energy consumption visualization |
| 7 | Analytics Dashboard Statistics | 5 | Results | Grid statistics and device breakdown |
| 8 | Device Details Page Layout | 5 | Results | Individual device information display |
| 9 | Data Flow Diagram (Sensors → LoRaWAN → Supabase → Dashboard) | 3 | 3.2 | End-to-end data pipeline |
| 10 | Project Timeline Gantt Chart (12-week Sprint Schedule) | 4 | 4.4 | Development timeline with 3 sprints |

---

## LIST OF TABLES (Page iv)

| # | Table Title | Chapter | Section | Purpose |
|---|---|---|---|---|
| 1 | Comparison of Metering Technologies | 2 | 2.4 | Traditional vs. Cellular vs. LoRaWAN comparison |
| 2 | Hardware Components Specification | 3 | 3.2 | Detailed specs: ESP32, PZEM-004T, Raspberry Pi, HAT, etc. |
| 3 | Eight Lusaka Residential Areas with Coordinates | 1 | 1.5 | Device locations with real GPS coordinates |
| 4 | Risk Assessment and Mitigation Strategies | 4 | 4.2 | Risk identification and mitigation plans |
| 5 | Project Cost Breakdown (Hardware + Software + Utilities) | 4 | 4.3 | Budget: 7,574 ZMW total |
| 6 | Development Timeline (3-Sprint Schedule) | 4 | 4.4 | Sprint 1-3 with weeks 1-12 |
| 7 | Effort Estimation (Hours per Task) | 4 | 4.3 | 370 total hours breakdown by task |
| 8 | System Performance Metrics | 5 | Results | Accuracy, reliability, latency measurements |
| 9 | Technology Stack by Layer | 3 | 3.1.1 | Hardware, Network, Backend, Frontend technologies |
| 10 | Data Transmission Statistics | 5 | Results | 15-min intervals, frequency, parameters sent |

---

## CHAPTER-BY-CHAPTER TABLE PLACEMENT

### Chapter 1: Introduction
- **Table 3**: Eight Lusaka Residential Areas with Coordinates (Section 1.5)
  - Shows the 8 deployment locations with precise GPS coordinates
  - Ties geographical scope to actual implementation

### Chapter 2: Literature Review
- **Table 1**: Comparison of Metering Technologies (Section 2.4)
  - Compares Traditional, Cellular, and LoRaWAN approaches
  - Justifies selection of LoRaWAN for this project

### Chapter 3: Research Methodology
- **Table 9**: Technology Stack by Layer (Section 3.1.1)
  - System Architecture Overview with 8 layers
  - Shows all components and their purposes
- **Table 2**: Hardware Components Specification (Section 3.2)
  - Detailed technical specifications
  - 8 core components with specs and quantities

### Chapter 4: Project Management
- **Table 4**: Risk Assessment and Mitigation (Section 4.2)
  - 5 key risks with impact, likelihood, mitigation
- **Table 5**: Project Cost Breakdown (Section 4.3)
  - Hardware subtotal: 5,824 ZMW
  - Software/Cloud: 1,000 ZMW
  - Total: 7,574 ZMW
- **Table 7**: Effort Estimation (Section 4.3)
  - 370 total hours across 7 tasks
- **Table 6**: Development Timeline (Section 4.4)
  - 3 sprints across 12 weeks

### Chapter 5: Conclusion & Results
- **Table 8**: System Performance Metrics
  - Voltage accuracy: ±0.5%
  - Current accuracy: ±1%
  - Communication reliability: >99%
  - Latency: <2 seconds
- **Table 10**: Data Transmission Statistics
  - 15-minute intervals (configurable)
  - 8 devices × 4 parameters per reading
  - Real-time transmission to Supabase

---

## FIGURE PLACEMENT GUIDE

### Chapter 3: Research Methodology (Figures 1-4, 9)
These figures show the technical implementation:
- **Figure 1**: System Architecture Overview (Layered design)
- **Figure 2**: LoRaWAN Network Topology (Coverage map)
- **Figure 3**: Hardware Integration (Component photos)
- **Figure 4**: Gateway Configuration (Raspberry Pi setup)
- **Figure 9**: Data Flow Diagram (Pipeline visualization)

### Chapter 4: Project Management (Figure 10)
- **Figure 10**: Project Timeline Gantt Chart
  - Shows 12-week schedule with 3 sprints
  - Visual timeline for development phases

### Chapter 5: Results & Implementation (Figures 5-8)
These figures showcase the final dashboard:
- **Figure 5**: React Dashboard Map View
  - Shows all 8 devices on interactive Leaflet map
  - Color-coded status indicators
- **Figure 6**: Energy Charts
  - 24-hour hourly trends
  - 7-day and 30-day daily totals
- **Figure 7**: Analytics Dashboard Statistics
  - Device breakdown
  - Grid statistics
  - Aggregated parameters
- **Figure 8**: Device Details Page
  - Individual device information
  - Real-time parameters
  - Status indicators

---

## DOCUMENT INTEGRATION NOTES

✅ **All tables are referenced by number in text**
- Example: "See Table 3 for device locations"
- Example: "As shown in Table 9, the technology stack..."

✅ **All figures are placed near relevant discussion**
- Hardware tables appear in methodology chapter
- Dashboard figures appear in results section
- Timeline figure appears in project management

✅ **Cross-references are explicit**
- Prevents reader confusion
- Maintains academic document structure
- Follows professional technical writing standards

✅ **Table of Contents updated**
- All chapters with tables/figures listed
- Page numbers ready for final formatting

---

## FORMATTING RECOMMENDATIONS

**For Print/PDF:**
1. Place Table of Contents on page ii
2. Place List of Figures on page iii
3. Place List of Tables on page iv
4. Start Chapter 1 on page 1
5. Insert figures at top or bottom of relevant pages
6. Insert tables immediately after first reference in text

**For Digital:**
1. Make figures and tables clickable links in TOC
2. Use figure/table captions with numbers for easy reference
3. Embed all figures as high-resolution images (300 DPI)
4. Use markdown table formatting for digital display

---

## SUMMARY

- **Total Figures**: 10 (covering architecture, hardware, network, timeline, dashboard)
- **Total Tables**: 10 (covering comparison, specs, coordinates, risks, budget, timeline, effort, performance, stack, transmission)
- **Comprehensive Coverage**: All major topics have supporting visual/tabular data
- **Professional Structure**: Organized by chapter with clear cross-references
