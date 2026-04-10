import { create } from 'zustand';
import esp32Client from '../services/esp32Client';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Global Energy Monitor Store
 * Manages ESP32 connection, sensor data, and app state
 */
const useEnergyStore = create((set, get) => ({
  // Connection state
  connectionStatus: 'disconnected',
  esp32Ip: null,
  esp32Token: null,

  // Real-time sensor data
  sensorData: {
    voltage: 0,
    current: 0,
    power: 0,
    energy: 0,
    pf: 0,
    freq: 0,
    vbat: 0,
    valid: false,
    price: 0.15,
    cost_h: 0,
    cost_total: 0,
    fw: '4.1.0',
    max_power: 2200,
    name: 'EnergyMonitor',
  },

  // Historical data cache
  historicalData: [],

  // Notifications
  notifications: [],

  // Energy tips
  energyTips: [
    'Turn off lights when leaving a room',
    'Use LED bulbs instead of incandescent',
    'Unplug devices when not in use',
    'Use natural light during the day',
    'Set your water heater to 120°F (49°C)',
    'Use a programmable thermostat',
    'Wash clothes in cold water',
    'Air dry dishes instead of using heat dry',
    'Keep your refrigerator at 37-40°F (3-4°C)',
    'Use ceiling fans to circulate air',
  ],
  currentTipIndex: 0,

  // Actions
  connectToESP32: async (ip, token) => {
    try {
      // Save credentials
      await AsyncStorage.setItem('esp32_ip', ip);
      await AsyncStorage.setItem('esp32_token', token);

      set({ esp32Ip: ip, esp32Token: token, connectionStatus: 'connecting' });

      // Set up listener
      esp32Client.addListener((event) => {
        const state = get();
        
        switch (event.type) {
          case 'connected':
            set({ connectionStatus: 'connected' });
            break;
          
          case 'disconnected':
            set({ connectionStatus: 'disconnected' });
            break;
          
          case 'data':
            set({ sensorData: { ...state.sensorData, ...event.data } });
            
            // Add notification for high power
            if (event.data.power > state.sensorData.max_power) {
              state.addNotification({
                type: 'warning',
                title: 'High Power Usage',
                message: `Current power (${Math.round(event.data.power)}W) exceeds threshold (${state.sensorData.max_power}W)`,
                timestamp: Date.now(),
              });
            }
            break;
          
          case 'error':
            set({ connectionStatus: 'error' });
            state.addNotification({
              type: 'error',
              title: 'Connection Error',
              message: event.message,
              timestamp: Date.now(),
            });
            break;
        }
      });

      // Connect
      esp32Client.connect(ip, token);
    } catch (error) {
      console.error('Failed to connect:', error);
      set({ connectionStatus: 'error' });
    }
  },

  disconnectFromESP32: () => {
    esp32Client.disconnect();
    set({ connectionStatus: 'disconnected' });
  },

  loadSavedConnection: async () => {
    try {
      const ip = await AsyncStorage.getItem('esp32_ip');
      const token = await AsyncStorage.getItem('esp32_token');
      
      if (ip && token) {
        get().connectToESP32(ip, token);
      }
    } catch (error) {
      console.error('Failed to load saved connection:', error);
    }
  },

  updatePrice: (price) => {
    if (esp32Client.updatePrice(price)) {
      set((state) => ({
        sensorData: { ...state.sensorData, price },
      }));
    }
  },

  updateMaxPower: (maxPower) => {
    if (esp32Client.updateMaxPower(maxPower)) {
      set((state) => ({
        sensorData: { ...state.sensorData, max_power: maxPower },
      }));
    }
  },

  requestData: () => {
    esp32Client.requestData();
  },

  // Notifications
  addNotification: (notification) => {
    set((state) => ({
      notifications: [
        { id: Date.now(), ...notification },
        ...state.notifications.slice(0, 49), // Keep last 50
      ],
    }));
  },

  clearNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearAllNotifications: () => {
    set({ notifications: [] });
  },

  // Energy tips
  rotateTip: () => {
    set((state) => ({
      currentTipIndex: (state.currentTipIndex + 1) % state.energyTips.length,
    }));
  },

  getCurrentTip: () => {
    const state = get();
    return state.energyTips[state.currentTipIndex];
  },
}));

export default useEnergyStore;
