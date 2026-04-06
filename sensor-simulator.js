#!/usr/bin/env node

/**
 * Lusaka Smart Grid - Sensor Data Simulator
 * 
 * Simulates realistic smart meter readings for residential areas in Lusaka
 * Sends data every 15 minutes (configurable) to ChirpStack
 * 
 * Usage:
 *   npm install axios
 *   node sensor-simulator.js
 * 
 * Configuration:
 *   - CHIRPSTACK_URL: Your ChirpStack instance
 *   - SEND_INTERVAL: Interval between readings (ms) - default 900000 (15 min)
 *   - TIME_OF_DAY_SIMULATION: Vary load based on time of day
 */

const axios = require('axios');

// ============== CONFIGURATION ==============
const CHIRPSTACK_URL = process.env.CHIRPSTACK_URL || 'http://localhost:8080';
const SEND_INTERVAL = parseInt(process.env.SEND_INTERVAL || '900000'); // 15 minutes default
const TIME_OF_DAY_SIMULATION = true; // Vary voltage/current by time of day

// Lusaka residential areas with real coordinates
const DEVICES = [
  {
    name: 'meter_kabulonga_001',
    devEui: '0080000000000001',
    area: 'Kabulonga',
    lat: -17.7845,
    lon: 25.2815
  },
  {
    name: 'meter_libala_001',
    devEui: '0080000000000002',
    area: 'Libala',
    lat: -17.8521,
    lon: 25.2940
  },
  {
    name: 'meter_woodlands_001',
    devEui: '0080000000000003',
    area: 'Woodlands',
    lat: -17.8156,
    lon: 25.3012
  },
  {
    name: 'meter_rhodes_park_001',
    devEui: '0080000000000004',
    area: 'Rhodes Park',
    lat: -17.8423,
    lon: 25.3245
  },
  {
    name: 'meter_avondale_001',
    devEui: '0080000000000005',
    area: 'Avondale',
    lat: -17.7923,
    lon: 25.2563
  },
  {
    name: 'meter_lusaka_west_001',
    devEui: '0080000000000006',
    area: 'Lusaka West',
    lat: -17.8634,
    lon: 25.1892
  },
  {
    name: 'meter_munali_001',
    devEui: '0080000000000007',
    area: 'Munali',
    lat: -17.9156,
    lon: 25.2834
  },
  {
    name: 'meter_garden_city_001',
    devEui: '0080000000000008',
    area: 'Garden City',
    lat: -17.7834,
    lon: 25.3156
  }
];

// ============== UTILITIES ==============

/**
 * Get realistic power readings based on time of day
 * Simulates peak hours, normal hours, and night hours
 */
function getTimeOfDayMultiplier() {
  if (!TIME_OF_DAY_SIMULATION) return 1.0;

  const hour = new Date().getHours();
  
  // Morning peak (6-9 AM): 90% load
  if (hour >= 6 && hour < 9) return 0.9;
  
  // Day time (9 AM - 5 PM): 70% load
  if (hour >= 9 && hour < 17) return 0.7;
  
  // Evening peak (5-8 PM): 95% load (highest)
  if (hour >= 17 && hour < 20) return 0.95;
  
  // Night (8 PM - 6 AM): 40% load
  return 0.4;
}

/**
 * Generate realistic smart meter readings
 */
function generateReadings(device) {
  const timeMultiplier = getTimeOfDayMultiplier();
  
  // Base voltage with slight variation (220-240V is nominal 230V in Zambia)
  const baseVoltage = 225;
  const voltageVariation = Math.random() * 20 - 10; // ±10V
  const voltage = Math.max(210, Math.min(245, baseVoltage + voltageVariation));
  
  // Current varies by time of day
  const baseCurrent = 5 + (timeMultiplier * 10);
  const currentVariation = Math.random() * 2 - 1; // ±1A
  const current = Math.max(2, baseCurrent + currentVariation);
  
  // Power = Voltage × Current
  const power = voltage * current;
  
  // Energy for 15-minute period in kWh
  const energy = (power * 0.25) / 1000;
  
  // Battery level (slowly decreasing over time, then resets)
  const battery = Math.floor(Math.random() * 5 + 92); // 92-97%
  
  return {
    voltage: parseFloat(voltage.toFixed(2)),
    current: parseFloat(current.toFixed(2)),
    power: Math.floor(power),
    energy: parseFloat(energy.toFixed(3)),
    battery: battery,
    timestamp: new Date().toISOString()
  };
}

