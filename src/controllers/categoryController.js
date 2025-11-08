const categoryService = require('../services/categoryService');

class CategoryController {
  async getAll(req, res) {
    try {
      const categories = categoryService.getAllCategories();
      res.status(200).json(categories);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar categorias' });
    }
  }

  async getById(req, res) {
    try {
      const category = categoryService.getCategoryById(req.params.id);
      res.status(200).json(category);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar categoria' });
    }
  }

  async create(req, res) {
    try {
      const { name, description } = req.body;
      const category = categoryService.createCategory(name, description);
      res.status(201).json(category);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao criar categoria' });
    }
  }

  async update(req, res) {
    try {
      const category = categoryService.updateCategory(req.params.id, req.body);
      res.status(200).json(category);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar categoria' });
    }
  }

  async delete(req, res) {
    try {
      const result = categoryService.deleteCategory(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao excluir categoria' });
    }
  }
}

module.exports = new CategoryController();
