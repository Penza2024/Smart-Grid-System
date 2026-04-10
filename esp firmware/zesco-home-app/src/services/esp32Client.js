/**
 * ESP32 WebSocket Client
 * Handles real-time connection to the ESP32 Energy Monitor
 */

class ESP32Client {
  constructor() {
    this.ws = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.listeners = new Set();
    this.isAuthenticated = false;
  }

  /**
   * Connect to ESP32 device
   * @param {string} ip - ESP32 IP address (e.g., "192.168.1.100")
   * @param {string} token - WebSocket authentication token
   */
  connect(ip, token) {
    if (this.ws) {
      this.disconnect();
    }

    this.ip = ip;
    this.token = token;
    this.isAuthenticated = false;

    try {
      const wsUrl = `ws://${ip}/ws`;
      console.log(`[ESP32] Connecting to ${wsUrl}`);
      
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('[ESP32] WebSocket connected');
        this.reconnectAttempts = 0;
        
        // Send authentication
        this.ws.send(`auth:${token}`);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle authentication response
          if (data.auth === 'ok') {
            console.log('[ESP32] Authenticated successfully');
            this.isAuthenticated = true;
            this.notifyListeners({ type: 'connected', authenticated: true });
            
            // Request initial data
            this.ws.send('get');
            return;
          }
          
          if (data.auth === 'fail') {
            console.error('[ESP32] Authentication failed');
            this.notifyListeners({ type: 'error', message: 'Authentication failed' });
            this.disconnect();
            return;
          }

          // Handle sensor data
          if (data.v !== undefined && this.isAuthenticated) {
            this.notifyListeners({ type: 'data', data });
          }
        } catch (error) {
          console.error('[ESP32] Message parse error:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('[ESP32] WebSocket error:', error);
        this.notifyListeners({ type: 'error', message: 'Connection error' });
      };

      this.ws.onclose = () => {
        console.log('[ESP32] WebSocket closed');
        this.isAuthenticated = false;
        this.notifyListeners({ type: 'disconnected' });
        
        // Attempt reconnection
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      };
    } catch (error) {
      console.error('[ESP32] Connection error:', error);
      this.notifyListeners({ type: 'error', message: error.message });
    }
  }

  /**
   * Disconnect from ESP32
   */
  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.isAuthenticated = false;
    this.reconnectAttempts = 0;
  }

  /**
   * Schedule reconnection attempt
   */
  scheduleReconnect() {
    if (this.reconnectTimer) return;

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * this.reconnectAttempts;

    console.log(`[ESP32] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.ip && this.token) {
        this.connect(this.ip, this.token);
      }
    }, delay);
  }

  /**
   * Send command to ESP32
   * @param {string} command - Command to send (e.g., "get", "price:0.15")
   */
  sendCommand(command) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.isAuthenticated) {
      this.ws.send(command);
      return true;
    }
    return false;
  }

  /**
   * Update energy price
   * @param {number} price - New price per kWh
   */
  updatePrice(price) {
    return this.sendCommand(`price:${price}`);
  }

  /**
   * Update max power threshold
   * @param {number} maxPower - New max power in watts
   */
  updateMaxPower(maxPower) {
    return this.sendCommand(`maxpow:${maxPower}`);
  }

  /**
   * Update device name
   * @param {string} name - New device name
   */
  updateDeviceName(name) {
    return this.sendCommand(`name:${name}`);
  }

  /**
   * Update WiFi credentials
   * @param {string} ssid - WiFi SSID
   * @param {string} password - WiFi password
   */
  updateWiFi(ssid, password) {
    return this.sendCommand(`wifi:${ssid}|${password}`);
  }

  /**
   * Request current data
   */
  requestData() {
    return this.sendCommand('get');
  }

  /**
   * Fetch historical data via REST API
   * @param {string} period - 'hourly' or 'daily'
   * @param {Object} options - Query options (start_date, end_date, limit)
   */
  async fetchHistory(period = 'hourly', options = {}) {
    if (!this.ip || !this.token) {
      throw new Error('Not connected to ESP32');
    }

    const params = new URLSearchParams();
    if (options.start_date) params.append('start_date', options.start_date);
    if (options.end_date) params.append('end_date', options.end_date);
    if (options.limit) params.append('limit', options.limit);

    const url = `http://${this.ip}/api/history/${period}?${params.toString()}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'X-API-Token': this.token,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`[ESP32] Failed to fetch ${period} history:`, error);
      throw error;
    }
  }

  /**
   * Fetch current energy data via REST API
   */
  async fetchEnergyData() {
    if (!this.ip || !this.token) {
      throw new Error('Not connected to ESP32');
    }

    const url = `http://${this.ip}/api/energy`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'X-API-Token': this.token,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('[ESP32] Failed to fetch energy data:', error);
      throw error;
    }
  }

  /**
   * Update configuration via REST API
   * @param {Object} config - Configuration object
   */
  async updateConfig(config) {
    if (!this.ip || !this.token) {
      throw new Error('Not connected to ESP32');
    }

    const url = `http://${this.ip}/api/config`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Token': this.token,
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('[ESP32] Failed to update config:', error);
      throw error;
    }
  }

  /**
   * Trigger manual cloud sync
   */
  async triggerSync() {
    if (!this.ip || !this.token) {
      throw new Error('Not connected to ESP32');
    }

    const url = `http://${this.ip}/api/sync`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'X-API-Token': this.token,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('[ESP32] Failed to trigger sync:', error);
      throw error;
    }
  }

  /**
   * Add event listener
   * @param {Function} callback - Callback function (receives event object)
   */
  addListener(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Notify all listeners
   * @param {Object} event - Event object
   */
  notifyListeners(event) {
    this.listeners.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('[ESP32] Listener error:', error);
      }
    });
  }

  /**
   * Get connection status
   */
  getStatus() {
    if (!this.ws) return 'disconnected';
    if (this.ws.readyState === WebSocket.CONNECTING) return 'connecting';
    if (this.ws.readyState === WebSocket.OPEN && this.isAuthenticated) return 'connected';
    if (this.ws.readyState === WebSocket.OPEN && !this.isAuthenticated) return 'authenticating';
    return 'disconnected';
  }
}

// Singleton instance
export default new ESP32Client();
