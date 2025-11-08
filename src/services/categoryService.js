const db = require('../config/database');
const Category = require('../models/Category');

class CategoryService {
  getAllCategories() {
    return db.getAllCategories();
  }

  getCategoryById(id) {
    const category = db.getCategoryById(parseInt(id));
    if (!category) {
      throw { status: 404, message: 'Categoria não encontrada' };
    }
    return category;
  }

  createCategory(name, description) {
    const errors = Category.validate({ name });
    if (errors.length > 0) {
      throw { status: 400, message: errors.join(', ') };
    }

    const category = new Category(name, description);
    return db.createCategory(category);
  }

  updateCategory(id, updates) {
    const category = db.getCategoryById(parseInt(id));
    if (!category) {
      throw { status: 404, message: 'Categoria não encontrada' };
    }

    if ('name' in updates) {
      const errors = Category.validate({ name: updates.name });
      if (errors.length > 0) {
        throw { status: 400, message: errors.join(', ') };
      }
    }

    return db.updateCategory(parseInt(id), updates);
  }

  deleteCategory(id) {
    const category = db.getCategoryById(parseInt(id));
    if (!category) {
      throw { status: 404, message: 'Categoria não encontrada' };
    }

    // Check if category has tasks
    const tasks = db.getAllTasks({ categoryId: category.id });
    if (tasks.length > 0) {
      throw { status: 400, message: 'Não é possível excluir categoria com tarefas associadas' };
    }

    db.deleteCategory(category.id)
    return { message: 'Categoria excluída com sucesso' };
  }
}

module.exports = new CategoryService();
