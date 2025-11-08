/**
 * Soak Test - Test system stability over extended period
 * 
 * Purpose: Find memory leaks, resource exhaustion, and other long-term issues
 * Duration: ~34 minutes
 * VUs: 50 users continuously
 * 
 * Run with: k6 run test/performance/soak-test.js
 */

import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Counter, Gauge } from 'k6/metrics';
import {
  BASE_URL,
  extractToken,
  generateCategory,
  generateProduct,
  generateResident,
  generateTask,
  LOAD_PROFILES,
  SLEEP_TIMES
} from './config.js';

// Custom metrics
const operationsCounter = new Counter('total_operations');
const memoryLeakIndicator = new Gauge('response_time_trend');

// Test configuration
export const options = {
  stages: LOAD_PROFILES.soak.stages,
  thresholds: {
    http_req_duration: ['p(95)<400', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    total_operations: ['count>10000'], // Expect many operations over 30 min
  },
};

// Setup function
export function setup() {
  console.log('Starting soak test...');
  console.log(`Base URL: ${BASE_URL}`);
  console.log('This test will run for ~34 minutes');

  // Create test users
  const users = [];
  for (let i = 0; i < 10; i++) {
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

  return { users, startTime: Date.now() };
}

// Main test function
export default function (data) {
  const user = data.users[Math.floor(Math.random() * data.users.length)];
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.token}`,
  };

  // Simulate realistic user workflow over extended period

  // Workflow 1: Check dashboard and tasks (common operation)
  group('Daily workflow - Dashboard check', () => {
    const startTime = Date.now();

    const dashboardRes = http.get(`${BASE_URL}/reports/dashboard`, { headers });
    check(dashboardRes, {
      'dashboard loads consistently': (r) => r.status === 200,
    });

    const tasksRes = http.get(`${BASE_URL}/tasks`, { headers });
    check(tasksRes, {
      'tasks load consistently': (r) => r.status === 200,
    });

    operationsCounter.add(2);
    memoryLeakIndicator.add(Date.now() - startTime);

    sleep(SLEEP_TIMES.medium);
  });

  // Workflow 2: Product management
  group('Product management workflow', () => {
    // Check products
    http.get(`${BASE_URL}/products`, { headers });
    operationsCounter.add(1);

    // Check low stock
    http.get(`${BASE_URL}/products/low-stock`, { headers });
    operationsCounter.add(1);

    // Occasionally create a product
    if (Math.random() < 0.3) { // 30% chance
      const product = generateProduct(Date.now(), 1);
      const createRes = http.post(
        `${BASE_URL}/products`,
        JSON.stringify(product),
        { headers }
      );

      check(createRes, {
        'product creation stable over time': (r) => r.status === 201,
      });

      operationsCounter.add(1);

      // Update stock if created
      if (createRes.status === 201) {
        try {
          const createdProduct = JSON.parse(createRes.body);
          const productId = createdProduct.id || createdProduct.data?.id;

          if (productId) {
            http.patch(
              `${BASE_URL}/products/${productId}/stock`,
              JSON.stringify({ quantity: 50, operation: 'add' }),
              { headers }
            );
            operationsCounter.add(1);
          }
        } catch (e) {
          // Continue test
        }
      }
    }

    sleep(SLEEP_TIMES.medium);
  });

  // Workflow 3: Task management
  group('Task management workflow', () => {
    // List tasks with filters
    const statusFilter = ['pending', 'in_progress', 'completed'][Math.floor(Math.random() * 3)];
    http.get(`${BASE_URL}/tasks?status=${statusFilter}`, { headers });
    operationsCounter.add(1);

    // Occasionally create a task
    if (Math.random() < 0.4) { // 40% chance
      const task = generateTask(Date.now(), 1, 1);
      const createRes = http.post(
        `${BASE_URL}/tasks`,
        JSON.stringify(task),
        { headers }
      );

      check(createRes, {
        'task creation stable over time': (r) => r.status === 201,
      });

      operationsCounter.add(1);

      // Update task status
      if (createRes.status === 201) {
        try {
          const createdTask = JSON.parse(createRes.body);
          const taskId = createdTask.id || createdTask.data?.id;

          if (taskId) {
            http.patch(
              `${BASE_URL}/tasks/${taskId}/status`,
              JSON.stringify({ status: 'in_progress' }),
              { headers }
            );
            operationsCounter.add(1);
          }
        } catch (e) {
          // Continue test
        }
      }
    }

    sleep(SLEEP_TIMES.medium);
  });

  // Workflow 4: Category and resident management
  group('Administrative workflow', () => {
    // List categories
    http.get(`${BASE_URL}/categories`, { headers });
    operationsCounter.add(1);

    // List residents
    http.get(`${BASE_URL}/residents`, { headers });
    operationsCounter.add(1);

    // Occasionally create a category
    if (Math.random() < 0.2) { // 20% chance
      const category = generateCategory(Date.now());
      http.post(
        `${BASE_URL}/categories`,
        JSON.stringify(category),
        { headers }
      );
      operationsCounter.add(1);
    }

    sleep(SLEEP_TIMES.short);
  });

  // Workflow 5: Reports and analytics
  group('Analytics workflow', () => {
    // Weekly report
    http.get(`${BASE_URL}/reports/weekly`, { headers });
    operationsCounter.add(1);

    // Restock needed
    http.get(`${BASE_URL}/restock/needed`, { headers });
    operationsCounter.add(1);

    // Restock history
    http.get(`${BASE_URL}/restock/history`, { headers });
    operationsCounter.add(1);

    sleep(SLEEP_TIMES.long);
  });

  // Simulate user think time between workflows
  sleep(SLEEP_TIMES.medium + Math.random() * SLEEP_TIMES.medium);
}

// Teardown function
export function teardown(data) {
  const duration = (Date.now() - data.startTime) / 1000 / 60;
  console.log('Soak test completed!');
  console.log(`Test ran for ${duration.toFixed(2)} minutes`);
  console.log('Check response_time_trend to detect memory leaks or degradation');
}
