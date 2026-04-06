#!/usr/bin/env node

/**
 * Environment Configuration Helper
 * 
 * This script helps you set up the required environment variables
 * for the one-week data insertion script.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise(resolve => rl.question(query, resolve));

const ENV_FILE = path.join(process.cwd(), '.env.local');

console.log(`\n${'='.repeat(80)}`);
console.log('SMART GRID SYSTEM - ENVIRONMENT CONFIGURATION HELPER');
console.log(`${'='.repeat(80)}\n`);

console.log(`This script will help you set up environment variables for:`);
console.log(`  • Supabase authentication`);
console.log(`  • One-week sensor data insertion\n`);

async function main() {
  try {
    // Check if .env.local exists
    let existingEnv = {};
    let envFileExists = false;

    if (fs.existsSync(ENV_FILE)) {
      envFileExists = true;
      const content = fs.readFileSync(ENV_FILE, 'utf-8');
      const lines = content.split('\n');
      
      lines.forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
          existingEnv[key] = value;
        }
      });

      console.log(`📄 Found existing .env.local file with ${Object.keys(existingEnv).length} variables\n`);
    }

    // Collect Supabase credentials
    console.log('🔐 SUPABASE CREDENTIALS');
    console.log(`${'─'.repeat(80)}`);
    console.log(`You can find these in Supabase Dashboard → Settings → API\n`);

    const supabaseUrl = await question(
      `📍 Supabase Project URL (current: ${existingEnv.VITE_SUPABASE_URL || 'not set'})\n   Leave blank to keep current: `
    );
    
    const anonKey = await question(
      `🔑 Anon Public Key (current: ${existingEnv.VITE_SUPABASE_ANON_KEY ? '●●●●●●' : 'not set'})\n   Leave blank to keep current: `
    );

    const serviceRoleKey = await question(
      `🔐 Service Role Secret Key (current: ${existingEnv.SUPABASE_SERVICE_ROLE_KEY ? '●●●●●●' : 'not set'})\n   Leave blank to keep current: `
    );

    console.log('\n');

    // Build final env object
    const finalEnv = {
      ...existingEnv,
      VITE_SUPABASE_URL: supabaseUrl || existingEnv.VITE_SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY: anonKey || existingEnv.VITE_SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey || existingEnv.SUPABASE_SERVICE_ROLE_KEY,
    };

    // Validate required fields
    const requiredFields = [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY',
      'SUPABASE_SERVICE_ROLE_KEY',
    ];

    const missingFields = requiredFields.filter(field => !finalEnv[field]);

    if (missingFields.length > 0) {
      console.error(`\n❌ Missing required environment variables:`);
      missingFields.forEach(field => console.error(`   • ${field}`));
      console.error(`\n💡 Get these from: Supabase Dashboard → Settings → API\n`);
      process.exit(1);
    }

    // Write .env.local
    const envContent = Object.entries(finalEnv)
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    fs.writeFileSync(ENV_FILE, envContent + '\n');

    console.log(`✅ Environment configuration saved to .env.local\n`);

    // Show summary
    console.log(`${'='.repeat(80)}`);
    console.log('CONFIGURATION SUMMARY');
    console.log(`${'='.repeat(80)}\n`);

    const urlMatch = finalEnv.VITE_SUPABASE_URL?.match(/https:\/\/([^.]+)/);
    const projectName = urlMatch ? urlMatch[1] : 'unknown';

    console.log(`Project: ${projectName}`);
    console.log(`URL: ${finalEnv.VITE_SUPABASE_URL}`);
    console.log(`Anon Key: ${finalEnv.VITE_SUPABASE_ANON_KEY?.substring(0, 20)}...`);
    console.log(`Service Role: ${finalEnv.SUPABASE_SERVICE_ROLE_KEY?.substring(0, 20)}...`);

    console.log(`\n${'='.repeat(80)}`);
    console.log('✨ READY TO INSERT DATA');
    console.log(`${'='.repeat(80)}\n`);

    console.log(`Next steps:`);
    console.log(`\n  1. Run the insertion script:`);
    console.log(`     node insert-week-data.js\n`);
    console.log(`  2. Watch for the success message:`);
    console.log(`     ✨ DATA INSERTION COMPLETE\n`);
    console.log(`  3. Start your React app:`);
    console.log(`     npm run dev\n`);
    console.log(`  4. Open http://localhost:5173 to see your data!\n`);

    rl.close();

  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

main();
