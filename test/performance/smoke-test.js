/**
 * Smoke Test - Verify basic functionality with minimal load
 * 
 * Purpose: Verify that the system works with minimal load (1 user)
 * Duration: ~2 minutes
 * 
 * Run with: k6 run test/performance/smoke-test.js
 */

import { check, sleep } from 'k6';
import http from 'k6/http';
import { Trend } from 'k6/metrics';
import { BASE_URL, LOAD_PROFILES, THRESHOLDS, extractToken, generateResident } from './config.js';

// Custom metrics
const authTrend = new Trend('auth_duration');
const apiCallTrend = new Trend('api_call_duration');

// Test configuration
export const options = {
  stages: LOAD_PROFILES.smoke.stages,
  thresholds: THRESHOLDS,
};

// Setup function - runs once before the test
export function setup() {
  console.log('Starting smoke test...');
  console.log(`Base URL: ${BASE_URL}`);

  // Register a test user
  const resident = generateResident(Date.now());
  const registerRes = http.post(
    `${BASE_URL}/residents`,
    JSON.stringify(resident),
    { headers: { 'Content-Type': 'application/json' } }
  );

  console.log(`Register status: ${registerRes.status}`);
  console.log(`Register body: ${registerRes.body}`);

  if (registerRes.status === 201 || registerRes.status === 409) {
    // User created or already exists
    const loginRes = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({ email: resident.email, password: resident.password }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    console.log(`Login status: ${loginRes.status}`);
    console.log(`Login body: ${loginRes.body}`);

    if (loginRes.status === 200) {
      const token = extractToken(loginRes);
      return { token, resident };
    }
  }

  throw new Error(`Setup failed: Could not create/login test user. Register status: ${registerRes.status}, body: ${registerRes.body}`);
}

// Main test function
export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${data.token}`,
  };

  // Test 1: Health check
  const healthRes = http.get('http://localhost:3000/health');
  check(healthRes, {
    'health check status is 200': (r) => r.status === 200,
  });

  sleep(1);

  // Test 2: Get all categories
  const startCategories = Date.now();
  const categoriesRes = http.get(`${BASE_URL}/categories`, { headers });
  apiCallTrend.add(Date.now() - startCategories);

  check(categoriesRes, {
    'get categories status is 200': (r) => r.status === 200,
    'categories response is array': (r) => {
      try {
        const body = JSON.parse(r.body);
        return Array.isArray(body) || Array.isArray(body.data);
      } catch (e) {
        return false;
      }
    },
  });

  sleep(1);

  // Test 3: Get all residents
  const residentsRes = http.get(`${BASE_URL}/residents`, { headers });
  check(residentsRes, {
    'get residents status is 200': (r) => r.status === 200,
  });

  sleep(1);

  // Test 4: Get all products
  const productsRes = http.get(`${BASE_URL}/products`, { headers });
  check(productsRes, {
    'get products status is 200': (r) => r.status === 200,
  });

  sleep(1);

  // Test 5: Get all tasks
  const tasksRes = http.get(`${BASE_URL}/tasks`, { headers });
  check(tasksRes, {
    'get tasks status is 200': (r) => r.status === 200,
  });

  sleep(1);

  // Test 6: Get dashboard
  const dashboardRes = http.get(`${BASE_URL}/reports/dashboard`, { headers });
  check(dashboardRes, {
    'get dashboard status is 200': (r) => r.status === 200,
    'dashboard has data': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body !== null && typeof body === 'object';
      } catch (e) {
        return false;
      }
    },
  });

  sleep(2);
}

// Teardown function - runs once after the test
export function teardown(data) {
  console.log('Smoke test completed!');
}
