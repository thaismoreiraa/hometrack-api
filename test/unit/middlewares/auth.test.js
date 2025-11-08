const { expect } = require('chai');
const sinon = require('sinon');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../../../src/middlewares/auth');
const { jwt: jwtConfig } = require('../../../src/config/env');

describe('Auth Middleware - Unit Tests', () => {
  let req, res, next, jwtVerifyStub;

  beforeEach(() => {
    req = {
      headers: {}
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    };
    next = sinon.stub();
    jwtVerifyStub = sinon.stub(jwt, 'verify');
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('Valid Token', () => {
    it('should call next() with valid token', () => {
      req.headers.authorization = 'Bearer valid-token';

      jwtVerifyStub.callsFake((token, secret, callback) => {
        callback(null, { id: 1, email: 'joao@email.com' });
      });

      authMiddleware(req, res, next);

      expect(next.calledOnce).to.be.true;
      expect(req.userId).to.equal(1);
      expect(req.userEmail).to.equal('joao@email.com');
      expect(res.status.called).to.be.false;
    });

    it('should set userId and userEmail in request', () => {
      req.headers.authorization = 'Bearer valid-token';

      jwtVerifyStub.callsFake((token, secret, callback) => {
        callback(null, { id: 123, email: 'test@email.com' });
      });

      authMiddleware(req, res, next);

      expect(req.userId).to.equal(123);
      expect(req.userEmail).to.equal('test@email.com');
    });
  });

  describe('Missing Token', () => {
    it('should return 401 when authorization header is missing', () => {
      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Token não fornecido' })).to.be.true;
      expect(next.called).to.be.false;
    });

    it('should return 401 when authorization header is empty', () => {
      req.headers.authorization = '';

      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Token não fornecido' })).to.be.true;
    });
  });

  describe('Invalid Token Format', () => {
    it('should return 401 when token format is invalid (no space)', () => {
      req.headers.authorization = 'InvalidFormat';

      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Erro no formato do token' })).to.be.true;
      expect(next.called).to.be.false;
    });

    it('should return 401 when token has too many parts', () => {
      req.headers.authorization = 'Bearer token extra';

      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Erro no formato do token' })).to.be.true;
    });

    it('should return 401 when scheme is not Bearer', () => {
      req.headers.authorization = 'Basic token';

      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Token mal formatado' })).to.be.true;
      expect(next.called).to.be.false;
    });

    it('should accept Bearer with different case', () => {
      req.headers.authorization = 'bearer valid-token';

      jwtVerifyStub.callsFake((token, secret, callback) => {
        callback(null, { id: 1, email: 'joao@email.com' });
      });

      authMiddleware(req, res, next);

      expect(next.calledOnce).to.be.true;
    });
  });

  describe('Invalid or Expired Token', () => {
    it('should return 401 when token is invalid', () => {
      req.headers.authorization = 'Bearer invalid-token';

      jwtVerifyStub.callsFake((token, secret, callback) => {
        callback(new Error('Invalid token'), null);
      });

      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Token inválido ou expirado' })).to.be.true;
      expect(next.called).to.be.false;
    });

    it('should return 401 when token is expired', () => {
      req.headers.authorization = 'Bearer expired-token';

      jwtVerifyStub.callsFake((token, secret, callback) => {
        const error = new Error('Token expired');
        error.name = 'TokenExpiredError';
        callback(error, null);
      });

      authMiddleware(req, res, next);

      expect(res.status.calledWith(401)).to.be.true;
      expect(res.json.calledWith({ error: 'Token inválido ou expirado' })).to.be.true;
    });
  });

  describe('JWT Verification', () => {
    it('should verify token with correct secret', () => {
      req.headers.authorization = 'Bearer valid-token';

      jwtVerifyStub.callsFake((token, secret, callback) => {
        callback(null, { id: 1, email: 'joao@email.com' });
      });

      authMiddleware(req, res, next);

      expect(jwtVerifyStub.calledWith('valid-token', jwtConfig.secret)).to.be.true;
    });
  });
});
