// ESP32 direct connection service for live data
// Connects directly to ESP32 HTTP server for real-time readings
// Supports multiple devices with authentication

export interface LiveReading {
  voltage: number;
  current: number;
  power_w: number;
  energy_kwh: number;
  power_factor: number;
  frequency: number;
  timestamp: string;
  battery: number;
}

export interface ESP32Status {
  connected: boolean;
  lastUpdate: string | null;
  deviceId: string | null;
  error?: string;
}

interface DeviceConnection {
  deviceId: string;
  url: string;
  apiKey: string;
  pollingTimer: NodeJS.Timeout | null;
  listeners: Set<(reading: LiveReading) => void>;
  statusListeners: Set<(status: ESP32Status) => void>;
  lastReading: LiveReading | null;
  status: ESP32Status;
  lastError: string | null;
  errorCount: number;
}

class ESP32Service {
  private devices: Map<string, DeviceConnection> = new Map();
  private defaultDeviceId: string | null = null;
  private pollingInterval: number = 2000; // 2 seconds
  private maxErrorCount: number = 5;
  private errorResetInterval: number = 60000; // 1 minute

  constructor() {
    // Initialize with default device if env var is set
    const defaultUrl = import.meta.env.VITE_ESP32_URL;
    if (defaultUrl) {
      this.addDevice('default', defaultUrl, '');
      this.defaultDeviceId = 'default';
    }
  }

  // Add a new device connection
  addDevice(deviceId: string, url: string, apiKey: string): void {
    if (this.devices.has(deviceId)) {
      console.warn(`Device ${deviceId} already exists`);
      return;
    }

    const connection: DeviceConnection = {
      deviceId,
      url,
      apiKey,
      pollingTimer: null,
      listeners: new Set(),
      statusListeners: new Set(),
      lastReading: null,
      status: {
        connected: false,
        lastUpdate: null,
        deviceId,
      },
      lastError: null,
      errorCount: 0,
    };

    this.devices.set(deviceId, connection);
    console.log(`Device ${deviceId} added: ${url}`);
  }

  // Remove a device connection
  removeDevice(deviceId: string): void {
    const device = this.devices.get(deviceId);
    if (device) {
      if (device.pollingTimer) {
        clearInterval(device.pollingTimer);
      }
      this.devices.delete(deviceId);
      console.log(`Device ${deviceId} removed`);
    }
  }

  // Set default device
  setDefaultDevice(deviceId: string): void {
    if (this.devices.has(deviceId)) {
      this.defaultDeviceId = deviceId;
    }
  }

  // Get current live reading from device
  async getLiveReading(deviceId?: string): Promise<LiveReading | null> {
    const id = deviceId || this.defaultDeviceId;
    if (!id) {
      console.error('No device specified and no default device set');
      return null;
    }

    const device = this.devices.get(id);
    if (!device) {
      console.error(`Device ${id} not found`);
      return null;
    }

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };

      // Add API key if provided
      if (device.apiKey) {
        headers['X-API-Key'] = device.apiKey;
      }

