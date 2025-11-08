const db = require('../config/database');

class Notification {
  constructor(data) {
    this.id = data.id;
    this.residentId = data.residentId;
    this.type = data.type; // 'task_assigned', 'restock_needed', 'task_due_soon', 'task_overdue'
    this.title = data.title;
    this.message = data.message;
    this.relatedId = data.relatedId; // ID da tarefa ou produto relacionado
    this.read = data.read || false;
    this.createdAt = data.createdAt || new Date();
  }

  static findAll() {
    return db.notifications || [];
  }

  static findByResident(residentId) {
    const notifications = db.notifications || [];
    return notifications.filter(n => n.residentId === residentId);
  }

  static findUnreadByResident(residentId) {
    const notifications = db.notifications || [];
    return notifications.filter(n => n.residentId === residentId && !n.read);
  }

  static findById(id) {
    const notifications = db.notifications || [];
    return notifications.find(n => n.id === id);
  }

  static create(data) {
    if (!db.notifications) {
      db.notifications = [];
    }

    if (!db.nextId.notifications) {
      db.nextId.notifications = 1;
    }

    const notification = new Notification({
      ...data,
      id: db.nextId.notifications
    });

    db.nextId.notifications++;

    db.notifications.push(notification);
    return notification;
  }

  static markAsRead(id) {
    const notification = this.findById(id);
    if (notification) {
      notification.read = true;
      return notification;
    }
    return null;
  }

  static markAllAsRead(residentId) {
    const notifications = this.findByResident(residentId);
    notifications.forEach(n => n.read = true);
    return notifications;
  }

  static delete(id) {
    if (!db.notifications) return false;
    const index = db.notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      db.notifications.splice(index, 1);
      return true;
    }
    return false;
  }

  static deleteByResident(residentId) {
    if (!db.notifications) return 0;
    const initialLength = db.notifications.length;
    db.notifications = db.notifications.filter(n => n.residentId !== residentId);
    return initialLength - db.notifications.length;
  }

  // Criar notificação de tarefa atribuída
  static createTaskAssignedNotification(task, resident) {
    return this.create({
      residentId: resident.id,
      type: 'task_assigned',
      title: 'Nova tarefa atribuída',
      message: `Você foi designado para a tarefa: ${task.title}`,
      relatedId: task.id
    });
  }

  // Criar notificação de reabastecimento necessário
  static createRestockNeededNotification(product, resident) {
    return this.create({
      residentId: resident.id,
      type: 'restock_needed',
      title: 'Reabastecimento necessário',
      message: `É sua vez de comprar: ${product.name}. Estoque atual: ${product.currentQuantity}`,
      relatedId: product.id
    });
  }

  // Criar notificação de tarefa próxima ao vencimento
  static createTaskDueSoonNotification(task, resident) {
    return this.create({
      residentId: resident.id,
      type: 'task_due_soon',
      title: 'Tarefa vencendo em breve',
      message: `A tarefa "${task.title}" vence em breve!`,
      relatedId: task.id
    });
  }

  // Criar notificação de tarefa atrasada
  static createTaskOverdueNotification(task, resident) {
    return this.create({
      residentId: resident.id,
      type: 'task_overdue',
      title: 'Tarefa atrasada',
      message: `A tarefa "${task.title}" está atrasada!`,
      relatedId: task.id
    });
  }
}

module.exports = Notification;
