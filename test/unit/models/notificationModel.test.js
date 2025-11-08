const { expect } = require('chai');
const Notification = require('../../../src/models/Notification');
const db = require('../../../src/config/database');

describe('Notification Model - Unit Tests', () => {
  beforeEach(() => {
    // Reset database state
    db.notifications = [];
    db.residents = [
      { id: 1, name: 'João Silva', email: 'joao@test.com' },
      { id: 2, name: 'Maria Santos', email: 'maria@test.com' }
    ];
    db.nextId = { notifications: 1 };
  });

  describe('constructor', () => {
    it('should create notification with all properties', () => {
      const data = {
        id: 1,
        residentId: 1,
        type: 'task_assigned',
        title: 'Test Notification',
        message: 'Test message',
        relatedId: 5,
        read: false,
        createdAt: new Date()
      };

      const notification = new Notification(data);

      expect(notification.id).to.equal(1);
      expect(notification.residentId).to.equal(1);
      expect(notification.type).to.equal('task_assigned');
      expect(notification.title).to.equal('Test Notification');
      expect(notification.message).to.equal('Test message');
      expect(notification.relatedId).to.equal(5);
      expect(notification.read).to.be.false;
      expect(notification.createdAt).to.be.instanceOf(Date);
    });

    it('should set default values for read and createdAt', () => {
      const data = {
        id: 1,
        residentId: 1,
        type: 'task_assigned',
        title: 'Test',
        message: 'Message'
      };

      const notification = new Notification(data);

      expect(notification.read).to.be.false;
      expect(notification.createdAt).to.be.instanceOf(Date);
    });
  });

  describe('findAll', () => {
    it('should return all notifications', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'Notification 1' },
        { id: 2, residentId: 2, title: 'Notification 2' }
      ];

      const notifications = Notification.findAll();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(2);
    });

    it('should return empty array when no notifications exist', () => {
      db.notifications = undefined;

      const notifications = Notification.findAll();

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(0);
    });
  });

  describe('findByResident', () => {
    it('should return only notifications for specified resident', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'For Resident 1' },
        { id: 2, residentId: 2, title: 'For Resident 2' },
        { id: 3, residentId: 1, title: 'Also for Resident 1' }
      ];

      const notifications = Notification.findByResident(1);

      expect(notifications).to.have.lengthOf(2);
      expect(notifications.every(n => n.residentId === 1)).to.be.true;
    });

    it('should return empty array for resident with no notifications', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'For Resident 1' }
      ];

      const notifications = Notification.findByResident(999);

      expect(notifications).to.be.an('array');
      expect(notifications).to.have.lengthOf(0);
    });
  });

  describe('findUnreadByResident', () => {
    it('should return only unread notifications for resident', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'Unread 1', read: false },
        { id: 2, residentId: 1, title: 'Read', read: true },
        { id: 3, residentId: 1, title: 'Unread 2', read: false },
        { id: 4, residentId: 2, title: 'Other resident', read: false }
      ];

      const notifications = Notification.findUnreadByResident(1);

      expect(notifications).to.have.lengthOf(2);
      expect(notifications.every(n => n.residentId === 1 && !n.read)).to.be.true;
    });
  });

  describe('findById', () => {
    it('should return notification with matching id', () => {
      db.notifications = [
        { id: 1, title: 'First' },
        { id: 2, title: 'Second' }
      ];

      const notification = Notification.findById(2);

      expect(notification).to.exist;
      expect(notification.id).to.equal(2);
      expect(notification.title).to.equal('Second');
    });

    it('should return undefined when notification not found', () => {
      db.notifications = [
        { id: 1, title: 'First' }
      ];

      const notification = Notification.findById(999);

      expect(notification).to.be.undefined;
    });
  });

  describe('create', () => {
    beforeEach(() => {
      // Ensure clean state for create tests
      db.notifications = [];
      db.nextId = { notifications: 1 };
    });

    it('should create notification with auto-incremented id', () => {
      const data = {
        residentId: 1,
        type: 'task_assigned',
        title: 'New Task',
        message: 'You have a new task'
      };

      const notification = Notification.create(data);

      expect(notification.id).to.equal(1);
      expect(notification.residentId).to.equal(1);
      expect(notification.type).to.equal('task_assigned');
      expect(db.notifications).to.have.lengthOf(1);
      expect(db.nextId.notifications).to.equal(2);
    });

    it('should initialize notifications array if undefined', () => {
      db.notifications = undefined;
      db.nextId = {};

      const notification = Notification.create({
        residentId: 1,
        type: 'task_assigned',
        title: 'Test',
        message: 'Test'
      });

      expect(notification.id).to.equal(1);
      expect(db.notifications).to.be.an('array');
      expect(db.notifications).to.have.lengthOf(1);
    });

    it('should increment id for multiple notifications', () => {
      const notification1 = Notification.create({
        residentId: 1,
        type: 'task_assigned',
        title: 'First',
        message: 'First'
      });

      const notification2 = Notification.create({
        residentId: 1,
        type: 'task_assigned',
        title: 'Second',
        message: 'Second'
      });

      expect(notification1.id).to.equal(1);
      expect(notification2.id).to.equal(2);
      expect(db.notifications).to.have.lengthOf(2);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'Test', read: false }
      ];

      const notification = Notification.markAsRead(1);

      expect(notification.read).to.be.true;
      expect(db.notifications[0].read).to.be.true;
    });

    it('should return null if notification not found', () => {
      const notification = Notification.markAsRead(999);

      expect(notification).to.be.null;
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read for resident', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'First', read: false },
        { id: 2, residentId: 1, title: 'Second', read: false },
        { id: 3, residentId: 2, title: 'Other', read: false }
      ];

      const notifications = Notification.markAllAsRead(1);

      expect(notifications).to.have.lengthOf(2);
      expect(notifications.every(n => n.read)).to.be.true;
      expect(db.notifications[0].read).to.be.true;
      expect(db.notifications[1].read).to.be.true;
      expect(db.notifications[2].read).to.be.false; // Other resident unchanged
    });
  });

  describe('delete', () => {
    it('should delete notification by id', () => {
      db.notifications = [
        { id: 1, title: 'First' },
        { id: 2, title: 'Second' },
        { id: 3, title: 'Third' }
      ];

      const result = Notification.delete(2);

      expect(result).to.be.true;
      expect(db.notifications).to.have.lengthOf(2);
      expect(db.notifications.find(n => n.id === 2)).to.be.undefined;
    });

    it('should return false when notification not found', () => {
      db.notifications = [{ id: 1, title: 'First' }];

      const result = Notification.delete(999);

      expect(result).to.be.false;
      expect(db.notifications).to.have.lengthOf(1);
    });
  });

  describe('deleteByResident', () => {
    it('should delete all notifications for resident', () => {
      db.notifications = [
        { id: 1, residentId: 1, title: 'First' },
        { id: 2, residentId: 2, title: 'Second' },
        { id: 3, residentId: 1, title: 'Third' }
      ];

      const count = Notification.deleteByResident(1);

      expect(count).to.equal(2);
      expect(db.notifications).to.have.lengthOf(1);
      expect(db.notifications[0].residentId).to.equal(2);
    });

    it('should return 0 when no notifications for resident', () => {
      db.notifications = [
        { id: 1, residentId: 2, title: 'Other' }
      ];

      const count = Notification.deleteByResident(1);

      expect(count).to.equal(0);
      expect(db.notifications).to.have.lengthOf(1);
    });
  });

  describe('createTaskAssignedNotification', () => {
    it('should create task assigned notification with correct format', () => {
      const task = { id: 1, title: 'Limpar sala' };
      const resident = { id: 1, name: 'João Silva' };

      const notification = Notification.createTaskAssignedNotification(task, resident);

      expect(notification.residentId).to.equal(1);
      expect(notification.type).to.equal('task_assigned');
      expect(notification.title).to.equal('Nova tarefa atribuída');
      expect(notification.message).to.include('Limpar sala');
      expect(notification.relatedId).to.equal(1);
    });
  });

  describe('createRestockNeededNotification', () => {
    it('should create restock notification with product details', () => {
      const product = { id: 1, name: 'Papel Higiênico', currentQuantity: 2 };
      const resident = { id: 1, name: 'João Silva' };

      const notification = Notification.createRestockNeededNotification(product, resident);

      expect(notification.residentId).to.equal(1);
      expect(notification.type).to.equal('restock_needed');
      expect(notification.title).to.equal('Reabastecimento necessário');
      expect(notification.message).to.include('Papel Higiênico');
      expect(notification.message).to.include('2');
      expect(notification.relatedId).to.equal(1);
    });
  });

  describe('createTaskDueSoonNotification', () => {
    it('should create task due soon notification', () => {
      const task = { id: 1, title: 'Lavar louça' };
      const resident = { id: 1, name: 'João Silva' };

      const notification = Notification.createTaskDueSoonNotification(task, resident);

      expect(notification.residentId).to.equal(1);
      expect(notification.type).to.equal('task_due_soon');
      expect(notification.title).to.equal('Tarefa vencendo em breve');
      expect(notification.message).to.include('Lavar louça');
      expect(notification.relatedId).to.equal(1);
    });
  });

  describe('createTaskOverdueNotification', () => {
    it('should create task overdue notification', () => {
      const task = { id: 1, title: 'Aspirar casa' };
      const resident = { id: 1, name: 'João Silva' };

      const notification = Notification.createTaskOverdueNotification(task, resident);

      expect(notification.residentId).to.equal(1);
      expect(notification.type).to.equal('task_overdue');
      expect(notification.title).to.equal('Tarefa atrasada');
      expect(notification.message).to.include('Aspirar casa');
      expect(notification.relatedId).to.equal(1);
    });
  });
});
