const { expect } = require('chai');
const sinon = require('sinon');
const restockController = require('../../../src/controllers/restockController');
const restockService = require('../../../src/services/restockService');

describe('RestockController - Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      body: {},
      query: {}
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getHistory', () => {
    it('should return 200 with all history when no productId', async () => {
      const history = [
        { id: 1, productId: 1, quantity: 5 },
        { id: 2, productId: 2, quantity: 3 }
      ];

      sinon.stub(restockService, 'getRestockHistory').returns(history);

      await restockController.getHistory(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(history)).to.be.true;
    });

    it('should return history for specific product', async () => {
      req.query.productId = '1';
      const history = [{ id: 1, productId: 1, quantity: 5 }];

      const getHistoryStub = sinon.stub(restockService, 'getRestockHistory').returns(history);

      await restockController.getHistory(req, res);

      expect(getHistoryStub.calledWith('1')).to.be.true;
      expect(res.status.calledWith(200)).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(restockService, 'getRestockHistory').throws(error);

      await restockController.getHistory(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('createRecord', () => {
    it('should return 201 with created record', async () => {
      req.body = {
        productId: 1,
        residentId: 1,
        quantity: 5
      };
      const record = {
        id: 1,
        productId: 1,
        residentId: 1,
        quantity: 5
      };

      sinon.stub(restockService, 'createRestockRecord').returns(record);

      await restockController.createRecord(req, res);

      expect(res.status.calledWith(201)).to.be.true;
      expect(res.json.calledWith(record)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.body = {
        productId: 999,
        residentId: 1,
        quantity: 5
      };
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(restockService, 'createRestockRecord').throws(error);

      await restockController.createRecord(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.body = {
        productId: 1,
        residentId: 999,
        quantity: 5
      };
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(restockService, 'createRestockRecord').throws(error);

      await restockController.createRecord(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('autoAssign', () => {
    it('should return 200 with assignment result', async () => {
      req.params.productId = '1';
      const result = {
        product: { id: 1, nextResponsibleId: 1 },
        nextResponsible: { id: 1, name: 'João' }
      };

      sinon.stub(restockService, 'autoAssignNextResponsible').returns(result);

      await restockController.autoAssign(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(result)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.params.productId = '999';
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(restockService, 'autoAssignNextResponsible').throws(error);

      await restockController.autoAssign(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 400 when no residents exist', async () => {
      req.params.productId = '1';
      const error = { status: 400, message: 'Não há moradores cadastrados' };

      sinon.stub(restockService, 'autoAssignNextResponsible').throws(error);

      await restockController.autoAssign(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });
  });

  describe('getProductsNeedingRestock', () => {
    it('should return 200 with products needing restock', async () => {
      const products = [
        {
          id: 1,
          name: 'Detergente',
          responsible: { id: 1, name: 'João' }
        }
      ];

      sinon.stub(restockService, 'getProductsNeedingRestock').returns(products);

      await restockController.getProductsNeedingRestock(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(products)).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(restockService, 'getProductsNeedingRestock').throws(error);

      await restockController.getProductsNeedingRestock(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });
});
