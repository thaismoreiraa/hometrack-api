/**
 * K6 Performance Tests Configuration
 * 
 * This file contains shared configuration and utilities for all performance tests
 */

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/api';

// Test thresholds - Define acceptable performance metrics
export const THRESHOLDS = {
  // HTTP request duration should be below 200ms for 95% of requests and 500ms for 99% of requests
  http_req_duration: ['p(95)<200', 'p(99)<500'],
  // HTTP request failed rate should be below 1%
  http_req_failed: ['rate<0.01'],
  // Checks should pass at least 99% of the time
  checks: ['rate>0.99'],
};

// Load profiles for different test scenarios
export const LOAD_PROFILES = {
  // Smoke test - Verify system works with minimal load
  smoke: {
    stages: [
      { duration: '30s', target: 1 },  // Ramp up to 1 user
      { duration: '1m', target: 1 },   // Stay at 1 user
      { duration: '30s', target: 0 },  // Ramp down to 0 users
    ],
  },

  // Load test - Test system under expected load
  load: {
    stages: [
      { duration: '2m', target: 10 },   // Ramp up to 10 users
      { duration: '5m', target: 10 },   // Stay at 10 users
      { duration: '2m', target: 50 },   // Ramp up to 50 users
      { duration: '5m', target: 50 },   // Stay at 50 users
      { duration: '2m', target: 0 },    // Ramp down to 0 users
    ],
  },

  // Stress test - Test system under heavy load
  stress: {
    stages: [
      { duration: '2m', target: 50 },   // Ramp up to 50 users
      { duration: '5m', target: 50 },   // Stay at 50 users
      { duration: '2m', target: 100 },  // Ramp up to 100 users
      { duration: '5m', target: 100 },  // Stay at 100 users
      { duration: '2m', target: 200 },  // Ramp up to 200 users
      { duration: '5m', target: 200 },  // Stay at 200 users
      { duration: '2m', target: 0 },    // Ramp down to 0 users
    ],
  },

  // Spike test - Test system behavior under sudden traffic spikes
  spike: {
    stages: [
      { duration: '10s', target: 10 },   // Ramp up to 10 users
      { duration: '1m', target: 10 },    // Stay at 10 users
      { duration: '10s', target: 200 },  // Spike to 200 users
      { duration: '3m', target: 200 },   // Stay at 200 users
      { duration: '10s', target: 10 },   // Drop back to 10 users
      { duration: '3m', target: 10 },    // Stay at 10 users
      { duration: '10s', target: 0 },    // Ramp down to 0 users
    ],
  },

  // Soak test - Test system stability over extended period
  soak: {
    stages: [
      { duration: '2m', target: 50 },    // Ramp up to 50 users
      { duration: '30m', target: 50 },   // Stay at 50 users for 30 minutes
      { duration: '2m', target: 0 },     // Ramp down to 0 users
    ],
  },

  // Breakpoint test - Find the system's breaking point
  breakpoint: {
    stages: [
      { duration: '2m', target: 50 },
      { duration: '5m', target: 50 },
      { duration: '2m', target: 100 },
      { duration: '5m', target: 100 },
      { duration: '2m', target: 200 },
      { duration: '5m', target: 200 },
      { duration: '2m', target: 300 },
      { duration: '5m', target: 300 },
      { duration: '2m', target: 400 },
      { duration: '5m', target: 400 },
      { duration: '10m', target: 0 },
    ],
  },
};

// Test data generators
export function generateResident(index) {
  return {
    name: `Test Resident ${index}`,
    email: `resident${index}@test.com`,
    password: 'Test123!@#',
  };
}

export function generateCategory(index) {
  return {
    name: `Category ${index}`,
    description: `Test category number ${index}`,
  };
}

export function generateProduct(index, categoryId) {
  return {
    name: `Product ${index}`,
    category: `Category ${categoryId}`,
    minimumQuantity: 10,
    currentQuantity: 50 + Math.floor(Math.random() * 50),
    unit: 'units',
  };
}

export function generateTask(index, categoryId, residentId) {
  const priorities = ['low', 'medium', 'high'];
  return {
    title: `Task ${index}`,
    description: `Test task description ${index}`,
    categoryId: categoryId,
    priority: priorities[Math.floor(Math.random() * priorities.length)],
    residentId: residentId,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

// Helper function to extract auth token from login response
export function extractToken(response) {
  const body = JSON.parse(response.body);
  return body.token || body.data?.token;
}

// Custom metrics
export const customMetrics = {
  authDuration: 'auth_duration',
  taskCreationDuration: 'task_creation_duration',
  productQueryDuration: 'product_query_duration',
};

// Sleep times (in seconds)
export const SLEEP_TIMES = {
  short: 1,
  medium: 3,
  long: 5,
};
