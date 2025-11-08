const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Category API - Integration Tests', () => {
  let authToken

  before(async () => {
    const testUser = {
      name: 'Category Test User',
      email: `categorytest${Date.now()}@example.com`,
      password: 'password123'
    }

    await request(app)
      .post('/api/residents')
      .send(testUser)
      .expect(201)

    const res = await request(app)
      .post('/api/auth/login')
      .send(testUser)
      .expect(200)

    authToken = res.body.token
  })

 
  describe('POST /api/categories', () => {
    it('should create a new category', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Category Test ${Date.now()}`,
          description: 'Integration test category'
        })
        .expect(201)

      expect(res.body).to.have.property('id')
      expect(res.body).to.have.property('name')
      expect(res.body).to.have.property('description')
    })

    it('should return 400 when name is missing', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Missing name test'
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 401 without authentication', async () => {
      await request(app)
        .post('/api/categories')
        .send({
          name: 'Unauthorized Category'
        })
        .expect(401)
    })
  })

  describe('GET /api/categories', () => {
    it('should return all categories', async () => {
      const res = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/categories')
        .expect(401)
    })
  })

  describe('GET /api/categories/:id', () => {
    let categoryId

    before(async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Get Test ${Date.now()}`,
          description: 'Test category'
        })
        .expect(201)

      categoryId = res.body.id
    })

    it('should get category by id', async () => {
      const res = await request(app)
        .get(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('id', categoryId)
      expect(res.body).to.have.property('name')
    })

    it('should return 404 for non-existent category', async () => {
      const res = await request(app)
        .get('/api/categories/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)

      expect(res.body).to.have.property('error')
    })
  })

  describe('PUT /api/categories/:id', () => {
    let categoryId

    before(async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Update Test ${Date.now()}`,
          description: 'Original description'
        })
        .expect(201)

      categoryId = res.body.id
    })

    it('should update an existing category', async () => {
      const res = await request(app)
        .put(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Category Name',
          description: 'Updated Description'
        })
        .expect(200)

      expect(res.body.name).to.equal('Updated Category Name')
      expect(res.body.description).to.equal('Updated Description')
    })

    it('should return 404 when updating a non-existent category', async () => {
      const res = await request(app)
        .put('/api/categories/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Non-existent category'
        })
        .expect(404)

      expect(res.body).to.have.property('error')
    })

    it('should return 400 when updating without name', async () => {
      const res = await request(app)
        .put(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: ''
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })
  })

  describe('DELETE /api/categories/:id', () => {
    let categoryId

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Delete Test ${Date.now()}`,
          description: 'To be deleted'
        })
        .expect(201)

      categoryId = res.body.id
    })

    it('should delete a category successfully', async () => {
      const res = await request(app)
        .delete(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('message')
    })

    it('should return 404 when deleting a non-existent category', async () => {
      const res = await request(app)
        .delete('/api/categories/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)

      expect(res.body).to.have.property('error')
    })
  })
})