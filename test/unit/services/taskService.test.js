const { expect } = require('chai');
const sinon = require('sinon');
const taskService = require('../../../src/services/taskService');
const db = require('../../../src/config/database');

describe('TaskService - Unit Tests', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('getAllTasks', () => {
    it('should return all tasks without filters', () => {
      const tasks = [
        { id: 1, title: 'Task 1' },
        { id: 2, title: 'Task 2' }
      ];

      sinon.stub(db, 'getAllTasks').returns(tasks);

      const result = taskService.getAllTasks();

      expect(result).to.deep.equal(tasks);
    });

    it('should return tasks with filters', () => {
      const tasks = [{ id: 1, title: 'Task 1', categoryId: 1 }];
      const getAllTasksStub = sinon.stub(db, 'getAllTasks').returns(tasks);

      const result = taskService.getAllTasks({ categoryId: 1 });

      expect(getAllTasksStub.calledWith({ categoryId: 1 })).to.be.true;
      expect(result).to.deep.equal(tasks);
    });
  });

  describe('getTaskById', () => {
    it('should return task when found', () => {
      const task = { id: 1, title: 'Task 1' };
      sinon.stub(db, 'getTaskById').returns(task);

      const result = taskService.getTaskById(1);

      expect(result).to.deep.equal(task);
    });

    it('should throw error when task not found', () => {
      sinon.stub(db, 'getTaskById').returns(null);

      try {
        taskService.getTaskById(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Tarefa não encontrada');
      }
    });
  });

  describe('createTask', () => {
    it('should create task successfully', () => {
      const taskData = {
        title: 'Limpar sala',
        description: 'Descrição',
        categoryId: 1,
        priority: 'high',
        residentId: 1,
        dueDate: '2024-12-31'
      };
      const category = { id: 1, name: 'Limpeza' };
      const resident = { id: 1, name: 'João' };
      const newTask = { id: 1, ...taskData };

      sinon.stub(db, 'getCategoryById').returns(category);
      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'createTask').returns(newTask);

      const result = taskService.createTask(taskData);

      expect(result).to.deep.equal(newTask);
    });

    it('should throw error when title is missing', () => {
      try {
        taskService.createTask({
          categoryId: 1,
          priority: 'high'
        });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Título da tarefa é obrigatório');
      }
    });

    it('should throw error when category not found', () => {
      const taskData = {
        title: 'Limpar sala',
        categoryId: 999
      };

      sinon.stub(db, 'getCategoryById').returns(null);

      try {
        taskService.createTask(taskData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Categoria não encontrada');
      }
    });

    it('should throw error when resident not found', () => {
      const taskData = {
        title: 'Limpar sala',
        categoryId: 1,
        residentId: 999
      };
      const category = { id: 1, name: 'Limpeza' };

      sinon.stub(db, 'getCategoryById').returns(category);
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        taskService.createTask(taskData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });

    it('should create task without resident', () => {
      const taskData = {
        title: 'Limpar sala',
        categoryId: 1
      };
      const category = { id: 1, name: 'Limpeza' };
      const newTask = { id: 1, ...taskData };

      sinon.stub(db, 'getCategoryById').returns(category);
      sinon.stub(db, 'createTask').returns(newTask);

      const result = taskService.createTask(taskData);

      expect(result).to.deep.equal(newTask);
    });
  });

  describe('updateTask', () => {
    it('should update task successfully', () => {
      const existingTask = {
        id: 1,
        title: 'Old Title',
        categoryId: 1
      };
      const updatedTask = { ...existingTask, title: 'New Title' };

      sinon.stub(db, 'getTaskById').returns(existingTask);
      sinon.stub(db, 'updateTask').returns(updatedTask);

      const result = taskService.updateTask(1, { title: 'New Title' });

      expect(result.title).to.equal('New Title');
    });

    it('should throw error when task not found', () => {
      sinon.stub(db, 'getTaskById').returns(null);

      try {
        taskService.updateTask(999, { title: 'New' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Tarefa não encontrada');
      }
    });

    it('should throw error when validation fails', () => {
      const existingTask = {
        id: 1,
        title: 'Task',
        categoryId: 1
      };

      sinon.stub(db, 'getTaskById').returns(existingTask);

      try {
        taskService.updateTask(1, { title: '' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
      }
    });

    it('should verify category when updating categoryId', () => {
      const existingTask = {
        id: 1,
        title: 'Task',
        categoryId: 1
      };
      const category = { id: 2, name: 'Nova Categoria' };

      sinon.stub(db, 'getTaskById').returns(existingTask);
      sinon.stub(db, 'getCategoryById').returns(category);
      sinon.stub(db, 'updateTask').returns({ ...existingTask, categoryId: 2 });

      const result = taskService.updateTask(1, { categoryId: 2 });

      expect(result.categoryId).to.equal(2);
    });

    it('should throw error when new category not found', () => {
      const existingTask = {
        id: 1,
        title: 'Task',
        categoryId: 1
      };

      sinon.stub(db, 'getTaskById').returns(existingTask);
      sinon.stub(db, 'getCategoryById').returns(null);

      try {
        taskService.updateTask(1, { categoryId: 999 });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Categoria não encontrada');
      }
    });

    it('should verify resident when updating residentId', () => {
      const existingTask = {
        id: 1,
        title: 'Task',
        categoryId: 1
      };
      const resident = { id: 1, name: 'João' };

      sinon.stub(db, 'getTaskById').returns(existingTask);
      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'updateTask').returns({ ...existingTask, residentId: 1 });

      const result = taskService.updateTask(1, { residentId: 1 });

      expect(result.residentId).to.equal(1);
    });

    it('should throw error when new resident not found', () => {
      const existingTask = {
        id: 1,
        title: 'Task',
        categoryId: 1
      };

      sinon.stub(db, 'getTaskById').returns(existingTask);
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        taskService.updateTask(1, { residentId: 999 });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('deleteTask', () => {
    it('should delete task successfully', () => {
      const task = { id: 1, title: 'Task' };

      sinon.stub(db, 'getTaskById').returns(task);
      sinon.stub(db, 'deleteTask').returns(true);

      const result = taskService.deleteTask(1);

      expect(result).to.have.property('message', 'Tarefa excluída com sucesso');
    });

    it('should throw error when task not found', () => {
      sinon.stub(db, 'getTaskById').returns(null);

      try {
        taskService.deleteTask(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
      }
    });
  });

  describe('assignTask', () => {
    it('should assign task to resident', () => {
      const task = { id: 1, title: 'Task' };
      const resident = { id: 1, name: 'João' };
      const updated = { ...task, residentId: 1 };

      sinon.stub(db, 'getTaskById').returns(task);
      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'updateTask').returns(updated);

      const result = taskService.assignTask(1, 1);

      expect(result.residentId).to.equal(1);
    });

    it('should throw error when task not found', () => {
      sinon.stub(db, 'getTaskById').returns(null);

      try {
        taskService.assignTask(999, 1);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Tarefa não encontrada');
      }
    });

    it('should throw error when resident not found', () => {
      const task = { id: 1, title: 'Task' };
      sinon.stub(db, 'getTaskById').returns(task);
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        taskService.assignTask(1, 999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('updateStatus', () => {
    it('should update task status successfully', () => {
      const task = { id: 1, title: 'Task', status: 'pending' };
      const updated = { ...task, status: 'completed' };

      sinon.stub(db, 'getTaskById').returns(task);
      sinon.stub(db, 'updateTask').returns(updated);

      const result = taskService.updateStatus(1, 'completed');

      expect(result.status).to.equal('completed');
    });

    it('should throw error for invalid status', () => {
      try {
        taskService.updateStatus(1, 'invalid');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(400);
        expect(error.message).to.include('Status inválido');
      }
    });

    it('should accept all valid statuses', () => {
      const task = { id: 1, title: 'Task', status: 'pending' };
      const statuses = ['pending', 'in_progress', 'completed'];

      statuses.forEach(status => {
        sinon.restore();
        sinon.stub(db, 'getTaskById').returns(task);
        sinon.stub(db, 'updateTask').returns({ ...task, status });

        const result = taskService.updateStatus(1, status);
        expect(result.status).to.equal(status);
      });
    });

    it('should throw error when task not found', () => {
      sinon.stub(db, 'getTaskById').returns(null);

      try {
        taskService.updateStatus(999, 'completed');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Tarefa não encontrada');
      }
    });
  });
});
