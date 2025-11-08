const { expect } = require('chai');
const sinon = require('sinon');
const notificationController = require('../../../src/controllers/notificationController');
const notificationService = require('../../../src/services/notificationService');

describe('NotificationController - Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      body: {},
      query: {},
      userId: 1 // Do middleware de autenticação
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
    it('should return 200 with all notifications for resident', async () => {
      const notifications = [
        { id: 1, title: 'Notification 1', read: false },
        { id: 2, title: 'Notification 2', read: true }
      ];

      sinon.stub(notificationService, 'getNotificationsByResident').resolves(notifications);

      await notificationController.getAll(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(notifications)).to.be.true;
      expect(notificationService.getNotificationsByResident.calledWith(1)).to.be.true;
    });

    it('should return 500 on service error', async () => {
      const error = new Error('Service error');
      sinon.stub(notificationService, 'getNotificationsByResident').rejects(error);

      await notificationController.getAll(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Service error' })).to.be.true;
    });
  });

  describe('getUnread', () => {
    it('should return 200 with unread notifications only', async () => {
      const unreadNotifications = [
        { id: 1, title: 'Unread 1', read: false },
        { id: 3, title: 'Unread 2', read: false }
      ];

      sinon.stub(notificationService, 'getUnreadNotifications').resolves(unreadNotifications);

      await notificationController.getUnread(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(unreadNotifications)).to.be.true;
      expect(notificationService.getUnreadNotifications.calledWith(1)).to.be.true;
    });

    it('should return 500 on service error', async () => {
      const error = new Error('Database error');
      sinon.stub(notificationService, 'getUnreadNotifications').rejects(error);

      await notificationController.getUnread(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Database error' })).to.be.true;
    });
  });

  describe('getUnreadCount', () => {
    it('should return 200 with count of unread notifications', async () => {
      sinon.stub(notificationService, 'getUnreadCount').resolves(5);

      await notificationController.getUnreadCount(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith({ count: 5 })).to.be.true;
    });

    it('should return 0 when no unread notifications', async () => {
      sinon.stub(notificationService, 'getUnreadCount').resolves(0);

      await notificationController.getUnreadCount(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith({ count: 0 })).to.be.true;
    });

    it('should return 500 on service error', async () => {
      const error = new Error('Count error');
      sinon.stub(notificationService, 'getUnreadCount').rejects(error);

      await notificationController.getUnreadCount(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Count error' })).to.be.true;
    });
  });

  describe('markAsRead', () => {
    it('should return 200 with updated notification', async () => {
      req.params.id = '1';
      const notification = { id: 1, title: 'Test', read: true };

      sinon.stub(notificationService, 'markAsRead').resolves(notification);

      await notificationController.markAsRead(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(notification)).to.be.true;
      expect(notificationService.markAsRead.calledWith(1, 1)).to.be.true;
    });

    it('should return 404 when notification not found', async () => {
      req.params.id = '999';
      sinon.stub(notificationService, 'markAsRead').resolves(null);

      await notificationController.markAsRead(req, res);

      expect(res.status.calledWith(404)).to.be.true;
      expect(res.json.calledWith({ error: 'Notificação não encontrada' })).to.be.true;
    });

    it('should return 404 when service throws not found error', async () => {
      req.params.id = '999';
      const error = new Error('Notificação não encontrada');
      sinon.stub(notificationService, 'markAsRead').rejects(error);

      await notificationController.markAsRead(req, res);

      expect(res.status.calledWith(404)).to.be.true;
      expect(res.json.calledWith({ error: 'Notificação não encontrada' })).to.be.true;
    });

    it('should return 403 when user lacks permission', async () => {
      req.params.id = '1';
      const error = new Error('Você não tem permissão para marcar esta notificação');
      sinon.stub(notificationService, 'markAsRead').rejects(error);

      await notificationController.markAsRead(req, res);

      expect(res.status.calledWith(403)).to.be.true;
      expect(res.json.calledWith({ error: 'Você não tem permissão para marcar esta notificação' })).to.be.true;
    });

    it('should return 500 on other errors', async () => {
      req.params.id = '1';
      const error = new Error('Unexpected error');
      sinon.stub(notificationService, 'markAsRead').rejects(error);

      await notificationController.markAsRead(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Unexpected error' })).to.be.true;
    });
  });

  describe('markAllAsRead', () => {
    it('should return 200 with success message and count', async () => {
      const notifications = [
        { id: 1, read: true },
        { id: 2, read: true },
        { id: 3, read: true }
      ];

      sinon.stub(notificationService, 'markAllAsRead').resolves(notifications);

      await notificationController.markAllAsRead(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith({
        message: 'Todas as notificações foram marcadas como lidas',
        count: 3
      })).to.be.true;
    });

    it('should return count 0 when no notifications to mark', async () => {
      sinon.stub(notificationService, 'markAllAsRead').resolves([]);

      await notificationController.markAllAsRead(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith({
        message: 'Todas as notificações foram marcadas como lidas',
        count: 0
      })).to.be.true;
    });

    it('should return 500 on service error', async () => {
      const error = new Error('Mark all error');
      sinon.stub(notificationService, 'markAllAsRead').rejects(error);

      await notificationController.markAllAsRead(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Mark all error' })).to.be.true;
    });
  });

  describe('delete', () => {
    it('should return 200 with success message', async () => {
      req.params.id = '1';
      sinon.stub(notificationService, 'deleteNotification').resolves(true);

      await notificationController.delete(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith({ message: 'Notificação excluída com sucesso' })).to.be.true;
      expect(notificationService.deleteNotification.calledWith(1, 1)).to.be.true;
    });

    it('should return 404 when notification not found', async () => {
      req.params.id = '999';
      sinon.stub(notificationService, 'deleteNotification').resolves(false);

      await notificationController.delete(req, res);

      expect(res.status.calledWith(404)).to.be.true;
      expect(res.json.calledWith({ error: 'Notificação não encontrada' })).to.be.true;
    });

    it('should return 404 when service throws not found error', async () => {
      req.params.id = '999';
      const error = new Error('Notificação não encontrada');
      sinon.stub(notificationService, 'deleteNotification').rejects(error);

      await notificationController.delete(req, res);

      expect(res.status.calledWith(404)).to.be.true;
      expect(res.json.calledWith({ error: 'Notificação não encontrada' })).to.be.true;
    });

    it('should return 403 when user lacks permission', async () => {
      req.params.id = '1';
      const error = new Error('Você não tem permissão para excluir esta notificação');
      sinon.stub(notificationService, 'deleteNotification').rejects(error);

      await notificationController.delete(req, res);

      expect(res.status.calledWith(403)).to.be.true;
      expect(res.json.calledWith({ error: 'Você não tem permissão para excluir esta notificação' })).to.be.true;
    });

    it('should return 500 on other errors', async () => {
      req.params.id = '1';
      const error = new Error('Delete failed');
      sinon.stub(notificationService, 'deleteNotification').rejects(error);

      await notificationController.delete(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Delete failed' })).to.be.true;
    });
  });
});
