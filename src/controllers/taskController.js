const taskService = require('../services/taskService');

class TaskController {
  async getAll(req, res) {
    try {
      const { categoryId, residentId, status } = req.query;
      const tasks = taskService.getAllTasks({ categoryId, residentId, status });
      res.status(200).json(tasks);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar tarefas' });
    }
  }

  async getById(req, res) {
    try {
      const task = taskService.getTaskById(req.params.id);
      res.status(200).json(task);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar tarefa' });
    }
  }

  async create(req, res) {
    try {
      const task = taskService.createTask(req.body);
      res.status(201).json(task);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao criar tarefa' });
    }
  }

  async update(req, res) {
    try {
      const task = taskService.updateTask(req.params.id, req.body);
      res.status(200).json(task);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar tarefa' });
    }
  }

  async delete(req, res) {
    try {
      const result = taskService.deleteTask(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao excluir tarefa' });
    }
  }

  async assign(req, res) {
    try {
      const { residentId } = req.body;
      const task = taskService.assignTask(req.params.id, residentId);
      res.status(200).json(task);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atribuir tarefa' });
    }
  }

  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const task = taskService.updateStatus(req.params.id, status);
      res.status(200).json(task);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar status' });
    }
  }

  /**
   * @swagger
   * /api/tasks/{id}/auto-assign:
   *   post:
   *     summary: Auto-atribuir próximo responsável em rotação
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID da tarefa
   *     responses:
   *       200:
   *         description: Tarefa atribuída com sucesso
   *       404:
   *         description: Tarefa não encontrada
   */
  async autoAssign(req, res) {
    try {
      const result = taskService.autoAssignNextResponsible(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao auto-atribuir tarefa' });
    }
  }
}

module.exports = new TaskController();
