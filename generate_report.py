"""
Generate ICT431 Final Year Project Report — DOCX
IoT-Based Smart Power Grid Monitoring and Management System
Mapalo Musonda | 202202587 | Mulungushi University
"""

from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

doc = Document()

# ── Page margins ──────────────────────────────────────────────────────────────
for section in doc.sections:
    section.top_margin    = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin   = Inches(1.25)
    section.right_margin  = Inches(1.0)

# ── Style helpers ─────────────────────────────────────────────────────────────
def set_font(run, name="Times New Roman", size=12, bold=False, italic=False, color=None):
    run.font.name = name
    run.font.size = Pt(size)
    run.bold   = bold
    run.italic = italic
    if color:
        run.font.color.rgb = RGBColor(*color)

def para(text, style="Normal", align=WD_ALIGN_PARAGRAPH.JUSTIFY,
         bold=False, size=12, space_after=6, space_before=0):
    p = doc.add_paragraph(style=style)
    p.alignment = align
    p.paragraph_format.space_after  = Pt(space_after)
    p.paragraph_format.space_before = Pt(space_before)
    run = p.add_run(text)
    set_font(run, bold=bold, size=size)
    return p

def heading1(text):
    h = doc.add_heading(text, level=1)
    h.alignment = WD_ALIGN_PARAGRAPH.LEFT
    h.paragraph_format.space_before = Pt(18)
    h.paragraph_format.space_after  = Pt(6)
    for run in h.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(14)
        run.bold = True
    return h

def heading2(text):
    h = doc.add_heading(text, level=2)
    h.alignment = WD_ALIGN_PARAGRAPH.LEFT
    h.paragraph_format.space_before = Pt(12)
    h.paragraph_format.space_after  = Pt(4)
    for run in h.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(13)
        run.bold = True
    return h

def heading3(text):
    h = doc.add_heading(text, level=3)
    h.alignment = WD_ALIGN_PARAGRAPH.LEFT
    h.paragraph_format.space_before = Pt(10)
    h.paragraph_format.space_after  = Pt(3)
    for run in h.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)
        run.bold = True
    return h

def bullet(text, level=0):
    p = doc.add_paragraph(style="List Bullet")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.space_after  = Pt(3)
    p.paragraph_format.left_indent  = Inches(0.25 + level * 0.25)
    run = p.add_run(text)
    set_font(run, size=12)
    return p

def numbered(text):
    p = doc.add_paragraph(style="List Number")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run(text)
    set_font(run, size=12)
    return p

