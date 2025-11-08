const { expect } = require('chai');
const sinon = require('sinon');
const categoryService = require('../../../src/services/categoryService');
const db = require('../../../src/config/database');
const Category = require('../../../src/models/Category');

describe('CategoryService - Unit Tests', () => {
  let dbStub;

  afterEach(() => {
    sinon.restore();
  });

  describe('getAllCategories', () => {
    it('should return all categories', () => {
      const categories = [
        { id: 1, name: 'Limpeza', description: 'Tarefas de limpeza' },
        { id: 2, name: 'Cozinha', description: 'Tarefas de cozinha' }
      ];

      dbStub = sinon.stub(db, 'getAllCategories').returns(categories);

      const result = categoryService.getAllCategories();

      expect(result).to.deep.equal(categories);
      expect(dbStub.calledOnce).to.be.true;
    });

    it('should return empty array when no categories exist', () => {
      dbStub = sinon.stub(db, 'getAllCategories').returns([]);

      const result = categoryService.getAllCategories();

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });
  });

  describe('getCategoryById', () => {
    it('should return category when found', () => {
      const category = { id: 1, name: 'Limpeza', description: 'Tarefas de limpeza' };
      dbStub = sinon.stub(db, 'getCategoryById').returns(category);

      const result = categoryService.getCategoryById(1);

      expect(result).to.deep.equal(category);
      expect(dbStub.calledWith(1)).to.be.true;
    });

    it('should throw error when category not found', () => {
      dbStub = sinon.stub(db, 'getCategoryById').returns(null);

      try {
        categoryService.getCategoryById(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Categoria não encontrada');
      }
    });

    it('should parse string id to integer', () => {
      const category = { id: 1, name: 'Limpeza' };
      dbStub = sinon.stub(db, 'getCategoryById').returns(category);

      categoryService.getCategoryById('1');

      expect(dbStub.calledWith(1)).to.be.true;
    });
  });

  describe('createCategory', () => {
    it('should create category successfully', () => {
      const newCategory = { id: 1, name: 'Limpeza', description: 'Tarefas de limpeza' };
      dbStub = sinon.stub(db, 'createCategory').returns(newCategory);

      const result = categoryService.createCategory('Limpeza', 'Tarefas de limpeza');

      expect(result).to.deep.equal(newCategory);
      expect(dbStub.calledOnce).to.be.true;
    });

    it('should throw error when name is missing', () => {
      try {
        categoryService.createCategory('', 'Descrição');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Nome da categoria é obrigatório');
      }
    });

    it('should throw error when name is only whitespace', () => {
      try {
        categoryService.createCategory('   ', 'Descrição');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Nome da categoria é obrigatório');
      }
    });

    it('should create category without description', () => {
      const newCategory = { id: 1, name: 'Limpeza', description: '' };
      dbStub = sinon.stub(db, 'createCategory').returns(newCategory);

      const result = categoryService.createCategory('Limpeza');

      expect(result).to.deep.equal(newCategory);
    });
  });

  describe('updateCategory', () => {
    it('should update category successfully', () => {
      const existingCategory = { id: 1, name: 'Limpeza', description: 'Old' };
      const updatedCategory = { id: 1, name: 'Limpeza Geral', description: 'New' };

      sinon.stub(db, 'getCategoryById').returns(existingCategory);
      sinon.stub(db, 'updateCategory').returns(updatedCategory);

      const result = categoryService.updateCategory(1, {
        name: 'Limpeza Geral',
        description: 'New'
      });

      expect(result).to.deep.equal(updatedCategory);
    });

    it('should throw error when category not found', () => {
      sinon.stub(db, 'getCategoryById').returns(null);

      try {
        categoryService.updateCategory(999, { name: 'Nova' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Categoria não encontrada');
      }
    });

    it('should throw error when updating with invalid name', () => {
      const existingCategory = { id: 1, name: 'Limpeza' };
      sinon.stub(db, 'getCategoryById').returns(existingCategory);

      try {
        categoryService.updateCategory(1, { name: '' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Nome da categoria é obrigatório');
      }
    });

    it('should allow updating only description', () => {
      const existingCategory = { id: 1, name: 'Limpeza', description: 'Old' };
      const updatedCategory = { id: 1, name: 'Limpeza', description: 'New' };

      sinon.stub(db, 'getCategoryById').returns(existingCategory);
      sinon.stub(db, 'updateCategory').returns(updatedCategory);

      const result = categoryService.updateCategory(1, { description: 'New' });

      expect(result.description).to.equal('New');
    });
  });

  describe('deleteCategory', () => {
    it('should delete category successfully when no tasks associated', () => {
      const category = { id: 1, name: 'Limpeza' };

      sinon.stub(db, 'getCategoryById').returns(category);
      sinon.stub(db, 'getAllTasks').returns([]);
      sinon.stub(db, 'deleteCategory').returns(true);

      const result = categoryService.deleteCategory(1);

      expect(result).to.have.property('message', 'Categoria excluída com sucesso');
    });

    it('should throw error when category not found', () => {
      sinon.stub(db, 'getCategoryById').returns(null);

      try {
        categoryService.deleteCategory(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Categoria não encontrada');
      }
    });

    it('should throw error when category has associated tasks', () => {
      const category = { id: 1, name: 'Limpeza' };
      const tasks = [
        { id: 1, categoryId: 1, title: 'Task 1' }
      ];

      sinon.stub(db, 'getCategoryById').returns(category);
      sinon.stub(db, 'getAllTasks').returns(tasks);

      try {
        categoryService.deleteCategory(1);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.equal('Não é possível excluir categoria com tarefas associadas');
      }
    });

    it('should check tasks for correct categoryId', () => {
      const category = { id: 1, name: 'Limpeza' };

      sinon.stub(db, 'getCategoryById').returns(category);
      const getAllTasksStub = sinon.stub(db, 'getAllTasks').returns([]);
      sinon.stub(db, 'deleteCategory').returns(true);

      categoryService.deleteCategory(1);

      expect(getAllTasksStub.calledWith({ categoryId: 1 })).to.be.true;
    });
  });
});
