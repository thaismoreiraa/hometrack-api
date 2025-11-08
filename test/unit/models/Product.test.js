const { expect } = require('chai');
const Product = require('../../../src/models/Product');

describe('Product Model - Unit Tests', () => {
  describe('Constructor', () => {
    it('should create a product with all properties', () => {
      const product = new Product('Detergente', 'Limpeza', 2, 5, 'un');

      expect(product.name).to.equal('Detergente');
      expect(product.category).to.equal('Limpeza');
      expect(product.minimumQuantity).to.equal(2);
      expect(product.currentQuantity).to.equal(5);
      expect(product.unit).to.equal('un');
      expect(product.nextResponsibleId).to.be.null;
    });

    it('should default unit to "un" if not provided', () => {
      const product = new Product('Detergente', 'Limpeza', 2, 5);

      expect(product.unit).to.equal('un');
    });

    it('should default unit to "un" if null provided', () => {
      const product = new Product('Detergente', 'Limpeza', 2, 5, null);

      expect(product.unit).to.equal('un');
    });

    it('should accept different unit types', () => {
      const product1 = new Product('Arroz', 'Alimentação', 1, 3, 'kg');
      const product2 = new Product('Leite', 'Alimentação', 2, 4, 'L');

      expect(product1.unit).to.equal('kg');
      expect(product2.unit).to.equal('L');
    });
  });

  describe('validate', () => {
    it('should return empty array for valid product data', () => {
      const data = {
        name: 'Detergente',
        minimumQuantity: 2,
        currentQuantity: 5
      };

      const errors = Product.validate(data);

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });

    it('should return error when name is missing', () => {
      const data = {
        minimumQuantity: 2,
        currentQuantity: 5
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Nome do produto é obrigatório');
    });

    it('should return error when name is empty string', () => {
      const data = {
        name: '',
        minimumQuantity: 2,
        currentQuantity: 5
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Nome do produto é obrigatório');
    });

    it('should return error when name is only whitespace', () => {
      const data = {
        name: '   ',
        minimumQuantity: 2,
        currentQuantity: 5
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Nome do produto é obrigatório');
    });

    it('should return error when minimumQuantity is undefined', () => {
      const data = {
        name: 'Detergente',
        currentQuantity: 5
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Quantidade mínima deve ser maior ou igual a zero');
    });

    it('should return error when minimumQuantity is negative', () => {
      const data = {
        name: 'Detergente',
        minimumQuantity: -1,
        currentQuantity: 5
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Quantidade mínima deve ser maior ou igual a zero');
    });

    it('should return error when currentQuantity is undefined', () => {
      const data = {
        name: 'Detergente',
        minimumQuantity: 2
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Quantidade atual deve ser maior ou igual a zero');
    });

    it('should return error when currentQuantity is negative', () => {
      const data = {
        name: 'Detergente',
        minimumQuantity: 2,
        currentQuantity: -1
      };

      const errors = Product.validate(data);

      expect(errors).to.include('Quantidade atual deve ser maior ou igual a zero');
    });

    it('should accept zero as valid quantity', () => {
      const data = {
        name: 'Detergente',
        minimumQuantity: 0,
        currentQuantity: 0
      };

      const errors = Product.validate(data);

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });

    it('should return multiple errors when multiple fields are invalid', () => {
      const data = {
        name: '',
        minimumQuantity: -1,
        currentQuantity: -1
      };

      const errors = Product.validate(data);

      expect(errors).to.have.lengthOf(3);
    });
  });

  describe('isLowStock', () => {
    it('should return true when current quantity is less than minimum', () => {
      const product = new Product('Detergente', 'Limpeza', 5, 3, 'un');

      expect(product.isLowStock()).to.be.true;
    });

    it('should return true when current quantity equals minimum', () => {
      const product = new Product('Detergente', 'Limpeza', 5, 5, 'un');

      expect(product.isLowStock()).to.be.true;
    });

    it('should return false when current quantity is greater than minimum', () => {
      const product = new Product('Detergente', 'Limpeza', 5, 10, 'un');

      expect(product.isLowStock()).to.be.false;
    });

    it('should handle zero quantities correctly', () => {
      const product1 = new Product('Detergente', 'Limpeza', 0, 0, 'un');
      const product2 = new Product('Detergente', 'Limpeza', 0, 1, 'un');

      expect(product1.isLowStock()).to.be.true;
      expect(product2.isLowStock()).to.be.false;
    });
  });
});
