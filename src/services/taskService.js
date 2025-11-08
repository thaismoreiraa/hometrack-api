const db = require('../config/database');
const Task = require('../models/Task');
const notificationService = require('./notificationService');

class TaskService {
  getAllTasks(filters) {
    return db.getAllTasks(filters);
  }

  getTaskById(id) {
    const task = db.getTaskById(parseInt(id));
    if (!task) {
      throw { status: 404, message: 'Tarefa não encontrada' };
    }
    return task;
  }

  createTask(taskData) {
    const errors = Task.validate(taskData);
    if (errors.length > 0) {
      throw { status: 400, message: errors.join(', ') };
    }

    // Verify category exists
    const category = db.getCategoryById(parseInt(taskData.categoryId));
    if (!category) {
      throw { status: 404, message: 'Categoria não encontrada' };
    }

    // Verify resident exists if assigned
    if (taskData.residentId) {
      const resident = db.getResidentById(parseInt(taskData.residentId));
      if (!resident) {
        throw { status: 404, message: 'Morador não encontrado' };
      }
    }

    const task = new Task(
      taskData.title,
      taskData.description,
      parseInt(taskData.categoryId),
      taskData.priority,
      taskData.residentId ? parseInt(taskData.residentId) : null,
      taskData.dueDate
    );

    const createdTask = db.createTask(task);

    // Send notification if task is assigned to a resident
    if (createdTask.residentId) {
      notificationService.notifyTaskAssigned(createdTask, createdTask.residentId);
    }

    return createdTask;
  }

  updateTask(id, updates) {
    const task = db.getTaskById(parseInt(id));
    if (!task) {
      throw { status: 404, message: 'Tarefa não encontrada' };
    }

    // Validate updates
    const updatedData = { ...task, ...updates };
    const errors = Task.validate(updatedData);
    if (errors.length > 0) {
      throw { status: 400, message: errors.join(', ') };
    }

    // Verify category if being updated
    if (updates.categoryId) {
      const category = db.getCategoryById(parseInt(updates.categoryId));
      if (!category) {
        throw { status: 404, message: 'Categoria não encontrada' };
      }
      updates.categoryId = parseInt(updates.categoryId);
    }

    // Verify resident if being updated
    if (updates.residentId) {
      const resident = db.getResidentById(parseInt(updates.residentId));
      if (!resident) {
        throw { status: 404, message: 'Morador não encontrado' };
      }
      updates.residentId = parseInt(updates.residentId);
    }

    return db.updateTask(parseInt(id), updates);
  }

  deleteTask(id) {
    const task = db.getTaskById(parseInt(id));
    if (!task) {
      throw { status: 404, message: 'Tarefa não encontrada' };
    }

    db.deleteTask(parseInt(id));
    return { message: 'Tarefa excluída com sucesso' };
  }

  assignTask(id, residentId) {
    const task = db.getTaskById(parseInt(id));
    if (!task) {
      throw { status: 404, message: 'Tarefa não encontrada' };
    }

    const resident = db.getResidentById(parseInt(residentId));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }

    const updatedTask = db.updateTask(parseInt(id), { residentId: parseInt(residentId) });

    // Criar notificação para o morador
    try {
      notificationService.notifyTaskAssigned(updatedTask, parseInt(residentId));
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
    }

    return updatedTask;
  }

  updateStatus(id, status) {
    const validStatuses = ['pending', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      throw { status: 400, message: 'Status inválido. Use: pending, in_progress ou completed' };
    }

    const task = db.getTaskById(parseInt(id));
    if (!task) {
      throw { status: 404, message: 'Tarefa não encontrada' };
    }

    return db.updateTask(parseInt(id), { status });
  }

  // Auto-atribuir próximo responsável para tarefa (rotação automática)
  autoAssignNextResponsible(taskId) {
    const task = db.getTaskById(parseInt(taskId));
    if (!task) {
      throw { status: 404, message: 'Tarefa não encontrada' };
    }

    const residents = db.getAllResidents();
    if (residents.length === 0) {
      throw { status: 400, message: 'Não há moradores cadastrados' };
    }

    // Buscar tarefas completadas desta mesma tarefa (por título ou categoria)
    const allTasks = db.getAllTasks({ categoryId: task.categoryId });
    const completedTasks = allTasks.filter(t => t.status === 'completed' && t.residentId);

    let nextResponsible;

    if (completedTasks.length === 0) {
      // Primeira vez: atribuir ao primeiro morador
      nextResponsible = residents[0];
    } else {
      // Pegar último responsável
      const lastTask = completedTasks[completedTasks.length - 1];
      const lastResidentIndex = residents.findIndex(r => r.id === lastTask.residentId);

      // Atribuir ao próximo morador (rotação)
      const nextIndex = (lastResidentIndex + 1) % residents.length;
      nextResponsible = residents[nextIndex];
    }

    // Atualizar tarefa com próximo responsável
    const updatedTask = db.updateTask(parseInt(taskId), {
      residentId: nextResponsible.id
    });

    // Criar notificação para o morador
    try {
      notificationService.notifyTaskAssigned(updatedTask, nextResponsible.id);
    } catch (error) {
      console.error('Erro ao criar notificação de tarefa:', error);
    }

    return {
      task: updatedTask,
      assignedTo: {
        id: nextResponsible.id,
        name: nextResponsible.name,
        email: nextResponsible.email
      }
    };
  }
}

module.exports = new TaskService();
