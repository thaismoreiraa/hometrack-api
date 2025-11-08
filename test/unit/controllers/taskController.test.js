const { expect } = require('chai');
const sinon = require('sinon');
const taskController = require('../../../src/controllers/taskController');
const taskService = require('../../../src/services/taskService');

describe('TaskController - Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      body: {},
      query: {}
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getAll', () => {
    it('should return 200 with all tasks', async () => {
      const tasks = [
        { id: 1, title: 'Task 1' },
        { id: 2, title: 'Task 2' }
      ];

      sinon.stub(taskService, 'getAllTasks').returns(tasks);

      await taskController.getAll(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(tasks)).to.be.true;
    });

    it('should pass filters from query to service', async () => {
      req.query = { categoryId: '1', residentId: '2', status: 'pending' };
      const getAllTasksStub = sinon.stub(taskService, 'getAllTasks').returns([]);

      await taskController.getAll(req, res);

      expect(getAllTasksStub.calledWith({
        categoryId: '1',
        residentId: '2',
        status: 'pending'
      })).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(taskService, 'getAllTasks').throws(error);

      await taskController.getAll(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('getById', () => {
    it('should return 200 with task', async () => {
      req.params.id = '1';
      const task = { id: 1, title: 'Task 1' };

      sinon.stub(taskService, 'getTaskById').returns(task);

      await taskController.getById(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(task)).to.be.true;
    });

    it('should return 404 when task not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Tarefa não encontrada' };

      sinon.stub(taskService, 'getTaskById').throws(error);

      await taskController.getById(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('create', () => {
    it('should return 201 with created task', async () => {
      req.body = {
        title: 'Limpar sala',
        categoryId: 1,
        priority: 'high'
      };
      const newTask = { id: 1, ...req.body };

      sinon.stub(taskService, 'createTask').returns(newTask);

      await taskController.create(req, res);

      expect(res.status.calledWith(201)).to.be.true;
      expect(res.json.calledWith(newTask)).to.be.true;
    });

    it('should return 400 when validation fails', async () => {
      req.body = { title: '', categoryId: 1 };
      const error = { status: 400, message: 'Título da tarefa é obrigatório' };

      sinon.stub(taskService, 'createTask').throws(error);

      await taskController.create(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });

    it('should return 404 when category not found', async () => {
      req.body = { title: 'Task', categoryId: 999 };
      const error = { status: 404, message: 'Categoria não encontrada' };

      sinon.stub(taskService, 'createTask').throws(error);

      await taskController.create(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('update', () => {
    it('should return 200 with updated task', async () => {
      req.params.id = '1';
      req.body = { title: 'New Title' };
      const updated = { id: 1, title: 'New Title' };

      sinon.stub(taskService, 'updateTask').returns(updated);

      await taskController.update(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 404 when task not found', async () => {
      req.params.id = '999';
      req.body = { title: 'New' };
      const error = { status: 404, message: 'Tarefa não encontrada' };

      sinon.stub(taskService, 'updateTask').throws(error);

      await taskController.update(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('delete', () => {
    it('should return 200 with success message', async () => {
      req.params.id = '1';
      const result = { message: 'Tarefa excluída com sucesso' };

      sinon.stub(taskService, 'deleteTask').returns(result);

      await taskController.delete(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(result)).to.be.true;
    });

    it('should return 404 when task not found', async () => {
      req.params.id = '999';
      const error = { status: 404, message: 'Tarefa não encontrada' };

      sinon.stub(taskService, 'deleteTask').throws(error);

      await taskController.delete(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('assign', () => {
    it('should return 200 with assigned task', async () => {
      req.params.id = '1';
      req.body = { residentId: 1 };
      const updated = { id: 1, residentId: 1 };

      sinon.stub(taskService, 'assignTask').returns(updated);

      await taskController.assign(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 404 when task not found', async () => {
      req.params.id = '999';
      req.body = { residentId: 1 };
      const error = { status: 404, message: 'Tarefa não encontrada' };

      sinon.stub(taskService, 'assignTask').throws(error);

      await taskController.assign(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.params.id = '1';
      req.body = { residentId: 999 };
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(taskService, 'assignTask').throws(error);

      await taskController.assign(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });

  describe('updateStatus', () => {
    it('should return 200 with updated task', async () => {
      req.params.id = '1';
      req.body = { status: 'completed' };
      const updated = { id: 1, status: 'completed' };

      sinon.stub(taskService, 'updateStatus').returns(updated);

      await taskController.updateStatus(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(updated)).to.be.true;
    });

    it('should return 400 for invalid status', async () => {
      req.params.id = '1';
      req.body = { status: 'invalid' };
      const error = { status: 400, message: 'Status inválido' };

      sinon.stub(taskService, 'updateStatus').throws(error);

      await taskController.updateStatus(req, res);

      expect(res.status.calledWith(400)).to.be.true;
    });

    it('should return 404 when task not found', async () => {
      req.params.id = '999';
      req.body = { status: 'completed' };
      const error = { status: 404, message: 'Tarefa não encontrada' };

      sinon.stub(taskService, 'updateStatus').throws(error);

      await taskController.updateStatus(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });
  });
});
