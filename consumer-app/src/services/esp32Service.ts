// ESP32 direct connection service for live data
// Connects directly to ESP32 HTTP server for real-time readings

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
}

class ESP32Service {
  private esp32Url: string;
  private pollingInterval: number = 2000; // 2 seconds
  private pollingTimer: NodeJS.Timeout | null = null;
  private listeners: Set<(reading: LiveReading) => void> = new Set();
  private statusListeners: Set<(status: ESP32Status) => void> = new Set();
  private lastReading: LiveReading | null = null;
  private status: ESP32Status = {
    connected: false,
    lastUpdate: null,
    deviceId: null,
  };

  constructor(esp32Url?: string) {
    this.esp32Url = esp32Url || import.meta.env.VITE_ESP32_URL || 'http://192.168.1.100';
  }

  // Set ESP32 IP address
  setESP32Url(url: string) {
    this.esp32Url = url;
    console.log('ESP32 URL set to:', url);
  }

  // Get current live reading
  async getLiveReading(): Promise<LiveReading | null> {
    try {
      const response = await fetch(`${this.esp32Url}/api/live`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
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
        frequency: data.frequency || 0,
        battery: data.battery || 100,
        timestamp: new Date().toISOString(),
      };

      this.lastReading = reading;
      this.updateStatus(true, reading.timestamp, data.device_id);
      
      // Notify listeners
      this.listeners.forEach(listener => listener(reading));

      return reading;
    } catch (error) {
      console.error('Error fetching live data from ESP32:', error);
      this.updateStatus(false, null, null);
      return null;
    }
  }

  // Start polling for live data
  startPolling(intervalMs?: number) {
    if (intervalMs) {
      this.pollingInterval = intervalMs;
    }

    // Clear existing timer
    this.stopPolling();

    console.log(`Starting ESP32 polling every ${this.pollingInterval}ms`);

    // Initial fetch
    this.getLiveReading();

    // Set up polling
    this.pollingTimer = setInterval(() => {
      this.getLiveReading();
    }, this.pollingInterval);
  }

  // Stop polling
  stopPolling() {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
      this.pollingTimer = null;
      console.log('ESP32 polling stopped');
    }
  }

  // Subscribe to live readings
  subscribe(callback: (reading: LiveReading) => void): () => void {
    this.listeners.add(callback);
    
    // Send last reading immediately if available
    if (this.lastReading) {
      callback(this.lastReading);
    }

    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  // Subscribe to connection status
  subscribeStatus(callback: (status: ESP32Status) => void): () => void {
    this.statusListeners.add(callback);
    
    // Send current status immediately
    callback(this.status);

    // Return unsubscribe function
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  // Get last reading from cache
  getLastReading(): LiveReading | null {
    return this.lastReading;
  }

  // Get connection status
  getStatus(): ESP32Status {
    return { ...this.status };
  }

  // Update status and notify listeners
  private updateStatus(connected: boolean, lastUpdate: string | null, deviceId: string | null) {
    this.status = {
      connected,
      lastUpdate,
      deviceId,
    };

    this.statusListeners.forEach(listener => listener(this.status));
  }

  // Test connection to ESP32
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.esp32Url}/api/status`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000),
      });

      return response.ok;
    } catch (error) {
      console.error('ESP32 connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const esp32Service = new ESP32Service();
