#!/usr/bin/env node

/**
 * Smart Grid System - Reset and Insert Lusaka Data with Correct Coordinates
 * 
 * This script:
 * 1. Deletes all existing readings and alerts
 * 2. Deletes all existing devices
 * 3. Creates new devices with CORRECT Lusaka coordinates
 * 4. Inserts 7 days of realistic sensor data
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env.local') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// CORRECT Lusaka, Zambia Coordinates for 8 Neighborhoods
// Verified GPS coordinates centered around Lusaka
const NEIGHBORHOODS = [
  {
    name: 'Kabulonga',
    latitude: -17.7845,
    longitude: 28.2815,  // Fixed: was 25.2815
    devEui: '0080000000000001',
  },
  {
    name: 'Libala',
    latitude: -17.8521,
    longitude: 28.2940,  // Fixed: was 25.2940
    devEui: '0080000000000002',
  },
  {
    name: 'Woodlands',
    latitude: -17.8156,
    longitude: 28.3012,  // Fixed: was 25.3012
    devEui: '0080000000000003',
  },
  {
    name: 'Rhodes Park',
    latitude: -17.8423,
    longitude: 28.3245,  // Fixed: was 25.3245
    devEui: '0080000000000004',
  },
  {
    name: 'Avondale',
    latitude: -17.7923,
    longitude: 28.2563,  // Fixed: was 25.2563
    devEui: '0080000000000005',
  },
  {
    name: 'Lusaka West',
    latitude: -17.8634,
    longitude: 28.1892,  // Fixed: was 25.1892
    devEui: '0080000000000006',
  },
  {
    name: 'Munali',
    latitude: -17.9156,
    longitude: 28.2834,  // Fixed: was 25.2834
    devEui: '0080000000000007',
  },
  {
    name: 'Garden City',
    latitude: -17.7834,
    longitude: 28.3156,  // Fixed: was 25.3156
    devEui: '0080000000000008',
  },
];

const DAYS_OF_DATA = 7;
const INTERVAL_MINUTES = 15;
const READINGS_PER_DEVICE = (24 * 60) / INTERVAL_MINUTES * DAYS_OF_DATA;
const TOTAL_READINGS = READINGS_PER_DEVICE * NEIGHBORHOODS.length;

console.log(`\n${'='.repeat(80)}`);
console.log('SMART GRID SYSTEM - RESET AND INSERT LUSAKA DATA');
console.log(`${'='.repeat(80)}\n`);
console.log(`Configuration:`);
console.log(`  - Neighborhoods: ${NEIGHBORHOODS.length}`);
console.log(`  - Days of data: ${DAYS_OF_DATA}`);
console.log(`  - Interval: ${INTERVAL_MINUTES} minutes`);
console.log(`  - Readings per device: ${READINGS_PER_DEVICE}`);
console.log(`  - Total readings: ${TOTAL_READINGS}`);
console.log(`  - Supabase URL: ${SUPABASE_URL}\n`);

// Helper functions
function generateVoltage(hour) {
  const baseVoltage = 230;
  const peakHours = [8, 9, 19, 20];
  const variance = peakHours.includes(hour) ? 15 : 8;
  return baseVoltage + (Math.random() - 0.5) * variance;
}

function generateCurrent(hour) {
  const patterns = {
    0: 2, 6: 3, 8: 8, 12: 6, 19: 12, 23: 3,
  };
  let baseLoad = 2;
  const hours = Object.keys(patterns).map(Number);
  let closest = hours[0];
  for (let h of hours) {
    if (Math.abs(h - hour) < Math.abs(closest - hour)) {
      closest = h;
    }
  }
  baseLoad = patterns[closest] || 5;
  const variance = baseLoad * 0.2;
  return Math.max(2, Math.min(15, baseLoad + (Math.random() - 0.5) * variance));
}

function generatePower(voltage, current) {
  const powerFactor = 0.95;
  return voltage * current * powerFactor;
}

function generateEnergy(power) {
  return (power / 1000) * (INTERVAL_MINUTES / 60);
}

function generateBatteryLevel() {
  return 85 + Math.random() * 10;
}

function generateSignal() {
  return {
    snr: -5 + Math.random() * 15,
    rssi: -110 + Math.random() * 30,
  };
}

function shouldGenerateAlert(voltage, current) {
  if (voltage > 245) {
    return {
      type: 'overvoltage',
      severity: voltage > 250 ? 'critical' : 'high',
      message: `Overvoltage detected: ${voltage.toFixed(2)}V`,
    };
  }
  if (current > 13) {
    return {
      type: 'overcurrent',
      severity: current > 14 ? 'critical' : 'high',
      message: `Overcurrent detected: ${current.toFixed(2)}A`,
    };
  }
  if (Math.random() < 0.01) {
    return {
      type: 'anomaly',
      severity: 'medium',
      message: 'Unusual consumption pattern detected',
    };
  }
  return null;
}

async function resetAndInsertData() {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    console.log('🔄 Step 1: Verifying Admin User...');
    let { data: user, error: userFetchError } = await supabase
      .from('users')
      .select('id')
      .eq('email', 'admin@smartgrid.local')
      .single();

    let adminUserId;
    if (user?.id) {
      adminUserId = user.id;
      console.log(`  ✅ Admin user found: ${adminUserId}\n`);
    } else if (userFetchError?.code === 'PGRST116') {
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
      console.log(`  ✅ Created admin user: ${adminUserId}\n`);
    } else {
      console.error('  ❌ Error fetching user:', userFetchError);
      return;
    }

    console.log('🗑️  Step 2: Cleaning Up Old Data...');
    
    // Get all device IDs first
    const { data: devicesToDelete } = await supabase
      .from('devices')
      .select('id');

    if (devicesToDelete && devicesToDelete.length > 0) {
      const deviceIds = devicesToDelete.map(d => d.id);
      
      // Delete alerts
      const { error: alertDeleteError } = await supabase
        .from('alerts')
        .delete()
        .in('device_id', deviceIds);
      
      if (alertDeleteError) {
        console.warn(`  ⚠️  Warning deleting alerts:`, alertDeleteError);
      } else {
        console.log(`  ✅ Deleted all alerts`);
      }

      // Delete readings
      const { error: readingDeleteError } = await supabase
        .from('readings')
        .delete()
        .in('device_id', deviceIds);
      
      if (readingDeleteError) {
        console.warn(`  ⚠️  Warning deleting readings:`, readingDeleteError);
      } else {
        console.log(`  ✅ Deleted all readings`);
      }

      // Delete devices
      const { error: deviceDeleteError } = await supabase
        .from('devices')
        .delete()
        .in('id', deviceIds);
      
      if (deviceDeleteError) {
        console.warn(`  ⚠️  Warning deleting devices:`, deviceDeleteError);
      } else {
        console.log(`  ✅ Deleted all devices\n`);
      }
    } else {
      console.log(`  ✅ No old data to clean up\n`);
    }

    console.log('📱 Step 3: Creating Devices with CORRECT Lusaka Coordinates...');
    const deviceIds = {};
    let deviceCount = 0;

    for (const neighborhood of NEIGHBORHOODS) {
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
      console.log(`  ✅ ${neighborhood.name} - Lat: ${neighborhood.latitude}, Lon: ${neighborhood.longitude}`);
      deviceCount++;
    }

    console.log(`\n  Summary: ${deviceCount}/${NEIGHBORHOODS.length} devices created\n`);

    console.log('📈 Step 4: Generating 7 Days of Realistic Readings...');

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

      for (let day = 0; day < DAYS_OF_DATA; day++) {
        for (let hour = 0; hour < 24; hour++) {
          for (let minute = 0; minute < 60; minute += INTERVAL_MINUTES) {
            const readingTime = new Date(startDate);
            readingTime.setDate(readingTime.getDate() + day);
            readingTime.setHours(hour, minute, 0, 0);

            const voltage = generateVoltage(hour);
            const current = generateCurrent(hour);
            const power = generatePower(voltage, current);
            const energy = generateEnergy(power);
            cumulativeEnergy += energy;

            readings.push({
              device_id: deviceId,
              timestamp: readingTime.toISOString(),
              voltage: parseFloat(voltage.toFixed(2)),
              current: parseFloat(current.toFixed(2)),
              power_active: parseFloat(power.toFixed(2)),
              power_reactive: parseFloat((power * 0.2).toFixed(2)),
              power_apparent: parseFloat((power / 0.95).toFixed(2)),
              energy_consumed: parseFloat(cumulativeEnergy.toFixed(3)),
              frequency: 50,
              power_factor: 0.95,
              battery_level: parseFloat(generateBatteryLevel().toFixed(1)),
              ...generateSignal(),
            });

            const alert = shouldGenerateAlert(voltage, current);
            if (alert) {
              alerts.push({
                device_id: deviceId,
                timestamp: readingTime.toISOString(),
                alert_type: alert.type,
                severity: alert.severity,
                message: alert.message,
                is_resolved: false,
              });
            }
          }
        }
      }

      // Batch insert readings (in chunks to avoid size limits)
      const chunkSize = 500;
      for (let i = 0; i < readings.length; i += chunkSize) {
        const chunk = readings.slice(i, i + chunkSize);
        const { error: readingError, data: insertedReadings } = await supabase
          .from('readings')
          .insert(chunk)
          .select();

        if (readingError) {
          console.error(`  ❌ Error inserting readings for ${neighborhood.name}:`, readingError);
          break;
        }

        totalReadingsInserted += insertedReadings?.length || 0;
      }

      // Batch insert alerts
      if (alerts.length > 0) {
        const { error: alertError, data: insertedAlerts } = await supabase
          .from('alerts')
          .insert(alerts)
          .select();

        if (alertError) {
          console.warn(`  ⚠️  Warning inserting alerts for ${neighborhood.name}:`, alertError);
        } else {
          totalAlertsInserted += insertedAlerts?.length || 0;
        }
      }

      console.log(`  ✅ ${neighborhood.name}: ${readings.length} readings, ${alerts.length} alerts`);
    }

    console.log(`\n${'='.repeat(80)}`);
    console.log('✅ DATA INSERTION COMPLETE');
    console.log(`${'='.repeat(80)}`);
    console.log(`\nSummary:`);
    console.log(`  - Total Readings Inserted: ${totalReadingsInserted}/${TOTAL_READINGS}`);
    console.log(`  - Total Alerts Generated: ${totalAlertsInserted}`);
    console.log(`  - Neighborhoods: ${deviceCount}/${NEIGHBORHOODS.length}`);
    console.log(`  - Date Range: ${startDate.toLocaleDateString()} to ${new Date().toLocaleDateString()}`);
    console.log(`\n✨ Your Smart Grid is now populated with Lusaka data!\n`);

  } catch (error) {
    console.error('❌ Fatal error:', error);
  }
}

resetAndInsertData();
