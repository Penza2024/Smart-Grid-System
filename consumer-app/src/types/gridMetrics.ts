// Smart Grid Management Metrics Types

export interface GridMetrics {
  totalDemand: number;
  peakDemand: number;
  averageDemand: number;
  demandTrend: 'increasing' | 'decreasing' | 'stable';
  gridLoadPercentage: number;
  renewablePercentage: number;
  gridStability: 'stable' | 'warning' | 'critical';
}

export interface LocationCluster {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  deviceCount: number;
  totalDemand: number;
  averageDemand: number;
  peakDemand: number;
  demandDensity: number;
  renewableCapacity: number;
  devices: DeviceLocation[];
}

export interface DeviceLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  currentPower: number;
  dailyUsage: number;
  powerFactor: number;
  voltage: number;
  current: number;
  lastUpdate: string;
  status: 'online' | 'offline' | 'warning';
}

export interface DemandForecast {
  timestamp: string;
  forecastedDemand: number;
  confidence: number;
  renewableAvailability: number;
  gridCapacity: number;
  recommendation: string;
}

export interface RenewableIntegration {
  solarCapacity: number;
  windCapacity: number;
  hydroCapacity: number;
  totalRenewableCapacity: number;
  currentRenewableGeneration: number;
  utilizationRate: number;
  gridIntegrationHealth: 'optimal' | 'good' | 'fair' | 'poor';
  recommendations: string[];
}

export interface EnergyEfficiencyMetrics {
  averagePowerFactor: number;
  peakLoadHours: number[];
  offPeakUtilization: number;
  demandResponseCapacity: number;
  efficiencyScore: number;
  improvementAreas: string[];
}

export interface GridAlert {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  type: string;
  title: string;
  message: string;
  affectedArea?: string;
  recommendedAction: string;
  timestamp: string;
  resolved: boolean;
}

export interface AreaAnalysis {
  areaId: string;
  areaName: string;
  coordinates: [number, number];
  radius: number;
  deviceCount: number;
  totalCapacity: number;
  currentDemand: number;
  utilizationRate: number;
  growthRate: number;
  renewableIntegrationPotential: number;
  recommendations: string[];
}

export interface GridDecision {
  id: string;
  timestamp: string;
  type: 'load_balancing' | 'renewable_integration' | 'demand_response' | 'maintenance';
  priority: 'low' | 'medium' | 'high' | 'critical';
  affectedAreas: string[];
  action: string;
  expectedImpact: string;
  status: 'pending' | 'in_progress' | 'completed';
}

// ── ESP32 device feature extraction from energy_readings ──────────────────────

export interface DeviceFeatures {
  device_id: string;
  device_name: string;
  // Voltage quality
  avgVoltage: number;
  minVoltage: number;
  maxVoltage: number;
  voltageDevPct: number;        // % deviation from 230 V nominal
  voltageQuality: 'good' | 'fair' | 'poor';
  // Power factor
  avgPowerFactor: number;
  pfQuality: 'good' | 'warning' | 'poor';
  // Frequency
  avgFrequency: number;
  freqDevHz: number;            // deviation from 50 Hz
  freqQuality: 'good' | 'warning' | 'poor';
  // Load profile
  avgPower: number;             // W
  peakPower: number;            // W
  loadFactor: number;           // avgPower / peakPower
  // Energy & cost
  totalEnergy: number;          // kWh
  totalCost: number;            // ZMW
  // Battery
  avgBattery: number;           // V
  // Meta
  readingCount: number;
  lastSeen: string;
  hoursOfData: number;
  latitude?: number;
  longitude?: number;
  ipAddress?: string;
  firmwareVersion?: string;
  status: 'online' | 'offline' | 'warning';
}

// ── Admin-controlled device configuration ─────────────────────────────────────

export interface DeviceConfig {
  device_id: string;
  price_per_kwh: number;
  max_power_w: number;
  updated_at: string;
}

// ── Admin notifications pushed to ESP32 + consumer app ────────────────────────

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  target_device_id: string | null;  // null = broadcast
  created_at: string;
  expires_at: string | null;
  acknowledged: boolean;
}
