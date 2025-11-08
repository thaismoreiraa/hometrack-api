const restockService = require('../services/restockService');

class RestockController {
  async getAll(req, res) {
    try {
      const restocks = restockService.getRestockHistory();
      res.status(200).json(restocks);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar reabastecimentos' });
    }
  }

  async getHistory(req, res) {
    try {
      const { productId } = req.query;
      const history = restockService.getRestockHistory(productId);
      res.status(200).json(history);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar histórico' });
    }
  }

  async createRecord(req, res) {
    try {
      const { productId, residentId, quantity } = req.body;
      const restock = restockService.createRestockRecord(productId, residentId, quantity);
      res.status(201).json(restock);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao registrar reabastecimento' });
    }
  }

  async autoAssign(req, res) {
    try {
      const { productId } = req.params;
      const result = restockService.autoAssignNextResponsible(productId);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atribuir responsável' });
    }
  }

  async getProductsNeedingRestock(req, res) {
    try {
      const products = restockService.getProductsNeedingRestock();
      res.status(200).json(products);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar produtos para reabastecimento' });
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const restock = restockService.getRestockById(id);
      res.status(200).json(restock);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar reabastecimento' });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const restock = restockService.updateRestock(id, req.body);
      res.status(200).json(restock);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar reabastecimento' });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      const result = restockService.deleteRestock(id);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao excluir reabastecimento' });
    }
  }
}

module.exports = new RestockController();
