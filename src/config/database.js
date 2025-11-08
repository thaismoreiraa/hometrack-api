// In-memory database storage
const db = {
  residents: [],
  categories: [],
  tasks: [],
  products: [],
  restockHistory: [],
  notifications: []
};

// Auto-increment IDs
let ids = {
  residents: 1,
  categories: 1,
  tasks: 1,
  products: 1,
  restockHistory: 1,
  notifications: 1
};

class Database {
  // Residents
  getAllResidents() {
    return db.residents;
  }

  getResidentById(id) {
    return db.residents.find(r => r.id === id);
  }

  getResidentByEmail(email) {
    return db.residents.find(r => r.email === email);
  }

  createResident(resident) {
    const newResident = { id: ids.residents++, ...resident, createdAt: new Date() };
    db.residents.push(newResident);
    return newResident;
  }

  updateResident(id, updates) {
    const index = db.residents.findIndex(r => r.id === id);
    if (index === -1) return null;
    db.residents[index] = { ...db.residents[index], ...updates, updatedAt: new Date() };
    return db.residents[index];
  }

  deleteResident(id) {
    const index = db.residents.findIndex(r => r.id === id);
    if (index === -1) return false;
    db.residents.splice(index, 1);
    return true;
  }

  // Categories
  getAllCategories() {
    return db.categories;
  }

  getCategoryById(id) {
    return db.categories.find(c => c.id === id);
  }

  createCategory(category) {
    const newCategory = { id: ids.categories++, ...category, createdAt: new Date() };
    db.categories.push(newCategory);
    return newCategory;
  }

  updateCategory(id, updates) {
    const index = db.categories.findIndex(c => c.id === id);
    if (index === -1) return null;
    db.categories[index] = { ...db.categories[index], ...updates, updatedAt: new Date() };
    return db.categories[index];
  }

  deleteCategory(id) {
    const index = db.categories.findIndex(c => c.id === id);
    if (index === -1) return false;
    db.categories.splice(index, 1);
    return true;
  }

  // Tasks
  getAllTasks(filters = {}) {
    let tasks = db.tasks;

    if (filters.categoryId) {
      tasks = tasks.filter(t => t.categoryId === parseInt(filters.categoryId));
    }
    if (filters.residentId) {
      tasks = tasks.filter(t => t.residentId === parseInt(filters.residentId));
    }
    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }

    return tasks;
  }

  getTaskById(id) {
    return db.tasks.find(t => t.id === id);
  }

  createTask(task) {
    const newTask = {
      id: ids.tasks++,
      ...task,
      status: task.status || 'pending',
      createdAt: new Date()
    };
    db.tasks.push(newTask);
    return newTask;
  }

  updateTask(id, updates) {
    const index = db.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;
    db.tasks[index] = { ...db.tasks[index], ...updates, updatedAt: new Date() };
    return db.tasks[index];
  }

  deleteTask(id) {
    const index = db.tasks.findIndex(t => t.id === id);
    if (index === -1) return false;
    db.tasks.splice(index, 1);
    return true;
  }

  // Products
  getAllProducts() {
    return db.products;
  }

  getProductById(id) {
    return db.products.find(p => p.id === id);
  }

  getLowStockProducts() {
    return db.products.filter(p => p.currentQuantity <= p.minimumQuantity);
  }

  createProduct(product) {
    const newProduct = { id: ids.products++, ...product, createdAt: new Date() };
    db.products.push(newProduct);
    return newProduct;
  }

  updateProduct(id, updates) {
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) return null;
    db.products[index] = { ...db.products[index], ...updates, updatedAt: new Date() };
    return db.products[index];
  }

  deleteProduct(id) {
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) return false;
    db.products.splice(index, 1);
    return true;
  }

  // Restock History
  getAllRestockHistory(productId = null) {
    if (productId) {
      return db.restockHistory.filter(r => r.productId === parseInt(productId));
    }
    return db.restockHistory;
  }

  createRestockHistory(restock) {
    const newRestock = { id: ids.restockHistory++, ...restock, date: new Date() };
    db.restockHistory.push(newRestock);
    return newRestock;
  }

  updateRestockHistory(id, updates) {
    const index = db.restockHistory.findIndex(r => r.id === parseInt(id));
    if (index === -1) return null;

    db.restockHistory[index] = {
      ...db.restockHistory[index],
      ...updates,
      updatedAt: new Date()
    };
    return db.restockHistory[index];
  }

  deleteRestockHistory(id) {
    const index = db.restockHistory.findIndex(r => r.id === parseInt(id));
    if (index === -1) return false;

    db.restockHistory.splice(index, 1);
    return true;
  }

  // Reports
  getTasksByDateRange(startDate, endDate) {
    return db.tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      return taskDate >= startDate && taskDate <= endDate;
    });
  }

  // Reset database (for testing)
  reset() {
    db.residents = [];
    db.categories = [];
    db.tasks = [];
    db.products = [];
    db.restockHistory = [];
    db.notifications = [];
    ids = {
      residents: 1,
      categories: 1,
      tasks: 1,
      products: 1,
      restockHistory: 1,
      notifications: 1
    };
  }

  // Expose db and ids for direct access (needed for Notification model)
  get nextId() {
    return ids;
  }

  set nextId(value) {
    // Reset all ID counters
    const keys = Object.keys(ids);
    for (const key of keys) {
      delete ids[key];
    }
    // Apply new values
    if (value && typeof value === 'object') {
      for (const key in value) {
        ids[key] = value[key];
      }
    }
  }

  get notifications() {
    return db.notifications;
  }

  set notifications(value) {
    db.notifications = value;
  }
}

module.exports = new Database();
