/**
 * Stress Test - Test system under heavy load to find limits
 * 
 * Purpose: Determine how the system behaves under extreme load
 * Duration: ~23 minutes
 * VUs: Ramps from 1 to 200 users
 * 
 * Run with: k6 run test/performance/stress-test.js
 */

import { check, group, sleep } from 'k6'
import http from 'k6/http';
import { Counter, Rate } from 'k6/metrics'
import {
  BASE_URL,
  extractToken,
  generateProduct,
  generateResident,
  generateTask,
  LOAD_PROFILES,
  SLEEP_TIMES
} from './config.js'

// Custom metrics
const errorRate = new Rate('errors')
const successRate = new Rate('successful_requests')
const dbOperations = new Counter('database_operations')

// Test configuration
export const options = {
  stages: LOAD_PROFILES.stress.stages,
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1500'],
    http_req_failed: ['rate<0.05'], // Allow 5% failure under stress
    errors: ['rate<0.1'], // Allow 10% errors under stress
    successful_requests: ['rate>0.85'], // At least 85% success
  },
}

// Setup function
export function setup() {
  console.log('Starting stress test...')
  console.log(`Base URL: ${BASE_URL}`)
  console.log('WARNING: This test will put heavy load on the system')

  // Create test users
  const users = [];
  for (let i = 0; i < 10; i++) {
    const resident = generateResident(Date.now() + i * 1000)
    const registerRes = http.post(
      `${BASE_URL}/residents`,
      JSON.stringify(resident),
      { headers: { 'Content-Type': 'application/json' } }
    )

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

  console.log(`Created ${users.length} test users`)
  return { users }
}

// Main test function
export default function (data) {
  const user = data.users[Math.floor(Math.random() * data.users.length)]
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.token}`,
  }

  let requestsFailed = 0
  let requestsSucceeded = 0

  // Concurrent read operations
  group('High-volume reads', () => {
    const responses = http.batch([
      ['GET', `${BASE_URL}/categories`, null, { headers }],
      ['GET', `${BASE_URL}/residents`, null, { headers }],
      ['GET', `${BASE_URL}/products`, null, { headers }],
      ['GET', `${BASE_URL}/tasks`, null, { headers }],
      ['GET', `${BASE_URL}/reports/dashboard`, null, { headers }],
    ]);

    responses.forEach((res) => {
      dbOperations.add(1);
      const success = check(res, {
        'batch request status is 200': (r) => r.status === 200,
        'response time < 1000ms': (r) => r.timings.duration < 1000,
      })

      if (success) {
        requestsSucceeded++
      } else {
        requestsFailed++
      }
    })

    sleep(0.5)
  })

  // Write operations under stress
  group('High-volume writes', () => {
    // Create category
    const category = {
      name: `Stress Category ${Date.now()}`,
      description: 'Created during stress test'
    };

    const categoryRes = http.post(
      `${BASE_URL}/categories`,
      JSON.stringify(category),
      { headers }
    )

    dbOperations.add(1)
    const categorySuccess = check(categoryRes, {
      'create category under stress': (r) => r.status === 201,
    })

    if (categorySuccess) {
      requestsSucceeded++
    } else {
      requestsFailed++
      errorRate.add(1)
    }

  
    const product = generateProduct(Date.now(), 1)
    const productRes = http.post(
      `${BASE_URL}/products`,
      JSON.stringify(product),
      { headers }
    )

    dbOperations.add(1)
    const productSuccess = check(productRes, {
      'create product under stress': (r) => r.status === 201,
    })

    if (productSuccess) {
      requestsSucceeded++
    } else {
      requestsFailed++
      errorRate.add(1)
    }

  
    const task = generateTask(Date.now(), 1, 1)
    const taskRes = http.post(
      `${BASE_URL}/tasks`,
      JSON.stringify(task),
      { headers }
    )

    dbOperations.add(1)
    const taskSuccess = check(taskRes, {
      'create task under stress': (r) => r.status === 201,
    })

    if (taskSuccess) {
      requestsSucceeded++
    } else {
      requestsFailed++
      errorRate.add(1)
    }

    sleep(0.5)
  })

  // Complex query operations
  group('Complex queries', () => {
    // Filtered tasks query
    const taskQueryRes = http.get(
      `${BASE_URL}/tasks?status=pending`,
      { headers }
    )

    check(taskQueryRes, {
      'filtered task query works': (r) => r.status === 200,
    })

  
    const lowStockRes = http.get(
      `${BASE_URL}/products/low-stock`,
      { headers }
    )

    check(lowStockRes, {
      'low stock query works': (r) => r.status === 200,
    })

    // Weekly report
    const weeklyRes = http.get(
      `${BASE_URL}/reports/weekly`,
      { headers }
    )

    check(weeklyRes, {
      'weekly report query works': (r) => r.status === 200,
    })

    dbOperations.add(3)
    sleep(0.5)
  })

  
  const totalRequests = requestsSucceeded + requestsFailed
  if (totalRequests > 0) {
    successRate.add(requestsSucceeded > 0)
    if (requestsFailed > 0) {
      errorRate.add(1)
    }
  }

  sleep(SLEEP_TIMES.short)
}

export function teardown(data) {
  console.log('Stress test completed!')
  console.log(`Tested with ${data.users.length} users`)
  console.log('Check the metrics to see system behavior under stress')
}
