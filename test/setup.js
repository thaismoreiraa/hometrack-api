const db = require('../src/config/database');

// Reset database before all integration tests
exports.mochaHooks = {
  beforeAll() {
    db.reset();
  }
};
