const { expect } = require('chai');
const sinon = require('sinon');
const restockService = require('../../../src/services/restockService');
const db = require('../../../src/config/database');

describe('RestockService - Unit Tests', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('getRestockHistory', () => {
    it('should return all restock history when no productId provided', () => {
      const history = [
        { id: 1, productId: 1, quantity: 5 },
        { id: 2, productId: 2, quantity: 3 }
      ];

      sinon.stub(db, 'getAllRestockHistory').returns(history);

      const result = restockService.getRestockHistory();

      expect(result).to.deep.equal(history);
    });

    it('should return filtered history for specific product', () => {
      const history = [
        { id: 1, productId: 1, quantity: 5 }
      ];

      const getAllRestockHistoryStub = sinon.stub(db, 'getAllRestockHistory').returns(history);

      const result = restockService.getRestockHistory(1);

      expect(getAllRestockHistoryStub.calledWith(1)).to.be.true;
      expect(result).to.deep.equal(history);
    });
  });

  describe('createRestockRecord', () => {
    it('should create restock record and update stock', () => {
      const product = {
        id: 1,
        name: 'Detergente',
        currentQuantity: 5
      };
      const resident = { id: 1, name: 'João' };
      const restockRecord = {
        id: 1,
        productId: 1,
        residentId: 1,
        quantity: 3,
        productName: 'Detergente',
        residentName: 'João'
      };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'updateProduct').returns({ ...product, currentQuantity: 8 });
      sinon.stub(db, 'createRestockHistory').returns(restockRecord);

      const result = restockService.createRestockRecord(1, 1, 3);

      expect(result).to.deep.equal(restockRecord);
    });

    it('should throw error when product not found', () => {
      sinon.stub(db, 'getProductById').returns(null);

      try {
        restockService.createRestockRecord(999, 1, 3);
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
        restockService.createRestockRecord(1, 999, 3);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });

    it('should correctly calculate new stock quantity', () => {
      const product = {
        id: 1,
        name: 'Detergente',
        currentQuantity: 5
      };
      const resident = { id: 1, name: 'João' };

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getResidentById').returns(resident);
      const updateProductStub = sinon.stub(db, 'updateProduct').returns(product);
      sinon.stub(db, 'createRestockHistory').returns({});

      restockService.createRestockRecord(1, 1, 3);

      expect(updateProductStub.calledWith(1, { currentQuantity: 8 })).to.be.true;
    });
  });

  describe('autoAssignNextResponsible', () => {
    it('should assign first resident when no history exists', () => {
      const product = { id: 1, name: 'Detergente' };
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' },
        { id: 2, name: 'Maria', email: 'maria@email.com' }
      ];

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllRestockHistory').returns([]);
      sinon.stub(db, 'updateProduct').returns({ ...product, nextResponsibleId: 1 });

      const result = restockService.autoAssignNextResponsible(1);

      expect(result.nextResponsible.id).to.equal(1);
      expect(result.nextResponsible.name).to.equal('João');
    });

    it('should rotate to next resident', () => {
      const product = { id: 1, name: 'Detergente' };
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' },
        { id: 2, name: 'Maria', email: 'maria@email.com' }
      ];
      const history = [
        { id: 1, productId: 1, residentId: 1 }
      ];

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllRestockHistory').returns(history);
      sinon.stub(db, 'updateProduct').returns({ ...product, nextResponsibleId: 2 });

      const result = restockService.autoAssignNextResponsible(1);

      expect(result.nextResponsible.id).to.equal(2);
      expect(result.nextResponsible.name).to.equal('Maria');
    });

    it('should rotate back to first resident after last', () => {
      const product = { id: 1, name: 'Detergente' };
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' },
        { id: 2, name: 'Maria', email: 'maria@email.com' }
      ];
      const history = [
        { id: 1, productId: 1, residentId: 1 },
        { id: 2, productId: 1, residentId: 2 }
      ];

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllRestockHistory').returns(history);
      sinon.stub(db, 'updateProduct').returns({ ...product, nextResponsibleId: 1 });

      const result = restockService.autoAssignNextResponsible(1);

      expect(result.nextResponsible.id).to.equal(1);
      expect(result.nextResponsible.name).to.equal('João');
    });

    it('should throw error when product not found', () => {
      sinon.stub(db, 'getProductById').returns(null);

      try {
        restockService.autoAssignNextResponsible(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Produto não encontrado');
      }
    });

    it('should throw error when no residents exist', () => {
      const product = { id: 1, name: 'Detergente' };
      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getAllResidents').returns([]);

      try {
        restockService.autoAssignNextResponsible(1);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Não há moradores cadastrados');
      }
    });

    it('should return product and next responsible', () => {
      const product = { id: 1, name: 'Detergente' };
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' }
      ];

      sinon.stub(db, 'getProductById').returns(product);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllRestockHistory').returns([]);
      sinon.stub(db, 'updateProduct').returns({ ...product, nextResponsibleId: 1 });

      const result = restockService.autoAssignNextResponsible(1);

      expect(result).to.have.property('product');
      expect(result).to.have.property('nextResponsible');
      expect(result.nextResponsible).to.have.property('id');
      expect(result.nextResponsible).to.have.property('name');
      expect(result.nextResponsible).to.have.property('email');
    });
  });

  describe('getProductsNeedingRestock', () => {
    it('should return low stock products with assigned responsible', () => {
      const lowStockProducts = [
        { id: 1, name: 'Detergente', nextResponsibleId: 1 }
      ];
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' }
      ];

      sinon.stub(db, 'getLowStockProducts').returns(lowStockProducts);
      sinon.stub(db, 'getAllResidents').returns(residents);

      const result = restockService.getProductsNeedingRestock();

      expect(result).to.have.lengthOf(1);
      expect(result[0].responsible).to.deep.equal({
        id: 1,
        name: 'João',
        email: 'joao@email.com'
      });
    });

    it('should auto-assign responsible when not set', () => {
      const lowStockProducts = [
        { id: 1, name: 'Detergente', nextResponsibleId: null }
      ];
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' }
      ];

      sinon.stub(db, 'getLowStockProducts').returns(lowStockProducts);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getProductById').returns(lowStockProducts[0]);
      sinon.stub(db, 'getAllRestockHistory').returns([]);
      sinon.stub(db, 'updateProduct').returns({ ...lowStockProducts[0], nextResponsibleId: 1 });

      const result = restockService.getProductsNeedingRestock();

      expect(result).to.have.lengthOf(1);
      expect(result[0].responsible).to.have.property('id', 1);
    });

    it('should return empty array when no low stock products', () => {
      sinon.stub(db, 'getLowStockProducts').returns([]);
      sinon.stub(db, 'getAllResidents').returns([]);

      const result = restockService.getProductsNeedingRestock();

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });

    it('should handle multiple products', () => {
      const lowStockProducts = [
        { id: 1, name: 'Detergente', nextResponsibleId: 1 },
        { id: 2, name: 'Sabão', nextResponsibleId: 2 }
      ];
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' },
        { id: 2, name: 'Maria', email: 'maria@email.com' }
      ];

      sinon.stub(db, 'getLowStockProducts').returns(lowStockProducts);
      sinon.stub(db, 'getAllResidents').returns(residents);

      const result = restockService.getProductsNeedingRestock();

      expect(result).to.have.lengthOf(2);
      expect(result[0].responsible.id).to.equal(1);
      expect(result[1].responsible.id).to.equal(2);
    });
  });
});
