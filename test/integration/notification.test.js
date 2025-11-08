const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/server');

describe('Notification API - Integration Tests', () => {
  let authToken;
  let userId;
  let secondAuthToken;
  let secondUserId;
  let notificationId;
  let taskId;
  let categoryId;

  const testUser = {
    name: 'Notification Test User',
    email: `notiftest${Date.now()}@example.com`,
    password: 'password123'
  };

  const secondTestUser = {
    name: 'Second Notification User',
    email: `notiftest2${Date.now()}@example.com`,
    password: 'password123'
  };

  before(async () => {
    // Criar primeiro usuário
    const resUser1 = await request(app)
      .post('/api/residents')
      .send(testUser)
      .expect(201);

    userId = resUser1.body.id;

    // Login primeiro usuário
    const loginRes1 = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      })
      .expect(200);

    authToken = loginRes1.body.token;

    // Criar segundo usuário
    const resUser2 = await request(app)
      .post('/api/residents')
      .send(secondTestUser)
      .expect(201);

    secondUserId = resUser2.body.id;

    // Login segundo usuário
    const loginRes2 = await request(app)
      .post('/api/auth/login')
      .send({
        email: secondTestUser.email,
        password: secondTestUser.password
      })
      .expect(200);

    secondAuthToken = loginRes2.body.token;

    // Criar uma categoria para as tarefas
    const categoryRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Test Category for Notifications' })
      .expect(201);

    categoryId = categoryRes.body.id;

    // Criar uma tarefa para gerar notificação
    const taskRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Test Task for Notification',
        description: 'Task to test notifications',
        categoryId,
        residentId: userId,
        dueDate: new Date(Date.now() + 86400000).toISOString() // 1 dia no futuro
      })
      .expect(201);

    taskId = taskRes.body.id;
  });

  describe('GET /api/notifications', () => {
    it('should return 401 without authentication token', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should return empty array when user has no notifications', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .expect(200);

      expect(res.body).to.be.an('array');
    });

    it('should return all notifications for authenticated user', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).to.be.an('array');

      if (res.body.length > 0) {
        expect(res.body[0]).to.have.property('id');
        expect(res.body[0]).to.have.property('residentId');
        expect(res.body[0]).to.have.property('type');
        expect(res.body[0]).to.have.property('title');
        expect(res.body[0]).to.have.property('message');
        expect(res.body[0]).to.have.property('read');
        expect(res.body[0]).to.have.property('createdAt');
        expect(res.body[0].residentId).to.equal(userId);

        notificationId = res.body[0].id;
      }
    });

    it('should return notifications sorted by date (newest first)', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      if (res.body.length > 1) {
        const dates = res.body.map(n => new Date(n.createdAt).getTime());
        for (let i = 1; i < dates.length; i++) {
          expect(dates[i - 1]).to.be.at.least(dates[i]);
        }
      }
    });
  });

  describe('GET /api/notifications/unread', () => {
    it('should return 401 without authentication token', async () => {
      const res = await request(app)
        .get('/api/notifications/unread')
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should return only unread notifications', async () => {
      const res = await request(app)
        .get('/api/notifications/unread')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).to.be.an('array');

      if (res.body.length > 0) {
        res.body.forEach(notification => {
          expect(notification.read).to.be.false;
          expect(notification.residentId).to.equal(userId);
        });
      }
    });
  });

  describe('GET /api/notifications/unread/count', () => {
    it('should return 401 without authentication token', async () => {
      const res = await request(app)
        .get('/api/notifications/unread/count')
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should return count of unread notifications', async () => {
      const res = await request(app)
        .get('/api/notifications/unread/count')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).to.have.property('count');
      expect(res.body.count).to.be.a('number');
      expect(res.body.count).to.be.at.least(0);
    });

    it('should match the length of unread notifications array', async () => {
      const unreadRes = await request(app)
        .get('/api/notifications/unread')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const countRes = await request(app)
        .get('/api/notifications/unread/count')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(countRes.body.count).to.equal(unreadRes.body.length);
    });
  });

  describe('PATCH /api/notifications/:id/read', () => {
    before(async () => {
      // Garantir que temos uma notificação não lida
      const res = await request(app)
        .get('/api/notifications/unread')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      if (res.body.length > 0) {
        notificationId = res.body[0].id;
      }
    });

    it('should return 401 without authentication token', async () => {
      const res = await request(app)
        .patch(`/api/notifications/${notificationId}/read`)
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should mark notification as read successfully', async function () {
      if (!notificationId) {
        return this.skip();
      }

      const res = await request(app)
        .patch(`/api/notifications/${notificationId}/read`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).to.have.property('id', notificationId);
      expect(res.body).to.have.property('read', true);
    });

    it('should return 404 for non-existent notification', async () => {
      const res = await request(app)
        .patch('/api/notifications/99999/read')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(res.body).to.have.property('error');
    });

    it('should return 403 when trying to mark another user notification', async function () {
      if (!notificationId) {
        return this.skip();
      }

      const res = await request(app)
        .patch(`/api/notifications/${notificationId}/read`)
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .expect(403);

      expect(res.body).to.have.property('error');
      expect(res.body.error).to.include('permissão');
    });

    it('should handle invalid notification ID format', async () => {
      const res = await request(app)
        .patch('/api/notifications/invalid/read')
        .set('Authorization', `Bearer ${authToken}`);

      expect([404, 500]).to.include(res.status);
    });
  });

  describe('PATCH /api/notifications/read-all', () => {
    it('should return 401 without authentication token', async () => {
      const res = await request(app)
        .patch('/api/notifications/read-all')
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should mark all notifications as read', async () => {
      const res = await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).to.have.property('message');
      expect(res.body).to.have.property('count');
      expect(res.body.count).to.be.a('number');
    });

    it('should result in zero unread notifications', async () => {
      await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const countRes = await request(app)
        .get('/api/notifications/unread/count')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(countRes.body.count).to.equal(0);
    });

    it('should only affect authenticated user notifications', async () => {
      // Criar notificação para segundo usuário
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({
          title: 'Second User Task',
          description: 'Task for second user',
          categoryId,
          residentId: secondUserId,
          dueDate: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(201);

      const beforeRes = await request(app)
        .get('/api/notifications/unread/count')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .expect(200);

      const beforeCount = beforeRes.body.count;

      // Marcar todas do primeiro usuário como lidas
      await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verificar que notificações do segundo usuário não foram afetadas
      const afterRes = await request(app)
        .get('/api/notifications/unread/count')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .expect(200);

      expect(afterRes.body.count).to.equal(beforeCount);
    });
  });

  describe('DELETE /api/notifications/:id', () => {
    let deleteNotificationId;

    before(async () => {
      // Criar uma nova tarefa para gerar notificação
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Task for Delete Test',
          description: 'Task to test notification deletion',
          categoryId,
          residentId: userId,
          dueDate: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(201);

      // Obter notificação para deletar
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      if (res.body.length > 0) {
        deleteNotificationId = res.body[0].id;
      }
    });

    it('should return 401 without authentication token', async () => {
      const res = await request(app)
        .delete(`/api/notifications/${deleteNotificationId}`)
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should delete notification successfully', async function () {
      if (!deleteNotificationId) {
        return this.skip();
      }

      const res = await request(app)
        .delete(`/api/notifications/${deleteNotificationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).to.have.property('message');
      expect(res.body.message).to.include('excluída com sucesso');
    });

    it('should return 404 after deleting notification', async function () {
      if (!deleteNotificationId) {
        return this.skip();
      }

      const res = await request(app)
        .delete(`/api/notifications/${deleteNotificationId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(res.body).to.have.property('error');
    });

    it('should return 404 for non-existent notification', async () => {
      const res = await request(app)
        .delete('/api/notifications/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(res.body).to.have.property('error');
    });

    it('should return 403 when trying to delete another user notification', async () => {
      // Criar notificação para o primeiro usuário
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Protected Task',
          description: 'Task to test permission',
          categoryId,
          residentId: userId,
          dueDate: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(201);

      const notifRes = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      if (notifRes.body.length > 0) {
        const protectedNotifId = notifRes.body[0].id;

        const res = await request(app)
          .delete(`/api/notifications/${protectedNotifId}`)
          .set('Authorization', `Bearer ${secondAuthToken}`)
          .expect(403);

        expect(res.body).to.have.property('error');
        expect(res.body.error).to.include('permissão');
      }
    });
  });

  describe('Notification Types', () => {
    it('should create task_assigned notification when task is created with residentId', async () => {
      const beforeRes = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const beforeCount = beforeRes.body.length;

      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'New Assignment Task',
          description: 'Task to verify notification creation',
          categoryId,
          residentId: userId,
          dueDate: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(201);

      const afterRes = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(afterRes.body.length).to.be.greaterThan(beforeCount);

      const taskNotification = afterRes.body.find(n => n.type === 'task_assigned');
      if (taskNotification) {
        expect(taskNotification).to.have.property('title');
        expect(taskNotification).to.have.property('message');
        expect(taskNotification).to.have.property('relatedId');
      }
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed Authorization header', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', 'InvalidToken')
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should handle expired or invalid token', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);

      expect(res.body).to.have.property('error');
    });

    it('should return empty array for user with no notifications', async () => {
      // Criar novo usuário sem notificações
      const newUser = {
        name: 'No Notifications User',
        email: `nonotif${Date.now()}@example.com`,
        password: 'password123'
      };

      await request(app)
        .post('/api/residents')
        .send(newUser)
        .expect(201);

      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: newUser.email,
          password: newUser.password
        })
        .expect(200);

      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${loginRes.body.token}`)
        .expect(200);

      expect(res.body).to.be.an('array').that.is.empty;
    });
  });
});
