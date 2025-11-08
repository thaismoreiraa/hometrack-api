const { expect } = require('chai');
const sinon = require('sinon');
const categoryController = require('../../../src/controllers/categoryController');
const categoryService = require('../../../src/services/categoryService');

describe('CategoryController - Unit Tests', () => {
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

  describe('getAll', () => {
    it('should return 200 with all categories', async () => {
      const categories = [
        { id: 1, name: 'Limpeza' },
        { id: 2, name: 'Cozinha' }
      ];

      sinon.stub(categoryService, 'getAllCategories').returns(categories);

      await categoryController.getAll(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(categories)).to.be.true;
    });
  });

  describe('getById', () => {
    it('should return 200 with category', async () => {
      req.params.id = '1';
      const category = { id: 1, name: 'Limpeza' };

      sinon.stub(categoryService, 'getCategoryById').returns(category);

      await categoryController.getById(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(category)).to.be.true;
    });

    it('should return 404 when category not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Categoria não encontrada' };

      sinon.stub(categoryService, 'getCategoryById').throws(error);

      await categoryController.getById(req, res);

      expect(res.status.calledWith(404)).to.be.true;
      expect(res.json.calledWith({ error: 'Categoria não encontrada' })).to.be.true;
    });
  });

  describe('create', () => {
    it('should return 201 with created category', async () => {
      req.body = { name: 'Limpeza', description: 'Descrição' };
      const newCategory = { id: 1, name: 'Limpeza', description: 'Descrição' };

      sinon.stub(categoryService, 'createCategory').returns(newCategory);

      await categoryController.create(req, res);

      expect(res.status.calledWith(201)).to.be.true;
      expect(res.json.calledWith(newCategory)).to.be.true;
    });

    it('should return 400 when validation fails', async () => {
      req.body = { name: '', description: 'Descrição' };
      const error = { status: 400, message: 'Nome da categoria é obrigatório' };

      sinon.stub(categoryService, 'createCategory').throws(error);

      await categoryController.create(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });
  });

  describe('update', () => {
    it('should return 200 with updated category', async () => {
      req.params.id = '1';
      req.body = { name: 'Limpeza Geral' };
      const updated = { id: 1, name: 'Limpeza Geral' };

      sinon.stub(categoryService, 'updateCategory').returns(updated);

      await categoryController.update(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 404 when category not found', async () => {
      req.params.id = '999';
      req.body = { name: 'Nova' };
      const error = { status: 404, message: 'Categoria não encontrada' };

      sinon.stub(categoryService, 'updateCategory').throws(error);

      await categoryController.update(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('delete', () => {
    it('should return 200 with success message', async () => {
      req.params.id = '1';
      const result = { message: 'Categoria excluída com sucesso' };

      sinon.stub(categoryService, 'deleteCategory').returns(result);

      await categoryController.delete(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(result)).to.be.true;
    });

    it('should return 404 when category not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Categoria não encontrada' };

      sinon.stub(categoryService, 'deleteCategory').throws(error);

      await categoryController.delete(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 400 when category has tasks', async () => {
      req.params.id = '1';
      const error = {
        status: 400,
        message: 'Não é possível excluir categoria com tarefas associadas'
      };

      sinon.stub(categoryService, 'deleteCategory').throws(error);

      await categoryController.delete(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });
  });
});
