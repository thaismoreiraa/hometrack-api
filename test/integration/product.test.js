const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Product API - Integration Tests', async () => {
  let authToken

  before(async () => {
    const testUser = {
      name: 'Product Test User',
      email: `producttest${Date.now()}@example.com`,
      password: 'password123'
    }

    // Create resident first
    await request(app)
      .post('/api/residents')
      .send(testUser)
      .expect(201)

    // Then login to get token
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      })
      .expect(200)

    authToken = res.body.token
  })

  describe('POST /api/products', async () => {
    it('should create a new product', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Product Test ${Date.now()}`,
          category: 'Cleaning',
          minimumQuantity: 2,
          currentQuantity: 5,
          unit: 'un'
        })
        .expect(201)

      expect(res.body).to.have.property('id')
      expect(res.body).to.have.property('name')
      expect(res.body.minimumQuantity).to.equal(2)
      expect(res.body.currentQuantity).to.equal(5)
    })

    it('should return 400 for invalid data', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          category: 'Cleaning'
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 401 without authentication', async function () {
      await request(app)
        .post('/api/products')
        .send({
          name: 'Unauthorized Product',
          category: 'Test'
        })
        .expect(401)
    })
  })

  describe('GET /api/products', async  () => {
    it('should get all products', async  () => {
      const res = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })

    it('should return 401 without authentication', async  () => {
      await request(app)
        .get('/api/products')
        .expect(401)
    })
  })

  describe('GET /api/products/low-stock', async () => {
    before(async () => {
      await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Low Stock ${Date.now()}`,
          category: 'Cleaning',
          minimumQuantity: 5,
          currentQuantity: 2,
          unit: 'un'
        })
        .expect(201)
    })

    it('should get low stock products', async () => {
      const res = await request(app)
        .get('/api/products/low-stock')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })
  })

  describe('GET /api/products/:id', async () => {
    let productId

    before(async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Get Test ${Date.now()}`,
          category: 'Test',
          minimumQuantity: 1,
          currentQuantity: 5,
          unit: 'un'
        })
        .expect(201)

      productId = res.body.id
    })

    it('should get product by id', async () => {
      const res = await request(app)
        .get(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('id', productId)
    })

    it('should return 404 for non-existent product', async () => {
      await request(app)
        .get('/api/products/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)
    })
  })

  describe('PUT /api/products/:id', async () => {
    let productId

    before(async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Update Test ${Date.now()}`,
          category: 'Test',
          minimumQuantity: 1,
          currentQuantity: 5,
          unit: 'un'
        })
        .expect(201)

      productId = res.body.id
    })

    it('should update product', async () => {
      const res = await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Product Name',
          currentQuantity: 10
        })
        .expect(200)

      expect(res.body.name).to.equal('Updated Product Name')
      expect(res.body.currentQuantity).to.equal(10)
    })

    it('should return 400 for invalid update data', async () => {
      const res = await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentQuantity: -5
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 404 when updating non-existent product', async () => {
      const res = await request(app)
        .put('/api/products/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Non-existent Product'
        })
        .expect(404)

      expect(res.body).to.have.property('error')
    })
  })

  describe('PATCH /api/products/:id/stock', async () => {
    let productId

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Stock Test ${Date.now()}`,
          category: 'Test',
          minimumQuantity: 1,
          currentQuantity: 5,
          unit: 'un'
        })
        .expect(201)

      productId = res.body.id
    })

    it('should update stock with add operation', async () => {
      const res = await request(app)
        .patch(`/api/products/${productId}/stock`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          quantity: 3,
          operation: 'add'
        })
        .expect(200)

      expect(res.body.currentQuantity).to.equal(8)
    })

    it('should update stock with subtract operation', async () => {
      const res = await request(app)
        .patch(`/api/products/${productId}/stock`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          quantity: 2,
          operation: 'subtract'
        })
        .expect(200)

      expect(res.body.currentQuantity).to.equal(3)
    })

    it('should return 400 for invalid operation', async () => {
      const res = await request(app)
        .patch(`/api/products/${productId}/stock`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          quantity: 2,
          operation: 'invalid'
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })
  })

  describe('DELETE /api/products/:id', async () => {
    let productId

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Delete Test ${Date.now()}`,
          category: 'Test',
          minimumQuantity: 1,
          currentQuantity: 5,
          unit: 'un'
        })
        .expect(201)

      productId = res.body.id
    })

    it('should delete product', async () => {
      const res = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('message')
    })

    it('should return 404 when deleting non-existent product', async () => {
      const res = await request(app)
        .delete('/api/products/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)

      expect(res.body).to.have.property('error')
    })
  })
})