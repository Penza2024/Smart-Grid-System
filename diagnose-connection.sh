#!/bin/bash

# Smart Grid System - Connection Diagnostic Script
# Tests the connection between dashboard and local Supabase instance

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  Smart Grid System - Connection Diagnostics                   ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print test result
test_result() {
  if [ $1 -eq 0 ]; then
    echo -e "${GREEN}✓ PASS${NC}: $2"
    ((TESTS_PASSED++))
  else
    echo -e "${RED}✗ FAIL${NC}: $2"
    ((TESTS_FAILED++))
  fi
}

echo -e "${BLUE}1. Docker Services${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Check if Docker is running
docker ps > /dev/null 2>&1
test_result $? "Docker daemon is running"

# Check if postgres container exists
docker ps | grep supabase_postgres > /dev/null 2>&1
test_result $? "PostgreSQL container is running"

# Check if rest container exists
docker ps | grep supabase_rest > /dev/null 2>&1
test_result $? "PostgREST container is running"

echo ""
echo -e "${BLUE}2. Port Connectivity${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Check PostgreSQL port
nc -z localhost 5432 > /dev/null 2>&1
test_result $? "PostgreSQL port 5432 is accessible"

# Check PostgREST port
nc -z localhost 3001 > /dev/null 2>&1
test_result $? "PostgREST port 3001 is accessible"

echo ""
echo -e "${BLUE}3. Database Connectivity${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Test PostgreSQL connection
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "SELECT 1" > /dev/null 2>&1
test_result $? "PostgreSQL accepts connections"

# Check if schema exists
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "\dt public.*" > /dev/null 2>&1
test_result $? "Database schema is loaded"

# Check users table
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.users" > /dev/null 2>&1
test_result $? "Users table exists and is accessible"

# Check devices table
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.devices" > /dev/null 2>&1
test_result $? "Devices table exists and is accessible"

# Check raw_readings table
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.raw_readings" > /dev/null 2>&1
test_result $? "Raw readings table exists and is accessible"

echo ""
echo -e "${BLUE}4. Data Availability${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Count users
USER_COUNT=$(PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -t -c "SELECT COUNT(*) FROM public.users" 2>/dev/null)
if [ "$USER_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✓ PASS${NC}: Found $USER_COUNT user(s)"
  ((TESTS_PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: No users found in database"
  ((TESTS_FAILED++))
fi

# Count devices
DEVICE_COUNT=$(PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -t -c "SELECT COUNT(*) FROM public.devices" 2>/dev/null)
if [ "$DEVICE_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✓ PASS${NC}: Found $DEVICE_COUNT device(s)"
  ((TESTS_PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: No devices found in database"
  ((TESTS_FAILED++))
fi

# Count readings
READING_COUNT=$(PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -t -c "SELECT COUNT(*) FROM public.raw_readings" 2>/dev/null)
if [ "$READING_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✓ PASS${NC}: Found $READING_COUNT reading(s)"
  ((TESTS_PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: No readings found in database"
  ((TESTS_FAILED++))
fi

echo ""
echo -e "${BLUE}5. REST API Endpoints${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Test /devices endpoint
DEVICES_RESPONSE=$(curl -s -m 5 http://localhost:3001/devices 2>/dev/null)
if [ $? -eq 0 ] && [ ! -z "$DEVICES_RESPONSE" ]; then
  echo -e "${GREEN}✓ PASS${NC}: /devices endpoint responds"
  ((TESTS_PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: /devices endpoint not responding"
  ((TESTS_FAILED++))
fi

# Test /raw_readings endpoint
READINGS_RESPONSE=$(curl -s -m 5 http://localhost:3001/raw_readings?limit=1 2>/dev/null)
if [ $? -eq 0 ] && [ ! -z "$READINGS_RESPONSE" ]; then
  echo -e "${GREEN}✓ PASS${NC}: /raw_readings endpoint responds"
  ((TESTS_PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: /raw_readings endpoint not responding"
  ((TESTS_FAILED++))
fi

# Test /users endpoint
USERS_RESPONSE=$(curl -s -m 5 http://localhost:3001/users 2>/dev/null)
if [ $? -eq 0 ] && [ ! -z "$USERS_RESPONSE" ]; then
  echo -e "${GREEN}✓ PASS${NC}: /users endpoint responds"
  ((TESTS_PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: /users endpoint not responding"
  ((TESTS_FAILED++))
fi

echo ""
echo -e "${BLUE}6. Environment Configuration${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Check .env.local
if [ -f ".env.local" ]; then
  echo -e "${GREEN}✓ PASS${NC}: .env.local file exists"
  ((TESTS_PASSED++))
  
  # Check VITE_API_URL
  if grep -q "VITE_API_URL=http://localhost:3001" .env.local; then
    echo -e "${GREEN}✓ PASS${NC}: VITE_API_URL is set to localhost:3001"
    ((TESTS_PASSED++))
  else
    echo -e "${RED}✗ FAIL${NC}: VITE_API_URL is not set correctly"
    ((TESTS_FAILED++))
  fi
else
  echo -e "${RED}✗ FAIL${NC}: .env.local file not found"
  ((TESTS_FAILED++))
fi

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  Test Summary                                                  ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed! Connection is healthy.${NC}"
  echo ""
  echo "Next steps:"
  echo "1. Reload the dashboard in your browser (Cmd+Shift+R)"
  echo "2. Check the browser console for any errors"
  echo "3. Verify data appears on the map and charts"
else
  echo -e "${RED}✗ Some tests failed. See details above.${NC}"
  echo ""
  echo "Troubleshooting steps:"
  echo "1. Restart Docker: docker-compose down && docker-compose up -d"
  echo "2. Check Docker logs: docker logs supabase_postgres"
  echo "3. Check PostgREST logs: docker logs supabase_rest"
  echo "4. Verify database schema: psql -h localhost -U postgres -d postgres -c '\\dt public.*'"
  echo "5. Insert test data: psql -h localhost -U postgres -d postgres -f insert_data_auto.sql"
fi

echo ""
