const productService = require('../services/productService');

class ProductController {
  async getAll(req, res) {
    try {
      const products = productService.getAllProducts();
      res.status(200).json(products);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar produtos' });
    }
  }

  async getById(req, res) {
    try {
      const product = productService.getProductById(req.params.id);
      res.status(200).json(product);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar produto' });
    }
  }

  async getLowStock(req, res) {
    try {
      const products = productService.getLowStockProducts();
      res.status(200).json(products);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar produtos em falta' });
    }
  }

  async create(req, res) {
    try {
      const product = productService.createProduct(req.body);
      res.status(201).json(product);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao criar produto' });
    }
  }

  async update(req, res) {
    try {
      const product = productService.updateProduct(req.params.id, req.body);
      res.status(200).json(product);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar produto' });
    }
  }

  async delete(req, res) {
    try {
      const result = productService.deleteProduct(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao excluir produto' });
    }
  }

  async updateStock(req, res) {
    try {
      const { quantity, operation } = req.body;
      const product = productService.updateStock(req.params.id, quantity, operation);
      res.status(200).json(product);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar estoque' });
    }
  }

  async assignResponsible(req, res) {
    try {
      const { residentId } = req.body;
      const product = productService.assignResponsible(req.params.id, residentId);
      res.status(200).json(product);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atribuir responsável' });
    }
  }
}

module.exports = new ProductController();
