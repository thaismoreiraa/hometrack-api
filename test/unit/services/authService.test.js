const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authService = require('../../../src/services/authService');
const db = require('../../../src/config/database');
const { jwt: jwtConfig } = require('../../../src/config/env');

describe('AuthService - Unit Tests', () => {
  let bcryptCompareStub, jwtSignStub, getResidentByEmailStub;

  beforeEach(() => {
    bcryptCompareStub = sinon.stub(bcrypt, 'compare');
    jwtSignStub = sinon.stub(jwt, 'sign');
    getResidentByEmailStub = sinon.stub(db, 'getResidentByEmail');
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const resident = {
        id: 1,
        name: 'João Silva',
        email: 'joao@email.com',
        password: '$2a$10$hashedpassword'
      };

      getResidentByEmailStub.returns(resident);
      bcryptCompareStub.resolves(true);
      jwtSignStub.returns('fake-jwt-token');

      const result = await authService.login('joao@email.com', 'senha123');

      expect(result).to.have.property('resident');
      expect(result).to.have.property('token', 'fake-jwt-token');
      expect(result.resident).to.not.have.property('password');
      expect(result.resident).to.have.property('id', 1);
      expect(result.resident).to.have.property('email', 'joao@email.com');

      expect(bcryptCompareStub.calledOnce).to.be.true;
      expect(jwtSignStub.calledOnce).to.be.true;
      expect(jwtSignStub.calledWith(
        { id: 1, email: 'joao@email.com' },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
      )).to.be.true;
    });

    it('should throw error when email is not provided', async () => {
      try {
        await authService.login('', 'senha123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Email e senha são obrigatórios');
      }
    });

    it('should throw error when password is not provided', async () => {
      try {
        await authService.login('joao@email.com', '');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Email e senha são obrigatórios');
      }
    });

    it('should throw error when both email and password are not provided', async () => {
      try {
        await authService.login('', '');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Email e senha são obrigatórios');
      }
    });

    it('should throw error when email is invalid format', async () => {
      try {
        await authService.login('invalidemail', 'senha123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Email válido é obrigatório');
      }
    });

    it('should throw error when resident is not found', async () => {
      getResidentByEmailStub.returns(null);

      try {
        await authService.login('naoexiste@email.com', 'senha123');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(401);
        expect(error.message).to.equal('Email ou senha inválidos');
      }
    });

    it('should throw error when password is invalid', async () => {
      const resident = {
        id: 1,
        email: 'joao@email.com',
        password: '$2a$10$hashedpassword'
      };

      getResidentByEmailStub.returns(resident);
      bcryptCompareStub.resolves(false);

      try {
        await authService.login('joao@email.com', 'senhaerrada');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(401);
        expect(error.message).to.equal('Email ou senha inválidos');
      }
    });

    it('should not include password in returned resident data', async () => {
      const resident = {
        id: 1,
        name: 'João Silva',
        email: 'joao@email.com',
        password: '$2a$10$hashedpassword',
        createdAt: new Date()
      };

      getResidentByEmailStub.returns(resident);
      bcryptCompareStub.resolves(true);
      jwtSignStub.returns('fake-jwt-token');

      const result = await authService.login('joao@email.com', 'senha123');

      expect(result.resident).to.not.have.property('password');
      expect(Object.keys(result.resident)).to.not.include('password');
    });
  });
});
