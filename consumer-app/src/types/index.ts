// User types
export interface User {
  id: string;
  email: string;
  meter_number: string;
  name: string;
  phone?: string;
  address?: string;
  created_at: string;
}

// Device/Meter types
export interface Device {
  id: string;
  user_id: string;
  name: string;
  location: string;
  device_type: string;
  created_at: string;
}

// Reading types
export interface Reading {
  id: string;
  device_id: string;
  timestamp: string;
  voltage: number;
  current: number;
  power_w: number;
  energy_kwh: number;
  power_factor: number;
  frequency: number;
  created_at: string;
}

// Daily aggregate types
export interface DailyAggregate {
  id: string;
  device_id: string;
  date: string;
  total_energy_kwh: number;
  avg_power_w: number;
  peak_power_w: number;
  min_power_w: number;
  created_at: string;
}

// Energy price types
export interface EnergyPrice {
  id: string;
  timestamp: string;
  price_per_kwh_zmw: number;
  tariff_type: 'residential' | 'commercial';
  peak_multiplier: number;
  off_peak_multiplier: number;
  peak_hours_start: number;
  peak_hours_end: number;
}

// Notification types
export interface Notification {
  id: string;
  user_id: string;
  device_id?: string;
  type: 'alert' | 'info' | 'warning';
  title: string;
  message: string;
  read: boolean;
  action_url?: string;
  created_at: string;
}

// Alert types
export interface Alert {
  id: string;
  device_id: string;
  alert_type: 'overvoltage' | 'overcurrent' | 'anomaly' | 'high_usage';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  threshold_value?: number;
  actual_value?: number;
  resolved: boolean;
  created_at: string;
  resolved_at?: string;
}

// Auth context types
export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (meterNumber: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (meterNumber: string, password: string, name: string) => Promise<void>;
}

// Sensor context types
export interface SensorContextType {
  devices: Device[];
  selectedDevice: Device | null;
  currentReading: Reading | null;
  loading: boolean;
  error: string | null;
  selectDevice: (device: Device) => void;
  refreshReadings: () => Promise<void>;
}

// Chart data types
export interface ChartDataPoint {
  time: string;
  power: number;
  energy: number;
  cost?: number;
}

export interface ConsumptionPattern {
  hour_of_day: number;
  avg_power: number;
  max_power: number;
  min_power: number;
}

export interface PeakUsageData {
  peak_usage: number;
  off_peak_usage: number;
  peak_percentage: number;
}
