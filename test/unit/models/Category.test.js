const { expect } = require('chai');
const Category = require('../../../src/models/Category');

describe('Category Model - Unit Tests', () => {
  describe('Constructor', () => {
    it('should create a category with name and description', () => {
      const category = new Category('Limpeza', 'Tarefas de limpeza');

      expect(category.name).to.equal('Limpeza');
      expect(category.description).to.equal('Tarefas de limpeza');
    });

    it('should create a category with empty description if not provided', () => {
      const category = new Category('Limpeza');

      expect(category.name).to.equal('Limpeza');
      expect(category.description).to.equal('');
    });

    it('should create a category with empty description if null provided', () => {
      const category = new Category('Limpeza', null);

      expect(category.name).to.equal('Limpeza');
      expect(category.description).to.equal('');
    });
  });

  describe('validate', () => {
    it('should return empty array for valid category data', () => {
      const errors = Category.validate({ name: 'Limpeza' });

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });

    it('should return error when name is missing', () => {
      const errors = Category.validate({});

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(1);
      expect(errors[0]).to.equal('Nome da categoria é obrigatório');
    });

    it('should return error when name is empty string', () => {
      const errors = Category.validate({ name: '' });

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(1);
      expect(errors[0]).to.equal('Nome da categoria é obrigatório');
    });

    it('should return error when name is only whitespace', () => {
      const errors = Category.validate({ name: '   ' });

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(1);
      expect(errors[0]).to.equal('Nome da categoria é obrigatório');
    });

    it('should validate successfully when name has valid text with spaces', () => {
      const errors = Category.validate({ name: 'Tarefas de Casa' });

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });
  });
});
