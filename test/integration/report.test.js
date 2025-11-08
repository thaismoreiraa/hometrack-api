const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Report API - Integration Tests', async  () => {
  let authToken
  let residentId
  let categoryId

  before(async () => {
    const testUser = {
      name: 'Report Test User',
      email: `reporttest${Date.now()}@example.com`,
      password: 'password123'
    }

    const res = await request(app)
      .post('/api/residents')
      .send(testUser)
      .expect(201)

    residentId = res.body.id
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      })
      .expect(200)

    authToken = response.body.token

    // Create a category for test
    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: `Report Category ${Date.now()}`,
        description: 'For report tests'
      })
      .expect(201)

    categoryId = catRes.body.id

    // Create tasks
    const tasks = [
      { title: 'Completed Task', categoryId, residentId, status: 'completed' },
      { title: 'Pending Task', categoryId, residentId, status: 'pending' },
      { title: 'In Progress Task', categoryId, residentId, status: 'in_progress' }
    ]

    for (const task of tasks) {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(task)
        .expect(201)
    }
  })

  describe('GET /api/reports/dashboard', async () => {
    it('should get dashboard data', async () => {
      const res = await request(app)
        .get('/api/reports/dashboard')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('summary')
      expect(res.body).to.have.property('todaysTasks')
      expect(res.body).to.have.property('lowStockProducts')
      expect(res.body).to.have.property('recentActivity')

      expect(res.body.summary).to.have.property('totalResidents')
      expect(res.body.summary).to.have.property('totalTasks')
      expect(res.body.summary).to.have.property('pendingTasks')
      expect(res.body.summary).to.have.property('completedTasks')
      expect(res.body.summary).to.have.property('totalProducts')
      expect(res.body.summary).to.have.property('lowStockProducts')
    })

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/reports/dashboard')
        .expect(401)
    })
  })


  describe('GET /api/reports/weekly', async () => {
    it('should get weekly report', async () => {
      const res = await request(app)
        .get('/api/reports/weekly')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('period')
      expect(res.body).to.have.property('summary')
      expect(res.body).to.have.property('residentParticipation')
      expect(res.body).to.have.property('tasksByCategory')

      expect(res.body.period).to.have.property('start')
      expect(res.body.period).to.have.property('end')
      expect(res.body.summary).to.have.property('totalTasks')
      expect(res.body.summary).to.have.property('completed')
      expect(res.body.summary).to.have.property('pending')
      expect(res.body.summary).to.have.property('inProgress')
      expect(res.body.residentParticipation).to.be.an('array')
      expect(res.body.tasksByCategory).to.be.an('array')
    })

    it('should accept custom date range', async () => {
      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      const endDate = new Date().toISOString()

      const res = await request(app)
        .get(`/api/reports/weekly?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('period')
      expect(res.body.period).to.have.property('start')
      expect(res.body.period).to.have.property('end')
    })

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/reports/weekly')
        .expect(401)
    })
  })


  describe('GET /api/reports/residents/:id/performance', async () => {
    it('should get resident performance report', async () => {
      const res = await request(app)
        .get(`/api/reports/residents/${residentId}/performance`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('resident')
      expect(res.body).to.have.property('statistics')
      expect(res.body).to.have.property('recentTasks')

      expect(res.body.resident).to.have.property('id')
      expect(res.body.resident).to.have.property('name')
      expect(res.body.resident).to.have.property('email')

      expect(res.body.statistics).to.have.property('totalTasks')
      expect(res.body.statistics).to.have.property('completed')
      expect(res.body.statistics).to.have.property('pending')
      expect(res.body.statistics).to.have.property('inProgress')
      expect(res.body.statistics).to.have.property('completionRate')

      expect(res.body.recentTasks).to.be.an('array')
    })

    it('should return 404 for non-existent resident', async () => {
      const res = await request(app)
        .get('/api/reports/residents/99999/performance')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)

      expect(res.body).to.have.property('error')
    })

    it('should return 401 without authentication', async () => {
      await request(app)
        .get(`/api/reports/residents/${residentId}/performance`)
        .expect(401)
    })
  })
})