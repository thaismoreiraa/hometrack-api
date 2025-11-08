const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Task API - Integration Tests', () => {
  let authToken
  let residentId
  let categoryId
  let baseTask

  before(async function () {
    this.timeout(10000)

    const testUser = {
      name: 'Task Test User',
      email: `tasktest${Date.now()}@example.com`,
      password: 'password123'
    }

    const registerRes = await request(app)
      .post('/api/residents')
      .send(testUser)
      .expect(201)

    residentId = registerRes.body.id

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      })
      .expect(200)

    authToken = res.body.token

    const categoryRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: `Task Category ${Date.now()}`,
        description: 'For task tests'
      })
      .expect(201)

    categoryId = categoryRes.body.id
  })

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: `Task Test ${Date.now()}`,
          description: 'Test task description',
          categoryId,
          priority: 'high',
          residentId,
          dueDate: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(201)

      expect(res.body).to.have.property('id')
      expect(res.body).to.have.property('title')
      expect(res.body.status).to.equal('pending')
      expect(res.body.priority).to.equal('high')

      baseTask = res.body
    })

    it('should create task without resident assigned', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: `Unassigned Task ${Date.now()}`,
          description: 'No resident',
          categoryId,
          priority: 'medium'
        })
        .expect(201)

      expect(res.body).to.have.property('id')
      expect(res.body.residentId).to.be.null
    })

    it('should return 400 for missing required fields', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ description: 'Missing title' })
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 404 for non-existent category', async () => {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Test Task', categoryId: 99999 })
        .expect(404)
    })
  })

  describe('GET /api/tasks', () => {
    it('should get all tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })

    it('should filter tasks by status', async () => {
      const res = await request(app)
        .get('/api/tasks?status=pending')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })

    it('should filter tasks by resident', async () => {
      const res = await request(app)
        .get(`/api/tasks?residentId=${residentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })
  })

  describe('GET /api/tasks/:id', () => {
    it('should get task by id', async function () {
      const res = await request(app)
        .get(`/api/tasks/${baseTask.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('id', baseTask.id)
    })

    it('should return 404 for non-existent task', async () => {
      await request(app)
        .get('/api/tasks/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)
    })
  })

  describe('PUT /api/tasks/:id', () => {
    it('should update task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${baseTask.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Updated Task Title',
          priority: 'high'
        })
        .expect(200)

      expect(res.body.title).to.equal('Updated Task Title')
      expect(res.body.priority).to.equal('high')
    })

    it('should return 404 for non-existent task', async () => {
      await request(app)
        .put('/api/tasks/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Ghost Task' })
        .expect(404)
    })
  })

  describe('PATCH /api/tasks/:id/assign', () => {
    it('should assign task to resident', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${baseTask.id}/assign`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ residentId })
        .expect(200)

      expect(res.body.residentId).to.equal(residentId)
    })
  })

  describe('PATCH /api/tasks/:id/status', () => {
    it('should update task status to in_progress', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${baseTask.id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'in_progress' })
        .expect(200)

      expect(res.body.status).to.equal('in_progress')
    })

    it('should update task status to completed', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${baseTask.id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'completed' })
        .expect(200)

      expect(res.body.status).to.equal('completed')
    })

    it('should return 400 for invalid status', async () => {
      await request(app)
        .patch(`/api/tasks/${baseTask.id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'invalid_status' })
        .expect(400)
    })
  })

  describe('DELETE /api/tasks/:id', () => {
    it('should delete task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${baseTask.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('message')
    })

    it('should return 404 when deleting a non-existent task', async () => {
      await request(app)
        .delete('/api/tasks/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)
    })
  })

  describe('Unauthorized access', () => {
    it('should return 401 when getting tasks without auth', async () => {
      await request(app)
        .get('/api/tasks')
        .expect(401)
    })
  })
})