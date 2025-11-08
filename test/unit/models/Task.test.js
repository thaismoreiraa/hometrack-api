const { expect } = require('chai');
const Task = require('../../../src/models/Task');

describe('Task Model - Unit Tests', () => {
  describe('Constructor', () => {
    it('should create a task with all properties', () => {
      const task = new Task('Limpar sala', 'Limpar e organizar', 1, 'high', 1, '2024-12-31');

      expect(task.title).to.equal('Limpar sala');
      expect(task.description).to.equal('Limpar e organizar');
      expect(task.categoryId).to.equal(1);
      expect(task.priority).to.equal('high');
      expect(task.status).to.equal('pending');
      expect(task.residentId).to.equal(1);
      expect(task.dueDate).to.equal('2024-12-31');
    });

    it('should default description to empty string if not provided', () => {
      const task = new Task('Limpar sala', null, 1, 'high', 1, '2024-12-31');

      expect(task.description).to.equal('');
    });

    it('should default priority to "medium" if not provided', () => {
      const task = new Task('Limpar sala', 'Descrição', 1, null, 1, '2024-12-31');

      expect(task.priority).to.equal('medium');
    });

    it('should always set status to "pending" on creation', () => {
      const task = new Task('Limpar sala', 'Descrição', 1, 'high', 1, '2024-12-31');

      expect(task.status).to.equal('pending');
    });

    it('should allow null residentId', () => {
      const task = new Task('Limpar sala', 'Descrição', 1, 'high', null, '2024-12-31');

      expect(task.residentId).to.be.null;
    });

    it('should allow null dueDate', () => {
      const task = new Task('Limpar sala', 'Descrição', 1, 'high', 1, null);

      expect(task.dueDate).to.be.null;
    });
  });

  describe('validate', () => {
    it('should return empty array for valid task data', () => {
      const data = {
        title: 'Limpar sala',
        categoryId: 1,
        priority: 'medium',
        status: 'pending'
      };

      const errors = Task.validate(data);

      expect(errors).to.be.an('array');
      expect(errors).to.have.lengthOf(0);
    });

    it('should return error when title is missing', () => {
      const data = {
        categoryId: 1
      };

      const errors = Task.validate(data);

      expect(errors).to.include('Título da tarefa é obrigatório');
    });

    it('should return error when title is empty string', () => {
      const data = {
        title: '',
        categoryId: 1
      };

      const errors = Task.validate(data);

      expect(errors).to.include('Título da tarefa é obrigatório');
    });

    it('should return error when title is only whitespace', () => {
      const data = {
        title: '   ',
        categoryId: 1
      };

      const errors = Task.validate(data);

      expect(errors).to.include('Título da tarefa é obrigatório');
    });

    it('should return error when categoryId is missing', () => {
      const data = {
        title: 'Limpar sala'
      };

      const errors = Task.validate(data);

      expect(errors).to.include('Categoria é obrigatória');
    });

    it('should return error when priority is invalid', () => {
      const data = {
        title: 'Limpar sala',
        categoryId: 1,
        priority: 'urgent'
      };

      const errors = Task.validate(data);

      expect(errors).to.include('Prioridade deve ser: low, medium ou high');
    });

    it('should accept valid priority values', () => {
      const priorities = ['low', 'medium', 'high'];

      priorities.forEach(priority => {
        const data = {
          title: 'Limpar sala',
          categoryId: 1,
          priority
        };

        const errors = Task.validate(data);
        expect(errors).to.have.lengthOf(0);
      });
    });

    it('should return error when status is invalid', () => {
      const data = {
        title: 'Limpar sala',
        categoryId: 1,
        status: 'done'
      };

      const errors = Task.validate(data);

      expect(errors).to.include('Status deve ser: pending, in_progress ou completed');
    });

    it('should accept valid status values', () => {
      const statuses = ['pending', 'in_progress', 'completed'];

      statuses.forEach(status => {
        const data = {
          title: 'Limpar sala',
          categoryId: 1,
          status
        };

        const errors = Task.validate(data);
        expect(errors).to.have.lengthOf(0);
      });
    });

    it('should allow missing priority and status', () => {
      const data = {
        title: 'Limpar sala',
        categoryId: 1
      };

      const errors = Task.validate(data);

      expect(errors).to.have.lengthOf(0);
    });

    it('should return multiple errors when multiple fields are invalid', () => {
      const data = {
        title: '',
        priority: 'invalid',
        status: 'invalid'
      };

      const errors = Task.validate(data);

      expect(errors).to.have.length.greaterThan(1);
    });
  });
});
