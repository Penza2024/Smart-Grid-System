#!/usr/bin/env node

/**
 * Smart Grid System - One Week of Sensor Data Insertion
 * 
 * This script populates the Supabase database with a complete week of realistic
 * sensor data across all 8 Lusaka neighborhoods without using Postman.
 * 
 * Features:
 * - Creates/uses default admin user
 * - Registers all 8 devices with real GPS coordinates
 * - Generates 7 days of historical readings (15-minute intervals)
 * - Time-of-day realistic load variation
 * - Generates occasional alerts for anomalies
 * - Updates device location history
 * - Configurable dates and parameters
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// ============================================================================
// CONFIGURATION
// ============================================================================

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// 8 Lusaka Neighborhoods with Real Coordinates
const NEIGHBORHOODS = [
  {
    name: 'Kabulonga',
    latitude: -17.7845,
    longitude: 25.2815,
    devEui: '0080000000000001',
  },
  {
    name: 'Libala',
    latitude: -17.8521,
    longitude: 25.2940,
    devEui: '0080000000000002',
  },
  {
    name: 'Woodlands',
    latitude: -17.8156,
    longitude: 25.3012,
    devEui: '0080000000000003',
  },
  {
    name: 'Rhodes Park',
    latitude: -17.8423,
    longitude: 25.3245,
    devEui: '0080000000000004',
  },
  {
    name: 'Avondale',
    latitude: -17.7923,
    longitude: 25.2563,
    devEui: '0080000000000005',
  },
  {
    name: 'Lusaka West',
    latitude: -17.8634,
    longitude: 25.1892,
    devEui: '0080000000000006',
  },
  {
    name: 'Munali',
    latitude: -17.9156,
    longitude: 25.2834,
    devEui: '0080000000000007',
  },
  {
    name: 'Garden City',
    latitude: -17.7834,
    longitude: 25.3156,
    devEui: '0080000000000008',
  },
];

// Data insertion parameters
const DAYS_OF_DATA = 7; // One week
const INTERVAL_MINUTES = 15; // 15-minute intervals
const READINGS_PER_DEVICE = (24 * 60) / INTERVAL_MINUTES * DAYS_OF_DATA; // 672 readings per device
const TOTAL_READINGS = READINGS_PER_DEVICE * NEIGHBORHOODS.length;

console.log(`\n${'='.repeat(80)}`);
console.log('SMART GRID SYSTEM - ONE WEEK DATA INSERTION');
console.log(`${'='.repeat(80)}\n`);
console.log(`Configuration:`);
console.log(`  - Neighborhoods: ${NEIGHBORHOODS.length}`);
console.log(`  - Days of data: ${DAYS_OF_DATA}`);
console.log(`  - Interval: ${INTERVAL_MINUTES} minutes`);
console.log(`  - Readings per device: ${READINGS_PER_DEVICE}`);
console.log(`  - Total readings: ${TOTAL_READINGS}`);
console.log(`  - Supabase URL: ${SUPABASE_URL}\n`);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate realistic voltage (Zambian standard: 210-240V)
 */
function generateVoltage(hour) {
  const baseVoltage = 230;
  const peakHours = [8, 9, 19, 20]; // Morning and evening peaks
  const variance = peakHours.includes(hour) ? 15 : 8; // Larger swings during peak
  return baseVoltage + (Math.random() - 0.5) * variance;
}

/**
 * Generate realistic current (2-15A for residential)
 */
function generateCurrent(hour) {
  // Time-of-day patterns
  const patterns = {
    0: 2,    // Midnight
    6: 3,    // Early morning
    8: 8,    // Morning peak
    12: 6,   // Midday
    19: 12,  // Evening peak
    23: 3,   // Late evening
  };

  let baseLoad = 2;
  const hours = Object.keys(patterns).map(Number);
  
  // Find closest hour
  let closest = hours[0];
  for (let h of hours) {
    if (Math.abs(h - hour) < Math.abs(closest - hour)) {
      closest = h;
    }
  }
  
  baseLoad = patterns[closest] || 5;
  const variance = baseLoad * 0.2; // 20% variance
  return Math.max(2, Math.min(15, baseLoad + (Math.random() - 0.5) * variance));
}

/**
 * Generate power from voltage and current
 */
function generatePower(voltage, current) {
  const powerFactor = 0.95; // Residential power factor
  return voltage * current * powerFactor;
}

/**
 * Generate energy consumed (based on 15-minute interval)
 */
function generateEnergy(power) {
  // Power in watts, convert to energy in kWh for 15-minute interval
  return (power / 1000) * (INTERVAL_MINUTES / 60);
}

/**
 * Generate realistic battery level (85-95% for devices)
 */
function generateBatteryLevel() {
  return 85 + Math.random() * 10;
}

