/**
 * Spike Test - Test system behavior under sudden traffic spikes
 * 
 * Purpose: Verify system recovery and behavior during sudden load increases
 * Duration: ~8 minutes
 * VUs: Spikes from 10 to 200 users suddenly
 * 
 * Run with: k6 run test/performance/spike-test.js
 */

import { check, group, sleep } from 'k6'
import http from 'k6/http'
import { Rate, Trend } from 'k6/metrics'
import {
  BASE_URL,
  extractToken,
  generateResident,
  LOAD_PROFILES,
  SLEEP_TIMES
} from './config.js'

// Custom metrics
const spikeResponseTime = new Trend('spike_response_time')
const recoveryRate = new Rate('recovery_success')

// Test configuration
export const options = {
  stages: LOAD_PROFILES.spike.stages,
  thresholds: {
    http_req_duration: ['p(95)<800', 'p(99)<2000'],
    http_req_failed: ['rate<0.1'], // Allow 10% failures during spike
    spike_response_time: ['p(95)<1000'],
    recovery_success: ['rate>0.80'], // 80% should recover
  },
}

// Setup function
export function setup() {
  console.log('Starting spike test...')
  console.log(`Base URL: ${BASE_URL}`)

  // Create test users
  const users = []
  for (let i = 0; i < 5; i++) {
    const resident = generateResident(Date.now() + i * 1000)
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
      )

      if (loginRes.status === 200) {
        users.push({
          token: extractToken(loginRes),
          resident: resident
        })
      }
    }
  }

  if (users.length === 0) {
    throw new Error('Setup failed: Could not create any test users')
  }

  return { users }
}

// Main test function
export default function (data) {
  const user = data.users[Math.floor(Math.random() * data.users.length)]
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.token}`,
  }

  // Simulate user behavior during spike
  group('Read operations during spike', () => {
    const startTime = Date.now()

    // Critical read paths
    const dashboardRes = http.get(`${BASE_URL}/reports/dashboard`, { headers })
    spikeResponseTime.add(Date.now() - startTime)

    const dashboardOk = check(dashboardRes, {
      'dashboard accessible during spike': (r) => r.status === 200,
      'dashboard responds in reasonable time': (r) => r.timings.duration < 2000,
    })

    recoveryRate.add(dashboardOk);

    // Additional reads
    http.get(`${BASE_URL}/tasks`, { headers })
    http.get(`${BASE_URL}/products`, { headers })

    sleep(0.5)
  })

  group('Write operations during spike', () => {
    // Try to perform writes during high load
    const category = {
      name: `Spike Category ${Date.now()}`,
      description: 'Created during spike'
    }

    const categoryRes = http.post(
      `${BASE_URL}/categories`,
      JSON.stringify(category),
      { headers }
    )

    check(categoryRes, {
      'can create during spike': (r) => r.status === 201 || r.status === 429 || r.status === 503,
      'no server errors': (r) => r.status !== 500,
    })

    sleep(0.3)
  })

  group('Complex queries during spike', () => {
    // Test complex queries under load
    const weeklyRes = http.get(`${BASE_URL}/reports/weekly`, { headers })

    check(weeklyRes, {
      'complex query handles spike': (r) => r.status === 200 || r.status === 503,
    })

    sleep(0.5)
  })

  sleep(SLEEP_TIMES.short)
}

// Teardown function
export function teardown(data) {
  console.log('Spike test completed!')
  console.log('Analyze spike_response_time metric to see impact of sudden load')
}
