class Task {
  constructor(title, description, categoryId, priority, residentId, dueDate) {
    this.title = title;
    this.description = description || '';
    this.categoryId = categoryId;
    this.priority = priority || 'medium'; // low, medium, high
    this.status = 'pending'; // pending, in_progress, completed
    this.residentId = residentId;
    this.dueDate = dueDate;
  }

  static validate(data) {
    const errors = [];

    if (!data.title || data.title.trim().length === 0) {
      errors.push('Título da tarefa é obrigatório');
    }

    if (!data.categoryId) {
      errors.push('Categoria é obrigatória');
    }

    if (data.priority && !['low', 'medium', 'high'].includes(data.priority)) {
      errors.push('Prioridade deve ser: low, medium ou high');
    }

    if (data.status && !['pending', 'in_progress', 'completed'].includes(data.status)) {
      errors.push('Status deve ser: pending, in_progress ou completed');
    }

    return errors;
  }
}

module.exports = Task;
