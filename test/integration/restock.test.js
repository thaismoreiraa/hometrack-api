const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Restock API - Integration Tests', () => {
  let authToken
  let residentId
  let productId
  let lowStockProductId

  before(async function () {
    this.timeout(10000)

    // Register a test user
    const testUser = {
      name: 'Restock Test User',
      email: `restocktest${Date.now()}@example.com`,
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

    // Create a product for restock tests
    const productRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: `Restock Product ${Date.now()}`,
        category: 'Test',
        minimumQuantity: 5,
        currentQuantity: 2,
        unit: 'un'
      })
      .expect(201)

    productId = productRes.body.id
  })

  describe('GET /api/restock/history', () => {
    it('should get restock history', async () => {
      const res = await request(app)
        .get('/api/restock/history')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })

    it('should filter history by product', async () => {
      const res = await request(app)
        .get(`/api/restock/history?productId=${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
    })
  })


  describe('POST /api/restock', () => {
    it('should create restock record', async () => {
      const res = await request(app)
        .post('/api/restock')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: productId,
          residentId: residentId,
          quantity: 10
        })
        .expect(201)

      expect(res.body).to.have.property('id')
      expect(res.body.productId).to.equal(productId)
      expect(res.body.residentId).to.equal(residentId)
      expect(res.body.quantity).to.equal(10)
    })

    it('should return 404 for non-existent product', async () => {
      await request(app)
        .post('/api/restock')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: 99999,
          residentId: residentId,
          quantity: 5
        })
        .expect(404)
    })

    it('should return 404 for non-existent resident', async () => {
      await request(app)
        .post('/api/restock')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          productId: productId,
          residentId: 99999,
          quantity: 5
        })
        .expect(404)
    })
  })

  describe('GET /api/restock/needed', () => {
    before(async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: `Low Stock Product ${Date.now()}`,
          category: 'Test',
          minimumQuantity: 10,
          currentQuantity: 3,
          unit: 'un'
        })
        .expect(201)

      lowStockProductId = res.body.id
    })

    it('should get products needing restock', async () => {
      const res = await request(app)
        .get('/api/restock/needed')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
      if (res.body.length > 0) {
        expect(res.body[0]).to.have.property('responsible')
      }
    })
  })

  describe('POST /api/restock/products/:productId/auto-assign', () => {
    it('should auto-assign next responsible', async () => {
      const res = await request(app)
        .post(`/api/restock/products/${lowStockProductId}/auto-assign`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('product')
      expect(res.body).to.have.property('nextResponsible')
      expect(res.body.nextResponsible).to.have.property('id')
      expect(res.body.nextResponsible).to.have.property('name')
    })

    it('should return 404 for non-existent product', async () => {
      await request(app)
        .post('/api/restock/products/99999/auto-assign')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)
    })
  })
})