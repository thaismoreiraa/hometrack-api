const { expect } = require('chai');
const sinon = require('sinon');
const productService = require('../../../src/services/productService');
const db = require('../../../src/config/database');

describe('ProductService - Unit Tests', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('getAllProducts', () => {
    it('should return all products', () => {
      const products = [
        { id: 1, name: 'Detergente', currentQuantity: 5 },
        { id: 2, name: 'Sabão', currentQuantity: 3 }
      ];

      sinon.stub(db, 'getAllProducts').returns(products);

      const result = productService.getAllProducts();

      expect(result).to.deep.equal(products);
    });
  });

  describe('getProductById', () => {
    it('should return product when found', () => {
      const product = { id: 1, name: 'Detergente' };
      sinon.stub(db, 'getProductById').returns(product);

      const result = productService.getProductById(1);

      expect(result).to.deep.equal(product);
    });

    it('should throw error when product not found', () => {
      sinon.stub(db, 'getProductById').returns(null);

      try {
        productService.getProductById(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Produto não encontrado');
      }
    });
  });

  describe('getLowStockProducts', () => {
    it('should return low stock products', () => {
      const products = [
        { id: 1, name: 'Detergente', currentQuantity: 1, minimumQuantity: 2 }
      ];

      sinon.stub(db, 'getLowStockProducts').returns(products);

      const result = productService.getLowStockProducts();

      expect(result).to.deep.equal(products);
    });
  });

  describe('createProduct', () => {
    it('should create product successfully', () => {
      const productData = {
        name: 'Detergente',
        category: 'Limpeza',
        minimumQuantity: 2,
        currentQuantity: 5,
        unit: 'un'
      };
      const newProduct = { id: 1, ...productData };

      sinon.stub(db, 'createProduct').returns(newProduct);

      const result = productService.createProduct(productData);

      expect(result).to.deep.equal(newProduct);
    });

    it('should throw error when name is missing', () => {
      try {
        productService.createProduct({
          category: 'Limpeza',
          minimumQuantity: 2,
          currentQuantity: 5
        });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Nome do produto é obrigatório');
      }
    });

    it('should throw error when minimumQuantity is negative', () => {
      try {
        productService.createProduct({
          name: 'Detergente',
          category: 'Limpeza',
          minimumQuantity: -1,
          currentQuantity: 5
        });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
      }
    });

    it('should parse string quantities to float', () => {
      const productData = {
        name: 'Detergente',
        category: 'Limpeza',
        minimumQuantity: '2',
        currentQuantity: '5',
        unit: 'un'
      };

      const createStub = sinon.stub(db, 'createProduct').returns({ id: 1 });

      productService.createProduct(productData);

      const calledProduct = createStub.args[0][0];
      expect(calledProduct.minimumQuantity).to.equal(2);
      expect(calledProduct.currentQuantity).to.equal(5);
    });
  });

  describe('updateProduct', () => {
    it('should update product successfully', () => {
      const existingProduct = {
        id: 1,
        name: 'Detergente',
        minimumQuantity: 2,
        currentQuantity: 5
      };
      const updatedProduct = { ...existingProduct, name: 'Detergente Novo' };

      sinon.stub(db, 'getProductById').returns(existingProduct);
      sinon.stub(db, 'updateProduct').returns(updatedProduct);

      const result = productService.updateProduct(1, { name: 'Detergente Novo' });

      expect(result.name).to.equal('Detergente Novo');
    });

    it('should throw error when product not found', () => {
      sinon.stub(db, 'getProductById').returns(null);

      try {
        productService.updateProduct(999, { name: 'New' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Produto não encontrado');
      }
    });

    it('should parse string quantities to float when updating', () => {
      const existingProduct = {
        id: 1,
        name: 'Detergente',
        minimumQuantity: 2,
        currentQuantity: 5
      };

      sinon.stub(db, 'getProductById').returns(existingProduct);
      const updateStub = sinon.stub(db, 'updateProduct').returns(existingProduct);

      productService.updateProduct(1, {
        minimumQuantity: '3',
        currentQuantity: '7'
      });

      const updates = updateStub.args[0][1];
      expect(updates.minimumQuantity).to.equal(3);
      expect(updates.currentQuantity).to.equal(7);
    });

    it('should throw error when validation fails', () => {
      const existingProduct = {
        id: 1,
        name: 'Detergente',
        minimumQuantity: 2,
        currentQuantity: 5
      };

      sinon.stub(db, 'getProductById').returns(existingProduct);

      try {
        productService.updateProduct(1, { name: '' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
      }
    });
  });

  describe('deleteProduct', () => {
    it('should delete product successfully', () => {
      const product = { id: 1, name: 'Detergente' };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'deleteProduct').returns(true);

      const result = productService.deleteProduct(1);

      expect(result).to.have.property('message', 'Produto excluído com sucesso');
    });

    it('should throw error when product not found', () => {
      sinon.stub(db, 'getProductById').returns(null);

      try {
        productService.deleteProduct(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
      }
    });
  });

  describe('updateStock', () => {
    it('should add to stock', () => {
      const product = { id: 1, currentQuantity: 5, minimumQuantity: 2 };
      const updated = { ...product, currentQuantity: 8 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.updateStock(1, 3, 'add');

      expect(result.currentQuantity).to.equal(8);
    });

    it('should subtract from stock', () => {
      const product = { id: 1, currentQuantity: 5, minimumQuantity: 2 };
      const updated = { ...product, currentQuantity: 3 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.updateStock(1, 2, 'subtract');

      expect(result.currentQuantity).to.equal(3);
    });

    it('should set stock quantity', () => {
      const product = { id: 1, currentQuantity: 5, minimumQuantity: 2 };
      const updated = { ...product, currentQuantity: 10 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.updateStock(1, 10, 'set');

      expect(result.currentQuantity).to.equal(10);
    });

    it('should default to set operation', () => {
      const product = { id: 1, currentQuantity: 5, minimumQuantity: 2 };
      const updated = { ...product, currentQuantity: 7 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.updateStock(1, 7);

      expect(result.currentQuantity).to.equal(7);
    });

    it('should throw error for invalid operation', () => {
      const product = { id: 1, currentQuantity: 5 };
      sinon.stub(db, 'getProductById').returns(product);

      try {
        productService.updateStock(1, 3, 'invalid');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Operação inválida');
      }
    });

    it('should throw error when result is negative', () => {
      const product = { id: 1, currentQuantity: 5 };
      sinon.stub(db, 'getProductById').returns(product);

      try {
        productService.updateStock(1, 10, 'subtract');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Quantidade não pode ser negativa');
      }
    });

    it('should mark product as needs restock when below minimum', () => {
      const product = { id: 1, currentQuantity: 5, minimumQuantity: 3 };
      const updated = { ...product, currentQuantity: 2 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.updateStock(1, 3, 'subtract');

      expect(result.needsRestock).to.be.true;
    });

    it('should mark product as needs restock when at minimum', () => {
      const product = { id: 1, currentQuantity: 5, minimumQuantity: 3 };
      const updated = { ...product, currentQuantity: 3 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.updateStock(1, 2, 'subtract');

      expect(result.needsRestock).to.be.true;
    });
  });

  describe('assignResponsible', () => {
    it('should assign responsible to product', () => {
      const product = { id: 1, name: 'Detergente' };
      const resident = { id: 1, name: 'João' };
      const updated = { ...product, nextResponsibleId: 1 };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'updateProduct').returns(updated);

      const result = productService.assignResponsible(1, 1);

      expect(result.nextResponsibleId).to.equal(1);
    });

    it('should throw error when product not found', () => {
      sinon.stub(db, 'getProductById').returns(null);

      try {
        productService.assignResponsible(999, 1);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Produto não encontrado');
      }
    });

    it('should throw error when resident not found', () => {
      const product = { id: 1, name: 'Detergente' };
      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        productService.assignResponsible(1, 999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });
});
