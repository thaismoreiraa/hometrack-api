const { expect } = require('chai');
const sinon = require('sinon');
const notificationService = require('../../../src/services/notificationService');
const Notification = require('../../../src/models/Notification');
const db = require('../../../src/config/database');

describe('NotificationService - Unit Tests', () => {
  beforeEach(() => {
    // Reset database state
    db.residents = [
      { id: 1, name: 'João Silva', email: 'joao@test.com' },
      { id: 2, name: 'Maria Santos', email: 'maria@test.com' }
    ];
    db.notifications = [];
    db.tasks = [];
    db.nextId = { notifications: 1 };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getNotificationsByResident', () => {
    it('should return all notifications for a resident sorted by date', async () => {
      const notifications = [
        { id: 1, residentId: 1, title: 'Old', createdAt: new Date('2025-01-01') },
        { id: 2, residentId: 1, title: 'New', createdAt: new Date('2025-01-02') }
      ];

      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'findByResident').returns(notifications);

      const result = await notificationService.getNotificationsByResident(1);

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(2);
      expect(result[0].title).to.equal('New'); // Mais recente primeiro
      expect(result[1].title).to.equal('Old');
    });

    it('should throw error when resident not found', async () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        await notificationService.getNotificationsByResident(999);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Morador não encontrado');
      }
    });

    it('should return empty array when resident has no notifications', async () => {
      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'findByResident').returns([]);

      const result = await notificationService.getNotificationsByResident(1);

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(0);
    });
  });

  describe('getUnreadNotifications', () => {
    it('should return only unread notifications sorted by date', async () => {
      const notifications = [
        { id: 1, residentId: 1, title: 'Unread Old', read: false, createdAt: new Date('2025-01-01') },
        { id: 2, residentId: 1, title: 'Unread New', read: false, createdAt: new Date('2025-01-02') }
      ];

      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'findUnreadByResident').returns(notifications);

      const result = await notificationService.getUnreadNotifications(1);

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(2);
      expect(result[0].title).to.equal('Unread New');
      expect(result[0].read).to.be.false;
    });

    it('should throw error when resident not found', async () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        await notificationService.getUnreadNotifications(999);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('getUnreadCount', () => {
    it('should return count of unread notifications', async () => {
      const unreadNotifications = [
        { id: 1, read: false },
        { id: 2, read: false },
        { id: 3, read: false }
      ];

      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'findUnreadByResident').returns(unreadNotifications);

      const count = await notificationService.getUnreadCount(1);

      expect(count).to.equal(3);
    });

    it('should return 0 when no unread notifications', async () => {
      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'findUnreadByResident').returns([]);

      const count = await notificationService.getUnreadCount(1);

      expect(count).to.equal(0);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const notification = { id: 1, residentId: 1, read: false };
      const updatedNotification = { id: 1, residentId: 1, read: true };

      sinon.stub(Notification, 'findById').returns(notification);
      sinon.stub(Notification, 'markAsRead').returns(updatedNotification);

      const result = await notificationService.markAsRead(1, 1);

      expect(result.read).to.be.true;
      expect(Notification.markAsRead.calledWith(1)).to.be.true;
    });

    it('should throw error when notification not found', async () => {
      sinon.stub(Notification, 'findById').returns(null);

      try {
        await notificationService.markAsRead(999, 1);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Notificação não encontrada');
      }
    });

    it('should throw error when resident does not own notification', async () => {
      const notification = { id: 1, residentId: 2, read: false };
      sinon.stub(Notification, 'findById').returns(notification);

      try {
        await notificationService.markAsRead(1, 1);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Você não tem permissão para marcar esta notificação');
      }
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read for resident', async () => {
      const notifications = [
        { id: 1, residentId: 1, read: true },
        { id: 2, residentId: 1, read: true }
      ];

      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'markAllAsRead').returns(notifications);

      const result = await notificationService.markAllAsRead(1);

      expect(result).to.have.lengthOf(2);
      expect(result.every(n => n.read)).to.be.true;
    });

    it('should throw error when resident not found', async () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        await notificationService.markAllAsRead(999);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('deleteNotification', () => {
    it('should delete notification successfully', async () => {
      const notification = { id: 1, residentId: 1 };

      sinon.stub(Notification, 'findById').returns(notification);
      sinon.stub(Notification, 'delete').returns(true);

      const result = await notificationService.deleteNotification(1, 1);

      expect(result).to.be.true;
      expect(Notification.delete.calledWith(1)).to.be.true;
    });

    it('should throw error when notification not found', async () => {
      sinon.stub(Notification, 'findById').returns(null);

      try {
        await notificationService.deleteNotification(999, 1);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Notificação não encontrada');
      }
    });

    it('should throw error when resident does not own notification', async () => {
      const notification = { id: 1, residentId: 2 };
      sinon.stub(Notification, 'findById').returns(notification);

      try {
        await notificationService.deleteNotification(1, 1);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Você não tem permissão para excluir esta notificação');
      }
    });
  });

  describe('notifyTaskAssigned', () => {
    it('should create task assigned notification', async () => {
      const task = { id: 1, title: 'Limpar sala' };
      const notification = {
        id: 1,
        residentId: 1,
        type: 'task_assigned',
        title: 'Nova tarefa atribuída'
      };

      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'createTaskAssignedNotification').returns(notification);

      const result = await notificationService.notifyTaskAssigned(task, 1);

      expect(result.type).to.equal('task_assigned');
      expect(result.residentId).to.equal(1);
    });

    it('should throw error when resident not found', async () => {
      const task = { id: 1, title: 'Test' };
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        await notificationService.notifyTaskAssigned(task, 999);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('notifyRestockNeeded', () => {
    it('should create restock needed notification', async () => {
      const product = { id: 1, name: 'Papel Higiênico', currentQuantity: 2 };
      const notification = {
        id: 1,
        residentId: 1,
        type: 'restock_needed',
        title: 'Reabastecimento necessário'
      };

      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João' });
      sinon.stub(Notification, 'createRestockNeededNotification').returns(notification);

      const result = await notificationService.notifyRestockNeeded(product, 1);

      expect(result.type).to.equal('restock_needed');
      expect(result.residentId).to.equal(1);
    });

    it('should throw error when resident not found', async () => {
      const product = { id: 1, name: 'Test' };
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        await notificationService.notifyRestockNeeded(product, 999);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.equal('Morador não encontrado');
      }
    });
  });

  describe('checkTasksDueSoon', () => {
    it('should create notifications for tasks due soon', async () => {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 12 * 60 * 60 * 1000); // 12 hours from now

      const tasks = [
        { id: 1, title: 'Task Due Soon', dueDate: tomorrow.toISOString(), status: 'pending', residentId: 1 }
      ]; ``

      sinon.stub(db, 'getAllTasks').returns(tasks);
      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João Silva' });
      sinon.stub(Notification, 'createTaskDueSoonNotification').returns({
        id: 1,
        type: 'task_due_soon',
        residentId: 1
      });

      const notifications = await notificationService.checkTasksDueSoon();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(1);
      expect(notifications[0].type).to.equal('task_due_soon');
    });

    it('should create notifications for overdue tasks', async () => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

      const tasks = [
        { id: 2, title: 'Overdue Task', dueDate: yesterday.toISOString(), status: 'pending', residentId: 1 }
      ];

      sinon.stub(db, 'getAllTasks').returns(tasks);
      sinon.stub(db, 'getResidentById').returns({ id: 1, name: 'João Silva' });
      sinon.stub(Notification, 'createTaskOverdueNotification').returns({
        id: 2,
        type: 'task_overdue',
        residentId: 1
      });

      const notifications = await notificationService.checkTasksDueSoon();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(1);
      expect(notifications[0].type).to.equal('task_overdue');
    });

    it('should not create notifications for completed tasks', async () => {
      const tomorrow = new Date(Date.now() + 12 * 60 * 60 * 1000);

      db.tasks = [
        { id: 3, title: 'Completed Task', dueDate: tomorrow.toISOString(), status: 'completed', residentId: 1 }
      ];

      const notifications = await notificationService.checkTasksDueSoon();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(0);
    });

    it('should not create notifications for tasks without due date', async () => {
      db.tasks = [
        { id: 4, title: 'No Due Date', dueDate: null, status: 'pending', residentId: 1 }
      ];

      const notifications = await notificationService.checkTasksDueSoon();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(0);
    });

    it('should not create notifications for unassigned tasks', async () => {
      const tomorrow = new Date(Date.now() + 12 * 60 * 60 * 1000);

      db.tasks = [
        { id: 5, title: 'Unassigned', dueDate: tomorrow.toISOString(), status: 'pending', residentId: null }
      ];

      const notifications = await notificationService.checkTasksDueSoon();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(0);
    });
  });
});
