const { expect } = require('chai');
const Resident = require('../../../src/models/Resident');

describe('Resident Model - Unit Tests', () => {
  describe('Constructor', () => {
    it('should create a resident with all properties', () => {
      const resident = new Resident('João Silva', 'joao@email.com', 'senha123');

      expect(resident.name).to.equal('João Silva');
      expect(resident.email).to.equal('joao@email.com');
      expect(resident.password).to.equal('senha123');
    });
  });

  describe('validate', () => {
    it('should return empty array for valid resident data', () => {
      const data = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: 'senha123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });

    it('should return error when name is missing', () => {
      const data = {
        email: 'joao@email.com',
        password: 'senha123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Nome é obrigatório');
    });

    it('should return error when name is empty string', () => {
      const data = {
        name: '',
        email: 'joao@email.com',
        password: 'senha123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Nome é obrigatório');
    });

    it('should return error when name is only whitespace', () => {
      const data = {
        name: '   ',
        email: 'joao@email.com',
        password: 'senha123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Nome é obrigatório');
    });

    it('should return error when email is missing', () => {
      const data = {
        name: 'João Silva',
        password: 'senha123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Email válido é obrigatório');
    });

    it('should return error when email is invalid', () => {
      const data = {
        name: 'João Silva',
        email: 'emailinvalido',
        password: 'senha123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Email válido é obrigatório');
    });

    it('should return error when password is missing', () => {
      const data = {
        name: 'João Silva',
        email: 'joao@email.com'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Senha deve ter no mínimo 6 caracteres');
    });

    it('should return error when password is too short', () => {
      const data = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: '12345'
      };

      const errors = Resident.validate(data);

      expect(errors).to.include('Senha deve ter no mínimo 6 caracteres');
    });

    it('should accept password with exactly 6 characters', () => {
      const data = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: '123456'
      };

      const errors = Resident.validate(data);

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });

    it('should return multiple errors when multiple fields are invalid', () => {
      const data = {
        name: '',
        email: 'invalid',
        password: '123'
      };

      const errors = Resident.validate(data);

      expect(errors).to.have.lengthOf(3);
    });
  });

  describe('toJSON', () => {
    it('should return resident data without password', () => {
      const resident = new Resident('João Silva', 'joao@email.com', 'senha123');
      const json = resident.toJSON();

      expect(json).to.have.property('name', 'João Silva');
      expect(json).to.have.property('email', 'joao@email.com');
      expect(json).to.not.have.property('password');
    });

    it('should preserve all other properties except password', () => {
      const resident = new Resident('João Silva', 'joao@email.com', 'senha123');
      resident.id = 1;
      resident.createdAt = new Date();

      const json = resident.toJSON();

      expect(json).to.have.property('name');
      expect(json).to.have.property('email');
      expect(json).to.have.property('id');
      expect(json).to.have.property('createdAt');
      expect(json).to.not.have.property('password');
    });
  });
});
