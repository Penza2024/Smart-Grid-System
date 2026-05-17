// User types
export interface User {
  id: string;
  email: string;
  meter_number: string;
  name: string;
  phone?: string;
  address?: string;
  created_at?: string;
}

// Device/Meter types — mirrors the `devices` table (pk = MAC address)
export interface Device {
  id: string;            // MAC hex string — matches energy_readings.device_id
  user_id?: string | null;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  device_type: string;
  ip_address?: string | null;
  firmware_version?: string | null;
  status?: string;
  last_seen_at?: string | null;
  created_at: string;
}

// Reading types — mirrors the `raw_readings` view
export interface Reading {
  id: string;
  device_id: string;
  device_name?: string | null;
  timestamp: string;
  voltage: number | null;
  current: number | null;
  power_w: number | null;       // view alias: energy_readings.power
  energy_kwh: number | null;    // view alias: energy_readings.energy
  power_factor: number | null;  // nullable — sensor can fail
  frequency: number | null;     // nullable — sensor can fail
  battery_voltage: number | null;
  created_at: string;
}

// Daily aggregate types — mirrors the `daily_aggregates` view exactly
export interface DailyAggregate {
  device_id: string;
  date: string;
  total_energy_kwh: number | null;
  avg_power_w: number | null;
  peak_power_w: number | null;
  min_power_w: number | null;
  reading_count: number;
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