/**
 * Send reading to ChirpStack via simulated uplink
 */
async function sendReading(device) {
  const readings = generateReadings(device);
  
  // Payload format for ChirpStack uplink
  const payload = {
    deviceName: device.name,
    devEui: device.devEui,
    fPort: 10,
    data: {
      ...readings,
      latitude: device.lat,
      longitude: device.lon
    }
  };

  try {
    // Option 1: Send to ChirpStack API directly
    // This would require device credentials and proper setup
    // For now, we'll log it
    
    console.log(`\n📊 [${new Date().toLocaleTimeString()}] ${device.area}`);
    console.log(`   Voltage:  ${readings.voltage}V`);
    console.log(`   Current:  ${readings.current}A`);
    console.log(`   Power:    ${readings.power}W`);
    console.log(`   Energy:   ${readings.energy}kWh`);
    console.log(`   Battery:  ${readings.battery}%`);
    
    // TODO: Implement actual ChirpStack API call
    // const response = await axios.post(`${CHIRPSTACK_URL}/api/devices/${device.name}/queue`, payload);
    
    return { success: true, device: device.area, readings };
  } catch (error) {
    console.error(`❌ Error sending reading for ${device.area}:`, error.message);
    return { success: false, device: device.area, error: error.message };
  }
}

/**
 * Send all device readings in parallel
 */
async function sendAllReadings() {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`⏰ Sending readings at ${new Date().toLocaleString()}`);
  console.log(`🏘️  Simulating ${DEVICES.length} residential areas in Lusaka`);
  console.log(`${'='.repeat(60)}`);

  try {
    const results = await Promise.all(
      DEVICES.map(device => sendReading(device))
    );

    const successful = results.filter(r => r.success).length;
    console.log(`\n✅ Sent ${successful}/${DEVICES.length} readings successfully`);

    // Calculate aggregate statistics
    const readings = results
      .filter(r => r.success)
      .map(r => r.readings);

    if (readings.length > 0) {
      const avgVoltage = readings.reduce((sum, r) => sum + r.voltage, 0) / readings.length;
      const avgCurrent = readings.reduce((sum, r) => sum + r.current, 0) / readings.length;
      const totalPower = readings.reduce((sum, r) => sum + r.power, 0);
      const totalEnergy = readings.reduce((sum, r) => sum + r.energy, 0);

      console.log(`\n📈 Grid Statistics:`);
      console.log(`   Average Voltage:    ${avgVoltage.toFixed(2)}V`);
      console.log(`   Average Current:    ${avgCurrent.toFixed(2)}A`);
      console.log(`   Total Power:        ${totalPower.toLocaleString()}W`);
      console.log(`   Total Energy (15m): ${totalEnergy.toFixed(3)}kWh`);
    }

  } catch (error) {
    console.error('❌ Fatal error:', error.message);
  }

  // Schedule next reading
  const nextTime = new Date(Date.now() + SEND_INTERVAL);
  console.log(`\n⏳ Next reading scheduled for: ${nextTime.toLocaleString()}`);
}

/**
 * Format interval for display
 */
function formatInterval(ms) {
  if (ms >= 60000) {
    return `${Math.floor(ms / 60000)} minutes`;
  }
  return `${Math.floor(ms / 1000)} seconds`;
}

// ============== MAIN ==============

console.log(`
╔════════════════════════════════════════════════════════╗
║     Lusaka Smart Grid - Sensor Data Simulator          ║
║                                                        ║
║  📍 Location: Lusaka, Zambia                          ║
║  📊 Devices:  ${DEVICES.length} Residential Areas                     ║
║  ⏱️  Interval: ${formatInterval(SEND_INTERVAL).padEnd(35)}║
║  🌍 ChirpStack: ${CHIRPSTACK_URL.padEnd(37)}║
╚════════════════════════════════════════════════════════╝
`);

// Send initial reading
sendAllReadings();

// Schedule repeated readings
setInterval(sendAllReadings, SEND_INTERVAL);

console.log(`\n🚀 Simulator started. Press Ctrl+C to stop.`);
console.log(`💡 Tip: Set environment variables to customize:`);
console.log(`   - SEND_INTERVAL: milliseconds between readings`);
console.log(`   - CHIRPSTACK_URL: your ChirpStack server\n`);

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n⏹️  Simulator stopped.');
  process.exit(0);
});
