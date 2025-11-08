const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const residentService = require('../../../src/services/residentService');
const db = require('../../../src/config/database');

describe('ResidentService - Unit Tests', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('getAllResidents', () => {
    it('should return all residents without passwords', () => {
      const residents = [
        { id: 1, name: 'João', email: 'joao@email.com', password: 'hash1' },
        { id: 2, name: 'Maria', email: 'maria@email.com', password: 'hash2' }
      ];

      sinon.stub(db, 'getAllResidents').returns(residents);

      const result = residentService.getAllResidents();

      expect(result).to.have.lengthOf(2);
      expect(result[0]).to.not.have.property('password');
      expect(result[1]).to.not.have.property('password');
      expect(result[0]).to.have.property('name', 'João');
      expect(result[1]).to.have.property('name', 'Maria');
    });

    it('should return empty array when no residents exist', () => {
      sinon.stub(db, 'getAllResidents').returns([]);

      const result = residentService.getAllResidents();

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });
  });

  describe('getResidentById', () => {
    it('should return resident without password when found', () => {
      const resident = {
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'hash'
      };

      sinon.stub(db, 'getResidentById').returns(resident);

      const result = residentService.getResidentById(1);

      expect(result).to.not.have.property('password');
      expect(result).to.have.property('name', 'João');
      expect(result).to.have.property('email', 'joao@email.com');
    });

    it('should throw error when resident not found', () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        residentService.getResidentById(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('createResident', () => {
    it('should create resident successfully', async () => {
      const newResident = {
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'hashedpassword'
      };

      sinon.stub(db, 'getResidentByEmail').returns(null);
      sinon.stub(bcrypt, 'hash').resolves('hashedpassword');
      sinon.stub(db, 'createResident').returns(newResident);

      const result = await residentService.createResident('João', 'joao@email.com', 'senha123');

      expect(result).to.not.have.property('password');
      expect(result).to.have.property('name', 'João');
      expect(result).to.have.property('email', 'joao@email.com');
    });

    it('should throw error when name is missing', async () => {
      try {
        await residentService.createResident('', 'joao@email.com', 'senha123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Nome é obrigatório');
      }
    });

    it('should throw error when email is invalid', async () => {
      try {
        await residentService.createResident('João', 'invalidemail', 'senha123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Email válido é obrigatório');
      }
    });

    it('should throw error when password is too short', async () => {
      try {
        await residentService.createResident('João', 'joao@email.com', '123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Senha deve ter no mínimo 6 caracteres');
      }
    });

    it('should throw error when email already exists', async () => {
      const existingResident = { id: 1, email: 'joao@email.com' };
      sinon.stub(db, 'getResidentByEmail').returns(existingResident);

      try {
        await residentService.createResident('João', 'joao@email.com', 'senha123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(409);
        expect(error.message).to.equal('Email já cadastrado');
      }
    });

    it('should hash password before saving', async () => {
      const hashStub = sinon.stub(bcrypt, 'hash').resolves('hashedpassword');
      sinon.stub(db, 'getResidentByEmail').returns(null);
      const createStub = sinon.stub(db, 'createResident').returns({
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'hashedpassword'
      });

      await residentService.createResident('João', 'joao@email.com', 'senha123');

      expect(hashStub.calledWith('senha123', 10)).to.be.true;
      expect(createStub.args[0][0].password).to.equal('hashedpassword');
    });
  });

  describe('updateResident', () => {
    it('should update resident successfully', async () => {
      const existingResident = {
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'hash'
      };
      const updatedResident = {
        id: 1,
        name: 'João Silva',
        email: 'joao@email.com',
        password: 'hash'
      };

      sinon.stub(db, 'getResidentById').returns(existingResident);
      sinon.stub(db, 'updateResident').returns(updatedResident);

      const result = await residentService.updateResident(1, { name: 'João Silva' });

      expect(result).to.not.have.property('password');
      expect(result).to.have.property('name', 'João Silva');
    });

    it('should throw error when resident not found', async () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        await residentService.updateResident(999, { name: 'New Name' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });

    it('should hash password when updating', async () => {
      const existingResident = {
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'oldhash'
      };

      sinon.stub(db, 'getResidentById').returns(existingResident);
      const hashStub = sinon.stub(bcrypt, 'hash').resolves('newhash');
      const updateStub = sinon.stub(db, 'updateResident').returns({
        ...existingResident,
        password: 'newhash'
      });

      await residentService.updateResident(1, { password: 'newpassword' });

      expect(hashStub.calledWith('newpassword', 10)).to.be.true;
      expect(updateStub.args[0][1].password).to.equal('newhash');
    });

    it('should throw error when new email already exists', async () => {
      const existingResident = {
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'hash'
      };
      const otherResident = {
        id: 2,
        email: 'outro@email.com'
      };

      sinon.stub(db, 'getResidentById').returns(existingResident);
      sinon.stub(db, 'getResidentByEmail').returns(otherResident);

      try {
        await residentService.updateResident(1, { email: 'outro@email.com' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(409);
        expect(error.message).to.equal('Email já está em uso');
      }
    });

    it('should allow keeping same email', async () => {
      const existingResident = {
        id: 1,
        name: 'João',
        email: 'joao@email.com',
        password: 'hash'
      };

      sinon.stub(db, 'getResidentById').returns(existingResident);
      sinon.stub(db, 'updateResident').returns({
        ...existingResident,
        name: 'João Silva'
      });

      const result = await residentService.updateResident(1, {
        name: 'João Silva',
        email: 'joao@email.com'
      });

      expect(result).to.have.property('email', 'joao@email.com');
    });
  });

  describe('deleteResident', () => {
    it('should delete resident successfully when no pending tasks', () => {
      const resident = { id: 1, name: 'João' };
      const tasks = [
        { id: 1, residentId: 1, status: 'completed' }
      ];

      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'getAllTasks').returns(tasks);
      sinon.stub(db, 'deleteResident').returns(true);

      const result = residentService.deleteResident(1);

      expect(result).to.have.property('message', 'Morador excluído com sucesso');
    });

    it('should throw error when resident not found', () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        residentService.deleteResident(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });

    it('should throw error when resident has pending tasks', () => {
      const resident = { id: 1, name: 'João' };
      const tasks = [
        { id: 1, residentId: 1, status: 'pending' }
      ];

      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'getAllTasks').returns(tasks);

      try {
        residentService.deleteResident(1);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Não é possível excluir morador com tarefas pendentes');
      }
    });

    it('should throw error when resident has in_progress tasks', () => {
      const resident = { id: 1, name: 'João' };
      const tasks = [
        { id: 1, residentId: 1, status: 'in_progress' }
      ];

      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'getAllTasks').returns(tasks);

      try {
        residentService.deleteResident(1);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Não é possível excluir morador com tarefas pendentes');
      }
    });

    it('should allow deletion when only completed tasks exist', () => {
      const resident = { id: 1, name: 'João' };
      const tasks = [
        { id: 1, residentId: 1, status: 'completed' },
        { id: 2, residentId: 1, status: 'completed' }
      ];

      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'getAllTasks').returns(tasks);
      sinon.stub(db, 'deleteResident').returns(true);

      const result = residentService.deleteResident(1);

      expect(result).to.have.property('message', 'Morador excluído com sucesso');
    });
  });
});
