// Device Management Service
// Handles ESP32 device registry, discovery, and pairing

import { supabase } from '../lib/supabaseClient';

export interface ESP32Device {
  id: string;
  device_name: string;
  device_id: string;
  ip_address: string | null;
  mac_address: string | null;
  firmware_version: string | null;
  status: 'online' | 'offline' | 'error';
  last_seen_at: string | null;
  last_error: string | null;
  paired_at: string;
  created_at: string;
}

export interface DeviceDiscoveryResult {
  ip: string;
  mac: string;
  device_id: string;
  device_name: string;
  firmware_version: string;
}

class DeviceService {
  private supabase = supabase;

  // Get all devices for current user
  async getDevices(): Promise<ESP32Device[]> {
    try {
      const { data, error } = await this.supabase
        .from('esp32_devices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching devices:', error);
      throw error;
    }
  }

  // Get single device
  async getDevice(deviceId: string): Promise<ESP32Device | null> {
    try {
      const { data, error } = await this.supabase
        .from('esp32_devices')
        .select('*')
        .eq('id', deviceId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data || null;
    } catch (error) {
      console.error('Error fetching device:', error);
      throw error;
    }
  }

  // Pair new ESP32 device
  async pairDevice(
    deviceName: string,
    deviceId: string,
    ipAddress: string,
    macAddress?: string,
    firmwareVersion?: string
  ): Promise<{ device: ESP32Device; apiKey: string }> {
    try {
      // Generate API key (32 random characters)
      const apiKey = this.generateApiKey();

      const { data, error } = await this.supabase
        .from('esp32_devices')
        .insert({
          device_name: deviceName,
          device_id: deviceId,
          ip_address: ipAddress,
          mac_address: macAddress,
          firmware_version: firmwareVersion,
          api_key: apiKey,
          status: 'offline',
        })
        .select()
        .single();

      if (error) throw error;

      return {
        device: data,
        apiKey,
      };
    } catch (error) {
      console.error('Error pairing device:', error);
      throw error;
    }
  }

  // Update device IP address
  async updateDeviceIp(deviceId: string, ipAddress: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('esp32_devices')
        .update({ ip_address: ipAddress, updated_at: new Date().toISOString() })
        .eq('id', deviceId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating device IP:', error);
      throw error;
    }
  }

  // Update device status
  async updateDeviceStatus(
    deviceId: string,
    status: 'online' | 'offline' | 'error',
    errorMsg?: string
  ): Promise<void> {
    try {
      const update: any = {
        status,
        updated_at: new Date().toISOString(),
      };

      if (status === 'online') {
        update.last_seen_at = new Date().toISOString();
        update.last_error = null;
      }

      if (errorMsg) {
        update.last_error = errorMsg;
        update.last_error_at = new Date().toISOString();
      }

      const { error } = await this.supabase
        .from('esp32_devices')
        .update(update)
        .eq('id', deviceId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating device status:', error);
      throw error;
    }
  }

  // Rotate API key
  async rotateApiKey(deviceId: string): Promise<string> {
    try {
      const newApiKey = this.generateApiKey();

      const { data, error } = await this.supabase
        .rpc('rotate_device_api_key', {
          device_id_param: deviceId,
          new_api_key: newApiKey,
        });

      if (error) throw error;

      return newApiKey;
    } catch (error) {
      console.error('Error rotating API key:', error);
      throw error;
    }
  }

  // Delete device
  async deleteDevice(deviceId: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('esp32_devices')
        .delete()
        .eq('id', deviceId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting device:', error);
      throw error;
    }
  }

  // Discover ESP32 devices on local network
  async discoverDevices(subnet: string = '192.168.1'): Promise<DeviceDiscoveryResult[]> {
    const discovered: DeviceDiscoveryResult[] = [];

    // Try common IP range (adjust based on network)
    for (let i = 1; i <= 254; i++) {
      const ip = `${subnet}.${i}`;
      try {
        const response = await fetch(`http://${ip}/api/status`, {
          method: 'GET',
          signal: AbortSignal.timeout(1000),
        });

        if (response.ok) {
          const data = await response.json();
          discovered.push({
            ip,
            mac: data.mac_address || 'unknown',
            device_id: data.device_id || 'unknown',
            device_name: data.device_name || 'ESP32 Device',
            firmware_version: data.firmware_version || 'unknown',
          });
        }
      } catch (error) {
        // Device not found or timeout, continue
      }
    }

    return discovered;
  }

  // Record device health metrics
  async recordHealthMetrics(
    deviceId: string,
    metrics: {
      uptime_seconds?: number;
      wifi_signal_strength?: number;
      memory_free?: number;
      memory_used?: number;
      cpu_temp?: number;
      battery_voltage?: number;
      last_sync_duration_ms?: number;
      sync_success?: boolean;
    }
  ): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('device_health')
        .insert({
          device_id: deviceId,
          ...metrics,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error recording health metrics:', error);
      // Don't throw - health metrics are non-critical
    }
  }

  // Get device health history
  async getDeviceHealth(deviceId: string, hours: number = 24): Promise<any[]> {
    try {
      const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

      const { data, error } = await this.supabase
        .from('device_health')
        .select('*')
        .eq('device_id', deviceId)
        .gte('timestamp', since)
        .order('timestamp', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching device health:', error);
      throw error;
    }
  }

  // Private helper: Generate random API key
  private generateApiKey(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let key = '';
    for (let i = 0; i < 32; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return key;
  }
}

export const deviceService = new DeviceService();
