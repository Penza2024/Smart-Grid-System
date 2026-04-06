// REST API data service for fetching energy data
import { authService } from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface EnergyReading {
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

export interface Device {
  id: string;
  user_id: string;
  name: string;
  location: string;
  device_type: string;
  created_at: string;
}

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

const getHeaders = () => {
  const token = authService.getToken();
  console.log('Token being used:', token);
  
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

export const dataService = {
  // Get user's devices
  async getDevices(): Promise<Device[]> {
    try {
      const user = authService.getCurrentUser();
      console.log('Current user:', user);
      
      if (!user) {
        console.error('No user found in storage');
        return [];
      }

      // Fetch all devices
      const response = await fetch(`${API_URL}/devices`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API error:', response.status, errorText);
        throw new Error(`Failed to fetch devices: ${response.status}`);
      }
      
      const allDevices = await response.json();
      console.log('All devices:', allDevices);
      
      // Filter devices for current user
      const userDevices = allDevices.filter((device: Device) => device.user_id === user.id);
      console.log('User devices:', userDevices);
      
      return userDevices;
    } catch (error) {
      console.error('Error fetching devices:', error);
      return [];
    }
  },

  // Get latest readings for a device
  async getLatestReadings(deviceId: string, limit: number = 24): Promise<EnergyReading[]> {
    try {
      const response = await fetch(
        `${API_URL}/raw_readings?device_id=eq.${deviceId}&order=timestamp.desc&limit=${limit}`,
        { headers: getHeaders() }
      );

      if (!response.ok) throw new Error('Failed to fetch readings');
      return response.json();
    } catch (error) {
      console.error('Error fetching readings:', error);
      return [];
    }
  },

  // Get readings for a date range
  async getReadingsByDateRange(
    deviceId: string,
    startDate: string,
    endDate: string
  ): Promise<EnergyReading[]> {
    try {
      const response = await fetch(
        `${API_URL}/raw_readings?device_id=eq.${deviceId}&timestamp=gte.${startDate}&timestamp=lte.${endDate}&order=timestamp.asc`,
        { headers: getHeaders() }
      );

      if (!response.ok) throw new Error('Failed to fetch readings');
      return response.json();
    } catch (error) {
      console.error('Error fetching readings:', error);
      return [];
    }
  },

  // Get daily aggregates
  async getDailyAggregates(deviceId: string, days: number = 30): Promise<DailyAggregate[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      const startDateStr = startDate.toISOString().split('T')[0];

      const response = await fetch(
        `${API_URL}/daily_aggregates?device_id=eq.${deviceId}&date=gte.${startDateStr}&order=date.desc`,
        { headers: getHeaders() }
      );

      if (!response.ok) throw new Error('Failed to fetch aggregates');
      return response.json();
    } catch (error) {
      console.error('Error fetching aggregates:', error);
      return [];
    }
  },

  // Get current energy price
  async getCurrentEnergyPrice(): Promise<number> {
    try {
      const response = await fetch(`${API_URL}/current_energy_price?limit=1`, {
        headers: getHeaders(),
      });

      if (!response.ok) throw new Error('Failed to fetch price');
      const data = await response.json();
      return data[0]?.price_per_kwh || 0.15;
    } catch (error) {
      console.error('Error fetching price:', error);
      return 0.15; // Default price
    }
  },

  // Calculate total consumption for period
  async getTotalConsumption(deviceId: string, startDate: string, endDate: string): Promise<number> {
    try {
      const readings = await this.getReadingsByDateRange(deviceId, startDate, endDate);
      return readings.reduce((sum, r) => sum + r.energy_kwh, 0);
    } catch (error) {
      console.error('Error calculating consumption:', error);
      return 0;
    }
  },

  // Calculate average power for period
  async getAveragePower(deviceId: string, startDate: string, endDate: string): Promise<number> {
    try {
      const readings = await this.getReadingsByDateRange(deviceId, startDate, endDate);
      if (readings.length === 0) return 0;
      return readings.reduce((sum, r) => sum + r.power_w, 0) / readings.length;
    } catch (error) {
      console.error('Error calculating average power:', error);
      return 0;
    }
  },

  // Get peak power for period
  async getPeakPower(deviceId: string, startDate: string, endDate: string): Promise<number> {
    try {
      const readings = await this.getReadingsByDateRange(deviceId, startDate, endDate);
      if (readings.length === 0) return 0;
      return Math.max(...readings.map(r => r.power_w));
    } catch (error) {
      console.error('Error calculating peak power:', error);
      return 0;
    }
  },
};
