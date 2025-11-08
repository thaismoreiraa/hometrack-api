const { expect } = require('chai');
const sinon = require('sinon');
const residentController = require('../../../src/controllers/residentController');
const residentService = require('../../../src/services/residentService');

describe('ResidentController - Unit Tests', () => {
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
    it('should return 200 with all residents', async () => {
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com' },
        { id: 2, name: 'Maria', email: 'maria@email.com' }
      ];

      sinon.stub(residentService, 'getAllResidents').returns(residents);

      await residentController.getAll(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(residents)).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(residentService, 'getAllResidents').throws(error);

      await residentController.getAll(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('getById', () => {
    it('should return 200 with resident', async () => {
      req.params.id = '1';
      const resident = { id: 1, name: 'João', email: 'joao@email.com' };

      sinon.stub(residentService, 'getResidentById').returns(resident);

      await residentController.getById(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(resident)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(residentService, 'getResidentById').throws(error);

      await residentController.getById(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('create', () => {
    it('should return 201 with created resident', async () => {
      req.body = {
        name: 'João',
        email: 'joao@email.com',
        password: 'senha123'
      };
      const newResident = { id: 1, name: 'João', email: 'joao@email.com' };

      sinon.stub(residentService, 'createResident').resolves(newResident);

      await residentController.create(req, res);

      expect(res.status.calledWith(201)).to.be.true;
      expect(res.json.calledWith(newResident)).to.be.true;
    });

    it('should return 400 when validation fails', async () => {
      req.body = { name: '', email: 'joao@email.com', password: 'senha123' };
      const error = { status: 400, message: 'Nome é obrigatório' };

      sinon.stub(residentService, 'createResident').rejects(error);

      await residentController.create(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });

    it('should return 409 when email already exists', async () => {
      req.body = {
        name: 'João',
        email: 'joao@email.com',
        password: 'senha123'
      };
      const error = { status: 409, message: 'Email já cadastrado' };

      sinon.stub(residentService, 'createResident').rejects(error);

      await residentController.create(req, res);

      expect(res.status.calledWith(409)).to.be.true;
    });
  });

  describe('update', () => {
    it('should return 200 with updated resident', async () => {
      req.params.id = '1';
      req.body = { name: 'João Silva' };
      const updated = { id: 1, name: 'João Silva', email: 'joao@email.com' };

      sinon.stub(residentService, 'updateResident').resolves(updated);

      await residentController.update(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.params.id = '999';
      req.body = { name: 'Novo Nome' };
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(residentService, 'updateResident').rejects(error);

      await residentController.update(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 409 when new email already exists', async () => {
      req.params.id = '1';
      req.body = { email: 'outro@email.com' };
      const error = { status: 409, message: 'Email já está em uso' };

      sinon.stub(residentService, 'updateResident').rejects(error);

      await residentController.update(req, res);

      expect(res.status.calledWith(409)).to.be.true;
    });
  });

  describe('delete', () => {
    it('should return 200 with success message', async () => {
      req.params.id = '1';
      const result = { message: 'Morador excluído com sucesso' };

      sinon.stub(residentService, 'deleteResident').returns(result);

      await residentController.delete(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(result)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(residentService, 'deleteResident').throws(error);

      await residentController.delete(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 400 when resident has pending tasks', async () => {
      req.params.id = '1';
      const error = {
        status: 400,
        message: 'Não é possível excluir morador com tarefas pendentes'
      };

      sinon.stub(residentService, 'deleteResident').throws(error);

      await residentController.delete(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });
  });
});
