const { expect } = require('chai');
const sinon = require('sinon');
const authController = require('../../../src/controllers/authController');
const authService = require('../../../src/services/authService');

describe('AuthController - Unit Tests', () => {
  let req, res, authServiceStub;

  beforeEach(() => {
    req = {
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

  describe('login', () => {
    it('should return 200 with token on successful login', async () => {
      req.body = { email: 'joao@email.com', password: 'senha123' };
      const loginResult = {
        resident: { id: 1, name: 'João', email: 'joao@email.com' },
        token: 'fake-jwt-token'
      };

      authServiceStub = sinon.stub(authService, 'login').resolves(loginResult);

      await authController.login(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(loginResult)).to.be.true;
      expect(authServiceStub.calledWith('joao@email.com', 'senha123')).to.be.true;
    });

    it('should return 400 when validation fails', async () => {
      req.body = { email: '', password: 'senha123' };
      const error = { status: 400, message: 'Email e senha são obrigatórios' };

      authServiceStub = sinon.stub(authService, 'login').rejects(error);

      await authController.login(req, res);

      expect(res.status.calledWith(400)).to.be.true;
      expect(res.json.calledWith({ error: 'Email e senha são obrigatórios' })).to.be.true;
    });

    it('should return 401 when credentials are invalid', async () => {
      req.body = { email: 'joao@email.com', password: 'senhaerrada' };
      const error = { status: 401, message: 'Email ou senha inválidos' };

      authServiceStub = sinon.stub(authService, 'login').rejects(error);

      await authController.login(req, res);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Email ou senha inválidos' })).to.be.true;
    });

    it('should return 500 on unexpected error', async () => {
      req.body = { email: 'joao@email.com', password: 'senha123' };
      const error = new Error('Unexpected error');
      error.status = undefined;

      authServiceStub = sinon.stub(authService, 'login').rejects(error);

      await authController.login(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Unexpected error' })).to.be.true;
    });

    it('should extract email and password from request body', async () => {
      req.body = { email: 'test@email.com', password: 'pass123' };

      authServiceStub = sinon.stub(authService, 'login').resolves({
        resident: {},
        token: 'token'
      });

      await authController.login(req, res);

      expect(authServiceStub.calledWith('test@email.com', 'pass123')).to.be.true;
    });
  });
});
