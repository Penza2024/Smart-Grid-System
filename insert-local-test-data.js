#!/usr/bin/env node

/**
 * Insert test data into local Supabase via REST API
 * No Supabase client needed - just HTTP requests
 */

const API_URL = 'http://localhost:3001';

// Sample device ID (use the one from database or create new)
const DEVICE_ID = '550e8400-e29b-41d4-a716-446655440000';

async function insertReading(reading) {
  try {
    const response = await fetch(`${API_URL}/raw_readings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(reading)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HTTP ${response.status}: ${error}`);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
}

async function generateAndInsertData() {
  console.log('================================================================================');
  console.log('SMART GRID SYSTEM - LOCAL TEST DATA INSERTION');
  console.log('================================================================================\n');

  console.log('Configuration:');
  console.log(`- API URL: ${API_URL}`);
  console.log(`- Device ID: ${DEVICE_ID}`);
  console.log(`- Hours of data: 24`);
  console.log(`- Interval: 1 hour`);
  console.log(`- Total readings: 24\n`);

  // Generate 24 hours of test data
  const readings = [];
  const now = new Date();

  for (let i = 0; i < 24; i++) {
    const timestamp = new Date(now);
    timestamp.setHours(timestamp.getHours() - (24 - i));

    const hour = timestamp.getHours();
    let basePower = 1000; // Base power in watts

    // Simulate realistic power consumption patterns
    if ((hour >= 6 && hour <= 8) || (hour >= 18 && hour <= 22)) {
      // Peak hours
      basePower = 2500 + Math.random() * 1000;
    } else if (hour >= 23 || hour <= 5) {
      // Off-peak hours (night)
      basePower = 500 + Math.random() * 500;
    } else {
      // Normal hours
      basePower = 1500 + Math.random() * 1000;
    }

    const power = Math.max(100, basePower + (Math.random() - 0.5) * 500);
    const voltage = 230 + (Math.random() - 0.5) * 10;
    const current = power / voltage;

    readings.push({
      device_id: DEVICE_ID,
      voltage: Math.round(voltage * 100) / 100,
      current: Math.round(current * 100) / 100,
      power_w: Math.round(power),
      energy_kwh: Math.round((power / 1000) * 100) / 100,
      power_factor: 0.98,
      frequency: 50.0,
      timestamp: timestamp.toISOString()
    });
  }

  console.log(`Generated ${readings.length} readings\n`);
  console.log('Inserting readings...\n');

  let successCount = 0;
  let errorCount = 0;

  for (const reading of readings) {
    try {
      await insertReading(reading);
      const time = new Date(reading.timestamp).toLocaleString();
      console.log(`✓ ${time} - Power: ${reading.power_w}W, Voltage: ${reading.voltage}V`);
      successCount++;
    } catch (error) {
      console.error(`✗ Error inserting reading: ${error.message}`);
      errorCount++;
    }
  }

  console.log('\n================================================================================');
  console.log('INSERTION COMPLETE');
  console.log('================================================================================');
  console.log(`✓ Successfully inserted: ${successCount} readings`);
  if (errorCount > 0) {
    console.log(`✗ Failed: ${errorCount} readings`);
  }
  console.log('\nNext steps:');
  console.log('1. Restart the application: npm run dev');
  console.log('2. Open: http://localhost:5173');
  console.log('3. Go to "Charts" tab');
  console.log('4. Select time range (24h, 7d, 30d)');
  console.log('5. You should see your data!\n');
}

// Run the script
generateAndInsertData().catch(error => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});
