const db = require('../config/database');
const Product = require('../models/Product');

class ProductService {
  getAllProducts() {
    return db.getAllProducts();
  }

  getProductById(id) {
    const product = db.getProductById(parseInt(id));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }
    return product;
  }

  getLowStockProducts() {
    return db.getLowStockProducts();
  }

  createProduct(productData) {
    const errors = Product.validate(productData);
    if (errors.length > 0) {
      throw { status: 400, message: errors.join(', ') };
    }

    const product = new Product(
      productData.name,
      productData.category,
      parseFloat(productData.minimumQuantity),
      parseFloat(productData.currentQuantity),
      productData.unit,
      productData.description
    );

    return db.createProduct(product);
  }

  updateProduct(id, updates) {
    const product = db.getProductById(parseInt(id));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }

    // Validate numeric fields
    if (updates.minimumQuantity !== undefined) {
      updates.minimumQuantity = parseFloat(updates.minimumQuantity);
    }
    if (updates.currentQuantity !== undefined) {
      updates.currentQuantity = parseFloat(updates.currentQuantity);
    }

    const updatedData = { ...product, ...updates };
    const errors = Product.validate(updatedData);
    if (errors.length > 0) {
      throw { status: 400, message: errors.join(', ') };
    }

    return db.updateProduct(parseInt(id), updates);
  }

  deleteProduct(id) {
    const product = db.getProductById(parseInt(id));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }

    db.deleteProduct(parseInt(id));
    return { message: 'Produto excluído com sucesso' };
  }

  updateStock(id, quantity, operation = 'set') {
    const product = db.getProductById(parseInt(id));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }

    // Validate operation
    const validOperations = ['add', 'subtract', 'set'];
    if (!validOperations.includes(operation)) {
      throw { status: 400, message: 'Operação inválida. Use: add, subtract ou set' };
    }

    let newQuantity;
    const qty = parseFloat(quantity);

    switch (operation) {
      case 'add':
        newQuantity = product.currentQuantity + qty;
        break;
      case 'subtract':
        newQuantity = product.currentQuantity - qty;
        break;
      case 'set':
        newQuantity = qty;
        break;
    }

    if (newQuantity < 0) {
      throw { status: 400, message: 'Quantidade não pode ser negativa' };
    }

    const updated = db.updateProduct(parseInt(id), { currentQuantity: newQuantity });

    // Check if stock is low and needs restock notification
    if (updated.currentQuantity <= updated.minimumQuantity) {
      // In a real application, this would trigger a notification
      updated.needsRestock = true;
    }

    return updated;
  }

  assignResponsible(id, residentId) {
    const product = db.getProductById(parseInt(id));
    if (!product) {
      throw { status: 404, message: 'Produto não encontrado' };
    }

    const resident = db.getResidentById(parseInt(residentId));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }

    return db.updateProduct(parseInt(id), { nextResponsibleId: parseInt(residentId) });
  }
}

module.exports = new ProductService();
