const Notification = require('../models/Notification');
const db = require('../config/database');

class NotificationService {
  async getNotificationsByResident(residentId) {
    // Verificar se morador existe
    const resident = db.getResidentById(residentId);
    if (!resident) {
      throw new Error('Morador não encontrado');
    }

    const notifications = Notification.findByResident(residentId);

    // Ordenar por data (mais recentes primeiro)
    return notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async getUnreadNotifications(residentId) {
    const resident = db.getResidentById(residentId);
    if (!resident) {
      throw new Error('Morador não encontrado');
    }

    const notifications = Notification.findUnreadByResident(residentId);
    return notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async getUnreadCount(residentId) {
    const unread = await this.getUnreadNotifications(residentId);
    return unread.length;
  }

  async markAsRead(notificationId, residentId) {
    const notification = Notification.findById(notificationId);

    if (!notification) {
      throw new Error('Notificação não encontrada');
    }

    // Verificar se a notificação pertence ao morador
    if (notification.residentId !== residentId) {
      throw new Error('Você não tem permissão para marcar esta notificação');
    }

    return Notification.markAsRead(notificationId);
  }

  async markAllAsRead(residentId) {
    const resident = db.getResidentById(residentId);
    if (!resident) {
      throw new Error('Morador não encontrado');
    }

    return Notification.markAllAsRead(residentId);
  }

  async deleteNotification(notificationId, residentId) {
    const notification = Notification.findById(notificationId);

    if (!notification) {
      throw new Error('Notificação não encontrada');
    }

    // Verificar se a notificação pertence ao morador
    if (notification.residentId !== residentId) {
      throw new Error('Você não tem permissão para excluir esta notificação');
    }

    return Notification.delete(notificationId);
  }

  // Criar notificação quando tarefa é atribuída
  async notifyTaskAssigned(task, residentId) {
    const resident = db.getResidentById(residentId);
    if (!resident) {
      throw new Error('Morador não encontrado');
    }

    return Notification.createTaskAssignedNotification(task, resident);
  }

  // Criar notificação quando produto precisa reabastecimento
  async notifyRestockNeeded(product, residentId) {
    const resident = db.getResidentById(residentId);
    if (!resident) {
      throw new Error('Morador não encontrado');
    }

    return Notification.createRestockNeededNotification(product, resident);
  }

  // Verificar tarefas próximas ao vencimento e criar notificações
  async checkTasksDueSoon() {
    const tasks = db.getAllTasks();
    const now = new Date();
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const notifications = [];

    for (const task of tasks) {
      if (task.dueDate && task.status !== 'completed' && task.residentId) {
        const dueDate = new Date(task.dueDate);

        // Se vence nas próximas 24 horas
        if (dueDate > now && dueDate <= oneDayFromNow) {
          const resident = db.getResidentById(task.residentId);
          if (resident) {
            const notification = Notification.createTaskDueSoonNotification(task, resident);
            notifications.push(notification);
          }
        }

        // Se já está atrasada
        if (dueDate < now) {
          const resident = db.getResidentById(task.residentId);
          if (resident) {
            const notification = Notification.createTaskOverdueNotification(task, resident);
            notifications.push(notification);
          }
        }
      }
    }

    return notifications;
  }
}

module.exports = new NotificationService();