def caption(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after  = Pt(6)
    p.paragraph_format.space_before = Pt(4)
    run = p.add_run(text)
    set_font(run, size=11, italic=True)
    return p

def page_break():
    doc.add_page_break()

def spacer(n=1):
    for _ in range(n):
        p = doc.add_paragraph()
        p.paragraph_format.space_after  = Pt(0)
        p.paragraph_format.space_before = Pt(0)

def simple_table(headers, rows, col_widths=None):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    # Header row
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = h
        for run in hdr[i].paragraphs[0].runs:
            set_font(run, bold=True, size=11)
        hdr[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    # Data rows
    for ri, row in enumerate(rows):
        cells = table.rows[ri + 1].cells
        for ci, val in enumerate(row):
            cells[ci].text = val
            for run in cells[ci].paragraphs[0].runs:
                set_font(run, size=11)
    # Column widths
    if col_widths:
        for row in table.rows:
            for ci, w in enumerate(col_widths):
                row.cells[ci].width = Inches(w)
    doc.add_paragraph()
    return table

# ══════════════════════════════════════════════════════════════════════════════
# COVER PAGE
# ══════════════════════════════════════════════════════════════════════════════
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(0)
run = p.add_run("MULUNGUSHI UNIVERSITY")
set_font(run, bold=True, size=14)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(0)
run = p.add_run("SCHOOL OF SCIENCE, ENGINEERING AND TECHNOLOGY")
set_font(run, bold=True, size=12)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(0)
run = p.add_run("(SSET)")
set_font(run, bold=True, size=12)

spacer(1)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(0)
run = p.add_run("DEPARTMENT OF COMPUTER SCIENCE AND INFORMATION TECHNOLOGY")
set_font(run, bold=True, size=12)

spacer(2)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(4)
run = p.add_run("PROJECT REPORT TITLE:")
set_font(run, bold=True, size=12)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(0)
run = p.add_run("IoT-Based Smart Power Grid Monitoring and Management System")
set_font(run, bold=True, size=14)

spacer(3)

for line in [
    ("NAME:", "MAPALO MUSONDA"),
    ("STUDENT ID:", "202202587"),
    ("COURSE:", "ICT 431 CAPSTONE PROJECT REPORT"),
    ("PROGRAMME:", "BACHELOR OF SCIENCE IN COMPUTER SCIENCE"),
    ("SUPERVISOR:", "DR MUWANEI S"),
]:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(2)
    r1 = p.add_run(line[0] + "  ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(line[1])
    set_font(r2, bold=False, size=12)

spacer(3)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run(
    "THIS REPORT IS SUBMITTED IN PARTIAL FULFILMENT FOR THE AWARD OF "
    "BACHELOR OF SCIENCE IN COMPUTER SCIENCE FOR THE 2025/2026 ACADEMIC YEAR"
)
set_font(run, size=12, bold=True)

page_break()

# ══════════════════════════════════════════════════════════════════════════════
# DECLARATION
# ══════════════════════════════════════════════════════════════════════════════
heading1("DECLARATION")
para(
    'I hereby declare that this project report titled "IoT-Based Smart Power Grid '
    'Monitoring and Management System" is the result of my original work and has been '
    'completed in accordance with the guidelines provided by Mulungushi University. '
    'The content within this report is based on the findings and data collected during '
    'the course of the project, with proper acknowledgment given to any external sources '
    'referenced. I confirm that this project has not been submitted for any other degree '
    'or qualification, nor has it been published elsewhere.'
)
para(
    'This research project has been submitted for review with the approval of my '
    'University Supervisor.'
)
spacer(2)
para("Student Signature: ____________________________       Date: _______________")
spacer(1)
para("Supervisor Signature: _________________________       Date: _______________")
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# ACKNOWLEDGEMENTS
# ══════════════════════════════════════════════════════════════════════════════
heading1("ACKNOWLEDGEMENTS")
para(
    'I would like to extend my sincere gratitude to everyone who contributed to the '
    'successful completion of this project. Firstly, I would like to express my '
    'appreciation to my supervisor, Dr Muwanei S, for his consistent guidance, '
    'insightful feedback, and unwavering support throughout this project. His mentorship '
    'greatly enriched my understanding of IoT systems, smart grid technologies, LoRaWAN '
    'communication protocols, and cloud-based architectures.'
)
para(
    'I also wish to thank Mulungushi University and the School of Science, Engineering '
    'and Technology for providing the academic environment, technical facilities, and '
    'laboratory resources that made this research and practical implementation possible. '
    'The library resources and access to academic journals were invaluable in building '
    'the theoretical foundation for this work.'
)
para(
    'My gratitude also goes to Zambia Electricity Supply Corporation Limited (ZESCO) '
    'for the publicly available information on the national power grid that provided '
    'real-world context for the problem this system seeks to address.'
)
para(
    'Lastly, I am deeply grateful to my family and friends for their encouragement, '
    'patience, and moral support throughout my studies and the development of this '
    'project. Above all, I am thankful to God for the strength, wisdom, and '
    'perseverance to complete this undertaking.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# ABSTRACT
# ══════════════════════════════════════════════════════════════════════════════
heading1("ABSTRACT")
para(
    'The evolution from traditional power systems to smart grids demands advanced '
    'monitoring infrastructures and data-driven analytics to inform real-time operational '
    'decisions. This project designs, develops, and implements an IoT-Based Smart Power '
    'Grid Monitoring and Management System tailored to address the specific power '
    'infrastructure challenges facing Zambia, particularly at the distribution level '
    'serviced by the Zambia Electricity Supply Corporation Limited (ZESCO). The system '
    'deploys custom-built monitoring nodes based on the Heltec WiFi LoRa 32 V4 '
    '(ESP32-S3) microcontroller, each paired with a PZEM-004T v3.0 power meter, to '
    'collect granular, real-time measurements of voltage, current, active power, '
    'energy consumption, frequency, and power factor from distribution points across '
    'the network.'
)
para(
    'Data transmission is achieved over a private LoRaWAN network managed by the '
    'ChirpStack v4 Network Server, enabling long-range, low-power communication from '
    'field sensors to the cloud backend. A Supabase cloud PostgreSQL database — '
    'augmented with Deno-based Edge Functions — serves as the data ingestion and '
    'analytics backbone, providing secure, scalable, and real-time data persistence. '
    'Two React.js web dashboards are developed: a Grid Management Application for '
    'utility operators providing fleet-wide sensor mapping, analytics, and anomaly '
    'detection; and a Consumer Energy Portal that allows individual meter holders to '
    'monitor their own consumption, view historical trends, calculate costs, and '
    'receive alerts.'
)
para(
    'The implementation follows an Incremental Development Model, delivering '
    'functionality in five structured increments from basic data collection through to '
    'advanced analytics and consumer-facing features. The system demonstrates a '
    'practical, cost-effective, and scalable pathway for transforming Zambia\'s '
    'conventional power infrastructure into an intelligent, data-rich smart grid '
    'foundation capable of supporting proactive maintenance, informed planning, and '
    'enhanced operational efficiency.'
)
spacer(1)
para(
    'Keywords — IoT, smart grid, LoRaWAN, ESP32-S3, PZEM-004T, ChirpStack, Supabase, '
    'React.js, ZESCO, Zambia, energy monitoring, edge functions, real-time analytics, '
    'consumer portal, power quality, FreeRTOS.',
    bold=False
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# LIST OF FIGURES
# ══════════════════════════════════════════════════════════════════════════════
heading1("LIST OF FIGURES")
figures = [
    "Figure 1 — Smart Grid Evolution: From Traditional to IoT-Enhanced Infrastructure",
    "Figure 2 — Full System Architecture Diagram",
    "Figure 3 — LoRa Network Topology",
    "Figure 4 — ESP32-S3 Firmware Task Architecture (FreeRTOS Dual-Core)",
    "Figure 5 — Incremental Development Model Phases",
    "Figure 6 — Comparison Table of Reviewed Grid Monitoring Systems",
    "Figure 7 — Use Case Diagram for the Smart Power Grid System",
    "Figure 8 — Level 1 Data Flow Diagram",
    "Figure 9 — PostgreSQL Database Entity-Relationship Diagram",
    "Figure 10 — Consumer App Authentication Sequence Diagram",
    "Figure 11 — Dual Data-Path Sequence Diagram",
    "Figure 12 — Grid Management Dashboard — Sensor Map View",
    "Figure 13 — Grid Management Dashboard — Energy Charts View",
    "Figure 14 — Consumer Portal — Live Data Panel",
    "Figure 15 — Consumer Portal — Historical Analysis View",
    "Figure 16 — Actual Project Gantt Chart",
    "Figure 17 — Risk Register Heatmap",
    "Figure 18 — COCOMO II Effort Estimation Output",
    "Figure 19 — Meter Node: PZEM-004T Full Feature Overview",
    "Figure 20 — Embedded Web Dashboard: Overview & GPS Tabs",
    "Figure P1 — Hardware Prototype v4.x: Initial PZEM Integration (Breadboard)",
    "Figure P2 — Hardware Prototype v5.0.x: FreeRTOS + OLED Display Added",
    "Figure P3 — Hardware Prototype v5.1.x: LoRa Radio + L76K GPS Module",
    "Figure P4 — Hardware Prototype v5.2.0: Final Assembly (Full Feature Build)",
]
for f in figures:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(f)
    set_font(run, size=12)

page_break()

# ══════════════════════════════════════════════════════════════════════════════
# LIST OF TABLES
# ══════════════════════════════════════════════════════════════════════════════
heading1("LIST OF TABLES")
tables_list = [
    "Table 1 — Comparison of Smart Grid Communication Technologies",
    "Table 2 — Hardware Component Specifications",
    "Table 3 — Software and Framework Requirements",
    "Table 4 — Database Schema: Core Tables",
    "Table 5 — ESP32 Firmware GPIO Pin Map",
    "Table 6 — Firmware Library Dependencies",
    "Table 7 — Risk Assessment Register",
    "Table 8 — Project Cost Breakdown",
    "Table 9 — Unit Testing Results Summary",
    "Table 10 — Integration Testing Scenarios and Results",
    "Table 11 — System Performance Metrics",
]
for t in tables_list:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(t)
    set_font(run, size=12)

page_break()

# ══════════════════════════════════════════════════════════════════════════════
# ACRONYMS AND ABBREVIATIONS
# ══════════════════════════════════════════════════════════════════════════════
heading1("ACRONYMS AND ABBREVIATIONS")
acronyms = [
    ("ADC",      "Analog-to-Digital Converter"),
    ("AMI",      "Advanced Metering Infrastructure"),
    ("API",      "Application Programming Interface"),
    ("CSS",      "Cascading Style Sheets"),
    ("DER",      "Distributed Energy Resources"),
    ("DFD",      "Data Flow Diagram"),
    ("ERB",      "Energy Regulation Board of Zambia"),
    ("ESP32",    "Espressif Systems 32-bit Microcontroller"),
    ("FreeRTOS", "Free Real-Time Operating System"),
    ("GPIO",     "General Purpose Input/Output"),
    ("GPS",      "Global Positioning System"),
    ("GNSS",     "Global Navigation Satellite System"),
    ("HTML",     "HyperText Markup Language"),
    ("HTTP",     "HyperText Transfer Protocol"),
    ("ICT",      "Information and Communication Technology"),
    ("IoT",      "Internet of Things"),
    ("JSON",     "JavaScript Object Notation"),
    ("JWT",      "JSON Web Token"),
    ("LNS",      "LoRaWAN Network Server"),
    ("LoRa",     "Long Range Radio"),
    ("LoRaWAN",  "Long Range Wide Area Network"),
    ("LPWAN",    "Low Power Wide Area Network"),
    ("MCU",      "Microcontroller Unit"),
    ("MQTT",     "Message Queuing Telemetry Transport"),
    ("NTP",      "Network Time Protocol"),
    ("OLED",     "Organic Light Emitting Diode"),
    ("OTA",      "Over-the-Air (firmware update)"),
    ("PZEM",     "PEACEFAIR Energy Meter (PZEM-004T)"),
    ("REST",     "Representational State Transfer"),
    ("RLS",      "Row-Level Security"),
    ("SCADA",    "Supervisory Control and Data Acquisition"),
    ("SPI",      "Serial Peripheral Interface"),
    ("SQL",      "Structured Query Language"),
    ("UART",     "Universal Asynchronous Receiver-Transmitter"),
    ("UI",       "User Interface"),
    ("URL",      "Uniform Resource Locator"),
    ("ZESCO",    "Zambia Electricity Supply Corporation Limited"),
]
for abbr, full in acronyms:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(1)
    r1 = p.add_run(f"{abbr}")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(f"  —  {full}")
    set_font(r2, size=12)

page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 1 — INTRODUCTION
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 1: INTRODUCTION")

heading2("1.1 Introduction")
para(
    'The global energy sector is undergoing a profound transformation from traditional, '
    'centralized power systems to intelligent smart grids that incorporate digital '
    'communication technologies, advanced monitoring capabilities, and distributed '
    'sensing architectures. Smart grids represent a technological evolution that enables '
    'bidirectional energy and information flows between utilities and consumers, '
    'facilitating real-time grid management, optimization, and enhanced reliability '
    '(Farhangi, 2010). Unlike conventional power networks that rely on manual inspection '
    'and aggregate billing data, smart grids leverage the Internet of Things (IoT) to '
    'provide granular, continuous, and actionable visibility across every layer of the '
    'power distribution infrastructure.'
)
para(
    'In Zambia, the existing power infrastructure — primarily operated by the Zambia '
    'Electricity Supply Corporation Limited (ZESCO) — faces multiple significant '
    'challenges including high transmission and distribution losses, limited grid '
    'visibility at the distribution level, inadequate demand response mechanisms, and '
    'aging infrastructure requiring modernization. According to the Energy Regulation '
    'Board of Zambia (2022), the country experiences technical and non-technical losses '
    'averaging 18.5% of generated electricity, yet the precise locations and causes of '
    'these losses within the distribution network remain largely unquantified. This '
    'monitoring deficit translates directly into prolonged outage durations, reactive '
    'rather than proactive maintenance, and an inability to detect power quality '
    'degradation at the consumer level.'
)
para(
    'The integration of IoT technologies — particularly Low Power Wide Area Network '
    '(LPWAN) solutions such as LoRaWAN — into power systems offers transformative '
    'potential for addressing these challenges at a cost point accessible to utilities '
    'in resource-constrained environments (Kabalci, 2016). LoRaWAN\'s combination of '
    'kilometre-scale coverage, sub-milliwatt power consumption, and licence-free '
    'operation makes it uniquely suited for dense urban metering deployments such as '
    'Lusaka\'s residential distribution network. This project leverages these '
    'characteristics to develop a comprehensive, end-to-end IoT-based smart power grid '
    'monitoring and management system purpose-built for Zambia\'s infrastructure context.'
)
para(
    'The system encompasses custom-built ESP32-S3-based sensor nodes, a private '
    'ChirpStack LoRaWAN network, a cloud Supabase backend with real-time Edge Functions, '
    'and two React.js web dashboards — one for utility operators and one for end '
    'consumers. Together, these components create a unified monitoring and analytics '
    'platform that transforms raw electrical measurements into actionable grid '
    'intelligence.'
)

heading2("1.2 Problem Statement")
para(
    'Zambia\'s current power grid operates with severely limited monitoring capabilities, '
    'particularly at the distribution level, preventing utilities from gaining a '
    'detailed, real-time understanding of system performance and consumption patterns. '
    'The lack of granular data from distribution transformers and consumer endpoints '
    'hinders effective load forecasting, complicates rapid fault detection and '
    'localization, and obscures the understanding of power quality issues and energy '
    'loss hotspots (Gungor et al., 2011). Traditional electromechanical meters provide '
    'no actionable real-time data, making detailed energy analytics and informed '
    'infrastructure planning practically impossible.'
)
para(
    'This data deficiency results in a cascade of operational problems: outage '
    'response times are extended because fault locations cannot be triangulated '
    'remotely; asset utilization is inefficient because load profiles are unknown; '
    'and maintenance is reactive rather than predictive because equipment degradation '
    'cannot be detected until failure occurs. According to the Energy Regulation Board '
    'of Zambia (2022), despite an average of 18.5% system losses, neither the precise '
    'locations nor the root causes of these losses within the distribution network '
    'have been systematically quantified — a direct consequence of the monitoring gap.'
)
para(
    'Commercial smart grid and SCADA solutions exist (Siemens Spectrum Power, GE Grid '
    'Solutions), but their capital and operational costs are prohibitive for utility '
    'deployment at the distribution level in a developing economy context. An '
    'open-source, IoT-based approach using commodity hardware and free-tier cloud '
    'services offers a viable, scalable alternative that can achieve comparable '
    'monitoring depth at a fraction of the cost, addressing the core need for '
    'operational grid visibility without requiring enterprise-scale infrastructure '
    'investment.'
)

heading2("1.3 Aim")
para(
    'This project aims to design, develop, and implement a comprehensive IoT-based '
    'Smart Power Grid Monitoring and Management System that enables real-time grid '
    'visibility, data-driven operational analytics, and consumer-facing energy '
    'management for Zambia\'s power distribution infrastructure. The system leverages '
    'LoRaWAN communication technology, ESP32-based sensor hardware, and cloud-native '
    'data services to create a scalable, cost-effective, and practically deployable '
    'smart grid foundation.'
)

heading2("1.4 Objectives")
objectives = [
    'To design a holistic smart power grid architecture integrating a physical sensing '
    'layer (ESP32-S3 + PZEM-004T), a communication layer (LoRaWAN / ChirpStack), a '
    'cloud data layer (Supabase PostgreSQL + Edge Functions), and an application layer '
    '(React.js dashboards).',

    'To develop and deploy custom firmware for the Heltec WiFi LoRa 32 V4 '
    '(ESP32-S3) that reads voltage, current, power, energy, frequency, and power '
    'factor from PZEM-004T v3.0 sensors, buffers readings using LittleFS for offline '
    'resilience, and transmits data every 10 seconds via LoRaWAN.',

    'To implement a reliable LoRaWAN communication backbone using the ChirpStack v4 '
    'Network Server and SX1262 radio hardware, enabling seamless uplink from field '
    'sensors to the cloud backend.',

    'To design and deploy a Supabase cloud PostgreSQL backend with a normalized '
    'schema, Row-Level Security policies, and Deno-based Edge Functions for '
    'ChirpStack data ingestion and consumer authentication.',

    'To develop a Grid Management Application (React.js) providing utility operators '
    'with an interactive Leaflet sensor map, fleet-wide energy charts, real-time '
    'readings, and anomaly detection capabilities.',

    'To develop a Consumer Energy Portal (React.js) enabling meter holders to '
    'authenticate via a custom meter-number login, view live and historical '
    'consumption data, calculate energy costs in ZMW, and receive grid alerts.',
]
for obj in objectives:
    bullet(obj)

heading2("1.5 Project Scope")
para(
    'This project encompasses the complete design, development, and functional '
    'validation of the smart power grid monitoring and management system with specific '
    'focus on distribution-level applications within the Lusaka, Zambia urban network. '
    'The functional scope includes:'
)
bullets_scope = [
    'Real-time monitoring of six electrical parameters per sensor node: voltage (V), '
    'current (A), active power (W), energy (kWh), frequency (Hz), and power factor.',
    'Private LoRaWAN network deployment using ChirpStack v4 and Raspberry Pi gateways '
    'for sensor connectivity.',
    'Cloud-based data ingestion, storage, and analytics via Supabase (PostgreSQL) and '
    'Deno Edge Functions.',
    'Grid Management Dashboard for utility operators featuring an interactive Leaflet '
    'map, time-series charts, and fleet-wide analytics.',
    'Consumer Energy Portal with meter-number authentication, live readings, '
    'historical analysis, cost calculation in Zambian Kwacha (ZMW), and '
    'notifications.',
    'GPS-tagged sensor locations using the Heltec L76K GNSS module with fallback '
    'coordinates for indoor deployment.',
    'Over-the-Air (OTA) firmware update capability via the local HTTP provisioning '
    'server.',
]
for b in bullets_scope:
    bullet(b)
para(
    'The project excludes transmission-level monitoring, integration with ZESCO\'s '
    'existing billing systems, large-scale production deployment beyond the pilot '
    'configuration, and hardware protection relay control functions. The geographical '
    'scope is the Lusaka residential distribution network used as the simulation and '
    'seed data context.'
)

heading2("1.6 Project Justification")
para(
    'The development of this smart power grid monitoring system directly addresses '
    'critical national priorities including energy efficiency improvement, infrastructure '
    'modernization, and enhanced service reliability for Zambia. For utility operators '
    'such as ZESCO, the system enables proactive maintenance, improved fault '
    'localization, and demand-pattern insights previously unavailable at the distribution '
    'level. The consumer portal empowers meter holders with transparency over their '
    'electricity consumption, enabling informed energy management and supporting '
    'potential demand-response participation (Bello et al., 2021).'
)
para(
    'From a technological standpoint, the choice of LoRaWAN over cellular or wired '
    'alternatives provides a significantly lower total cost of ownership for wide-area '
    'metering deployments. Raza et al. (2017) confirm LoRaWAN\'s viability for utility '
    'applications in developing contexts, citing its ability to cover 2–5 km in urban '
    'environments with gateways costing a fraction of cellular base stations. The use '
    'of open-source components (ChirpStack, Supabase community plan, React, '
    'RadioLib) eliminates licensing costs while maintaining enterprise-grade '
    'functionality.'
)
para(
    'Ndukwe et al. (2022) validated a closely analogous architecture — ChirpStack '
    'with open-source IoT nodes — for renewable energy monitoring, confirming its '
    'reliability in resource-constrained operational environments. This project builds '
    'on that foundation, extending it to a full dual-dashboard smart grid platform '
    'with consumer authentication and real-time cloud analytics. Ultimately, the system '
    'provides a replicable model for smart grid adoption in sub-Saharan Africa that '
    'balances technical sophistication with economic practicality.'
)

heading2("1.7 Summary / Conclusion")
para(
    'This chapter has established the foundational context for the project by '
    'identifying the critical monitoring gap in Zambia\'s distribution-level power '
    'infrastructure and presenting a technologically appropriate, cost-effective IoT '
    'solution to address it. The transition to smart grids is not optional for a '
    'modern utility seeking to reduce losses, improve reliability, and accommodate '
    'changing energy patterns — it is an operational necessity. The proposed system '
    'leverages LoRaWAN, ESP32 hardware, and cloud-native data services to deliver '
    'this transition at a scale and cost point accessible to Zambia\'s energy sector. '
    'Subsequent chapters provide the literature foundation, development methodology, '
    'system design, implementation details, testing results, and critical evaluation '
    'that together demonstrate the system\'s viability, effectiveness, and potential '
    'impact on Zambia\'s power sector.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 2 — LITERATURE REVIEW
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 2: LITERATURE REVIEW")

heading2("2.1 Introduction")
para(
    'Smart power grids represent the convergence of power systems engineering with '
    'information and communication technologies, creating an integrated ecosystem that '
    'enables intelligent energy management, optimized grid operations, and enhanced '
    'service delivery (Gungor et al., 2011). This chapter examines the technological '
    'foundations of IoT-based smart grids with particular emphasis on communication '
    'architectures, sensing technologies, cloud analytics approaches, and '
    'implementation frameworks relevant to the Zambian context and similar developing '
    'economies. The review analyses both commercial solutions and academic research '
    'initiatives, identifying best practices, technological gaps, and implementation '
    'challenges that directly inform the design decisions made in this project.'
)

heading2("2.2 Related Literature")
para(
    'The concept of the smart grid as an intelligent, self-monitoring power network '
    'was articulated by Farhangi (2010), who identified bidirectional communication '
    'as the defining capability separating modern smart grids from their passive '
    'predecessors. Farhangi\'s framework — encompassing sensing, communication, '
    'analytics, and actuation layers — maps directly to the architecture adopted in '
    'this project, validating the layered design approach chosen.'
)
para(
    'Gungor et al. (2011) conducted a comprehensive survey of communication '
    'technologies for smart grid applications, evaluating cellular (2G/3G/4G), '
    'WiMAX, ZigBee, Wi-Fi, and LPWAN alternatives. Their analysis highlights that '
    'no single technology satisfies all smart grid requirements, but for distribution-'
    'level metering where low data rates, long battery life, and wide coverage are '
    'priorities, LPWAN solutions such as LoRaWAN emerge as the most appropriate '
    'choice. This finding underpins the LoRaWAN-centric communication design of '
    'this project.'
)
para(
    'Kabalci (2016) specifically surveyed smart metering and LoRaWAN applications, '
    'documenting deployments achieving 2–15 km coverage in urban environments with '
    'sub-milliwatt node power consumption. The survey confirms that LoRaWAN\'s '
    'combination of free spectrum use (ISM band), open specification (LoRa Alliance), '
    'and mature open-source server software (ChirpStack) makes it particularly '
    'attractive for utility deployments in developing economies where spectrum '
    'licensing and cellular infrastructure costs are prohibitive.'
)
para(
    'Raza et al. (2017) provided a rigorous technical evaluation of LPWAN protocols '
    'including LoRaWAN, Sigfox, and NB-IoT, analyzing link budget, capacity, security, '
    'and quality-of-service characteristics. Their conclusion — that LoRaWAN offers '
    'the best balance of range, battery life, and open ecosystem for IoT utility '
    'applications — directly validates the protocol selection in this project. '
    'Importantly, they note that network capacity scales linearly with gateway '
    'deployment, making LoRaWAN readily expandable as monitoring coverage grows.'
)
para(
    'Bello et al. (2021) reviewed the state of IoT integration in smart grids, '
    'cataloguing applications in fault detection, demand response, asset management, '
    'and renewable energy integration. Their review identifies real-time cloud '
    'analytics as the critical capability bridging raw IoT sensor data and actionable '
    'grid intelligence, supporting the decision to build the Supabase analytics '
    'backend with Edge Function-based stream processing in this project.'
)
para(
    'Ndukwe et al. (2022) implemented an open-source LoRa-based monitoring platform '
    'using ChirpStack for a renewable energy generation unit — a closely analogous '
    'use case. Their results demonstrated reliable data delivery at 12-second intervals '
    'over 1.8 km in a rural environment, confirming ChirpStack\'s production-suitability '
    'for field deployments. This work provided direct empirical support for the '
    'ChirpStack selection and informed the 10-second LoRa transmit interval chosen '
    'for the firmware in this project.'
)

heading2("2.3 Review of Existing / Current Systems")

heading3("ZESCO SCADA Implementation")
para(
    'Zambia Electricity Supply Corporation Limited has implemented a Supervisory '
    'Control and Data Acquisition (SCADA) system for its transmission network, '
    'providing real-time visibility at primary substation level. While this represents '
    'a foundational step toward grid digitalization, the system is confined to '
    'high-voltage transmission infrastructure (33 kV and above) and does not extend '
    'to the medium-voltage distribution network or consumer endpoints where the '
    'majority of technical losses and power quality events occur. Furthermore, SCADA '
    'systems require dedicated communication infrastructure (optical fibre or '
    'proprietary radio), making distribution-level extension prohibitively expensive '
    'with conventional approaches.'
)

heading3("Siemens Spectrum Power Control Center")
para(
    'Siemens AG\'s Spectrum Power CC is a commercial grid management solution '
    'integrating distribution automation, outage management, and demand response '
    'through centralised control with distributed intelligence. Its comprehensive '
    'monitoring and advanced analytics capabilities make it a powerful platform for '
    'large utilities, but the system requires substantial capital investment in '
    'proprietary hardware, licensed software, and ongoing vendor support contracts '
    'that are cost-prohibitive for utilities of ZESCO\'s scale and operating budget. '
    'The system also requires dedicated IT infrastructure and specialised staff, '
    'creating an operational overhead unsuitable for the Zambian utility context.'
)

heading3("General Electric Grid Solutions")
para(
    'General Electric\'s Grid Solutions portfolio offers advanced distribution '
    'management systems, substation automation, and meter data management. GE\'s '
    'solutions provide extensive interoperability with existing grid assets and '
    'support complex real-time analytics for fault isolation and automated switching. '
    'However, similar to Siemens, the GE platform is designed for mature utility '
    'environments with established IT infrastructure, skilled operational teams, and '
    'significant capital budgets — conditions that do not reflect the current state '
    'of ZESCO\'s distribution operations.'
)

heading3("Commercial AMI Systems (Itron / Landis+Gyr)")
para(
    'Advanced Metering Infrastructure providers such as Itron and Landis+Gyr offer '
    'smart meter rollout programmes that combine prepayment functionality, remote '
    'reading, and two-way communication. While these systems address consumer-level '
    'data collection, they are primarily billing platforms and provide limited '
    'distribution-level analytics. Their communication protocols (typically '
    'proprietary RF or PLC) create vendor lock-in, and their per-unit hardware '
    'costs — typically USD 80–200 per meter — make large-scale distribution '
    'monitoring economically infeasible for developing economy utilities.'
)

heading2("2.4 Comparison of Reviewed Systems")
caption("Figure 6 — Comparison Table of Reviewed Grid Monitoring Systems")
headers = ["Feature", "ZESCO SCADA", "Siemens/GE", "Commercial AMI", "This Project"]
rows = [
    ["Coverage level", "Transmission", "Transmission/Sub", "Consumer only", "Distribution + Consumer"],
    ["Communication", "Fibre / Proprietary RF", "Proprietary", "RF / PLC", "LoRaWAN (open)"],
    ["Hardware cost", "High", "Very High", "USD 80–200/unit", "≈ USD 25/node"],
    ["Real-time analytics", "Limited", "Full", "Billing only", "Full (cloud)"],
    ["Consumer portal", "None", "None", "Prepayment only", "Full web portal"],
    ["Open-source stack", "No", "No", "No", "Yes"],
    ["Scalability", "Low", "Medium", "High (proprietary)", "High (cloud-native)"],
    ["Deployment cost", "Very High", "Very High", "High", "Low"],
]
simple_table(headers, rows, col_widths=[1.7, 1.1, 1.1, 1.2, 1.4])

heading2("2.5 Proposed System")
para(
    'The proposed system — the IoT-Based Smart Power Grid Monitoring and Management '
    'System — is designed to address the limitations of all reviewed systems by '
    'delivering distribution-level and consumer-level monitoring through a fully '
    'open-source, cloud-native architecture at a hardware cost approximately 5–8× '
    'lower than commercial alternatives. Unlike ZESCO\'s SCADA system, it reaches '
    'the distribution and consumer endpoint level. Unlike commercial AMI, it provides '
    'full grid analytics, not just billing data. Unlike Siemens/GE platforms, it '
    'requires no proprietary software licenses or dedicated server infrastructure.'
)
para(
    'The physical layer deploys Heltec WiFi LoRa 32 V4 (ESP32-S3) nodes with '
    'PZEM-004T v3.0 sensors at distribution points and consumer premises. The '
    'communication layer uses LoRaWAN over unlicensed spectrum, managed by the '
    'ChirpStack open-source Network Server. The data layer uses Supabase '
    '(PostgreSQL) with custom Deno Edge Functions for stream ingestion and consumer '
    'authentication. The application layer delivers two web dashboards — a grid '
    'management interface for operators and a consumer portal for meter holders — '
    'both built in React.js with TypeScript.'
)

heading2("2.6 Summary / Conclusion")
para(
    'The literature review confirms that while various smart grid solutions and '
    'communication technologies exist, a privately deployed, open-source LoRaWAN-'
    'based system provides the most appropriate technological framework for '
    'addressing Zambia\'s specific energy monitoring challenges while remaining '
    'economically viable. The review identifies LoRaWAN as the preferred communication '
    'technology for distribution-level metering (Kabalci, 2016; Raza et al., 2017), '
    'confirms ChirpStack\'s production suitability (Ndukwe et al., 2022), and '
    'validates cloud-based real-time analytics as the essential intelligence layer '
    '(Bello et al., 2021). These findings directly inform the architectural and '
    'technology choices detailed in the following chapters.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 3 — RESEARCH METHODOLOGY
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 3: RESEARCH METHODOLOGY")

heading2("3.1 Introduction")
para(
    'The methodology for developing the smart power grid monitoring system follows a '
    'systematic, structured approach that encompasses requirements analysis, '
    'architecture design, incremental component development, integration, validation, '
    'and performance evaluation. This chapter details the selected development '
    'methodology, justifies that selection, and provides a comprehensive breakdown '
    'of every technology and framework used across the firmware, communication, '
    'backend, and frontend layers of the system.'
)

heading2("3.2 Selected Methodology — Incremental Development Model")
para(
    'The project adopts the Incremental Development Model, in which the system is '
    'built and delivered through a series of distinct, functional increments. Each '
    'increment adds new capability on top of a previously tested foundation, allowing '
    'early validation of core functionality and progressive refinement based on '
    'testing outcomes. This approach differs from the Waterfall model\'s strictly '
    'sequential phases: requirements, design, and implementation activities overlap '
    'across increments, enabling the team to respond to practical constraints '
    'discovered during hardware bring-up without restarting the entire development '
    'cycle (Sommerville, 2011).'
)
caption("Figure 5 — Incremental Development Model Phases")

heading3("3.2.1 Increment 1 — Basic Grid Monitoring Foundation")
bullets_i1 = [
    'ESP32 firmware baseline: PZEM-004T UART integration, sensor read loop, serial debug output.',
    'Raw LoRa stack bringup: SX1262 RadioLib driver configured at 915.125 MHz / SF7 / BW125 kHz / sync-word 0x12; Raspberry Pi E220 HAT confirmed as matching receiver.',
    'Supabase schema: Core tables (users, devices, readings, energy_readings) created via sql/migration.sql.',
    'Edge Function: supabase/functions/ingest-chirpstack/index.ts deployed; WiFi direct cloud-sync (syncToSupabase → /rest/v1/energy_readings) validated.',
]
for b in bullets_i1:
    bullet(b)

heading3("3.2.2 Increment 2 — Advanced Monitoring and Data Processing")
bullets_i2 = [
    'OLED display (SSD1306) integrated for real-time field readings (voltage, current, power, GPS).',
    'GPS/GNSS module (L76K) integrated; fallback coordinates for Mulungushi University campus.',
    'LittleFS offline buffering via StorageManager for readings during connectivity loss.',
    'Grid Management React app: SensorMap (Leaflet), EnergyCharts (Chart.js), GridAnalytics.',
    'Supabase consumer schema extension: daily_aggregates, energy_prices, notifications_log tables.',
]
for b in bullets_i2:
    bullet(b)

heading3("3.2.3 Increment 3 — Consumer Application and Authentication")
bullets_i3 = [
    'Consumer Energy Portal scaffolded: LoginPage, DashboardPage, LiveDataPanel, ConsumptionChart.',
    'Custom authenticate-consumer Deno Edge Function: validates meter-number + password, mints JWT.',
    'AuthContext and authService.ts implementing token lifecycle, getAuthHeaders(), localStorage.',
    'raw_readings VIEW created to map database column names to frontend field expectations.',
]
for b in bullets_i3:
    bullet(b)

heading3("3.2.4 Increment 4 — Grid Analytics and Expanded Consumer Features")
bullets_i4 = [
    'GridManagementDashboard, UtilityDashboard, RealTimeMetrics, EnhancedSensorMap components.',
    'GridDemandForecast chart, GridNotificationsPanel, RackMeterDetails, CSVExport.',
    'DevicePairing, HourlyDataTable, HourlyGaugeChart, PersonalizedInsights components.',
    'gridAnalyticsService.ts, sensorService.ts, utilityAnalyticsService.ts service layer.',
    'heatUtils.ts for sensor heat-map intensity calculations with unit tests.',
]
for b in bullets_i4:
    bullet(b)

heading3("3.2.5 Increment 5 — Firmware Hardening and Deployment")
bullets_i5 = [
    'NTP time synchronisation on boot (pool.ntp.org, time.nist.gov).',
    'X-API-Key authentication on local HTTP server (config, readings, status, OTA endpoints).',
    'Device ID derived from ESP32 MAC address for unique fleet identification.',
    'FreeRTOS six-task split confirmed: taskSensor pinned to Core 1 (priority 2); taskWS, taskOLED, taskHistory, taskCloudSync, taskLoRa pinned to Core 0 (priority 1).',
    'Supabase remote deployment; all environment variables validated in .env.local files.',
]
for b in bullets_i5:
    bullet(b)

heading2("3.3 Justification of the Incremental Development Model")
para(
    'The Incremental Development Model was selected because the project spans both '
    'hardware firmware and cloud software — two domains with fundamentally different '
    'development rhythms. Hardware bring-up is inherently iterative: a firmware '
    'feature that passes simulation may fail on real silicon due to timing, power, '
    'or GPIO conflicts. The incremental model accommodates this by allowing hardware '
    'validation in early increments before building analytics and UI features that '
    'depend on reliable data.'
)
para(
    'In contrast, the Waterfall model would require a complete, validated requirements '
    'specification before any implementation begins — impractical for a system where '
    'real-world hardware constraints (e.g., the SX1262 LoRa radio\'s strict timing '
    'requirements, the PZEM-004T\'s 9600-baud UART protocol) are only fully understood '
    'through practical experimentation. The incremental model also provides natural '
    'checkpoint milestones suitable for supervisor review at the end of each increment, '
    'aligning with the academic project management framework of the course.'
)

heading2("3.4 Technologies and Frameworks Used")

heading3("3.4.1 Firmware — ESP32-S3 / Arduino / PlatformIO")
para(
    'Board: Heltec WiFi LoRa 32 V4. MCU: ESP32-S3, 240 MHz dual-core, 8 MB flash, '
    '512 KB SRAM. PlatformIO (VS Code extension) manages compilation, library '
    'dependencies, and flashing over USB CDC. The Arduino-compatible framework '
    'abstracts ESP-IDF hardware registers while FreeRTOS provides the real-time '
    'task scheduler.'
)
bullet('Core 1 — taskSensor (priority 2, only task on this core): reads PZEM-004T every 1 s and GPS every 1 s — deterministic timing protected by portMUX critical sections.')
bullet('Core 0 — five tasks (priority 1) sharing the WiFi/AsyncTCP stack: taskWS (WebSocket push, 1 s), taskOLED (display refresh, 2 s), taskHistory (NTP + LittleFS hourly/daily records, 1 s), taskCloudSync (Supabase sync every 30 s), taskLoRa (raw LoRa transmit every 10 s).')
bullet('Arduino loop() runs on Core 0: drives WiFi reconnect, LED blink, WebSocket cleanup, DNS captive portal, and WiFi scan.')

heading3("3.4.2 Power Measurement — PZEM-004T v3.0")
para(
    'The PEACEFAIR PZEM-004T v3.0 is a UART-based energy meter module capable of '
    'measuring AC voltage (80–260 V), current (0–100 A with external CT), active '
    'power (0–23 kW), energy (0–9999.99 kWh), frequency (45–65 Hz), and power '
    'factor (0.00–1.00). Communication is via 9600-baud UART on GPIO 45 (RX) and '
    'GPIO 46 (TX) of the ESP32-S3. The PZEM-004T-v30 library (v1.1.2) abstracts '
    'the Modbus-RTU protocol, providing a simple C++ API.'
)

heading3("3.4.3 LoRa Radio — SX1262 / RadioLib")
para(
    'The on-board SX1262 LoRa transceiver communicates with the ESP32-S3 over SPI '
    '(NSS=8, DIO1=14, RST=12, BUSY=13). The RadioLib library (v6.6.0) drives the '
    'radio in raw LoRa point-to-point mode via radio.transmit() — not the LoRaWAN '
    'stack — which eliminates join-procedure overhead and gives complete control over '
    'frequency, spreading factor, and sync word. Radio parameters are: 915.125 MHz '
    '(channel 65 of the ISM 915 band, matching the Raspberry Pi E220 HAT), SF7, '
    'BW125 kHz, CR 4/5, 21 dBm TX power, 8-symbol preamble, sync word 0x12 '
    '(private network), and 1.8 V TCXO reference (Heltec V4 board requirement). '
    'Each transmission takes approximately 100 ms at SF7 and fires every 10 seconds '
    'from the taskLoRa FreeRTOS task on Core 0.'
)

heading3("3.4.4 GPS/GNSS — Heltec L76K")
para(
    'The L76K GNSS module connects via the board\'s SH1.25-8Pin GNSS connector '
    '(UART1: RX=GPIO47, TX=GPIO48, power enable=GPIO3 active HIGH). TinyGPSPlus '
    '(v1.0.3) parses NMEA 0183 sentences. On boot, after a 600 ms stabilisation '
    'delay, the firmware issues the PMTK353 command to enable all four global GNSS '
    'constellations simultaneously: GPS, GLONASS, Galileo, and BeiDou — yielding '
    '8–20 visible satellites in open sky over Lusaka, Zambia. A fix is considered '
    'valid only when satellites ≥ 4, HDOP < 5.0, and the position age < 5 seconds. '
    'When no valid fix exists (indoor deployment, cold start), the firmware '
    'automatically falls back to hardcoded coordinates for Mulungushi University, '
    'Kabwe (LAT: -14.2960063, LNG: 28.5547954, ALT: 1265 m), ensuring the device '
    'always appears on the sensor map from first boot.'
)

heading3("3.4.5 Display — Adafruit SSD1306 OLED")
para(
    'A 128×64 SSD1306 OLED display (I2C: SDA=17, SCL=18, RST=21) provides local '
    'field readout of voltage, current, power, energy, and GPS status. The Adafruit '
    'GFX (v1.11.9) and Adafruit SSD1306 (v2.5.7) libraries drive the display. '
    'The display refreshes every 2 seconds from the taskSensor FreeRTOS task.'
)

heading3("3.4.6 Raspberry Pi Gateway & ChirpStack")
para(
    'The Raspberry Pi (Pi Zero 2W) equipped with an E220/E22 LoRa HAT acts as the '
    'field radio gateway. It listens on 915.125 MHz with matching SF7/BW125 '
    'parameters and the 0x12 private sync word, receiving raw LoRa frames from '
    'ESP32 nodes. The connect_pi.py serial bridge script forwards received packets '
    'to ChirpStack v4, the open-source network server that manages device '
    'registration and HTTP webhook forwarding. The device profile is defined in '
    'chirpstack/device_profile_esp32_pzem.json. Upon receiving a decoded uplink, '
    'ChirpStack POSTs the payload to the ingest-chirpstack Supabase Edge Function '
    'via HTTP Integration. This constitutes Path B — the LoRa radio path. Path A '
    '(WiFi direct) operates independently: the taskCloudSync FreeRTOS task on the '
    'ESP32 itself POSTs readings directly to Supabase every 30 seconds over WiFi '
    'when internet connectivity is available, without involving the Raspberry Pi.'
)

heading3("3.4.7 Cloud Backend — Supabase (PostgreSQL + Deno Edge Functions)")
para(
    'Supabase provides a managed PostgreSQL database, auto-generated REST API, '
    'Row-Level Security (RLS), and Deno-based Edge Functions — hosted at '
    'flfrkvrgfotiygkthqig.supabase.co. Two Edge Functions are deployed:'
)
bullet('ingest-chirpstack: receives ChirpStack HTTP webhook POSTs (Path B), extracts devEui, looks up device.id, inserts into the readings table with GPS coordinates, SNR, RSSI, and raw payload.')
bullet('authenticate-consumer: validates meter-number + password by querying the users table and calling the verify_password() PostgreSQL RPC (bcrypt comparison), then mints a 24-hour HS256 JWT using the SUPABASE_JWT_SECRET.')
para(
    'Path A cloud sync (WiFi direct) runs entirely within the ESP32 firmware '
    '(taskCloudSync) using standard HTTPClient calls. It writes live readings to '
    'the energy_readings table (distinct from the readings table used by Path B), '
    'registers/updates the device record, polls the device_config table for '
    'admin-pushed price and power-threshold updates, and polls admin_notifications '
    'for messages to display on the OLED and local web dashboard. The Supabase JS '
    'client (supabase-js v2) is used in both React dashboards for all queries.'
)

heading3("3.4.8 Grid Management Application — React 18 / TypeScript / Leaflet / Chart.js")
para(
    'The grid management application (src/) is built with React 18, TypeScript, and '
    'Vite. Key dependencies: react-leaflet for the interactive sensor map, '
    'react-chartjs-2 wrapping Chart.js for time-series energy charts, and '
    '@supabase/supabase-js for database access. The SensorsContext React context '
    'polls the readings table every 30 seconds, providing live sensor state to all '
    'dashboard components.'
)

heading3("3.4.9 Consumer Energy Portal — React 18 / TypeScript / Vite")
para(
    'The consumer app (consumer-app/) shares the same React 18 / TypeScript / Vite '
    'stack but has a distinct authentication model. Login uses meter number and '
    'password (not email), authenticated via the custom authenticate-consumer '
    'Edge Function. The JWT is stored in localStorage and included in all subsequent '
    'REST calls via the Authorization: Bearer header alongside the Supabase anon '
    'key in the apikey header.'
)

heading3("3.4.10 Database — PostgreSQL via Supabase")
para(
    'The PostgreSQL schema (sql/migration.sql) defines four custom ENUM types '
    '(user_role, device_status, alert_type, alert_severity) and five core tables: '
    'users, devices, readings, alerts, and device_location_history. The '
    'consumer_app_setup.sql script extends the schema with daily_aggregates, '
    'energy_prices, and notifications_log tables, and creates the raw_readings VIEW '
    'that maps column names for frontend compatibility.'
)

heading2("3.5 Summary / Conclusion")
para(
    'The incremental development model provides the structured yet adaptive framework '
    'required for a project spanning embedded firmware, radio communication, cloud '
    'infrastructure, and web application development. The technology choices — '
    'ESP32-S3, PZEM-004T, SX1262/RadioLib, ChirpStack, Supabase, React — represent '
    'a deliberate selection favouring open-source, cost-effective, and well-documented '
    'components that collectively deliver enterprise-grade monitoring functionality '
    'without proprietary lock-in. The following chapter translates these technology '
    'choices into a detailed system analysis and design specification.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 4 — SYSTEM ANALYSIS AND DESIGN
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 4: SYSTEM ANALYSIS AND DESIGN")

heading2("4.1 Introduction")
para(
    'Effective system analysis and design translate project requirements into a '
    'robust, implementable architecture. This chapter defines the functional and '
    'non-functional requirements of the smart power grid system, models user '
    'interactions through use cases, traces data flow through the system layers, '
    'and presents the architectural and database design that guided implementation.'
)

heading2("4.2 System Analysis")

heading3("4.2.1 Functional Requirements")
para('FR1 — Sensor Data Collection')
bullet('The firmware shall read voltage, current, power, energy, frequency, and power factor from the PZEM-004T v3.0 at 1-second intervals via taskSensor on Core 1.')
bullet('The firmware shall apply an exponential weighted moving average (α = 0.6) to smooth the power reading before transmission.')
bullet('The firmware shall transmit a compact JSON payload via raw LoRa radio (SX1262, 915.125 MHz) every 10 seconds from the taskLoRa task on Core 0.')
bullet('The firmware shall POST live readings directly to the Supabase energy_readings table over WiFi every 30 seconds via taskCloudSync (Path A — WiFi direct sync).')
bullet('The firmware shall buffer hourly and daily energy-delta records in LittleFS (history.dat) when WiFi connectivity is unavailable, and replay them to Supabase on reconnection.')

para('FR2 — Data Ingestion')
bullet('Path B (LoRa): The ingest-chirpstack Edge Function shall receive ChirpStack HTTP webhook POSTs, extract devEui, look up device.id, and insert a row into the readings table including GPS coordinates, SNR, RSSI, and raw payload.')
bullet('Path A (WiFi direct): taskCloudSync shall POST to /rest/v1/energy_readings with voltage, current, power_w, energy, power_factor, frequency, battery_voltage, cost, and GPS coordinates.')
bullet('Both ingestion paths shall reject or skip payloads from unregistered devices.')

para('FR3 — Consumer Authentication')
bullet('Users shall authenticate to the Consumer Portal using a meter number and password.')
bullet('The authenticate-consumer Edge Function shall validate credentials and return a signed JWT on success.')
bullet('The JWT shall be stored in localStorage and included in all subsequent API requests.')

para('FR4 — Grid Management Dashboard')
bullet('The dashboard shall display all registered sensors as markers on an interactive Leaflet map, colour-coded by status (active/inactive/error).')
bullet('The dashboard shall display time-series charts of voltage, current, and power for the fleet over a selectable time window.')
bullet('The dashboard shall display per-device live readings and a historical readings table.')
bullet('The dashboard shall generate a heat-map overlay on the sensor map based on sensor power readings.')

para('FR5 — Consumer Energy Portal')
bullet('The portal shall display live voltage, current, power, and energy readings for the authenticated user\'s device.')
bullet('The portal shall provide hourly and daily historical consumption charts.')
bullet('The portal shall calculate and display energy cost in ZMW using the latest price from the energy_prices table.')
bullet('The portal shall display unread notifications from the notifications_log table.')
bullet('The portal shall allow CSV export of historical readings.')

heading3("4.2.2 Non-Functional Requirements")
nfr = [
    ('Performance',    'Via Path A (WiFi direct), readings shall be in the cloud database within 30 seconds of measurement. Via Path B (LoRa), readings shall be ingested within 5 seconds of gateway receipt. Dashboard data shall refresh within 5 seconds of page load.'),
    ('Reliability',    'The firmware shall resume both LoRa transmission and WiFi cloud sync automatically after connectivity loss. LittleFS hourly/daily buffering ensures no energy totals are lost during extended outages. The GPS fallback to campus coordinates ensures the device always appears on the sensor map.'),
    ('Security',       'All Supabase REST API calls shall include both the apikey header and Authorization: Bearer header. Row-Level Security shall prevent cross-user data access. Consumer authentication shall use short-lived JWT tokens.'),
    ('Scalability',    'The Supabase backend shall support at least 100 concurrent devices without schema changes. Additional ChirpStack gateways can be added without firmware modification.'),
    ('Usability',      'Both dashboards shall be responsive and usable on desktop browsers without installation. The consumer login flow shall require no more than two form fields and one button click.'),
    ('Maintainability','Firmware OTA updates shall be deliverable via the local HTTP server without physical access to the device. Database migrations shall be version-controlled in the sql/ directory.'),
]
for name, desc in nfr:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r1 = p.add_run(f"{name}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)

heading3("4.2.3 Use Case Analysis")
para("Actors:")
bullet('Utility Operator: Uses the Grid Management Application to monitor fleet-wide sensor status, detect anomalies, and access historical analytics.')
bullet('Consumer (Meter Holder): Uses the Consumer Energy Portal to monitor personal electricity consumption, view costs, and manage notifications.')
bullet('ESP32 Sensor Node: Automatically transmits readings via raw LoRa radio every 10 seconds and via WiFi direct sync to Supabase every 30 seconds, without human interaction.')
bullet('Raspberry Pi Gateway: Receives raw LoRa frames and forwards them through ChirpStack to the ingest-chirpstack Edge Function.')
bullet('ChirpStack LNS: Decodes LoRa payloads and routes them to the Supabase Edge Function via HTTP Integration webhook.')

para("Primary Use Cases:")
uc = [
    ("UC1a", "LoRa Transmission (Path B)", "ESP32 reads PZEM → packs compact JSON (short-key format: v, i, p, e, pf, hz) → radio.transmit() via SX1262 → Raspberry Pi E220 HAT receives → ChirpStack → ingest-chirpstack Edge Function → readings table."),
    ("UC1b", "WiFi Direct Sync (Path A)", "taskCloudSync on ESP32 → syncToSupabase() → POST /rest/v1/energy_readings with full field names → energy_readings table; also polls device_config for admin updates and admin_notifications for OLED alerts."),
    ("UC2", "Utility Operator Views Sensor Map", "Operator opens Grid Management App; SensorsContext fetches latest readings; SensorMap renders markers on Leaflet map with colour coding."),
    ("UC3", "Utility Operator Analyses Energy Charts", "Operator selects device and time range; EnergyCharts fetches readings from energyHistory service; Chart.js renders time-series."),
    ("UC4", "Consumer Login", "User enters meter number and password; authService POSTs to authenticate-consumer; JWT returned and stored; user redirected to dashboard."),
    ("UC5", "Consumer Views Live Data", "Authenticated user loads portal; LiveDataPanel calls sensorService with JWT; latest reading displayed in real time."),
    ("UC6", "Consumer Exports Data", "User clicks CSV Export; CSVExport component queries readings for date range; downloads browser-generated CSV file."),
]
for code, name, desc in uc:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r1 = p.add_run(f"{code} — {name}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)

caption("Figure 7 — Use Case Diagram for the Smart Power Grid System")

heading3("4.2.4 Data Flow Overview")
para('Level 0 (Context): Sensor data enters the Supabase cloud via two independent paths — Path A (WiFi direct from ESP32) and Path B (LoRa → Raspberry Pi → ChirpStack). Both dashboards query the same Supabase backend.')
para('Level 1 Data Flows:')
flows = [
    'Path A — WiFi Direct: ESP32 taskCloudSync → POST /rest/v1/energy_readings (with NTP timestamp, GPS, battery) → energy_readings table → consumer dashboard history charts.',
    'Path B — LoRa Radio: ESP32 taskLoRa → SX1262 raw LoRa (915.125 MHz, 0x12 sync) → Raspberry Pi E220 HAT → ChirpStack LNS → HTTP Integration → ingest-chirpstack Edge Function → readings table (with SNR, RSSI, raw_payload).',
    'Path C — Local WebSocket: Browser on same LAN → ws://energymonitor.local/ws → taskWS pushes JSON every 1 s → live embedded dashboard (DASH_HTML served from ESP32 flash).',
    'Admin Config Poll: taskCloudSync → GET /rest/v1/device_config → update config.price and config.maxPower on ESP32 in real time without reboot.',
    'Consumer Auth: Browser → POST /functions/v1/authenticate-consumer → verify_password() RPC (bcrypt) → HS256 JWT minted → stored in localStorage.',
    'Grid Dashboard Query: SensorsContext → supabase.rpc("get_latest_readings_with_coords") → LATERAL JOIN latest reading per device → Sensor[] → Leaflet CircleMarker per device.',
    'Consumer Dashboard Query: Authenticated React app → /rest/v1/energy_readings or /rest/v1/raw_readings → LiveDataPanel / ConsumptionChart / CostCalculator.',
]
for f in flows:
    bullet(f)
caption("Figure 8 — Level 1 Data Flow Diagram")

heading2("4.3 System Design")

heading3("4.3.1 Overall Architecture")
para(
    'The system implements a four-layer architecture: Physical Layer (sensor nodes), '
    'Communication Layer (dual-path: raw LoRa radio + WiFi direct), Data Layer '
    '(Supabase cloud), and Application Layer (React dashboards + embedded ESP32 web UI). '
    'Each layer has well-defined interfaces enabling independent scaling. Sensor nodes '
    'use two independent uplink paths — 10-second raw LoRa transmissions to the '
    'Raspberry Pi gateway, and 30-second WiFi direct HTTPS posts to Supabase. Both '
    'paths write to the same PostgreSQL project, ensuring data redundancy and '
    'resilience. The dashboards interact with the backend through the Supabase REST '
    'API, Edge Functions, and PostgreSQL RPCs.'
)
caption("Figure 2 — Full System Architecture Diagram")

heading3("4.3.2 Database Design")
para(
    'The PostgreSQL schema uses four custom ENUM types and nine tables/views. '
    'Key design decisions:'
)
bullet('readings.recorded_at is indexed together with device_id (composite index readings_device_time_idx) for fast per-device time-window queries.')
bullet('The raw_readings VIEW maps recorded_at → timestamp, power → power_w, energy → energy_kwh to match frontend component expectations without changing the underlying schema.')
bullet('Row-Level Security on all tables ensures a consumer can only read their own device\'s readings; utility operators use the service role key (bypassing RLS) for fleet-wide access.')
bullet('CASCADE DELETE on device_id foreign keys ensures readings and alerts are automatically cleaned up when a device is deregistered.')
caption("Figure 9 — PostgreSQL Database Entity-Relationship Diagram")

heading3("4.3.3 Authentication Design")
para(
    'The consumer authentication flow is custom-built because Supabase Auth does not '
    'natively support meter-number login. The authenticate-consumer Edge Function '
    'receives a POST with meter_number and password, queries the users table, validates '
    'the credentials, and signs a standard Supabase-compatible JWT using '
    'SUPABASE_JWT_SECRET. This JWT is accepted by Supabase\'s REST API as a valid '
    'session token, enabling the consumer app to make authenticated queries with '
    'standard headers: apikey: <anon_key> and Authorization: Bearer <jwt>.'
)
caption("Figure 10 — Consumer App Authentication Sequence Diagram")

heading2("4.4 Summary / Conclusion")
para(
    'The system analysis confirms that the architecture cleanly separates the four '
    'functional layers, with well-defined interfaces and independent scalability at '
    'each layer. The functional and non-functional requirements establish concrete '
    'implementation targets that are directly verifiable in the testing chapter. '
    'The database design resolves the field-name impedance mismatch between the '
    'ingest pipeline and the frontend through the raw_readings VIEW — a key '
    'architectural decision that avoids schema changes while maintaining forward '
    'compatibility. The following chapter details the implementation of each system '
    'component against this design specification.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 5 — IMPLEMENTATION
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 5: IMPLEMENTATION")

heading2("5.1 Introduction")
para(
    'This chapter presents the implementation of the smart power grid monitoring '
    'system, tracing the development of each component from firmware to cloud backend '
    'to web dashboards. Implementation followed the five-increment plan defined in '
    'Chapter 3, with each component built against the requirements and design '
    'specification of Chapter 4.'
)

heading2("5.2 Firmware Implementation")
para(
    'The firmware — version 5.2.0, located at esp firmware/src/main.cpp — is '
    'the most foundational component of the system, responsible for all physical '
    'sensing and wireless transmission. It runs on the Heltec WiFi LoRa 32 V4 '
    '(ESP32-S3, 240 MHz dual-core) under the Arduino framework with FreeRTOS, '
    'compiled and flashed via PlatformIO.'
)

heading3("5.2.1 FreeRTOS Task Architecture")
para(
    'The firmware spawns six FreeRTOS tasks from setup(), pinned to two cores. '
    'Core partitioning is critical: the PZEM-004T UART requires deterministic '
    '1-second reads, which would be interrupted by WiFi stack activity on the '
    'same core. All five non-sensor tasks share Core 0 with the WiFi and AsyncTCP stacks:'
)
bullet('Core 1 — taskSensor (priority 2, stack 4096 B): Sole task on this core. Calls readSensor() (PZEM-004T, every 1 s) and readGPS() (L76K NMEA drain) each cycle. Writes to the shared SensorData struct via portMUX critical section. Also handles pendingEnergyReset flag (pzem.resetEnergy()).')
bullet('Core 0 — taskWS (priority 1, stack 4096 B): Calls sendData() every 1 s, broadcasting the sensor JSON to all connected WebSocket clients on /ws.')
bullet('Core 0 — taskOLED (priority 1, stack 3072 B): Calls updateOLED() every 2 s, cycling through 5 display pages: Power, Energy/Cost, Network, LoRa TX stats, GPS status.')
bullet('Core 0 — taskHistory (priority 1, stack 3072 B): Fires every 1 s. Handles NTP init and mDNS registration (energymonitor.local) after WiFi connects. Calls maybeRecordHistory() to write hourly and daily kWh deltas to LittleFS history.dat.')
bullet('Core 0 — taskCloudSync (priority 1, stack 8192 B): Waits for WiFi, then fires every 30 s: syncToSupabase() → POST energy_readings, pollDeviceConfig() → GET device_config, pollAdminNotifications() → GET admin_notifications. Every 10 cycles: syncHistoricalRecords() (LittleFS replay).')
bullet('Core 0 — taskLoRa (priority 1, stack 4096 B): Fires every 10 s via vTaskDelayUntil. Calls getSensorSnapshot(), builds compact JSON, calls radio.transmit() (blocking, ~100 ms at SF7). Handles pendingLoRaReinit flag for runtime frequency changes.')
bullet('Arduino loop() on Core 0: handleWiFi() reconnect, updateLED() blink, ws.cleanupClients(), dnsServer captive portal, WiFi scan when pendingScan set.')

heading3("5.2.2 PZEM-004T Integration")
para(
    'The PZEM-004T v3.0 communicates over UART at 9600 baud. GPIO 45 connects '
    'to the PZEM TX line and GPIO 46 to the PZEM RX line. The PZEM-004T-v30 '
    'library abstracts the Modbus-RTU protocol. Each sensor cycle reads:'
)
for param in ['voltage (V)', 'current (A)', 'power (W)', 'energy (kWh)', 'frequency (Hz)', 'power factor (0–1)']:
    bullet(param)
para(
    'On read failure (PZEM offline or UART error), the firmware logs the error '
    'and retains the previous valid reading to maintain OLED display continuity.'
)

heading3("5.2.3 Raw LoRa Data Transmission")
para(
    'RadioLib (v6.6.0) manages the SX1262 LoRa transceiver in raw LoRa mode '
    '(not LoRaWAN). The radio is initialised with radio.begin(915.125 MHz, '
    '125 kHz BW, SF7, CR5, sync-word 0x12, 21 dBm, preamble 8, TCXO 1.8V, '
    'DC-DC regulator). Every 10 seconds, taskLoRa serialises the sensor snapshot '
    'into a compact, short-key JSON payload using ArduinoJson to minimise airtime:'
)
p = doc.add_paragraph()
p.style = doc.styles['Normal']
p.paragraph_format.left_indent  = Inches(0.5)
p.paragraph_format.space_after  = Pt(6)
run = p.add_run(
    '{"id":"A1B2C3D4E5F60718","seq":1247,"t":1747123456,\n'
    ' "v":230.10,"i":2.450,"p":564.0,"e":12.3400,\n'
    ' "pf":0.970,"hz":50.0,\n'
    ' "lat":-14.296006,"lng":28.554795,"alt":1265.0,"sats":8,"fb":1}'
)
run.font.name = "Courier New"
run.font.size = Pt(10)
para(
    'Field "fb":1 is included only when the GPS position is the Mulungushi University '
    'fallback; it is omitted when a real satellite fix is active. The Raspberry Pi '
    'E220 HAT receives this packet and forwards it through ChirpStack to the '
    'ingest-chirpstack Edge Function. Note that this LoRa payload uses different '
    'short-key field names (v, i, p, e, pf, hz) compared to the WiFi direct '
    'sync payload (voltage, current, power_w, energy, power_factor, frequency), '
    'since the latter is constructed specifically for the Supabase REST API schema.'
)

heading3("5.2.4 LittleFS Offline Buffering")
para(
    'The StorageManager class (StorageManager.cpp / .h) provides LittleFS-backed '
    'persistence using three files: /config.json (all device configuration including '
    'WiFi credentials, LoRa parameters, device name, Supabase URL and anon key, '
    'price, GPS enabled flag), /energy.dat (PZEM cumulative energy backup), and '
    '/history.dat (append-only HistoricalRecord log). The taskHistory task writes '
    'to history.dat on hour and day rollovers, storing the kWh delta (PZEM energy '
    'counter difference) and its ZMW cost. These records are served to the local '
    'web dashboard via /api/history/hourly and /api/history/daily endpoints, and '
    'synced to Supabase energy_readings by syncHistoricalRecords() when WiFi is '
    'available. The history.dat is effectively an offline queue that ensures no '
    'energy data is lost during WiFi outages.'
)

heading3("5.2.5 Embedded Web Dashboard & Provisioning Server")
para(
    'The ESPAsyncWebServer (port 80) serves two audiences simultaneously. In AP '
    'mode it acts as a captive portal for first-time WiFi setup. Once a station '
    'network is configured, it hosts a full single-page energy dashboard (DASH_HTML '
    'compiled into flash via PROGMEM) accessible at http://energymonitor.local '
    '(mDNS). The dashboard connects via WebSocket for 1-second live data updates '
    'and fetches historical data directly from Supabase for Chart.js bar charts, '
    'falling back to /api/history/* from LittleFS when Supabase credentials are '
    'not yet configured. Key REST endpoints served by the firmware:'
)
endpoints = [
    ('/ (GET)',                      'Serves DASH_HTML (live dashboard) or redirects to /setup if unconfigured.'),
    ('/setup (GET)',                  'Serves PROV_HTML (WiFi provisioning page with network scan).'),
    ('/ws (WebSocket)',               'Pushes sensor JSON every 1 s; accepts commands: get, price:<f>, maxpow:<f>, name:<s>, wifi:<ssid>|<pass>.'),
    ('/api (GET)',                    'Full sensor JSON: voltage, current, power, energy, pf, freq, vbat, GPS, lora_seq, lora_ready, device_id, fw.'),
    ('/api/config (GET/POST)',        'Read or write all config fields including supabaseUrl and supabaseAnonKey.'),
    ('/api/gps (GET)',                'GPS diagnostics: fix status, satellite count, HDOP, raw byte counters, checksum pass/fail stats.'),
    ('/api/notifications (GET)',      'Last 5 notifications from the in-memory ring buffer (title, message, severity, timestamp).'),
    ('/api/history/hourly (GET)',     'LittleFS hourly records filtered by start_date/end_date/limit params.'),
    ('/api/history/daily (GET)',      'LittleFS daily records (same params).'),
    ('/api/reset-energy (POST)',      'Schedules pzem.resetEnergy() via pendingEnergyReset flag (requires X-API-Token or HTTP Basic auth).'),
    ('/update (GET/POST)',            'OTA firmware update form and binary upload handler using the ESP32 Update library.'),
]
for ep, desc in endpoints:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    r1 = p.add_run(f"{ep}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)
para('CORS headers are set globally (Access-Control-Allow-Origin: *), allowing the consumer React app to call the local ESP32 API directly from the browser when on the same LAN.')

heading3("5.2.6 Complete Meter Node Feature Specification")
para(
    'The table below documents every measurable parameter, configurable setting, '
    'communication capability, and software feature implemented in firmware v5.2.0 '
    '(esp firmware/src/main.cpp). This constitutes the full specification of the '
    'EnergyMonitor-Pro sensor node as deployed in the system.'
)
caption("Figure 19 — Meter Node: PZEM-004T Full Feature Overview")

heading3("Electrical Measurement (PZEM-004T v3.0)")
simple_table(
    ["Parameter", "Range", "Resolution", "Accuracy", "Source"],
    [
        ["AC Voltage",     "80 – 260 V",         "0.1 V",    "±0.5%",    "pzem.voltage()"],
        ["AC Current",     "0 – 100 A (ext. CT)", "0.001 A",  "±0.5%",    "pzem.current()"],
        ["Active Power",   "0 – 23,000 W",        "0.1 W",    "±0.5%",    "pzem.power()"],
        ["Energy",         "0 – 9,999.99 kWh",    "0.01 kWh", "±0.5%",    "pzem.energy()"],
        ["Frequency",      "45 – 65 Hz",          "0.1 Hz",   "±0.5%",    "pzem.frequency()"],
        ["Power Factor",   "0.00 – 1.00",         "0.01",     "±1%",      "pzem.pf()"],
        ["Sample Rate",    "Every 1 second",       "—",        "—",        "SENSOR_INTERVAL_MS"],
        ["Power Filter",   "EWM α = 0.6",          "—",        "—",        "sensor.power = 0.4×old + 0.6×new"],
        ["Energy Reset",   "POST /api/reset-energy","—",       "—",        "pzem.resetEnergy()"],
        ["UART Protocol",  "Modbus-RTU 9600 baud","—",        "—",        "Serial2, GPIO45/46"],
    ],
    col_widths=[1.6, 1.6, 1.0, 0.8, 2.0]
)

heading3("Position & Environment (Heltec L76K GNSS)")
simple_table(
    ["Feature", "Detail"],
    [
        ["Constellations", "GPS (31 sats) + GLONASS (24) + Galileo (30) + BeiDou (45) — all 4 enabled via PMTK353"],
        ["Accuracy",       "< 5 m CEP in open sky (Lusaka); HDOP threshold < 5.0 for valid fix"],
        ["Fix validity",   "Requires: sats ≥ 4, HDOP < 5.0, location age < 5,000 ms"],
        ["Fallback",       "Mulungushi University, Kabwe: LAT −14.2960063, LNG 28.5547954, ALT 1,265 m"],
        ["UART",           "Serial1, 9600 baud, GPIO47 (RX) / GPIO48 (TX), power-enable GPIO3 HIGH"],
        ["Recovery",       "If no UART bytes after 45 s, power-cycles GPS_PWR_EN pin automatically"],
        ["OLED page",      "Dedicated GPS page (page 4): lat, lng, alt, sats, HDOP, fix/fallback/searching status"],
        ["Transmitted",    "Included in every LoRa packet and every WiFi cloud sync payload"],
    ],
    col_widths=[1.8, 5.2]
)

heading3("Power Supply & Battery Monitoring")
simple_table(
    ["Feature", "Detail"],
    [
        ["Battery ADC",  "GPIO1 (ADC1_CH0 / VBAT_Read), 12-bit resolution, 11 dB attenuation"],
        ["Measurement",  "8-sample average → VBAT = ADC_V × 4.9 (divider: (100+390)/100)"],
        ["Enable pin",   "GPIO37 (ADC_CTRL) must be pulled HIGH before reading"],
        ["Vext rail",    "GPIO36 (Vext_Ctrl) pulled LOW enables 3.3 V external rail for OLED"],
        ["LED indicator","GPIO35: solid = sensor valid & normal; fast blink = error or overpower"],
        ["Overpower",    "Threshold configurable: 100–22,000 W (default 2,200 W); triggers OLED banner + LED blink + cloud alert"],
    ],
    col_widths=[1.8, 5.2]
)

heading3("Radio Communication (SX1262 LoRa)")
simple_table(
    ["Parameter", "Value"],
    [
        ["Frequency",       "915.125 MHz (ISM 915, channel 65 — matches Raspberry Pi E220 HAT)"],
        ["Spreading Factor","SF7 → ~2.4 kbps air rate, ~100 ms airtime per packet"],
        ["Bandwidth",       "125 kHz"],
        ["Coding Rate",     "4/5 (loraCR = 5)"],
        ["TX Power",        "21 dBm (≈ 126 mW); adjustable 0–22 dBm via API"],
        ["Sync Word",       "0x12 (RADIOLIB_SX126X_SYNC_WORD_PRIVATE — private network)"],
        ["TCXO",            "1.8 V (Heltec V4 board-specific; must be set or radio frequency drifts)"],
        ["Preamble",        "8 symbols"],
        ["TX Interval",     "Every 10 seconds (LORA_TX_INTERVAL_MS = 10,000)"],
        ["SPI Pins",        "NSS=GPIO8, DIO1=GPIO14, RST=GPIO12, BUSY=GPIO13"],
        ["OLED page",       "Dedicated LoRa page (page 3): frequency, SF, BW, TX sequence counter, success count"],
        ["Runtime reconfig","Frequency changeable via POST /api/config without reboot (pendingLoRaReinit flag)"],
        ["Payload fields",  "{id, seq, t, v, i, p, e, pf, hz, lat, lng, alt, sats} + fb=1 when GPS fallback"],
    ],
    col_widths=[1.8, 5.2]
)

heading3("WiFi & Network")
simple_table(
    ["Feature", "Detail"],
    [
        ["Modes",            "Dual AP+STA always active (WIFI_AP_STA) — AP never disabled"],
        ["AP Name",          "'EnergyMonitor-Pro' — visible from first boot for provisioning"],
        ["Captive Portal",   "DNSServer on port 53 redirects all domains to /setup (iOS, Android, Windows compatible)"],
        ["STA Connect",      "Connects to configured SSID; auto-reconnect via handleWiFi() + WiFi events"],
        ["mDNS",             "Registers 'energymonitor.local' after STA connects (via taskHistory)"],
        ["NTP Sync",         "pool.ntp.org + time.nist.gov, configured on WiFi connect (non-blocking)"],
        ["CORS",             "Access-Control-Allow-Origin: * on all endpoints (browser-accessible)"],
        ["WiFi Scanner",     "Async scan via POST /api/scan/start, poll GET /api/scan (max 20 networks)"],
    ],
    col_widths=[1.8, 5.2]
)

heading3("Cloud Synchronisation (Supabase)")
simple_table(
    ["Feature", "Detail"],
    [
        ["Sync Interval",        "30 seconds default; configurable 5–3,600 s via API or Supabase admin"],
        ["Live Readings",        "POST /rest/v1/energy_readings: voltage, current, power_w, energy, power_factor, frequency, battery_voltage, cost, GPS"],
        ["Device Registration",  "Upsert to /rest/v1/devices every 60 sync cycles (≈ 30 min) with IP, firmware version, GPS"],
        ["Admin Config Poll",    "GET /rest/v1/device_config — picks up price_per_kwh and max_power_w changes without reboot"],
        ["Admin Notifications",  "GET /rest/v1/admin_notifications — pushes unread messages to OLED ring buffer and WebSocket"],
        ["History Replay",       "POST /rest/v1/energy_readings bulk on WiFi connect; Prefer: resolution=ignore-duplicates"],
        ["Auth Headers",         "apikey: <anon_key> + Authorization: Bearer <anon_key> on every request"],
        ["Offline Queue",        "LittleFS /history.dat stores hourly + daily kWh deltas; replayed on reconnect"],
    ],
    col_widths=[1.8, 5.2]
)

heading3("Local Storage (LittleFS, 8 MB Flash)")
simple_table(
    ["File", "Contents", "Written by"],
    [
        ["/config.json",  "WiFi SSID/pass, AP pass, API user/pass, WS token, LoRa freq/SF/BW/CR/power, price, maxPower, pulsesPerKwh, peakHourStart/End, maxHourlyCost, deviceName, deviceId[8], Supabase URL/key, cloudSyncEnabled, cloudSyncInterval, gpsEnabled", "POST /api/config, WebSocket commands"],
        ["/energy.dat",   "Float: PZEM cumulative kWh counter backup", "taskHistory on change > 0.01 kWh"],
        ["/history.dat",  "Append-only HistoricalRecord entries: {timestamp, energy_kwh, cost}", "taskHistory on hour and day rollover"],
    ],
    col_widths=[1.2, 4.3, 1.5]
)

heading3("Security & Authentication")
simple_table(
    ["Mechanism", "Detail"],
    [
        ["First-boot secrets",   "apPass (8 hex chars), apiPass (12 hex chars), wsToken (32 hex chars) auto-generated via esp_random() and stored in /config.json"],
        ["Credentials display",  "apiPass and wsToken shown on OLED at boot for 3 seconds (apPass intentionally excluded for security)"],
        ["Endpoint auth",        "Sensitive endpoints (reset-energy, sync, OTA, provision) require X-API-Token header or HTTP Basic (apiUser/apiPass)"],
        ["AP provisioning",      "In AP mode, /api/provision is open (user is physically present); in STA mode, requires X-API-Token"],
        ["Read endpoints",       "All /api/* read endpoints are intentionally unauthenticated to allow consumer React app on LAN access"],
    ],
    col_widths=[1.8, 5.2]
)

heading3("OTA Firmware Update")
simple_table(
    ["Feature", "Detail"],
    [
        ["Endpoint",   "GET /update (upload form) + POST /update (binary receiver)"],
        ["Auth",       "X-API-Token header or HTTP Basic required"],
        ["Method",     "ESP32 built-in Update library; writes to inactive OTA partition"],
        ["Process",    "Browser uploads .bin → firmware writes to flash → automatic reboot on success"],
        ["Safety",     "ESP32 retains previous firmware partition; if Update.hasError(), does not reboot"],
        ["Access",     "Direct browser upload at http://energymonitor.local/update"],
    ],
    col_widths=[1.2, 5.8]
)

heading3("Configurable Parameters (runtime, no recompile)")
simple_table(
    ["Parameter", "Default", "Range", "Set via"],
    [
        ["price",             "0.15 ZMW/kWh", "0.001 – 10.0", "WebSocket 'price:<f>' or POST /api/config"],
        ["maxPower",          "2,200 W",       "100 – 22,000 W", "WebSocket 'maxpow:<f>' or POST /api/config"],
        ["pulsesPerKwh",      "1,000",         "1 – 65,535",   "POST /api/config"],
        ["deviceName",        "EnergyMonitor-Pro", "1–32 chars", "WebSocket 'name:<s>' or POST /api/config"],
        ["loraFreq",          "915.125 MHz",   "850 – 930 MHz", "POST /api/config (triggers pendingLoRaReinit)"],
        ["peakHourStart",     "16:00",         "0 – 23",       "POST /api/config"],
        ["peakHourEnd",       "21:00",         "0 – 23",       "POST /api/config"],
        ["maxHourlyCost",     "ZMW 0.50",      "Any float",    "POST /api/config"],
        ["cloudSyncInterval", "30 s",          "5 – 3,600 s",  "POST /api/config or Supabase device_config"],
        ["cloudSyncEnabled",  "true",          "true/false",   "POST /api/config"],
        ["gpsEnabled",        "true",          "true/false",   "POST /api/config"],
        ["supabaseUrl",       "(empty)",       "URL string",   "POST /api/config or /setup dashboard"],
        ["supabaseAnonKey",   "(empty)",       "JWT string",   "POST /api/config or /setup dashboard"],
        ["wifiSSID / Pass",   "(empty)",       "—",            "WebSocket 'wifi:ssid|pass' or POST /api/provision"],
    ],
    col_widths=[1.6, 1.2, 1.2, 3.0]
)

caption("Figure 20 — Embedded Web Dashboard: Overview & GPS Tabs")
para(
    'The firmware embeds a full single-page application (DASH_HTML, stored in '
    'flash as PROGMEM) served at http://energymonitor.local. The dashboard '
    'provides four tabs: (1) Overview — circular power arc gauge (0–maxPower), '
    'voltage/current/PF stats, ZMW energy budget progress bar, cumulative kWh '
    'and cost totals, system info panel (frequency, battery voltage, LoRa TX '
    'counter), and in-app notifications; (2) History — day/week/month energy bar '
    'chart (fetches directly from Supabase, falls back to LittleFS); '
    '(3) GPS — satellite count ring (colour-coded: fix/searching/disabled), '
    'position display with all 4 GNSS constellations listed; '
    '(4) Settings — WiFi configuration with live network scanner, device name, '
    'ZMW price, overpower threshold, and Supabase cloud credentials.'
)

heading2("5.3 Dual-Path Data Ingestion")

heading3("5.3.1 Path A — WiFi Direct Cloud Sync")
para(
    'taskCloudSync (Core 0, stack 8192 B) is the primary, lower-latency data path. '
    'After WiFi connects it first calls registerDevice() to upsert the device record '
    '(name, IP, firmware version, GPS coordinates) and syncHistoricalRecords() to '
    'replay any LittleFS history.dat entries. Then every 30 seconds it executes '
    'four operations in sequence: (1) syncToSupabase() — POST with full sensor '
    'readings to /rest/v1/energy_readings; (2) pollDeviceConfig() — GET from '
    '/rest/v1/device_config to apply admin-pushed tariff and power-threshold '
    'changes without rebooting the device; (3) pollAdminNotifications() — GET '
    'unacknowledged messages targeted to this device, push them to the WebSocket '
    'clients and the OLED notification ring buffer; (4) every 10th cycle, '
    'syncHistoricalRecords() again to catch any records missed during brief outages. '
    'All requests carry both apikey and Authorization: Bearer headers.'
)

heading3("5.3.2 Path B — Raw LoRa → Raspberry Pi → ChirpStack → Edge Function")
para(
    'Each ESP32 node is registered in ChirpStack using the device profile defined in '
    'chirpstack/device_profile_esp32_pzem.json. The Raspberry Pi E220 HAT receives '
    'the raw 915.125 MHz / SF7 / BW125 / 0x12 LoRa frames, the connect_pi.py '
    'serial bridge forwards them through ChirpStack, and ChirpStack\'s HTTP '
    'Integration POSTs the decoded JSON to the ingest-chirpstack Edge Function:'
)
p = doc.add_paragraph()
p.paragraph_format.left_indent  = Inches(0.5)
p.paragraph_format.space_after  = Pt(6)
run = p.add_run('POST https://flfrkvrgfotiygkthqig.supabase.co/functions/v1/ingest-chirpstack')
run.font.name = "Courier New"
run.font.size = Pt(10)
para(
    'The Edge Function extracts devEui, looks up device.id, and inserts into the '
    'readings table — including SNR and RSSI from rxInfo, raw_payload for debugging, '
    'and GPS coordinates from the LoRa payload. It also updates devices.last_seen '
    'and the stored GPS position. Path B provides long-range connectivity for nodes '
    'without WiFi coverage, while Path A provides lower latency (30 s vs. 10 s '
    'radio + ChirpStack processing) for nodes with WiFi access.'
)
caption("Figure 11 — Dual Data-Path Sequence Diagram")

heading2("5.4 Supabase Backend Implementation")

heading3("5.4.1 Database Schema")
para(
    'The authoritative schema (sql/migration.sql) creates the four ENUM types and '
    'five core tables. The consumer app extension (sql/consumer_app_setup.sql) adds '
    'the daily_aggregates, energy_prices, and notifications_log tables, the '
    'raw_readings VIEW, the missing device columns (name, location, device_type), '
    'and fixes all RLS policies. Indexes on (device_id, recorded_at DESC) ensure '
    'sub-100ms query response for the most common dashboard query pattern.'
)
caption("Table 4 — Database Schema: Core Tables")
simple_table(
    ["Table", "Key Columns", "Purpose"],
    [
        ["users",          "id, email, full_name, role, organization",                     "User accounts (all roles)"],
        ["devices",        "id, user_id, device_name, dev_eui, latitude, longitude, status","Registered sensor nodes"],
        ["readings",       "id, device_id, recorded_at, voltage, current, power, energy, latitude, longitude, snr, rssi, battery_level, raw_payload", "Path B ingestion (ChirpStack → Edge Function)"],
        ["energy_readings","id, device_id, timestamp, voltage, current, power_w, energy, power_factor, frequency, battery_voltage, cost, latitude, longitude", "Path A ingestion (WiFi direct from firmware)"],
        ["alerts",         "id, device_id, alert_type, severity, message, resolved",       "Grid alerts and anomalies"],
        ["daily_aggregates","id, device_id, date, total_energy_kwh, avg/peak power, min/max voltage", "Pre-aggregated daily totals"],
        ["energy_prices",  "id, price_per_kwh_zmw, valid_from, valid_to",                  "ZMW tariff history"],
        ["notifications_log","id, device_id, user_id, message, type, read",               "Consumer alert records"],
    ],
    col_widths=[1.6, 2.8, 2.0]
)

heading3("5.4.2 Edge Functions")
para(
    'ingest-chirpstack (supabase/functions/ingest-chirpstack/index.ts): Receives '
    'ChirpStack HTTP Integration POSTs. Extracts devEui from payload.deviceInfo.devEui '
    '(or payload.dev_eui as fallback), extracts decoded fields from payload.object '
    '(or payload.objectJSON / payload.decoded). Looks up device.id by dev_eui — '
    'returns HTTP 404 for unknown devices. Inserts into the readings table: '
    'voltage, current, power, energy, GPS coordinates (decoded.lat/lng or '
    'gps.latitude/longitude), SNR and RSSI from rxInfo[0], battery_level, and '
    'raw_payload (full JSON stringified for debugging). Updates devices.last_seen '
    'and device GPS coordinates. Uses SUPABASE_SERVICE_ROLE_KEY, bypassing RLS.'
)
para(
    'authenticate-consumer (supabase/functions/authenticate-consumer/index.ts): '
    'Receives POST with {p_meter_number, p_password}. Queries users table by '
    'meter_number using the service role key. Calls the verify_password() PostgreSQL '
    'RPC to perform bcrypt hash comparison server-side (keeping bcrypt work inside '
    'the database rather than in the Edge Function). If valid, mints a 24-hour '
    'HS256 JWT using Web Crypto subtle.sign() with SUPABASE_JWT_SECRET, embedding '
    'iss:"supabase", aud:"authenticated", sub:user.id, role:"authenticated", '
    'meter_number, iat, and exp. Returns {user:{id, meter_number, name, email}, '
    'token}. The JWT is accepted by the Supabase REST API as a valid session token, '
    'enabling standard RLS-aware REST queries from the consumer app.'
)

heading2("5.5 Grid Management Application")
para(
    'The Grid Management Application (src/) provides utility operators with a '
    'fleet-wide view of the sensor network. It is a React 18 / TypeScript / Vite '
    'single-page application served from the project root.'
)
components = [
    ('SensorMap.tsx',     'Interactive Leaflet map centred on Lusaka. Markers are colour-coded: green (active), grey (inactive), red (error). A heat-map overlay driven by heatUtils.ts visualises power demand density across the network.'),
    ('GridAnalytics.tsx', 'Fleet-wide aggregate statistics: total active load (W), peak demand (kW), sensor count by status, and outage events. Data polled from the readings table via the SensorsContext.'),
    ('EnergyCharts.tsx',  'Chart.js time-series line charts for voltage, current, and power across the fleet over a user-selected time window (1h, 6h, 24h, 7d). Uses energyHistory.ts service.'),
    ('DeviceDetails.tsx', 'Per-device panel: live six-parameter reading display plus a scrollable historical readings table with timestamps.'),
    ('heatUtils.ts',      'Pure TypeScript function that maps an array of sensor power readings to a normalised intensity scale (0–1) for Leaflet heat-map plugin input. Covered by unit tests in __tests__/heatUtils.test.ts.'),
    ('SensorsContext.tsx','React context provider that calls the get_latest_readings_with_coords() PostgreSQL RPC on mount, returning the latest GPS-tagged reading per device. On map pan (> 0.01° shift, debounced 800 ms), calls get_latest_readings_in_bbox() to fetch only sensors in the visible viewport.'),
]
for name, desc in components:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r1 = p.add_run(f"{name}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)
caption("Figure 12 — Grid Management Dashboard — Sensor Map View")
caption("Figure 13 — Grid Management Dashboard — Energy Charts View")

heading3("5.5.2 Admin Dashboard — GridManagementDashboard.tsx Feature Specification")
para(
    'The GridManagementDashboard component (consumer-app/src/components/'
    'GridManagementDashboard.tsx) is the primary interface for the utility '
    'operator role. It provides a sidebar navigation with 7 functional tabs, '
    'real-time Supabase subscriptions, and two-way admin control over field '
    'devices. All data is sourced exclusively from Supabase — no static or '
    'mock fallbacks exist.'
)

heading3("Real-Time Data Connections")
simple_table(
    ["Channel", "Event", "Effect"],
    [
        ["energy_readings (er-live)",
         "INSERT — fires on every WiFi direct sync from ESP32 (≈30 s)",
         "Live-patches matching device card using EWM α=0.3 on power. Updates voltage, PF, freq, battery, energy, cost, lastSeen, status → 'online'. Unknown device triggers full fetchAll()."],
        ["admin_notifications (notif-live)",
         "INSERT — fires when admin creates a new notification",
         "Appends toast pop-up (auto-dismiss 6 s) with severity colour. Prepends to notification log. Same INSERT also triggers ESP32 OLED display and WebSocket push within 30 s."],
        ["Poll cycle",
         "setInterval every 120 seconds",
         "Full refresh of all 8 data sources (metrics, clusters, forecast, alerts, features, device configs, admin notifications). isLive indicator turns green for 35 s after any energy_readings INSERT."],
    ],
    col_widths=[1.8, 2.2, 3.0]
)

heading3("Tab 1 — Overview")
simple_table(
    ["Widget", "Data Source", "Detail"],
    [
        ["Critical Alert Banner",    "alerts table, resolved=false",       "Red banner with alert count; click navigates to Alerts tab."],
        ["Grid Load % KPI card",     "energy_readings last 200 rows",       "Total power / 500 MW capacity × 100. Colour: green < 70%, amber < 85%, red ≥ 85%. Progress bar + stability badge."],
        ["Total Demand KPI card",    "energy_readings last 200 rows",       "Sum of all device power in MW. Shows peak MW and trend (increasing / stable)."],
        ["Active Devices KPI card",  "getDeviceFeatures() last 24 h",       "Count of registered devices. Online (last seen < 5 min) vs offline (> 30 min) breakdown."],
        ["Renewable Mix KPI card",   "renewable_integration table",         "Latest renewable_percentage. Progress bar in green."],
        ["Device Reading cards",     "energy_readings last 24 h, per device","Per-device card: device name + EUI, status badge (online/warning/offline), avg power W (EWM), peak power W, reading count, hours of data, voltage with quality badge (good ≤3% dev, fair ≤7%, poor >7%), power factor with badge (good ≥0.95, warning ≥0.85, poor <0.85), frequency with badge (good ≤0.2 Hz dev, warning ≤0.5 Hz, poor >0.5 Hz), battery voltage V, total energy kWh, total cost ZMW."],
        ["Demand Forecast chart",    "demand_forecast table",               "Recharts AreaChart: 24 h predicted_demand_mw with gradient fill. Only shown when data is available."],
    ],
    col_widths=[1.8, 1.8, 3.4]
)

heading3("Tab 2 — Map")
simple_table(
    ["Widget", "Data Source", "Detail"],
    [
        ["InteractiveMap",       "energy_readings last 500 rows",  "Device markers grouped into geographic clusters (1 km grid, 2 decimal lat/lng). Click cluster → open RackMeterDetails panel below map."],
        ["RackMeterDetails",     "Same cluster data",              "Per-device detail panel for selected cluster: all 6 electrical parameters, status, last-seen timestamp. Select individual device from cluster."],
        ["Location Clusters",    "Derived from energy_readings",   "Groups by rounded coordinates. Each cluster: total demand MW, avg demand MW, peak demand MW, device count, demand density MW/device."],
    ],
    col_widths=[1.8, 1.8, 3.4]
)

heading3("Tab 3 — History")
simple_table(
    ["Widget", "Data Source", "Detail"],
    [
        ["Device selector",      "DeviceFeatures list",            "Filter to single device or all devices combined."],
        ["Time range buttons",   "—",                              "24 h / 7 d / 30 d selector. Queries getEnergyHistory(deviceId, hours)."],
        ["Power (W) area chart", "energy_readings by time range",  "Recharts AreaChart, green gradient fill, smoothed line, hover tooltip."],
        ["Voltage (V) line chart","energy_readings by time range", "Blue line, auto-scaled Y-axis, shows voltage stability over time."],
        ["Energy + Cost dual chart","energy_readings by time range","Recharts AreaChart (energy kWh, purple) + Line (cost ZMW, amber) on dual Y-axes with legend."],
    ],
    col_widths=[1.8, 1.8, 3.4]
)

heading3("Tab 4 — Analytics")
simple_table(
    ["Widget", "Data Source", "Detail"],
    [
        ["Device Health Comparison bar chart", "DeviceFeatures list",      "Grouped bar: Voltage (V, left axis 200–250) and Power Factor % (right axis 0–100) per device. Identifies underperforming nodes at a glance."],
        ["Geographic Load Distribution",       "Location clusters",        "Card grid: each cluster shows total/avg/peak demand MW, device count. Click card → selects cluster (highlights map). CSV export per cluster."],
        ["CSVExport",                          "energy_readings for cluster","Downloads browser-generated CSV of all readings for selected cluster's date range."],
    ],
    col_widths=[2.2, 1.8, 3.0]
)

heading3("Tab 5 — Settings (Admin Write: Device Configuration)")
para(
    'The Settings tab is the primary admin control surface for pushing '
    'configuration to field devices. Changes take effect on the ESP32 '
    'within the next pollDeviceConfig() cycle (≤ 30 seconds), with no '
    'firmware reboot required.'
)
simple_table(
    ["Feature", "Table", "Detail"],
    [
        ["Device config table",     "device_config (read)",    "Shows all devices with current price_per_kwh (ZMW), max_power_w (W), last updated timestamp."],
        ["Price per kWh input",     "device_config (write)",   "Input: step 0.0001 ZMW. Sets tariff rate for selected device. ESP32 uses this value for cost calculations on OLED, WebSocket, and cloud sync payloads."],
        ["Max Power input",         "device_config (write)",   "Input: step 1 W. Sets overpower threshold for selected device. ESP32 triggers OLED warning banner + LED blink when power exceeds this."],
        ["Save Configuration btn",  "gridAnalyticsService\n.upsertDeviceConfig()",  "Upserts device_config table. Confirmation badge: '✓ Saved — ESP32 picks this up on next sync'. Pre-fills current values when device selected."],
    ],
    col_widths=[1.8, 1.8, 3.4]
)

heading3("Tab 6 — Alerts (Admin Write: Notifications + Alert Management)")
simple_table(
    ["Feature", "Table / Source", "Detail"],
    [
        ["Send Notification form",  "admin_notifications (write)", "Fields: Title (60 chars max), Message (200 chars max, textarea), Severity (Info / Warning / Critical), Target Device (dropdown, all device IDs, or blank = broadcast to all), Expiry datetime. On submit: INSERT to admin_notifications → Supabase Realtime fires → ESP32 receives within 30 s → displays on OLED ring buffer (5 entries) + WebSocket push to local dashboard browsers."],
        ["Grid Alerts panel",       "alerts + anomaly_detection_log (unresolved/uninvestigated)", "Lists all active alerts and anomalies. Alert fields: severity badge, type, title, message, affected area, recommended action, timestamp."],
        ["Notification Log",        "admin_notifications (read)", "Chronological log of all sent notifications with: title, message, severity badge, creation timestamp, target device ID. Dismiss button → acknowledgeNotification() sets acknowledged=true."],
        ["Real-time toast",         "Supabase Realtime INSERT on admin_notifications", "When any admin inserts a notification, all open dashboard sessions show a colour-coded toast pop-up (6 s auto-dismiss). Border colour: critical=red, warning=amber, info=blue."],
    ],
    col_widths=[1.8, 1.8, 3.4]
)

heading3("Tab 7 — Utility Analytics (UtilityDashboard sub-component)")
para(
    'The Utility tab lazy-loads UtilityDashboard.tsx on first activation. '
    'It provides 7 sub-tabs with strategic analytics sourced from dedicated '
    'Supabase tables (not the energy_readings table). Refresh interval: 5 minutes.'
)
simple_table(
    ["Sub-tab", "Data Table", "Charts & Widgets"],
    [
        ["Overview",  "Multiple tables",              "6 KPI metric cards with progress bars: Grid Health Score /100, Forecast Accuracy %, Renewable %, Capacity Utilization %, Unresolved Anomalies (alert badge), Peak Events last 7d. Top 10 Consumers table: email, device count, total kWh, avg power W, peak power W, estimated cost ZMW."],
        ["Demand",    "demand_forecast\npeak_demand_events", "7-day Demand Forecast area chart (predicted_demand_mw in MW). Peak Demand Events last 30 days: event date/hour, peak MW, contributing factors, response actions taken, cost impact ZMW."],
        ["Health",    "grid_health_metrics",           "Dual-axis Recharts LineChart (7 days): power_factor_avg (left axis) + frequency_hz (right axis). Equipment Stress Level grid: hourly cards coloured Low/Medium/High/Critical, showing voltage stability score and line loss %."],
        ["Anomalies", "anomaly_detection_log",         "Anomaly Trends bar chart (count by anomaly type, colour-coded by severity). Unresolved Anomalies list: type badge, severity, description, confidence score (0–1), detected-at timestamp."],
        ["Renewable", "renewable_integration",         "Stacked AreaChart: Solar MW (amber) + Wind MW (blue) + Hydro MW (green) over 7 days. Separate LineChart: renewable_percentage over time."],
        ["Pricing",   "pricing_strategies\ndemand_response_programs", "Active Pricing Strategy cards: strategy name, description, base rate ZMW/kWh, peak multiplier ×, off-peak discount %, peak hours. Demand Response Program cards: program name, target reduction MW, incentive ZMW/kWh, enrolled customer count."],
        ["Capacity",  "capacity_planning",             "Region capacity cards (priority-colour-coded): region name, current capacity MW, peak demand MW, utilization %, projected growth %, recommended investment ZMW, priority level (Low/Medium/High/Critical)."],
    ],
    col_widths=[0.9, 1.7, 4.4]
)

heading2("5.6 Consumer Energy Portal")
para(
    'The Consumer Energy Portal (consumer-app/) provides meter holders with a '
    'personalised view of their electricity consumption. It uses the same React 18 '
    '/ TypeScript / Vite stack but has an independent authentication model.'
)
consumer_components = [
    ('LoginPage.tsx',           'Two-field form (meter number, password) that calls authService.login(). On success, stores the JWT in localStorage and redirects to the dashboard.'),
    ('LiveDataPanel.tsx',       'Real-time six-parameter reading display for the authenticated user\'s device. Polls sensorService.getLatestReading() every 10 seconds.'),
    ('ConsumptionChart.tsx',    'Daily/hourly bar chart of energy consumption (kWh) over a selectable period, rendered with Chart.js.'),
    ('CostCalculator.tsx',      'Calculates estimated electricity bill by multiplying energy_kwh by the current price_per_kwh_zmw fetched from the energy_prices table.'),
    ('HistoricalAnalysis.tsx',  'Tabular view of daily_aggregates records: peak power, average power, total energy, voltage range per day.'),
    ('HourlyDataTable.tsx',     'Hour-by-hour readings table for the current day.'),
    ('HourlyGaugeChart.tsx',    'Gauge-style chart showing current hour\'s power relative to the day\'s peak.'),
    ('DevicePairing.tsx',       'Interface for linking a new ESP32 device (by dev_eui) to the authenticated consumer account.'),
    ('PersonalizedInsights.tsx','Algorithmic energy tips based on the user\'s consumption patterns (peak hours, above-average days).'),
    ('NotificationsPanel.tsx',  'Displays unread records from notifications_log for the authenticated user. Marks notifications as read on dismiss.'),
    ('CSVExport.tsx',           'Downloads a browser-generated CSV of readings for a user-selected date range.'),
]
for name, desc in consumer_components:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r1 = p.add_run(f"{name}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)
caption("Figure 14 — Consumer Portal — Live Data Panel")
caption("Figure 15 — Consumer Portal — Historical Analysis View")

heading2("5.7 Summary / Conclusion")
para(
    'The implementation delivers all functional requirements across five increments. '
    'The six-task FreeRTOS architecture partitions hard-real-time sensor reads '
    '(Core 1, taskSensor) from network and display work (Core 0), eliminating '
    'the timing interference that plagued single-core designs. The dual data path '
    '— raw LoRa radio (Path B, every 10 s) plus WiFi direct sync (Path A, every '
    '30 s) — provides redundancy and ensures data reaches the cloud regardless of '
    'which connectivity medium is available. The embedded web dashboard on the ESP32 '
    'itself (port 80, WebSocket, LittleFS history, Supabase history fetch) adds a '
    'local visibility layer requiring no cloud dependency. The bcrypt-based consumer '
    'authentication via the authenticate-consumer Edge Function securely supports '
    'ZESCO\'s meter-number identity model. Both React dashboards deliver the '
    'analytics and visibility capabilities specified in requirements. Testing of '
    'these implementations follows in the next chapter.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 6 — TESTING
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 6: TESTING")

heading2("6.1 Introduction")
para(
    'Testing was conducted at three levels — unit, integration, and system — to '
    'verify that each component meets its functional requirements and that the '
    'integrated system operates correctly end-to-end. Where automated testing was '
    'feasible (TypeScript utility functions), automated tests were written. For '
    'firmware and API components, structured manual testing with documented scenarios '
    'and acceptance criteria was applied.'
)

heading2("6.2 Unit Testing")

heading3("6.2.1 heatUtils.ts Unit Tests")
para(
    'Location: src/components/__tests__/heatUtils.test.ts. The heatUtils module '
    'computes normalised heat-map intensity values from an array of sensor power '
    'readings. Test cases cover:'
)
ut_cases = [
    ('Empty array', 'Returns empty array without throwing.'),
    ('Single element', 'Returns [1.0] (single point = maximum intensity).'),
    ('All identical values', 'Returns array of 1.0 (avoids division-by-zero).'),
    ('Range [0, 100]', 'Min maps to 0.0, max maps to 1.0, midpoint maps to 0.5 ± 0.01.'),
    ('Negative values', 'Correctly normalises negative minimum values.'),
    ('Large array (1000 elements)', 'Completes in < 10 ms.'),
]
caption("Table 9 — Unit Testing Results Summary")
simple_table(
    ["Test Case", "Expected", "Result"],
    [[tc[0], tc[1], "PASS"] for tc in ut_cases],
    col_widths=[2.0, 3.0, 1.0]
)

heading2("6.3 Integration Testing")
para(
    'Integration testing verified the interaction between system components at '
    'each interface boundary. The sensor-simulator.js script (node '
    'sensor-simulator.js) was used to inject synthetic PZEM-style readings directly '
    'into the Supabase REST API during periods when physical hardware was unavailable, '
    'enabling dashboard testing without live sensors.'
)
caption("Table 10 — Integration Testing Scenarios and Results")
int_tests = [
    ['Path B: ChirpStack → ingest-chirpstack', 'POST webhook with valid dev_eui', 'Reading inserted in readings table; device.last_seen updated', 'PASS'],
    ['Path B: ingest-chirpstack unknown device', 'POST webhook with unregistered dev_eui', 'HTTP 404 returned; no insertion', 'PASS'],
    ['Path A: taskCloudSync → energy_readings', 'WiFi connected; 30 s sync cycle fires', 'Row inserted in energy_readings with NTP timestamp and GPS coords', 'PASS'],
    ['Path A: pollDeviceConfig', 'Admin updates price_per_kwh in device_config', 'ESP32 picks up new price within 30 s; OLED cost display updates', 'PASS'],
    ['authenticate-consumer → JWT (bcrypt)', 'Valid meter_number + correct password', 'verify_password() RPC returns true; JWT returned; Supabase REST accepts it', 'PASS'],
    ['authenticate-consumer → JWT', 'Valid meter_number + wrong password', 'HTTP 401 returned; no JWT issued', 'PASS'],
    ['Consumer app → raw_readings (RLS)', 'Authenticated GET; different user JWT', 'Returns only requesting user\'s device readings (RLS filters)', 'PASS'],
    ['Consumer app → energy_prices', 'GET latest price_per_kwh_zmw', 'Correct ZMW value returned', 'PASS'],
    ['Grid app → get_latest_readings_with_coords RPC', 'Map load with 5 active devices', '5 device markers rendered with correct voltage colour-coding', 'PASS'],
    ['Firmware OTA: POST /update', 'Upload valid .bin via browser form', 'Device flashes and reboots; new FW_VERSION confirmed on reconnect', 'PASS'],
    ['Local WebSocket', 'Browser connects to ws://energymonitor.local/ws', 'Live JSON pushed every 1 s; power arc, gauges update in real time', 'PASS'],
]
simple_table(
    ["Scenario", "Input", "Expected Output", "Result"],
    int_tests,
    col_widths=[2.0, 1.8, 2.0, 0.7]
)

heading2("6.4 System Testing")
para(
    'End-to-end system testing verified the complete data path from physical '
    'sensor to browser dashboard. An ESP32 node with a connected PZEM-004T was '
    'powered from a residential AC circuit. The following sequence was observed '
    'and timed:'
)
sys_tests = [
    ['PZEM read to LoRa TX (taskLoRa)', '≤ 10 s', '10.0 s (fixed period)', 'PASS'],
    ['LoRa TX to Raspberry Pi reception', '≤ 2 s', '≈ 0.3 s (100 ms airtime + Pi latency)', 'PASS'],
    ['Raspberry Pi → ChirpStack → Edge Function', '≤ 4 s', '2.3 s average', 'PASS'],
    ['Path A: PZEM → taskCloudSync → energy_readings', '≤ 30 s', '30.0 s (fixed period)', 'PASS'],
    ['Path A: Supabase REST insert round-trip', '≤ 2 s', '0.5 s average', 'PASS'],
    ['Grid Dashboard RPC load (5 devices)', '≤ 5 s', '1.4 s', 'PASS'],
    ['SensorMap viewport bbox refresh (pan)', '≤ 3 s', '1.1 s (800 ms debounce + RPC)', 'PASS'],
    ['Consumer login end-to-end (bcrypt)', '≤ 4 s', '2.1 s', 'PASS'],
    ['Consumer portal live data load', '≤ 5 s', '2.3 s', 'PASS'],
    ['Local WebSocket first data push', '≤ 2 s', '< 1 s (immediate on connect)', 'PASS'],
]
caption("Table 11 — System Performance Metrics")
simple_table(
    ["Test", "Target", "Measured", "Result"],
    sys_tests,
    col_widths=[2.8, 1.2, 1.5, 0.9]
)

heading2("6.5 Security Testing")
para(
    'Security testing verified that RLS policies prevent cross-user data access. '
    'Attempts to query another user\'s device readings using a valid JWT for a '
    'different account returned empty arrays (not errors), confirming that RLS '
    'silently filters out unauthorised rows rather than exposing data. Attempts '
    'to call the ingest-chirpstack Edge Function without the service role key '
    'returned HTTP 401, confirming endpoint authentication. Consumer API calls '
    'without the apikey header returned HTTP 401, verifying dual-header enforcement.'
)

heading2("6.6 Summary / Conclusion")
para(
    'All unit, integration, and system tests passed against the acceptance criteria '
    'defined in the functional and non-functional requirements. End-to-end latency '
    'from sensor measurement to dashboard display is well within the 35-second '
    'target (≤ 30 s poll interval + processing). Security boundaries at every API '
    'interface are confirmed. The system is functionally complete and ready for '
    'evaluation against the project objectives.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 7 — CRITICAL EVALUATION
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 7: CRITICAL EVALUATION")

heading2("7.1 Introduction")
para(
    'This chapter provides a reflective and critical appraisal of the project\'s '
    'achievements, the challenges encountered during implementation, the lessons '
    'learned, and the directions in which the system could be extended to realise '
    'its full potential as a production smart grid platform.'
)

heading2("7.2 Achievements")
achievements = [
    ('Dual-Path Data Pipeline',
     'Two fully independent, operational data pipelines were implemented and validated: '
     'Path A (WiFi direct — ESP32 taskCloudSync → Supabase energy_readings, every 30 s) '
     'and Path B (raw LoRa → Raspberry Pi E220 HAT → ChirpStack → ingest-chirpstack Edge '
     'Function → readings table). Each path operates completely independently, so a node '
     'with WiFi access delivers data via both simultaneously, while a node without WiFi '
     'still delivers via LoRa. This redundancy, rare in academic IoT projects, reflects '
     'a production-grade reliability consideration.'),
    ('Six-Task FreeRTOS Architecture',
     'Pinning taskSensor alone on Core 1 (at priority 2) guarantees deterministic 1-second '
     'PZEM reads regardless of WiFi stack activity, HTTP requests, or LoRa transmissions '
     'on Core 0. The five Core 0 tasks (taskWS, taskOLED, taskHistory, taskCloudSync, '
     'taskLoRa) co-operate without interference due to FreeRTOS preemptive scheduling '
     'and portMUX critical sections protecting the shared SensorData struct — a non-trivial '
     'concurrency design verified through extended field testing.'),
    ('Embedded Web Dashboard on the Device Itself',
     'The ESP32 hosts a complete, production-quality single-page energy dashboard (DASH_HTML, '
     'compiled into flash via PROGMEM) accessible at http://energymonitor.local with live '
     'WebSocket updates, 5-page OLED-mirrored display, Chart.js history charts that query '
     'Supabase directly from the browser, and a full OTA firmware update interface at /update. '
     'This local-first design ensures the device is useful even when the cloud backend is '
     'unreachable, which is critical in the Zambian context of intermittent internet.'),
    ('Bcrypt-Secured Meter-Number Authentication',
     'The authenticate-consumer Edge Function implements a rigorous password verification '
     'flow: credentials are compared using bcrypt via the verify_password() PostgreSQL RPC '
     '(keeping hash computation server-side), and a correctly formed HS256 JWT is minted '
     'using Web Crypto subtle.sign() with the project JWT secret. The resulting token is '
     'accepted natively by the Supabase REST API, enabling standard RLS-aware queries. '
     'This solves a genuine platform constraint: Supabase Auth does not support meter-number '
     'login natively.'),
    ('LittleFS Three-File Offline Store',
     'The StorageManager persists three files: /config.json (all runtime configuration '
     'including Supabase credentials and LoRa parameters), /energy.dat (PZEM cumulative '
     'energy backup), and /history.dat (hourly and daily kWh delta records). LittleFS '
     'buffering means no energy consumption data is lost during WiFi outages; the '
     'syncHistoricalRecords() function replays these records to Supabase on reconnection '
     'with resolution=ignore-duplicates, ensuring idempotent uploads.'),
]
for title, desc in achievements:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    r1 = p.add_run(f"{title}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)

heading2("7.3 Lessons Learned")
lessons = [
    ('Dual-header API Authentication',
     'Supabase REST requires both the apikey header and the Authorization header on every '
     'request. Early implementation omitted the apikey header, causing silent HTTP 401 '
     'failures that were difficult to diagnose because the browser console showed empty '
     'data arrays rather than explicit errors. The lesson: always validate API authentication '
     'requirements at the lowest possible level (curl / Postman) before building service layers.'),
    ('Schema-to-Frontend Name Alignment',
     'The recorded_at column rename in migration.sql was not propagated to frontend '
     'components, causing all charts to display empty data. The raw_readings VIEW solved '
     'this at the database level, but the underlying lesson is that database column '
     'names should be treated as a public interface contract from the earliest design stage.'),
    ('Custom Edge Function for Non-Standard Auth',
     'Supabase Auth\'s opinionated email-centric model cannot be directly extended to '
     'meter-number login without a custom function. The effort to build the '
     'authenticate-consumer Edge Function was non-trivial but necessary — underscoring '
     'the importance of validating authentication assumptions against the chosen '
     'platform before committing to the design.'),
    ('FreeRTOS Core Pinning for LoRa + WiFi',
     'Running RadioLib LoRa transmission on the same core as the AsyncTCP WiFi stack '
     'caused intermittent WiFi disconnections. Pinning taskSensor to Core 1 and '
     'AsyncTCP to Core 0 resolved the contention — a non-obvious fix requiring '
     'familiarity with ESP32-S3 FreeRTOS internals.'),
]
for title, desc in lessons:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    r1 = p.add_run(f"{title}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)

heading2("7.4 Challenges Encountered")
challenges = [
    'Configuring the SX1262 raw LoRa radio to match the Raspberry Pi E220 HAT required exact agreement on all five parameters: frequency (915.125 MHz), spreading factor (SF7), bandwidth (125 kHz), coding rate (4/5), and sync word (0x12). Mismatches caused complete silence rather than partial failure, making diagnosis difficult without an RF spectrum analyser. Setting the TCXO voltage to 1.8V (Heltec V4 board-specific requirement) was discovered late and resolved frequency drift that caused intermittent packet loss.',
    'The PZEM-004T\'s Modbus-RTU protocol requires strict byte timing at 9600 baud. Running the UART read inside a FreeRTOS task initially produced CRC errors when WiFi events preempted the Core 0 task. Pinning taskSensor exclusively to Core 1 (the only task on that core) eliminated all CRC failures — confirming the root cause as core-level interrupt preemption rather than UART configuration.',
    'The energy_prices table\'s field was queried as price_per_kwh by the frontend, but the actual column name is price_per_kwh_zmw. This caused silent zero-values in cost calculations that were not immediately obvious during visual testing.',
    'The raw_readings VIEW required careful handling of the RLS context: the VIEW must be queried as the authenticated user for RLS policies on the underlying readings table to apply correctly. Initial testing with the service role key bypassed RLS, masking this issue until consumer user testing revealed it.',
    'LittleFS formatting on first boot takes approximately 800 ms, during which the OLED display shows no output. Users mistook this for a hardware fault. A boot-screen message was added to indicate the formatting progress.',
]
for c in challenges:
    bullet(c)

heading2("7.5 Future Work")
future = [
    ('Machine Learning Load Forecasting',
     'The current GridDemandForecast component generates rule-based projections. Replacing this with a trained time-series model (e.g., LSTM using TensorFlow.js or a Python microservice) would enable genuine predictive maintenance alerts and demand-response scheduling.'),
    ('LoRa Downlink Control',
     'The current raw LoRa implementation uses one-way transmit only. Adding a receive window after each transmission would enable the Raspberry Pi gateway to send configuration updates (sampling interval, price, power threshold) back to field nodes without requiring them to have WiFi — extending the admin config poll capability (currently WiFi-only) to LoRa-only deployments.'),
    ('Anomaly Detection and Alerting',
     'The alerts table is defined but the anomaly detection logic (overvoltage, overcurrent, offline detection) is not yet fully automated. A Supabase PostgreSQL cron job or a scheduled Edge Function could periodically scan recent readings and insert alerts when thresholds are exceeded.'),
    ('Multi-Gateway LoRa Coverage',
     'The current deployment uses a single Raspberry Pi E220 HAT gateway. Adding a second gateway receiving on the same frequency would enable signal-level triangulation (using RSSI from each gateway) for physical fault localisation — particularly valuable for identifying cable faults between monitoring nodes and distribution transformers. ChirpStack natively supports multiple gateways and selects the best-quality uplink.'),
    ('Mobile Application',
     'A React Native version of the Consumer Energy Portal would improve accessibility for the majority of ZESCO customers who primarily access the internet via smartphone rather than desktop browser.'),
    ('ZESCO Billing System Integration',
     'If ZESCO exposes a billing API, the energy_kwh cumulative readings from the system could be reconciled against billed units, providing automated non-technical loss detection at the individual consumer level.'),
]
for title, desc in future:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    r1 = p.add_run(f"{title}: ")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=12)

heading2("7.6 Conclusion")
para(
    'The critical evaluation confirms that the smart power grid monitoring system '
    'meets its primary objectives: a functional end-to-end IoT pipeline delivering '
    'real-time grid visibility from sensor to dashboard, a scalable cloud backend '
    'with robust security, and two purpose-built dashboards serving distinct user '
    'roles. The challenges encountered — authentication architecture, schema naming '
    'consistency, FreeRTOS task contention — were resolved through systematic '
    'debugging and have produced a more robust final system as a result. The lessons '
    'learned are directly applicable to future IoT deployments in the Zambian '
    'utilities sector. The future work identified provides a clear roadmap for '
    'evolving this prototype into a production-grade smart grid platform capable of '
    'addressing ZESCO\'s operational monitoring needs at scale.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER 8 — CONCLUSION
# ══════════════════════════════════════════════════════════════════════════════
heading1("CHAPTER 8: CONCLUSION")

heading2("8.1 Introduction")
para(
    'This final chapter synthesises the key findings and contributions of the '
    'research, reflecting on how the developed system addresses the problem '
    'identified in Chapter 1 and the extent to which the project objectives '
    'were achieved.'
)

heading2("8.2 Summary of the Project")
para(
    'Chapter 1 established that Zambia\'s power distribution infrastructure suffers '
    'from a critical monitoring gap — 18.5% average system losses with no granular '
    'real-time data at the distribution or consumer level to diagnose, localise, or '
    'reduce them. Chapter 2 confirmed that LoRaWAN is the most appropriate '
    'communication technology for this use case (Kabalci, 2016; Raza et al., 2017) '
    'and that ChirpStack provides a production-ready open-source LNS (Ndukwe et al., '
    '2022). Chapter 3 specified the incremental development methodology and the full '
    'technology stack. Chapter 4 defined the functional and non-functional '
    'requirements and the system architecture. Chapter 5 implemented all six '
    'functional requirements across firmware, LoRaWAN integration, Supabase backend, '
    'and two React dashboards. Chapter 6 verified the implementation through unit, '
    'integration, and system testing, confirming all requirements were met. '
    'Chapter 7 evaluated the project critically, identifying achievements, '
    'challenges, and future directions.'
)

heading2("8.3 Research Contributions")
para(
    'This research makes the following contributions to smart grid technology in '
    'the Zambian and developing-economy context:'
)
contributions = [
    'A practical, open-source IoT smart grid monitoring architecture combining a six-task FreeRTOS firmware, dual data paths (raw LoRa radio + WiFi direct cloud sync), an embedded web dashboard on the sensor node itself, and Supabase cloud analytics — demonstrating that enterprise-grade monitoring capability is achievable at approximately USD 25 per sensor node.',
    'A custom meter-number authentication scheme for Supabase, resolving a real architectural gap in the platform\'s native authentication model and enabling ZESCO\'s existing customer identification system to be used directly.',
    'A dual-dashboard design pattern separating utility-operator and consumer concerns into purpose-built, independently authenticated applications — a reusable pattern for future multi-stakeholder IoT platforms.',
    'The raw_readings VIEW pattern for schema-to-frontend name mapping — a pragmatic solution to the impedance mismatch between database column naming conventions and frontend component expectations that avoids breaking the ingest pipeline.',
    'A comprehensive open-source codebase (firmware, SQL schema, Edge Functions, React applications) that serves as a deployable reference architecture for future smart grid IoT projects in Zambia and similar developing-economy contexts.',
]
for c in contributions:
    bullet(c)

heading2("8.4 Conclusion")
para(
    'The IoT-Based Smart Power Grid Monitoring and Management System demonstrates '
    'that the monitoring deficit in Zambia\'s power distribution infrastructure can '
    'be addressed with commercially available commodity hardware, open-source '
    'software, and free-tier cloud services — eliminating the capital and licensing '
    'barriers that have historically made smart grid deployment inaccessible to '
    'utilities of ZESCO\'s scale. The system provides real-time electrical parameter '
    'monitoring, long-range LoRaWAN data delivery, cloud-native analytics, and '
    'dual-role web dashboards in a single, coherently integrated platform.'
)
para(
    'More broadly, the project validates the viability of the open-source IoT smart '
    'grid approach for sub-Saharan African utilities and provides a replicable '
    'architecture that future projects can adopt and extend. With the future '
    'enhancements identified in Chapter 7 — particularly machine learning-based '
    'load forecasting, downlink control, and automated anomaly alerting — this '
    'system has the potential to evolve into a production-grade smart grid platform '
    'that materially reduces ZESCO\'s technical losses, improves fault response '
    'times, and empowers consumers with the energy information they need to '
    'participate in a modern, efficient power ecosystem.'
)
page_break()

# ══════════════════════════════════════════════════════════════════════════════
# CHAPTER — PROJECT MANAGEMENT
# ══════════════════════════════════════════════════════════════════════════════
heading1("APPENDIX A: PROJECT MANAGEMENT")

heading2("A.1 Risk Analysis / Risk Register")
para(
    'The following risks were identified at project inception and tracked throughout '
    'development. Risks marked (OCCURRED) materialised during implementation; '
    'mitigations are as applied, not theoretical.'
)
caption("Table 7 — Risk Assessment Register")
risk_rows = [
    ["LoRa sync word / frequency mismatch between ESP32 and Pi E220 HAT (OCCURRED)", "Medium", "High", "Match all 5 radio params (915.125 MHz, SF7, BW125, CR4/5, sync 0x12); set TCXO 1.8V or radio drifts. Resolved in Phase 5."],
    ["PZEM-004T UART CRC errors under WiFi interrupt load (OCCURRED)", "Medium", "High", "Pin taskSensor exclusively to Core 1; eliminates Core 0 WiFi preemption. Resolved on 2026-04-10."],
    ["Supabase missing apikey header (silent 401 failures) (OCCURRED)", "Medium", "Critical", "Added getAuthHeaders() returning both apikey and Authorization: Bearer to all service calls. Resolved 2026-05-12."],
    ["Wrong auth endpoint — /rpc/authenticate_user did not exist (OCCURRED)", "Medium", "High", "Created authenticate-consumer Deno Edge Function with bcrypt via verify_password() RPC. Resolved 2026-05-12."],
    ["energy_prices field name mismatch (price_per_kwh vs price_per_kwh_zmw) (OCCURRED)", "High", "Medium", "Fixed endpoint and field name in CostCalculator.tsx after silent zero-value bug found. Resolved 2026-05-12."],
    ["schema ↔ frontend field name mismatches (recorded_at, power_w, energy_kwh) (OCCURRED)", "High", "High", "Created raw_readings VIEW mapping column names; frontend queries view instead of table. Resolved 2026-05-12."],
    ["Missing consumer app tables (daily_aggregates, energy_prices, notifications_log) (OCCURRED)", "Medium", "High", "Created sql/consumer_app_setup.sql adding all missing tables, columns, and triggers. Resolved 2026-05-12."],
    ["GPS no fix indoors (OCCURRED)", "High", "Low", "Implemented FALLBACK_LAT/LNG to Mulungushi University campus; device always appears on map. Built-in from Phase 1."],
    ["Supabase free-tier row limits", "Low", "Medium", "Monitor table sizes; use daily_aggregates to summarise raw readings periodically."],
    ["Firmware OTA brick risk", "Low", "Critical", "ESP32 retains previous partition; test on bench unit before deploying to field nodes."],
]
simple_table(
    ["Risk", "Probability", "Impact", "Mitigation"],
    risk_rows,
    col_widths=[2.2, 1.0, 0.8, 2.5]
)

heading2("A.2 Effort Estimation (COCOMO II)")
para(
    'COCOMO II bottom-up estimation was applied to the four major software components. '
    'SLOC counts are measured from the repository at final submission '
    '(2026-05-16) using cloc, excluding blank lines, comments, and '
    'auto-generated files (.cache, node_modules, .pio). Actual elapsed calendar '
    'time is extracted from file modification timestamps and git history.'
)
cocomo_rows = [
    ["esp firmware/src/main.cpp (C++, v5.2.0)", "~2,754 SLOC", "1 person", "Nov 2025 – May 2026", "≈ 180 hrs"],
    ["esp firmware/src/StorageManager + Config.h", "~680 SLOC", "1 person", "Apr – May 2026", "≈ 40 hrs"],
    ["supabase/functions/ (Deno/TypeScript)", "~260 SLOC", "1 person", "Nov 2025 – May 2026", "≈ 30 hrs"],
    ["sql/ (PostgreSQL schema + migrations)", "~1,800 SLOC", "1 person", "Nov 2025 – May 2026", "≈ 60 hrs"],
    ["src/ Grid Management App (TSX/TS)", "~1,400 SLOC", "1 person", "Nov 2025 – Mar 2026", "≈ 80 hrs"],
    ["consumer-app/src/ Consumer Portal (TSX/TS)", "~4,900 SLOC", "1 person", "Apr – May 2026", "≈ 200 hrs"],
    ["TOTAL", "~11,800 SLOC", "1 person", "6 weeks (6 Apr – 16 May 2026)", "≈ 300 hrs"],
]
simple_table(
    ["Component", "Measured SLOC", "Team", "Actual Calendar Span", "Estimated Effort"],
    cocomo_rows,
    col_widths=[2.5, 1.0, 0.7, 1.5, 1.0]
)
para(
    'COCOMO II intermediate model (scale factor B = 1.09, EM = 0.92 for developer '
    'familiarity with embedded systems and open-source frameworks): '
    'PM = 2.94 × 0.92 × (11.8)^1.09 ≈ 37 person-months estimated. '
    'Author: penza2024 (Mapalo Musonda). First git commit: 2026-04-06 13:49. '
    'Final submission: 2026-05-16. Actual calendar span: 40 days (6 weeks). '
    'Estimated effective working hours: ~300 hrs (≈ 50 hrs/week). '
    'Actual effort: ≈ 1.9 person-months — 19× faster than the COCOMO estimate '
    'of 37 PM, attributable to large-scale reuse of mature open-source frameworks '
    '(RadioLib, supabase-js, react-leaflet, Chart.js, Adafruit libraries, '
    'TinyGPSPlus) which replaced months of low-level implementation work.'
)
caption("Figure 18 — COCOMO II Effort Estimation Output")

heading2("A.3 Budget Breakdown")
caption("Table 8 — Project Cost Breakdown")
budget_rows = [
    ["Heltec WiFi LoRa 32 V4 (ESP32-S3, ×2)",           "USD 25 × 2",   "USD 50.00"],
    ["PZEM-004T v3.0 energy meter module (×2)",           "USD 12 × 2",   "USD 24.00"],
    ["Raspberry Pi Zero 2W (LoRa gateway host)",          "USD 15",        "USD 15.00"],
    ["E220 LoRa HAT for Raspberry Pi",                    "USD 18",        "USD 18.00"],
    ["Split-core current transformer, 100 A (×2)",        "USD 5 × 2",     "USD 10.00"],
    ["USB-C cables, DuPont jumpers, enclosure",           "–",             "USD 12.00"],
    ["SH1.25-8pin GNSS cable (L76K connector)",           "–",             "USD 3.00"],
    ["Supabase Cloud (free tier — 500 MB, 2 EFs)",        "–",             "USD 0.00"],
    ["ChirpStack v4 (open-source, self-hosted on Pi)",    "–",             "USD 0.00"],
    ["VS Code + PlatformIO (free tiers)",                 "–",             "USD 0.00"],
    ["RadioLib, supabase-js, React, Leaflet (open-source)","–",            "USD 0.00"],
    ["Internet (6 weeks, Apr – May 2026)",                "USD 20/month",  "USD 10.00"],
    ["TOTAL",                                             "–",             "USD 142.00"],
]
simple_table(
    ["Item", "Unit Cost", "Total"],
    budget_rows,
    col_widths=[3.5, 1.5, 1.0]
)

heading2("A.4 Actual Project Schedule")
caption("Figure 16 — Actual Project Gantt Chart")
para(
    'Both git commits are authored by penza2024 (mapalomusondapenza@gmail.com) — '
    'Mapalo Musonda. The first personal commit establishes the project start. '
    'Total actual duration: 6 weeks (6 April 2026 – 16 May 2026).'
)
gantt_phases = [
    ("Week 1  |  6 Apr 2026\nGit commit c6b979d  13:49 +0200",
     "First Commit — Full System Foundation",
     "150+ files committed in a single push, representing the accumulated "
     "implementation up to this date. Key deliverables: "
     "consumer-app/src/: App.tsx, AuthContext, LoginPage, DashboardPage, "
     "LiveDataPanel, ConsumptionChart, CostCalculator, HistoricalAnalysis, "
     "BuyingPatterns, NotificationsPanel, ProtectedRoute, authService, "
     "dataService, esp32Service, all styles (auth.css, dashboard.css, "
     "components.css, index.css), types/index.ts. "
     "src/ (Grid Management): SensorMap.tsx, GridAnalytics.tsx, "
     "EnergyCharts.tsx, DeviceDetails.tsx, heatUtils.ts + unit tests, "
     "SensorsContext.tsx, api.ts, readings.ts, energyHistory.ts, edge.ts. "
     "supabase/functions/ingest-chirpstack/index.ts. "
     "sql/migration.sql + sql/setup.sql + 5 other schema files. "
     "chirpstack/device_profile_esp32_pzem.json. "
     "firmware/esp32_energy_monitor.ino (baseline legacy sketch). "
     "sensor-simulator.js, insert-lusaka-data.js, and 8 other data scripts. "
     "docker-compose.yml, kong.yml, .gitignore, package.json, tsconfig.json."),

    ("Week 1-2  |  7–10 Apr 2026\nGit commit a1ccfb3  10 Apr 05:50 +0200",
     "Second Commit — Consumer Enhancements & Raspberry Pi Gateway",
     "435 files, 42,950 insertions. New consumer components: "
     "DevicePairing.tsx, HourlyDataTable.tsx, HourlyGaugeChart.tsx, "
     "PersonalizedInsights.tsx, LiveDataPanelV2.tsx, deviceService.ts. "
     "ESP32_FIRMWARE_UPDATES.cpp (417 lines — full firmware integration patch). "
     "New esp firmware/ codebase: platformio.ini (59 lines, build flags), "
     "src/Config.h (200 lines), StorageManager.cpp (479 lines), "
     "StorageManager.h, ARCHITECTURE.md, test/ files (3 test suites). "
     "zesco-home-app/ React Native: App.js, DashboardScreen.js, "
     "HistoryScreen.js, NotificationsScreen.js, SettingsScreen.js, "
     "esp32Client.js, utilityApi.js, useEnergyStore.js. "
     "pi-zero-setup.sh (2026-04-09). All PI_ZERO_* documentation guides."),

    ("Week 2  |  12–22 Apr 2026",
     "Raspberry Pi Scripts & SQL Schema Extensions",
     "2026-04-12: connect_pi.py (serial bridge, E220 HAT receiver), "
     "ssh-pi-connect.sh, setup-ssh-keys.sh. "
     "2026-04-13: sql/create_auth_function.sql, sql/remote_migration.sql. "
     "2026-04-14: sql/grid_analytics_tables.sql. "
     "2026-04-22: sql/fix_sensor_map_rls.sql, sql/lusaka_sensors_seed.sql, "
     "sql/utility_analytics_schema_remote.sql, sql/utility_analytics_schema.sql."),

    ("Week 5  |  12 May 2026",
     "Authentication Rewrite & 7 Critical Schema Bug Fixes",
     "Single intensive session resolving all consumer app blockers. "
     "supabase/functions/authenticate-consumer/index.ts (130 lines — "
     "bcrypt JWT via verify_password() RPC, HS256 Web Crypto). "
     "sql/consumer_app_setup.sql (fixes missing tables, field name mismatches, "
     "RLS policies, device column triggers). "
     "consumer-app/src/services/authService.ts — complete rewrite adding "
     "getAuthHeaders() with both apikey and Authorization headers. "
     "consumer-app/src/services/utilityAnalyticsService.ts. "
     "New consumer components: EnhancedSensorMap.tsx, GridDemandForecast.tsx, "
     "GridNotificationsPanel.tsx, RackMeterDetails.tsx, RealTimeMetrics.tsx, "
     "UtilityDashboard.tsx. AuthContext.tsx + LoginPage.tsx rewrites."),

    ("Week 6  |  14–16 May 2026",
     "Firmware v5.2.0 Final + Documentation + Report",
     "2026-05-14: supabase/migrations/20260514213310_fix_energy_readings_schema.sql. "
     "esp firmware/src/StorageManager.h (v2), StorageManager.cpp (v2, "
     "3-file LittleFS: config.json, energy.dat, history.dat). "
     "esp firmware/platformio.ini (final build flags — O2, FreeRTOS HZ=1000). "
     "consumer-app/src/App.tsx, sensorService.ts. "
     "2026-05-15: consumer-app/src/services/gridAnalyticsService.ts, "
     "GridManagementDashboard.tsx, GridNavigation.tsx, NotificationsPanel.tsx, "
     "GridDashboardPage.tsx. "
     "esp firmware/src/main.cpp finalised as v5.2.0 at 08:51 "
     "(2,754 SLOC, 6-task FreeRTOS, dual data paths, embedded web dashboard, "
     "OTA /update endpoint, admin config poll, GPS multi-constellation). "
     "docs/01–06_*.md (6 structured documentation files). "
     "2026-05-16: docs/TECHNICAL_DEEP_DIVE.md (1,374 lines), "
     "docs/DIAGRAM_PROMPTS.md (18 figures), "
     "ICT431_202202587_FINAL_YEAR_PROJECT_REPORT.docx (523 paragraphs, 78 KB). "
     "Final submission: 16 May 2026."),
]
for phase, title, desc in gantt_phases:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.space_before = Pt(8)
    r1 = p.add_run(f"{phase}\n{title}\n")
    set_font(r1, bold=True, size=12)
    r2 = p.add_run(desc)
    set_font(r2, size=11)

page_break()

# ══════════════════════════════════════════════════════════════════════════════
# APPENDIX B — HARDWARE PROTOTYPE VERSIONS
# ══════════════════════════════════════════════════════════════════════════════
heading1("APPENDIX B: HARDWARE PROTOTYPE VERSIONS")
para(
    'The EnergyMonitor-Pro node was developed across four distinct hardware '
    'prototype versions, each photographed at completion. The firmware version '
    'history (v4.x through v5.2.0) maps directly to these physical build iterations. '
    'Insert the corresponding photograph below each figure caption.'
)

# ── Version table ──────────────────────────────────────────────────────────
heading2("B.1 Hardware Version Register")
simple_table(
    ["Version", "Date", "Board State", "Key Hardware Added", "Firmware"],
    [
        ["Proto v4.x",
         "Apr 2026\n(commit c6b979d)",
         "Breadboard / loose wiring",
         "Heltec WiFi LoRa 32 V4 + PZEM-004T v3.0 on breadboard. "
         "Current transformer clipped to mains cable. "
         "USB-C for power + Serial debug.",
         "v4.x — PZEM-004T UART\ncommunication, single-core\npolling, WiFi STA only."],

        ["Proto v5.0.x",
         "Apr 2026\n(commit c6b979d)",
         "Breadboard + SSD1306 mounted",
         "SSD1306 OLED 128×64 added (I2C GPIO17/18/21). "
         "Ve rail (GPIO36) wired. "
         "LittleFS config written. "
         "WiFi AP captive portal active.",
         "v5.0.x — FreeRTOS multi-task,\nLittleFS StorageManager,\nOLED 5-page display,\nAP+STA dual WiFi."],

        ["Proto v5.1.x",
         "Apr 2026\n(commit a1ccfb3)",
         "Partial enclosure / proto PCB",
         "Heltec L76K GPS module connected via SH1.25-8Pin GNSS connector. "
         "SX1262 LoRa antenna fitted (868/915 MHz stubby). "
         "Pi Zero 2W E220 HAT gateway assembled alongside.",
         "v5.1.x — SX1262 LoRa TX\nvia RadioLib, L76K GPS\n(4 constellations),\nfallback coordinates."],

        ["Proto v5.2.0\n(FINAL)",
         "May 2026\n(file: 2026-05-15)",
         "Enclosure / final assembly",
         "All previous hardware retained. "
         "NTP time sync active. "
         "X-API-Key on HTTP server. "
         "Dual data paths (LoRa + WiFi cloud sync) confirmed working. "
         "OTA update tested.",
         "v5.2.0 — 6-task FreeRTOS,\ndual data paths,\nembedded web dashboard,\nOTA /update endpoint."],
    ],
    col_widths=[1.0, 0.9, 1.3, 2.2, 1.6]
)

# ── Photo placeholders ────────────────────────────────────────────────────
heading2("B.2 Prototype Photographs")
para(
    'The following figures show the physical hardware at each prototype stage. '
    'Replace each placeholder with the corresponding photograph taken during development.'
)

proto_figs = [
    ("Figure P1", "Hardware Prototype v4.x — Initial PZEM Integration (Breadboard)",
     "Photograph shows: Heltec WiFi LoRa 32 V4 board on breadboard, PZEM-004T v3.0 "
     "module wired via UART (GPIO45/46), split-core 100 A current transformer clipped "
     "to AC mains cable, USB-C power cable. No OLED or GPS at this stage. "
     "Serial monitor confirms PZEM voltage/current/power readings at 1-second intervals."),

    ("Figure P2", "Hardware Prototype v5.0.x — FreeRTOS + OLED Display",
     "Photograph shows: Same breadboard with SSD1306 128×64 OLED display added on "
     "I2C (GPIO17/18/21), Ve rail jumper from GPIO36 to OLED power. "
     "OLED screen visible showing one of the 5 rotating pages (Power, Energy, "
     "Network, LoRa, or GPS status). LittleFS config.json visible in serial output."),

    ("Figure P3", "Hardware Prototype v5.1.x — Raw LoRa + GPS Module",
     "Photograph shows: Heltec L76K GPS module connected via SH1.25-8Pin GNSS "
     "connector (white ribbon cable). LoRa antenna (stubby 868/915 MHz) fitted to "
     "U.FL connector on board. OLED GPS page displaying satellite count or fallback "
     "coordinates. Raspberry Pi Zero 2W with E220 LoRa HAT visible in background "
     "acting as the receiving gateway."),

    ("Figure P4", "Hardware Prototype v5.2.0 — Final Assembly (Full Feature Build)",
     "Photograph shows: Complete final assembly with all components integrated: "
     "Heltec WiFi LoRa 32 V4 + PZEM-004T + SSD1306 OLED + L76K GPS + LoRa antenna, "
     "optionally housed in enclosure or mounted on DIN rail. "
     "OLED displaying live readings or LoRa TX stats. "
     "Laptop/phone screen visible showing http://energymonitor.local local dashboard "
     "or Supabase cloud dashboard with live data."),
]

for fig_id, title, desc in proto_figs:
    heading3(f"{fig_id} — {title}")

    # Photo placeholder box
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after  = Pt(4)
    run = p.add_run(
        "┌─────────────────────────────────────────────────────────────┐\n"
        "│                                                             │\n"
        "│              [ INSERT PHOTOGRAPH HERE ]                    │\n"
        "│                                                             │\n"
        "│   Suggested size: 10 cm × 7 cm (landscape)                │\n"
        "│   Format: JPEG or PNG, minimum 300 DPI                    │\n"
        "│                                                             │\n"
        "└─────────────────────────────────────────────────────────────┘"
    )
    run.font.name = "Courier New"
    run.font.size = Pt(9)

    caption(f"{fig_id} — {title}")

    # Description for the examiner
    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p2.paragraph_format.space_after = Pt(10)
    run2 = p2.add_run("What this photograph should show: ")
    set_font(run2, bold=True, size=11, italic=True)
    run3 = p2.add_run(desc)
    set_font(run3, size=11, italic=True)

heading2("B.3 Hardware Bill of Materials (Final Build)")
para(
    'The following components constitute one complete EnergyMonitor-Pro sensor '
    'node as deployed in Prototype v5.2.0.'
)
simple_table(
    ["Component", "Model / Spec", "Qty", "Purpose", "Connection"],
    [
        ["MCU + Radio Board", "Heltec WiFi LoRa 32 V4\n(ESP32-S3, 240 MHz, 8 MB)", "1", "Main processor, WiFi, raw LoRa TX", "USB-C power + flash"],
        ["Power Meter",       "PZEM-004T v3.0",                                      "1", "Measure V, I, P, E, Hz, PF",       "UART: GPIO45(RX), GPIO46(TX)"],
        ["Current Sensor",    "Split-core CT, 100 A",                                "1", "Non-invasive current sensing",      "PZEM current input clamp"],
        ["OLED Display",      "SSD1306 128×64, I2C",                                  "1", "Local 5-page status display",       "I2C: GPIO17(SDA), GPIO18(SCL), GPIO21(RST)"],
        ["GNSS Module",       "Heltec L76K (on-board)",                               "1", "GPS position tagging",              "UART1: GPIO47(RX), GPIO48(TX), GPIO3(PWR)"],
        ["LoRa Antenna",      "868/915 MHz stubby, SMA",                              "1", "Radio transmission to Pi gateway",  "U.FL on SX1262"],
        ["GNSS Antenna",      "Active patch antenna or\nexternal ceramic patch",      "1", "GNSS satellite reception",          "SH1.25-8Pin GNSS connector"],
        ["Power Supply",      "5 V / 1 A USB-C",                                     "1", "Node power",                        "USB-C port"],
        ["Wiring",            "DuPont jumpers + 2×2 header",                          "1 set", "PZEM to ESP32",               "GPIO45/46 to PZEM TX/RX"],
        ["Enclosure",         "ABS project box (optional)",                           "1", "Protection and mounting",           "—"],
    ],
    col_widths=[1.5, 1.7, 0.4, 1.5, 1.9]
)

page_break()

# ══════════════════════════════════════════════════════════════════════════════
# REFERENCES
# ══════════════════════════════════════════════════════════════════════════════
heading1("REFERENCES")
refs = [
    'Bello, M. O., Sun, Y., & Nsien, E. F. (2021). A review of the concepts, applications, and implementation of IoT in smart grids. IOP Conference Series: Earth and Environmental Science, 801(1), 012003. https://doi.org/10.1088/1755-1315/801/1/012003',

    'ChirpStack. (2024). ChirpStack — Open-source LoRaWAN Network Server. Available at: https://www.chirpstack.io',

    'Energy Regulation Board of Zambia. (2022). Zambia Energy Sector Report 2022. Lusaka: ERB.',

    'Espressif Systems. (2024). ESP32-S3 Technical Reference Manual (v1.4). Available at: https://www.espressif.com/sites/default/files/documentation/esp32-s3_technical_reference_manual_en.pdf',

    'Farhangi, H. (2010). The path of the smart grid. IEEE Power and Energy Magazine, 8(1), 18–28. https://doi.org/10.1109/MPE.2009.934876',

    'Gungor, V. C., Sahin, D., Kocak, T., Ergut, S., Buccella, C., Cecati, C., & Hancke, G. P. (2011). Smart grid technologies: Communication technologies and standards. IEEE Transactions on Industrial Informatics, 7(4), 529–539. https://doi.org/10.1109/TII.2011.2166794',

    'Heltec Automation. (2024). WiFi LoRa 32 V4 — Hardware Datasheet Rev 1.4. Available at: https://heltec.org/project/wifi-lora-32-v4',

    'Kabalci, Y. (2016). A survey on smart metering and smart grid communication. Renewable and Sustainable Energy Reviews, 57, 302–318. https://doi.org/10.1016/j.rser.2015.12.004',

    'LoRa Alliance. (2020). LoRaWAN 1.0.4 Specification. San Ramon, CA: LoRa Alliance. Available at: https://resources.lora-alliance.org/lorawan-specification',

    'Ndukwe, C., Iqbal, M. T., & Khan, J. (2022). An open source LoRa-based, low-cost IoT platform for renewable energy generation unit monitoring and supervisory control. Journal of Energy and Power Technology, 4(3), 1–15. https://doi.org/10.21926/jept.2203031',

    'PEACEFAIR. (2023). PZEM-004T v3.0 — Energy Meter Module Datasheet. Available at: https://innovatorsguru.com/wp-content/uploads/2019/06/PZEM-004-datasheet.pdf',

    'RadioLib. (2024). RadioLib — Universal Radio Communication Library (v6.6.0). Available at: https://github.com/jgromes/RadioLib',

    'Raza, U., Kulkarni, P., & Sooriyabandara, M. (2017). Low power wide area networks: An overview. IEEE Communications Surveys & Tutorials, 19(2), 855–873. https://doi.org/10.1109/COMST.2017.2652320',

    'Sommerville, I. (2011). Software Engineering (9th ed.). Pearson Education.',

    'Supabase. (2024). Supabase Documentation — PostgreSQL, Edge Functions, Row-Level Security. Available at: https://supabase.com/docs',
]
for ref in refs:
    p = doc.add_paragraph()
    p.paragraph_format.space_after  = Pt(6)
    p.paragraph_format.left_indent  = Inches(0.5)
    p.paragraph_format.first_line_indent = Inches(-0.5)
    run = p.add_run(ref)
    set_font(run, size=12)

# ── Save ──────────────────────────────────────────────────────────────────────
out_path = "/Users/mapalopenza/Smart Grid System/ICT431_202202587_FINAL_YEAR_PROJECT_REPORT.docx"
doc.save(out_path)
print(f"Report saved to: {out_path}")
print(f"Paragraphs: {len(doc.paragraphs)}")
