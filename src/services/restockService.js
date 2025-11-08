const db = require('../config/database');
const notificationService = require('./notificationService');

class RestockService {
  getRestockHistory(productId = null) {
    return db.getAllRestockHistory(productId);
  }

  createRestockRecord(productId, residentId, quantity) {
    const product = db.getProductById(parseInt(productId));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }

    const resident = db.getResidentById(parseInt(residentId));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }

    const restock = {
      productId: parseInt(productId),
      residentId: parseInt(residentId),
      quantity: parseFloat(quantity),
      productName: product.name,
      residentName: resident.name
    };

    // Update product stock
    const newQuantity = product.currentQuantity + parseFloat(quantity);
    db.updateProduct(parseInt(productId), { currentQuantity: newQuantity });

    return db.createRestockHistory(restock);
  }

  autoAssignNextResponsible(productId) {
    const product = db.getProductById(parseInt(productId));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }

    const residents = db.getAllResidents();
    if (residents.length === 0) {
      throw { status: 400, message: 'Não há moradores cadastrados' };
    }

    // Get restock history for this product
    const history = db.getAllRestockHistory(productId);

    let nextResponsible;

    if (history.length === 0) {
      // First time: assign to first resident
      nextResponsible = residents[0];
    } else {
      // Get last responsible
      const lastRestock = history[history.length - 1];
      const lastResidentIndex = residents.findIndex(r => r.id === lastRestock.residentId);

      // Assign to next resident (rotating)
      const nextIndex = (lastResidentIndex + 1) % residents.length;
      nextResponsible = residents[nextIndex];
    }

    // Update product with next responsible
    const updated = db.updateProduct(parseInt(productId), {
      nextResponsibleId: nextResponsible.id
    });

    // Create notification for the assigned resident
    try {
      notificationService.notifyRestockNeeded(updated, nextResponsible.id);
    } catch (error) {
      console.error('Error creating restock notification:', error);
    }

    return {
      product: updated,
      nextResponsible: {
        id: nextResponsible.id,
        name: nextResponsible.name,
        email: nextResponsible.email
      }
    };
  }

  getProductsNeedingRestock() {
    const lowStockProducts = db.getLowStockProducts();
    const residents = db.getAllResidents();

    return lowStockProducts.map(product => {
      let responsible = null;

      if (product.nextResponsibleId) {
        responsible = residents.find(r => r.id === product.nextResponsibleId);
      } else {
        // Auto-assign if not set
        const assignment = this.autoAssignNextResponsible(product.id);
        responsible = assignment.nextResponsible;
      }

      return {
        ...product,
        responsible: responsible ? {
          id: responsible.id,
          name: responsible.name,
          email: responsible.email
        } : null
      };
    });
  }

  getRestockById(id) {
    const restocks = db.getAllRestockHistory();
    const restock = restocks.find(r => r.id === parseInt(id));
    if (!restock) {
      throw { status: 404, message: 'Reabastecimento não encontrado' };
    }
    return restock;
  }

  updateRestock(id, updates) {
    // Verificar se existe
    const restock = this.getRestockById(id);

    // Validar produto se estiver sendo atualizado
    if (updates.productId) {
      const product = db.getProductById(parseInt(updates.productId));
      if (!product) {
        throw { status: 404, message: 'Produto não encontrado' };
      }
      updates.productName = product.name;
    }

    // Validar residente se estiver sendo atualizado
    if (updates.residentId) {
      const resident = db.getResidentById(parseInt(updates.residentId));
      if (!resident) {
        throw { status: 404, message: 'Morador não encontrado' };
      }
      updates.residentName = resident.name;
    }

    // Se a quantidade mudou, ajustar o estoque
    if (updates.quantity && updates.quantity !== restock.quantity) {
      const product = db.getProductById(restock.productId);
      if (product) {
        const difference = parseFloat(updates.quantity) - parseFloat(restock.quantity);
        const newQuantity = product.currentQuantity + difference;
        db.updateProduct(restock.productId, { currentQuantity: newQuantity });
      }
    }

    const updated = db.updateRestockHistory(parseInt(id), updates);
    if (!updated) {
      throw { status: 404, message: 'Erro ao atualizar reabastecimento' };
    }

    return updated;
  }

  deleteRestock(id) {
    // Verificar se existe
    const restock = this.getRestockById(id);

    // Reverter o estoque
    const product = db.getProductById(restock.productId);
    if (product) {
      const newQuantity = product.currentQuantity - parseFloat(restock.quantity);
      db.updateProduct(restock.productId, { currentQuantity: Math.max(0, newQuantity) });
    }

    // Deletar
    const deleted = db.deleteRestockHistory(parseInt(id));
    if (!deleted) {
      throw { status: 404, message: 'Erro ao excluir reabastecimento' };
    }

    return { message: 'Reabastecimento excluído com sucesso' };
  }
}

module.exports = new RestockService();
