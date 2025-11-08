/**
 * Load Test - Test system under expected normal load
 * 
 * Purpose: Test system performance under expected normal traffic
 * Duration: ~16 minutes
 * VUs: Ramps from 1 to 50 users
 * 
 * Run with: k6 run test/performance/load-test.js
 */

import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Counter, Rate } from 'k6/metrics';
import {
  BASE_URL,
  extractToken,
  generateCategory,
  generateProduct,
  generateResident,
  generateTask,
  LOAD_PROFILES,
  SLEEP_TIMES,
  THRESHOLDS
} from './config.js';

// Custom metrics
const authCounter = new Counter('auth_requests');
const authFailures = new Rate('auth_failures');
const taskCreationRate = new Rate('task_creation_success');
const productUpdateRate = new Rate('product_update_success');

// Test configuration
export const options = {
  stages: LOAD_PROFILES.load.stages,
  thresholds: {
    ...THRESHOLDS,
    http_req_duration: ['p(95)<300', 'p(99)<800'],
    auth_requests: ['count>100'],
    task_creation_success: ['rate>0.95'],
  },
};

// Setup function
export function setup() {
  console.log('Starting load test...');
  console.log(`Base URL: ${BASE_URL}`);

  // Create multiple test users for load testing
  const users = [];
  for (let i = 0; i < 5; i++) {
    const resident = generateResident(Date.now() + i);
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

  return { users };
}

// Main test function
export default function (data) {
  // Select a random user from the pool
  const user = data.users[Math.floor(Math.random() * data.users.length)];
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.token}`,
  };

  // Group 1: Authentication flows
  group('Authentication', () => {
    const newResident = generateResident(Date.now() + Math.random());
    authCounter.add(1);

    const registerRes = http.post(
      `${BASE_URL}/residents`,
      JSON.stringify(newResident),
      { headers: { 'Content-Type': 'application/json' } }
    );

    const registerSuccess = check(registerRes, {
      'register status is 201 or 409': (r) => r.status === 201 || r.status === 409,
    });

    if (!registerSuccess) {
      authFailures.add(1);
    }

    sleep(SLEEP_TIMES.short);
  });

  // Group 2: Category operations
  group('Categories', () => {
    // List categories
    const listRes = http.get(`${BASE_URL}/categories`, { headers });
    check(listRes, {
      'list categories status is 200': (r) => r.status === 200,
      'categories response time < 200ms': (r) => r.timings.duration < 200,
    });

    // Create category
    const category = generateCategory(Date.now());
    const createRes = http.post(
      `${BASE_URL}/categories`,
      JSON.stringify(category),
      { headers }
    );

    const categoryCreated = check(createRes, {
      'create category status is 201': (r) => r.status === 201,
    });

    // Get category by ID if created
    if (categoryCreated && createRes.status === 201) {
      try {
        const createdCategory = JSON.parse(createRes.body);
        const categoryId = createdCategory.id || createdCategory.data?.id;

        if (categoryId) {
          const getRes = http.get(`${BASE_URL}/categories/${categoryId}`, { headers });
          check(getRes, {
            'get category by id status is 200': (r) => r.status === 200,
          });
        }
      } catch (e) {
        console.error('Error parsing category response:', e);
      }
    }

    sleep(SLEEP_TIMES.short);
  });

  // Group 3: Product operations
  group('Products', () => {
    // List all products
    const listRes = http.get(`${BASE_URL}/products`, { headers });
    check(listRes, {
      'list products status is 200': (r) => r.status === 200,
    });

    // Get low stock products
    const lowStockRes = http.get(`${BASE_URL}/products/low-stock`, { headers });
    check(lowStockRes, {
      'get low stock products status is 200': (r) => r.status === 200,
    });

    // Create product
    const product = generateProduct(Date.now(), 1);
    const createRes = http.post(
      `${BASE_URL}/products`,
      JSON.stringify(product),
      { headers }
    );

    const productCreated = check(createRes, {
      'create product status is 201': (r) => r.status === 201,
    });

    // Update stock if product was created
    if (productCreated && createRes.status === 201) {
      try {
        const createdProduct = JSON.parse(createRes.body);
        const productId = createdProduct.id || createdProduct.data?.id;

        if (productId) {
          const stockUpdate = {
            quantity: 100,
            operation: 'set'
          };

          const updateRes = http.patch(
            `${BASE_URL}/products/${productId}/stock`,
            JSON.stringify(stockUpdate),
            { headers }
          );

          const updateSuccess = check(updateRes, {
            'update product stock status is 200': (r) => r.status === 200,
          });

          productUpdateRate.add(updateSuccess);
        }
      } catch (e) {
        console.error('Error parsing product response:', e);
      }
    }

    sleep(SLEEP_TIMES.medium);
  });

  // Group 4: Task operations
  group('Tasks', () => {
    // List all tasks
    const listRes = http.get(`${BASE_URL}/tasks`, { headers });
    check(listRes, {
      'list tasks status is 200': (r) => r.status === 200,
    });

    // Create task
    const task = generateTask(Date.now(), 1, 1);
    const createRes = http.post(
      `${BASE_URL}/tasks`,
      JSON.stringify(task),
      { headers }
    );

    const taskCreated = check(createRes, {
      'create task status is 201': (r) => r.status === 201,
    });

    taskCreationRate.add(taskCreated);

    // Update task status if created
    if (taskCreated && createRes.status === 201) {
      try {
        const createdTask = JSON.parse(createRes.body);
        const taskId = createdTask.id || createdTask.data?.id;

        if (taskId) {
          const statusUpdate = { status: 'in_progress' };
          const updateRes = http.patch(
            `${BASE_URL}/tasks/${taskId}/status`,
            JSON.stringify(statusUpdate),
            { headers }
          );

          check(updateRes, {
            'update task status is 200': (r) => r.status === 200,
          });
        }
      } catch (e) {
        console.error('Error parsing task response:', e);
      }
    }

    sleep(SLEEP_TIMES.short);
  });

  // Group 5: Resident operations
  group('Residents', () => {
    const listRes = http.get(`${BASE_URL}/residents`, { headers });
    check(listRes, {
      'list residents status is 200': (r) => r.status === 200,
      'residents response time < 200ms': (r) => r.timings.duration < 200,
    });

    sleep(SLEEP_TIMES.short);
  });

  // Group 6: Reports
  group('Reports', () => {
    // Get dashboard
    const dashboardRes = http.get(`${BASE_URL}/reports/dashboard`, { headers });
    check(dashboardRes, {
      'get dashboard status is 200': (r) => r.status === 200,
      'dashboard response time < 500ms': (r) => r.timings.duration < 500,
    });

    // Get weekly report
    const weeklyRes = http.get(`${BASE_URL}/reports/weekly`, { headers });
    check(weeklyRes, {
      'get weekly report status is 200': (r) => r.status === 200,
    });

    sleep(SLEEP_TIMES.medium);
  });

  // Group 7: Restock operations
  group('Restock', () => {
    // Get products needing restock
    const neededRes = http.get(`${BASE_URL}/restock/needed`, { headers });
    check(neededRes, {
      'get products needing restock status is 200': (r) => r.status === 200,
    });

    // Get restock history
    const historyRes = http.get(`${BASE_URL}/restock/history`, { headers });
    check(historyRes, {
      'get restock history status is 200': (r) => r.status === 200,
    });

    sleep(SLEEP_TIMES.short);
  });

  sleep(SLEEP_TIMES.medium);
}

// Teardown function
export function teardown(data) {
  console.log('Load test completed!');
  console.log(`Tested with ${data.users.length} users`);
}
