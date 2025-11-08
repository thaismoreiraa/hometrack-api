/**
 * Breakpoint Test - Find the system's maximum capacity
 * 
 * Purpose: Incrementally increase load until system breaks
 * Duration: ~52 minutes
 * VUs: Ramps from 50 to 400 users incrementally
 * 
 * Run with: k6 run test/performance/breakpoint-test.js
 * 
 * WARNING: This test is aggressive and designed to break your system!
 */

import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Gauge, Rate } from 'k6/metrics';
import {
  BASE_URL,
  LOAD_PROFILES,
  extractToken,
  generateResident,
} from './config.js';

// Custom metrics
const systemBreakpoint = new Gauge('system_capacity_users');
const errorThreshold = new Rate('system_errors');
const responseTimeIncrease = new Gauge('response_time_degradation');

// Test configuration
export const options = {
  stages: LOAD_PROFILES.breakpoint.stages,
  thresholds: {
    // Looser thresholds since we expect failures
    http_req_failed: ['rate<0.5'], // Allow 50% failure
    system_errors: ['rate<0.7'], // Track when errors exceed 70%
  },
};

// Setup function
export function setup() {
  console.log('Starting breakpoint test...');
  console.log(`Base URL: ${BASE_URL}`);
  console.log('⚠️  WARNING: This test will push the system to its limits!');

  // Create test users
  const users = [];
  for (let i = 0; i < 20; i++) {
    const resident = generateResident(Date.now() + i * 1000);
    const registerRes = http.post(
      `${BASE_URL}/residents`,
      JSON.stringify(resident),
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (registerRes.status === 201 || registerRes.status === 409) {
      const loginRes = http.post(
        `${BASE_URL}/auth/login`,
        JSON.stringify({ email: resident.email, password: resident.password }),
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (loginRes.status === 200) {
        users.push({
          token: extractToken(loginRes),
          resident: resident
        });
      }
    }
  }

  if (users.length === 0) {
    throw new Error('Setup failed: Could not create any test users');
  }

  return {
    users,
    baselineResponseTime: 0,
    currentVUs: 0
  };
}

// Main test function
export default function (data) {
  const user = data.users[Math.floor(Math.random() * data.users.length)];
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.token}`,
  };

  const startTime = Date.now();
  let errors = 0;
  let successCount = 0;

  // Aggressive concurrent requests
  group('Maximum load test', () => {
    const responses = http.batch([
      ['GET', `${BASE_URL}/categories`, null, { headers }],
      ['GET', `${BASE_URL}/residents`, null, { headers }],
      ['GET', `${BASE_URL}/products`, null, { headers }],
      ['GET', `${BASE_URL}/tasks`, null, { headers }],
      ['GET', `${BASE_URL}/reports/dashboard`, null, { headers }],
      ['GET', `${BASE_URL}/products/low-stock`, null, { headers }],
      ['GET', `${BASE_URL}/restock/needed`, null, { headers }],
      ['GET', `${BASE_URL}/reports/weekly`, null, { headers }],
    ]);

    responses.forEach((res) => {
      if (res.status === 200) {
        successCount++;
      } else if (res.status >= 500 || res.status === 0) {
        errors++;
        errorThreshold.add(1);
      }

      check(res, {
        'system still responding': (r) => r.status !== 0,
        'no database errors': (r) => r.status !== 500,
      });
    });
  });

  // Write operations under extreme load
  group('Write operations at breakpoint', () => {
    const category = {
      name: `Breakpoint Category ${Date.now()}`,
      description: 'Testing system limits'
    };

    const res = http.post(
      `${BASE_URL}/categories`,
      JSON.stringify(category),
      {
        headers,
        timeout: '10s' // Give more time before timeout
      }
    );

    if (res.status === 201) {
      successCount++;
    } else if (res.status >= 500 || res.status === 0) {
      errors++;
      errorThreshold.add(1);
    }

    check(res, {
      'writes still possible': (r) => r.status === 201 || r.status === 429,
    });
  });

  const endTime = Date.now();
  const responseTime = endTime - startTime;

  // Track response time degradation
  if (data.baselineResponseTime === 0) {
    data.baselineResponseTime = responseTime;
  } else {
    const degradation = (responseTime / data.baselineResponseTime) * 100;
    responseTimeIncrease.add(degradation);
  }

  // Estimate current capacity
  if (successCount > 0) {
    const errorRate = errors / (errors + successCount);
    if (errorRate < 0.5) {
      // System still handling load reasonably
      systemBreakpoint.add(__VU); // Track max VUs before breaking
    }
  }

  // Minimal sleep to maintain pressure
  sleep(0.1);
}

// Teardown function
export function teardown(data) {
  console.log('Breakpoint test completed!');
  console.log('Analyze the system_capacity_users metric to find the breaking point');
  console.log('Check logs and system resources to identify bottlenecks');
}