      const response = await fetch(`${device.url}/api`, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      
      const reading: LiveReading = {
        voltage: data.voltage || 0,
        current: data.current || 0,
        power_w: data.power || 0,
        energy_kwh: data.energy || 0,
        power_factor: data.pf || 0,
        frequency: data.freq || 0,
        battery: data.vbat || 100,
        timestamp: new Date().toISOString(),
      };

      device.lastReading = reading;
      device.errorCount = 0;
      device.lastError = null;
      this.updateStatus(id, true, reading.timestamp);
      
      // Notify listeners
      device.listeners.forEach(listener => listener(reading));

      return reading;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Error fetching live data from device ${id}:`, error);
      
      device.errorCount++;
      device.lastError = errorMsg;

      // Update status with error
      this.updateStatus(id, false, null, errorMsg);

      // Return last cached reading if available
      if (device.lastReading) {
        return device.lastReading;
      }

      return null;
    }
  }

  // Start polling for device(s)
  startPolling(deviceId?: string, intervalMs?: number): void {
    if (intervalMs) {
      this.pollingInterval = intervalMs;
    }

    const id = deviceId || this.defaultDeviceId;
    if (!id) {
      console.error('No device specified and no default device set');
      return;
    }

    const device = this.devices.get(id);
    if (!device) {
      console.error(`Device ${id} not found`);
      return;
    }

    // Stop existing polling for this device
    if (device.pollingTimer) {
      clearInterval(device.pollingTimer);
    }

    console.log(`Starting polling for device ${id} every ${this.pollingInterval}ms`);

    // Initial fetch
    this.getLiveReading(id);

    // Set up polling
    device.pollingTimer = setInterval(() => {
      this.getLiveReading(id);
    }, this.pollingInterval);
  }

  // Stop polling for device(s)
  stopPolling(deviceId?: string): void {
    if (deviceId) {
      const device = this.devices.get(deviceId);
      if (device && device.pollingTimer) {
        clearInterval(device.pollingTimer);
        device.pollingTimer = null;
        console.log(`Polling stopped for device ${deviceId}`);
      }
    } else {
      // Stop all devices
      this.devices.forEach((device) => {
        if (device.pollingTimer) {
          clearInterval(device.pollingTimer);
          device.pollingTimer = null;
        }
      });
      console.log('Polling stopped for all devices');
    }
  }

  // Subscribe to live readings from device
  subscribe(callback: (reading: LiveReading) => void, deviceId?: string): () => void {
    const id = deviceId || this.defaultDeviceId;
    if (!id) {
      console.error('No device specified and no default device set');
      return () => {};
    }

    const device = this.devices.get(id);
    if (!device) {
      console.error(`Device ${id} not found`);
      return () => {};
    }

    device.listeners.add(callback);
    
    // Send last reading immediately if available
    if (device.lastReading) {
      callback(device.lastReading);
    }

    // Return unsubscribe function
    return () => {
      device.listeners.delete(callback);
    };
  }

  // Subscribe to connection status
  subscribeStatus(callback: (status: ESP32Status) => void, deviceId?: string): () => void {
    const id = deviceId || this.defaultDeviceId;
    if (!id) {
      console.error('No device specified and no default device set');
      return () => {};
    }

    const device = this.devices.get(id);
    if (!device) {
      console.error(`Device ${id} not found`);
      return () => {};
    }

    device.statusListeners.add(callback);
    
    // Send current status immediately
    callback(device.status);

    // Return unsubscribe function
    return () => {
      device.statusListeners.delete(callback);
    };
  }

  // Get last reading from device
  getLastReading(deviceId?: string): LiveReading | null {
    const id = deviceId || this.defaultDeviceId;
    if (!id) return null;

    const device = this.devices.get(id);
    return device?.lastReading || null;
  }

  // Get connection status
  getStatus(deviceId?: string): ESP32Status {
    const id = deviceId || this.defaultDeviceId;
    if (!id) {
      return {
        connected: false,
        lastUpdate: null,
        deviceId: null,
      };
    }

    const device = this.devices.get(id);
    return device ? { ...device.status } : { connected: false, lastUpdate: null, deviceId: null };
  }

  // Get all devices
  getDevices(): string[] {
    return Array.from(this.devices.keys());
  }

  // Update status and notify listeners
  private updateStatus(deviceId: string, connected: boolean, lastUpdate: string | null, error?: string): void {
    const device = this.devices.get(deviceId);
    if (!device) return;

    device.status = {
      connected,
      lastUpdate,
      deviceId,
      error,
    };

    device.statusListeners.forEach(listener => listener(device.status));
  }

  // Test connection to device
  async testConnection(deviceId?: string): Promise<boolean> {
    const id = deviceId || this.defaultDeviceId;
    if (!id) return false;

    const device = this.devices.get(id);
    if (!device) return false;

    try {
      const headers: HeadersInit = {};
      if (device.apiKey) {
        headers['X-API-Key'] = device.apiKey;
      }

      const response = await fetch(`${device.url}/api/status`, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(3000),
      });

      return response.ok;
    } catch (error) {
      console.error(`Connection test failed for device ${id}:`, error);
      return false;
    }
  }
}

// Export singleton instance
export const esp32Service = new ESP32Service();
