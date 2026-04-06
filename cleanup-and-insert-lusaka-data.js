#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env.local') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Starting cleanup and data insertion...\n');

const NEIGHBORHOODS = [
  { name: 'Kabulonga', latitude: -17.7845, longitude: 28.2815, devEui: '0080000000000001' },
  { name: 'Libala', latitude: -17.8521, longitude: 28.2940, devEui: '0080000000000002' },
  { name: 'Woodlands', latitude: -17.8156, longitude: 28.3012, devEui: '0080000000000003' },
  { name: 'Rhodes Park', latitude: -17.8423, longitude: 28.3245, devEui: '0080000000000004' },
  { name: 'Avondale', latitude: -17.7923, longitude: 28.2563, devEui: '0080000000000005' },
  { name: 'Lusaka West', latitude: -17.8634, longitude: 28.1892, devEui: '0080000000000006' },
  { name: 'Munali', latitude: -17.9156, longitude: 28.2834, devEui: '0080000000000007' },
  { name: 'Garden City', latitude: -17.7834, longitude: 28.3156, devEui: '0080000000000008' },
];

function generateVoltage(hour) {
  const baseVoltage = 230;
  const peakHours = [8, 9, 19, 20];
  const variance = peakHours.includes(hour) ? 15 : 8;
  return baseVoltage + (Math.random() - 0.5) * variance;
}

function generateCurrent(hour) {
  const patterns = { 0: 2, 6: 3, 8: 8, 12: 6, 19: 12, 23: 3 };
  let baseLoad = 2;
  const hours = Object.keys(patterns).map(Number);
  let closest = hours[0];
  for (let h of hours) {
    if (Math.abs(h - hour) < Math.abs(closest - hour)) closest = h;
  }
  baseLoad = patterns[closest] || 5;
  const variance = baseLoad * 0.2;
  return Math.max(2, Math.min(15, baseLoad + (Math.random() - 0.5) * variance));
}

function generatePower(voltage, current) {
  return voltage * current * 0.95;
}

function generateEnergy(power) {
  return (power / 1000) * 0.25;
}

function generateBatteryLevel() {
  return 85 + Math.random() * 10;
}

function generateSignal() {
  return { snr: -5 + Math.random() * 15, rssi: -110 + Math.random() * 30 };
}

async function main() {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    console.log('STEP 1: Cleaning up old data...');
    
    // Delete readings first (has foreign key to devices)
    console.log('  • Deleting all readings...');
    const { error: readingsError } = await supabase
      .from('readings')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    if (readingsError) console.log('    Warning:', readingsError.message);
    else console.log('    ✓ Readings deleted');

    // Delete alerts (has foreign key to devices)
    console.log('  • Deleting all alerts...');
    const { error: alertsError } = await supabase
      .from('alerts')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    if (alertsError) console.log('    Warning:', alertsError.message);
    else console.log('    ✓ Alerts deleted');

    // Delete devices
    console.log('  • Deleting all devices...');
    const { error: devicesError } = await supabase
      .from('devices')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    if (devicesError) console.log('    Warning:', devicesError.message);
    else console.log('    ✓ Devices deleted');

    console.log('\nSTEP 2: Creating admin user...');
    let adminUserId;
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('email', 'admin@smartgrid.local')
      .single();

    if (user?.id) {
      adminUserId = user.id;
      console.log('  ✓ Admin user exists:', adminUserId);
    } else {
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({ email: 'admin@smartgrid.local', full_name: 'System Administrator', role: 'admin', organization: 'Smart Grid System' })
        .select()
        .single();
      if (error) throw error;
      adminUserId = newUser.id;
      console.log('  ✓ Created admin user:', adminUserId);
    }

    console.log('\nSTEP 3: Creating devices with CORRECT Lusaka coordinates...');
    const deviceIds = {};

    for (const neighborhood of NEIGHBORHOODS) {
      const { data: device, error } = await supabase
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

      if (error) throw error;
      deviceIds[neighborhood.name] = device.id;
      console.log(`  ✓ ${neighborhood.name} (Lat: ${neighborhood.latitude}, Lon: ${neighborhood.longitude})`);
    }

    console.log('\nSTEP 4: Generating and inserting 7 days of readings...');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    let totalReadings = 0;

    for (const neighborhood of NEIGHBORHOODS) {
      const deviceId = deviceIds[neighborhood.name];
      const readings = [];
      let cumulativeEnergy = 0;

      for (let day = 0; day < 7; day++) {
        for (let hour = 0; hour < 24; hour++) {
          for (let minute = 0; minute < 60; minute += 15) {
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
          }
        }
      }

      // Insert readings in chunks
      const chunkSize = 500;
      for (let i = 0; i < readings.length; i += chunkSize) {
        const chunk = readings.slice(i, i + chunkSize);
        const { error } = await supabase.from('readings').insert(chunk);
        if (error) throw error;
        totalReadings += chunk.length;
      }

      console.log(`  ✓ ${neighborhood.name}: ${readings.length} readings inserted`);
    }

    console.log(`\n${'='.repeat(70)}`);
    console.log('✅ DATA INSERTION COMPLETE');
    console.log(`${'='.repeat(70)}`);
    console.log(`Total readings inserted: ${totalReadings}`);
    console.log(`Neighborhoods: ${NEIGHBORHOODS.length}`);
    console.log(`Date range: Last 7 days`);
    console.log(`Location: Lusaka, Pula (Lat: ~-17.8°, Lon: 28.3°)`);
    console.log('\n✨ Your Smart Grid is now fully populated with correct Lusaka data!\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message || error);
    process.exit(1);
  }
}

main();
