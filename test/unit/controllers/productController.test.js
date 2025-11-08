const { expect } = require('chai');
const sinon = require('sinon');
const productController = require('../../../src/controllers/productController');
const productService = require('../../../src/services/productService');

describe('ProductController - Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      body: {}
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getAll', () => {
    it('should return 200 with all products', async () => {
      const products = [
        { id: 1, name: 'Detergente' },
        { id: 2, name: 'Sabão' }
      ];

      sinon.stub(productService, 'getAllProducts').returns(products);

      await productController.getAll(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(products)).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(productService, 'getAllProducts').throws(error);

      await productController.getAll(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('getById', () => {
    it('should return 200 with product', async () => {
      req.params.id = '1';
      const product = { id: 1, name: 'Detergente' };

      sinon.stub(productService, 'getProductById').returns(product);

      await productController.getById(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(product)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(productService, 'getProductById').throws(error);

      await productController.getById(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('getLowStock', () => {
    it('should return 200 with low stock products', async () => {
      const products = [
        { id: 1, name: 'Detergente', currentQuantity: 1 }
      ];

      sinon.stub(productService, 'getLowStockProducts').returns(products);

      await productController.getLowStock(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(products)).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(productService, 'getLowStockProducts').throws(error);

      await productController.getLowStock(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('create', () => {
    it('should return 201 with created product', async () => {
      req.body = {
        name: 'Detergente',
        category: 'Limpeza',
        minimumQuantity: 2,
        currentQuantity: 5
      };
      const newProduct = { id: 1, ...req.body };

      sinon.stub(productService, 'createProduct').returns(newProduct);

      await productController.create(req, res);

      expect(res.status.calledWith(201)).to.be.true;
      expect(res.json.calledWith(newProduct)).to.be.true;
    });

    it('should return 400 when validation fails', async () => {
      req.body = { name: '', minimumQuantity: 2, currentQuantity: 5 };
      const error = { status: 400, message: 'Nome do produto é obrigatório' };

      sinon.stub(productService, 'createProduct').throws(error);

      await productController.create(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });
  });

  describe('update', () => {
    it('should return 200 with updated product', async () => {
      req.params.id = '1';
      req.body = { name: 'Detergente Novo' };
      const updated = { id: 1, name: 'Detergente Novo' };

      sinon.stub(productService, 'updateProduct').returns(updated);

      await productController.update(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.params.id = '999';
      req.body = { name: 'Novo' };
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(productService, 'updateProduct').throws(error);

      await productController.update(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('delete', () => {
    it('should return 200 with success message', async () => {
      req.params.id = '1';
      const result = { message: 'Produto excluído com sucesso' };

      sinon.stub(productService, 'deleteProduct').returns(result);

      await productController.delete(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(result)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(productService, 'deleteProduct').throws(error);

      await productController.delete(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('updateStock', () => {
    it('should return 200 with updated product', async () => {
      req.params.id = '1';
      req.body = { quantity: 3, operation: 'add' };
      const updated = { id: 1, currentQuantity: 8 };

      sinon.stub(productService, 'updateStock').returns(updated);

      await productController.updateStock(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 400 on invalid operation', async () => {
      req.params.id = '1';
      req.body = { quantity: 3, operation: 'invalid' };
      const error = { status: 400, message: 'Operação inválida' };

      sinon.stub(productService, 'updateStock').throws(error);

      await productController.updateStock(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.params.id = '999';
      req.body = { quantity: 3, operation: 'add' };
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(productService, 'updateStock').throws(error);

      await productController.updateStock(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('assignResponsible', () => {
    it('should return 200 with updated product', async () => {
      req.params.id = '1';
      req.body = { residentId: 1 };
      const updated = { id: 1, nextResponsibleId: 1 };

      sinon.stub(productService, 'assignResponsible').returns(updated);

      await productController.assignResponsible(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 404 when product not found', async () => {
      req.params.id = '999';
      req.body = { residentId: 1 };
      const error = { status: 404, message: 'Produto não encontrado' };

      sinon.stub(productService, 'assignResponsible').throws(error);

      await productController.assignResponsible(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.params.id = '1';
      req.body = { residentId: 999 };
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(productService, 'assignResponsible').throws(error);

      await productController.assignResponsible(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });
});