/**
 * Generate signal strength (SNR -10 to 10, RSSI -120 to -80)
 */
function generateSignal() {
  return {
    snr: -5 + Math.random() * 15,
    rssi: -110 + Math.random() * 30,
  };
}

/**
 * Generate potential alerts (5% chance of anomaly)
 */
function shouldGenerateAlert(voltage, current) {
  // Overvoltage: > 245V
  if (voltage > 245) {
    return {
      type: 'overvoltage',
      severity: voltage > 250 ? 'critical' : 'high',
      message: `Overvoltage detected: ${voltage.toFixed(2)}V`,
    };
  }
  
  // Overcurrent: > 13A
  if (current > 13) {
    return {
      type: 'overcurrent',
      severity: current > 14 ? 'critical' : 'high',
      message: `Overcurrent detected: ${current.toFixed(2)}A`,
    };
  }

  // Random anomaly detection (1% chance)
  if (Math.random() < 0.01) {
    return {
      type: 'offline',
      severity: 'medium',
      message: 'Device offline or communication lost',
    };
  }

  return null;
}

/**
 * Format timestamp as ISO string
 */
function formatTimestamp(date) {
  return date.toISOString();
}

// ============================================================================
// MAIN DATA INSERTION LOGIC
// ============================================================================

async function insertWeekOfData() {
  try {
    // Initialize Supabase client with service role key for admin access
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!serviceRoleKey) {
      console.error('❌ SUPABASE_SERVICE_ROLE_KEY environment variable not set');
      console.log('\nTo set it, add to your .env file:');
      console.log('SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here\n');
      process.exit(1);
    }

    const supabase = createClient(SUPABASE_URL, serviceRoleKey);

    console.log('📊 Step 1: Creating/Verifying Admin User...');
    
    // Create or get admin user
    // Check if user exists
    const { data: existingUsers, error: userFetchError } = await supabase
      .from('users')
      .select('id')
      .eq('email', 'admin@smartgrid.local')
      .single();

    let adminUserId;
    if (existingUsers?.id) {
      adminUserId = existingUsers.id;
      console.log(`  ✅ Admin user exists: ${adminUserId}`);
    } else if (userFetchError && userFetchError.code === 'PGRST116') {
      // User doesn't exist, create new one
      const { data: newUser, error: userError } = await supabase
        .from('users')
        .insert({
          email: 'admin@smartgrid.local',
          full_name: 'System Administrator',
          role: 'admin',
          organization: 'Smart Grid System',
        })
        .select()
        .single();

      if (userError) {
        console.error(`  ❌ Error creating user:`, userError);
        return;
      }
      adminUserId = newUser.id;
      console.log(`  ✅ Created admin user: ${adminUserId}`);
    } else {
      console.error('  ❌ Error fetching user:', userFetchError);
      return;
    }

    console.log('\n📱 Step 2: Registering 8 Devices...');

    const deviceIds = {};
    let deviceCount = 0;

    for (const neighborhood of NEIGHBORHOODS) {
      // Check if device already exists
      const { data: existingDevice, error: existingError } = await supabase
        .from('devices')
        .select('id')
        .eq('dev_eui', neighborhood.devEui)
        .single();

      if (existingDevice?.id) {
        deviceIds[neighborhood.name] = existingDevice.id;
        console.log(`  ✅ Device exists: ${neighborhood.name} (${existingDevice.id})`);
        deviceCount++;
        continue;
      }

      // Device doesn't exist, create new one
      const { data: device, error: deviceError } = await supabase
        .from('devices')
        .insert({
          user_id: adminUserId,
          device_name: `Smart Meter - ${neighborhood.name}`,
          dev_eui: neighborhood.devEui,
          app_eui: '70B3D57ED00XX' + neighborhood.devEui.slice(-4),
          app_key: 'abcdef0123456789abcdef0123456789',
          latitude: neighborhood.latitude,
          longitude: neighborhood.longitude,
          status: 'active',
          firmware_version: '2.1.0',
          installed_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          last_seen: new Date().toISOString(),
        })
        .select()
        .single();

      if (deviceError) {
        console.error(`  ❌ Error creating device for ${neighborhood.name}:`, deviceError);
        continue;
      }

      deviceIds[neighborhood.name] = device.id;
      console.log(`  ✅ Created device: ${neighborhood.name} (${device.id})`);
      deviceCount++;
    }

    console.log(`\n  Summary: ${deviceCount}/${NEIGHBORHOODS.length} devices ready\n`);

    console.log('📈 Step 3: Generating 7 Days of Readings...');

    let totalReadingsInserted = 0;
    let totalAlertsInserted = 0;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - DAYS_OF_DATA);
    startDate.setHours(0, 0, 0, 0);

    for (const neighborhood of NEIGHBORHOODS) {
      const deviceId = deviceIds[neighborhood.name];
      if (!deviceId) continue;

      const readings = [];
      const alerts = [];
      let cumulativeEnergy = 0;

      // Generate readings for each 15-minute interval over 7 days
      for (let day = 0; day < DAYS_OF_DATA; day++) {
        for (let hour = 0; hour < 24; hour++) {
          for (let minute = 0; minute < 60; minute += INTERVAL_MINUTES) {
            const readingTime = new Date(startDate);
            readingTime.setDate(readingTime.getDate() + day);
            readingTime.setHours(hour, minute, 0, 0);

            // Generate electrical measurements
            const voltage = generateVoltage(hour);
            const current = generateCurrent(hour);
            const power = generatePower(voltage, current);
            const energy = generateEnergy(power);
            cumulativeEnergy += energy;

            // Generate signal quality
            const { snr, rssi } = generateSignal();

            readings.push({
              device_id: deviceId,
              recorded_at: formatTimestamp(readingTime),
              voltage: parseFloat(voltage.toFixed(2)),
              current: parseFloat(current.toFixed(2)),
              power: parseFloat(power.toFixed(2)),
              energy: parseFloat(energy.toFixed(4)),
              latitude: neighborhood.latitude,
              longitude: neighborhood.longitude,
              snr: parseFloat(snr.toFixed(2)),
              rssi: parseFloat(rssi.toFixed(2)),
              battery_level: parseFloat(generateBatteryLevel().toFixed(2)),
              raw_payload: null,
            });

            // Check for alerts
            const alert = shouldGenerateAlert(voltage, current);
            if (alert) {
              alerts.push({
                device_id: deviceId,
                alert_type: alert.type,
                message: alert.message,
                severity: alert.severity,
                triggered_at: formatTimestamp(readingTime),
                resolved: false,
              });
            }
          }
        }
      }

      // Insert readings in batches (Supabase has limits)
      console.log(`  📍 ${neighborhood.name}: Inserting ${readings.length} readings...`);
      
      const batchSize = 100;
      for (let i = 0; i < readings.length; i += batchSize) {
        const batch = readings.slice(i, i + batchSize);
        const { data, error } = await supabase
          .from('readings')
          .insert(batch);

        if (error) {
          console.error(`    ❌ Error inserting batch at offset ${i}:`, error);
        } else {
          totalReadingsInserted += batch.length;
        }
      }

      // Insert alerts
      if (alerts.length > 0) {
        console.log(`     🚨 Creating ${alerts.length} alerts...`);
        const { data, error } = await supabase
          .from('alerts')
          .insert(alerts);

        if (error) {
          console.error(`    ❌ Error inserting alerts:`, error);
        } else {
          totalAlertsInserted += alerts.length;
        }
      }

      // Update device location history
      const locations = [];
      for (let day = 0; day < DAYS_OF_DATA; day++) {
        const locationTime = new Date(startDate);
        locationTime.setDate(locationTime.getDate() + day);
        locationTime.setHours(12, 0, 0, 0);

        locations.push({
          device_id: deviceId,
          latitude: neighborhood.latitude,
          longitude: neighborhood.longitude,
          timestamp: formatTimestamp(locationTime),
        });
      }

      if (locations.length > 0) {
        const { error: locError } = await supabase
          .from('device_location_history')
          .insert(locations);

        if (locError) {
          console.error(`    ⚠️  Warning: Could not insert location history:`, locError);
        }
      }

      console.log(`  ✅ ${neighborhood.name}: Complete (${readings.length} readings, ${alerts.length} alerts)`);
    }

    console.log(`\n${'='.repeat(80)}`);
    console.log('✨ DATA INSERTION COMPLETE');
    console.log(`${'='.repeat(80)}\n`);
    console.log(`Summary:`);
    console.log(`  📊 Total readings inserted: ${totalReadingsInserted.toLocaleString()}`);
    console.log(`  🚨 Total alerts generated: ${totalAlertsInserted}`);
    console.log(`  📍 Devices configured: ${Object.keys(deviceIds).length}`);
    console.log(`  ⏱️  Date range: ${startDate.toLocaleDateString()} - ${new Date().toLocaleDateString()}`);
    console.log(`\n✅ Your Supabase database is now populated with realistic sensor data!\n`);
    console.log(`Next steps:`);
    console.log(`  1. Start your React app: npm run dev`);
    console.log(`  2. View the dashboard at http://localhost:5173`);
    console.log(`  3. Check the map with all 8 neighborhoods`);
    console.log(`  4. View energy charts, analytics, and device details\n`);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// ============================================================================
// EXECUTION
// ============================================================================

insertWeekOfData().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
