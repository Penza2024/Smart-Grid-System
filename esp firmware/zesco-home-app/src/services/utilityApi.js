/**
 * Utility API Service
 * Mock service for load shedding schedules, energy pricing, and utility notifications
 * In production, this would connect to actual utility provider APIs
 */

// Mock data for demonstration
const MOCK_LOAD_SHEDDING_SCHEDULE = [
  {
    id: 1,
    date: new Date().toISOString().split('T')[0],
    startTime: '06:00',
    endTime: '08:00',
    stage: 2,
    area: 'Zone A',
    status: 'scheduled',
  },
  {
    id: 2,
    date: new Date().toISOString().split('T')[0],
    startTime: '18:00',
    endTime: '20:00',
    stage: 2,
    area: 'Zone A',
    status: 'scheduled',
  },
];

const MOCK_PRICING_DATA = {
  current: 0.15,
  peak: 0.25,
  offPeak: 0.10,
  peakHours: { start: 17, end: 22 },
  currency: 'ZMW',
  lastUpdated: new Date().toISOString(),
};

const MOCK_UTILITY_NOTIFICATIONS = [
  {
    id: 1,
    type: 'maintenance',
    title: 'Scheduled Maintenance',
    message: 'Power maintenance scheduled for tomorrow 10:00-12:00',
    timestamp: Date.now() - 3600000,
    priority: 'medium',
  },
  {
    id: 2,
    type: 'price_change',
    title: 'Price Update',
    message: 'Energy prices will increase by 5% starting next month',
    timestamp: Date.now() - 7200000,
    priority: 'low',
  },
];

class UtilityApiService {
  constructor() {
    this.baseUrl = 'https://api.utility.example.com'; // Replace with actual API
    this.cache = {
      loadShedding: null,
      pricing: null,
      notifications: null,
    };
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Get load shedding schedule
   * @param {string} area - Area/zone identifier
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise<Array>} Load shedding schedule
   */
  async getLoadSheddingSchedule(area = 'Zone A', date = null) {
    try {
      // Check cache
      if (this.cache.loadShedding && Date.now() - this.cache.loadShedding.timestamp < this.cacheExpiry) {
        return this.cache.loadShedding.data;
      }

      // In production, make actual API call:
      // const response = await fetch(`${this.baseUrl}/load-shedding?area=${area}&date=${date}`);
      // const data = await response.json();

      // Mock response
      await this.simulateDelay(500);
      const data = MOCK_LOAD_SHEDDING_SCHEDULE.filter(
        (schedule) => !date || schedule.date === date
      );

      // Update cache
      this.cache.loadShedding = {
        data,
        timestamp: Date.now(),
      };

      return data;
    } catch (error) {
      console.error('[UtilityAPI] Failed to fetch load shedding schedule:', error);
      return this.cache.loadShedding?.data || [];
    }
  }

  /**
   * Get current energy pricing
   * @returns {Promise<Object>} Pricing information
   */
  async getCurrentPricing() {
    try {
      // Check cache
      if (this.cache.pricing && Date.now() - this.cache.pricing.timestamp < this.cacheExpiry) {
        return this.cache.pricing.data;
      }

      // In production, make actual API call:
      // const response = await fetch(`${this.baseUrl}/pricing/current`);
      // const data = await response.json();

      // Mock response
      await this.simulateDelay(300);
      const data = {
        ...MOCK_PRICING_DATA,
        lastUpdated: new Date().toISOString(),
      };

      // Update cache
      this.cache.pricing = {
        data,
        timestamp: Date.now(),
      };

      return data;
    } catch (error) {
      console.error('[UtilityAPI] Failed to fetch pricing:', error);
      return this.cache.pricing?.data || MOCK_PRICING_DATA;
    }
  }

  /**
   * Get utility notifications
   * @returns {Promise<Array>} Notifications
   */
  async getNotifications() {
    try {
      // Check cache
      if (this.cache.notifications && Date.now() - this.cache.notifications.timestamp < this.cacheExpiry) {
        return this.cache.notifications.data;
      }

      // In production, make actual API call:
      // const response = await fetch(`${this.baseUrl}/notifications`);
      // const data = await response.json();

      // Mock response
      await this.simulateDelay(400);
      const data = MOCK_UTILITY_NOTIFICATIONS;

      // Update cache
      this.cache.notifications = {
        data,
        timestamp: Date.now(),
      };

      return data;
    } catch (error) {
      console.error('[UtilityAPI] Failed to fetch notifications:', error);
      return this.cache.notifications?.data || [];
    }
  }

  /**
   * Check if currently in peak hours
   * @returns {Promise<boolean>}
   */
  async isCurrentlyPeakHours() {
    try {
      const pricing = await this.getCurrentPricing();
      const currentHour = new Date().getHours();
      return currentHour >= pricing.peakHours.start && currentHour <= pricing.peakHours.end;
    } catch (error) {
      console.error('[UtilityAPI] Failed to check peak hours:', error);
      return false;
    }
  }

  /**
   * Get next load shedding event
   * @returns {Promise<Object|null>}
   */
  async getNextLoadShedding() {
    try {
      const schedule = await this.getLoadSheddingSchedule();
      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes();

      for (const event of schedule) {
        const [startHour, startMin] = event.startTime.split(':').map(Number);
        const eventTime = startHour * 60 + startMin;

        if (eventTime > currentTime) {
          return event;
        }
      }

      return null;
    } catch (error) {
      console.error('[UtilityAPI] Failed to get next load shedding:', error);
      return null;
    }
  }

  /**
   * Report power outage
   * @param {Object} outageData - Outage information
   * @returns {Promise<boolean>}
   */
  async reportOutage(outageData) {
    try {
      // In production, make actual API call:
      // const response = await fetch(`${this.baseUrl}/outages/report`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(outageData),
      // });
      // return response.ok;

      // Mock response
      await this.simulateDelay(600);
      console.log('[UtilityAPI] Outage reported:', outageData);
      return true;
    } catch (error) {
      console.error('[UtilityAPI] Failed to report outage:', error);
      return false;
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache = {
      loadShedding: null,
      pricing: null,
      notifications: null,
    };
  }

  /**
   * Simulate network delay (for mock)
   */
  simulateDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Singleton instance
export default new UtilityApiService();
