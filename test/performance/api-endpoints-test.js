/**
 * API Endpoint Test - Comprehensive test of all API endpoints
 * 
 * Purpose: Validate all endpoints work correctly under moderate load
 * Duration: ~5 minutes
 * VUs: 20 users
 * 
 * Run with: k6 run test/performance/api-endpoints-test.js
 */

import { check, group, sleep } from 'k6';
import http from 'k6/http';
import { Rate } from 'k6/metrics';
import {
  BASE_URL,
  extractToken,
  generateCategory,
  generateProduct,
  generateResident,
  generateTask,
} from './config.js';

// Custom metrics
const endpointSuccess = new Rate('endpoint_success_rate');

// Test configuration
export const options = {
  vus: 20,
  duration: '5m',
  thresholds: {
    http_req_duration: ['p(95)<300'],
    endpoint_success_rate: ['rate>0.95'],
    checks: ['rate>0.95'],
  },
};

// Setup function
export function setup() {
  console.log('Starting comprehensive API endpoint test...');
  console.log(`Base URL: ${BASE_URL}`);

  // Create a test user
  const resident = generateResident(Date.now());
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
      const token = extractToken(loginRes);
      return { token, resident };
    }
  }

  throw new Error('Setup failed: Could not create/login test user');
}

// Main test function
export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${data.token}`,
  };

  // Test Authentication Endpoints
  group('Auth Endpoints', () => {
    const newResident = generateResident(Date.now() + Math.random() * 10000);

    // POST /residents (register)
    const registerRes = http.post(
      `${BASE_URL}/residents`,
      JSON.stringify(newResident),
      { headers: { 'Content-Type': 'application/json' } }
    );

    const registerOk = check(registerRes, {
      'POST /residents - status 201 or 409': (r) => r.status === 201 || r.status === 409,
      'POST /residents - returns data': (r) => r.body.length > 0,
    });
    endpointSuccess.add(registerOk);

    // POST /auth/login
    const loginRes = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({ email: newResident.email, password: newResident.password }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    const loginOk = check(loginRes, {
      'POST /auth/login - status 200': (r) => r.status === 200,
      'POST /auth/login - returns token': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.token !== undefined || (body.data && body.data.token !== undefined);
        } catch (e) {
          return false;
        }
      },
    });
    endpointSuccess.add(loginOk);

    sleep(1);
  });

  // Test Category Endpoints
  group('Category Endpoints', () => {
    // GET /categories
    const listRes = http.get(`${BASE_URL}/categories`, { headers });
    const listOk = check(listRes, {
      'GET /categories - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(listOk);

    // POST /categories
    const category = generateCategory(Date.now());
    const createRes = http.post(
      `${BASE_URL}/categories`,
      JSON.stringify(category),
      { headers }
    );

    const createOk = check(createRes, {
      'POST /categories - status 201': (r) => r.status === 201,
    });
    endpointSuccess.add(createOk);

    let categoryId = null;
    if (createRes.status === 201) {
      try {
        const body = JSON.parse(createRes.body);
        categoryId = body.id || body.data?.id;
      } catch (e) { }
    }

    if (categoryId) {
      // GET /categories/:id
      const getRes = http.get(`${BASE_URL}/categories/${categoryId}`, { headers });
      const getOk = check(getRes, {
        'GET /categories/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(getOk);

      // PUT /categories/:id
      const updateRes = http.put(
        `${BASE_URL}/categories/${categoryId}`,
        JSON.stringify({ name: `Updated ${category.name}` }),
        { headers }
      );
      const updateOk = check(updateRes, {
        'PUT /categories/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(updateOk);

      // DELETE /categories/:id
      const deleteRes = http.del(`${BASE_URL}/categories/${categoryId}`, { headers });
      const deleteOk = check(deleteRes, {
        'DELETE /categories/:id - status 200 or 400': (r) => r.status === 200 || r.status === 400,
      });
      endpointSuccess.add(deleteOk);
    }

    sleep(1);
  });

  // Test Product Endpoints
  group('Product Endpoints', () => {
    // GET /products
    const listRes = http.get(`${BASE_URL}/products`, { headers });
    const listOk = check(listRes, {
      'GET /products - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(listOk);

    // GET /products/low-stock
    const lowStockRes = http.get(`${BASE_URL}/products/low-stock`, { headers });
    const lowStockOk = check(lowStockRes, {
      'GET /products/low-stock - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(lowStockOk);

    // POST /products
    const product = generateProduct(Date.now(), 1);
    const createRes = http.post(
      `${BASE_URL}/products`,
      JSON.stringify(product),
      { headers }
    );

    const createOk = check(createRes, {
      'POST /products - status 201': (r) => r.status === 201,
    });
    endpointSuccess.add(createOk);

    let productId = null;
    if (createRes.status === 201) {
      try {
        const body = JSON.parse(createRes.body);
        productId = body.id || body.data?.id;
      } catch (e) { }
    }

    if (productId) {
      // GET /products/:id
      const getRes = http.get(`${BASE_URL}/products/${productId}`, { headers });
      const getOk = check(getRes, {
        'GET /products/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(getOk);

      // PATCH /products/:id/stock
      const stockRes = http.patch(
        `${BASE_URL}/products/${productId}/stock`,
        JSON.stringify({ quantity: 100, operation: 'set' }),
        { headers }
      );
      const stockOk = check(stockRes, {
        'PATCH /products/:id/stock - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(stockOk);

      // PATCH /products/:id/assign
      const assignRes = http.patch(
        `${BASE_URL}/products/${productId}/assign`,
        JSON.stringify({ residentId: 1 }),
        { headers }
      );
      const assignOk = check(assignRes, {
        'PATCH /products/:id/assign - status 200 or 404': (r) => r.status === 200 || r.status === 404,
      });
      endpointSuccess.add(assignOk);

      // PUT /products/:id
      const updateRes = http.put(
        `${BASE_URL}/products/${productId}`,
        JSON.stringify({ name: `Updated ${product.name}` }),
        { headers }
      );
      const updateOk = check(updateRes, {
        'PUT /products/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(updateOk);

      // DELETE /products/:id
      const deleteRes = http.del(`${BASE_URL}/products/${productId}`, { headers });
      const deleteOk = check(deleteRes, {
        'DELETE /products/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(deleteOk);
    }

    sleep(1);
  });

  // Test Task Endpoints
  group('Task Endpoints', () => {
    // GET /tasks
    const listRes = http.get(`${BASE_URL}/tasks`, { headers });
    const listOk = check(listRes, {
      'GET /tasks - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(listOk);

    // GET /tasks with filters
    const filteredRes = http.get(`${BASE_URL}/tasks?status=pending`, { headers });
    const filteredOk = check(filteredRes, {
      'GET /tasks?status=pending - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(filteredOk);

    // POST /tasks
    const task = generateTask(Date.now(), 1, 1);
    const createRes = http.post(
      `${BASE_URL}/tasks`,
      JSON.stringify(task),
      { headers }
    );

    const createOk = check(createRes, {
      'POST /tasks - status 201': (r) => r.status === 201,
    });
    endpointSuccess.add(createOk);

    let taskId = null;
    if (createRes.status === 201) {
      try {
        const body = JSON.parse(createRes.body);
        taskId = body.id || body.data?.id;
      } catch (e) { }
    }

    if (taskId) {
      // GET /tasks/:id
      const getRes = http.get(`${BASE_URL}/tasks/${taskId}`, { headers });
      const getOk = check(getRes, {
        'GET /tasks/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(getOk);

      // PATCH /tasks/:id/status
      const statusRes = http.patch(
        `${BASE_URL}/tasks/${taskId}/status`,
        JSON.stringify({ status: 'in_progress' }),
        { headers }
      );
      const statusOk = check(statusRes, {
        'PATCH /tasks/:id/status - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(statusOk);

      // PATCH /tasks/:id/assign
      const assignRes = http.patch(
        `${BASE_URL}/tasks/${taskId}/assign`,
        JSON.stringify({ residentId: 1 }),
        { headers }
      );
      const assignOk = check(assignRes, {
        'PATCH /tasks/:id/assign - status 200 or 404': (r) => r.status === 200 || r.status === 404,
      });
      endpointSuccess.add(assignOk);

      // PUT /tasks/:id
      const updateRes = http.put(
        `${BASE_URL}/tasks/${taskId}`,
        JSON.stringify({ title: `Updated ${task.title}` }),
        { headers }
      );
      const updateOk = check(updateRes, {
        'PUT /tasks/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(updateOk);

      // DELETE /tasks/:id
      const deleteRes = http.del(`${BASE_URL}/tasks/${taskId}`, { headers });
      const deleteOk = check(deleteRes, {
        'DELETE /tasks/:id - status 200': (r) => r.status === 200,
      });
      endpointSuccess.add(deleteOk);
    }

    sleep(1);
  });

  // Test Resident Endpoints
  group('Resident Endpoints', () => {
    // GET /residents
    const listRes = http.get(`${BASE_URL}/residents`, { headers });
    const listOk = check(listRes, {
      'GET /residents - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(listOk);

    sleep(1);
  });

  // Test Report Endpoints
  group('Report Endpoints', () => {
    // GET /reports/dashboard
    const dashboardRes = http.get(`${BASE_URL}/reports/dashboard`, { headers });
    const dashboardOk = check(dashboardRes, {
      'GET /reports/dashboard - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(dashboardOk);

    // GET /reports/weekly
    const weeklyRes = http.get(`${BASE_URL}/reports/weekly`, { headers });
    const weeklyOk = check(weeklyRes, {
      'GET /reports/weekly - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(weeklyOk);

    // GET /reports/residents/:residentId/performance
    const perfRes = http.get(`${BASE_URL}/reports/residents/1/performance`, { headers });
    const perfOk = check(perfRes, {
      'GET /reports/residents/:id/performance - status 200 or 404': (r) => r.status === 200 || r.status === 404,
    });
    endpointSuccess.add(perfOk);

    sleep(1);
  });

  // Test Restock Endpoints
  group('Restock Endpoints', () => {
    // GET /restock/needed
    const neededRes = http.get(`${BASE_URL}/restock/needed`, { headers });
    const neededOk = check(neededRes, {
      'GET /restock/needed - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(neededOk);

    // GET /restock/history
    const historyRes = http.get(`${BASE_URL}/restock/history`, { headers });
    const historyOk = check(historyRes, {
      'GET /restock/history - status 200': (r) => r.status === 200,
    });
    endpointSuccess.add(historyOk);

    // POST /restock
    const restockRes = http.post(
      `${BASE_URL}/restock`,
      JSON.stringify({ productId: 1, residentId: 1, quantity: 50 }),
      { headers }
    );
    const restockOk = check(restockRes, {
      'POST /restock - status 201 or 404': (r) => r.status === 201 || r.status === 404,
    });
    endpointSuccess.add(restockOk);

    sleep(1);
  });

  sleep(2);
}

// Teardown function
export function teardown(data) {
  console.log('API endpoint test completed!');
}
