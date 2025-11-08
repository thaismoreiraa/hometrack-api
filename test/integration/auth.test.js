const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Auth API - Integration Tests', () => {
  const baseUser = {
    name: 'Login Test User',
    email: `logintest${Date.now()}@example.com`,
    password: 'password123'
  }

  before(async () => {
    const res = await request(app)
      .post('/api/residents')
      .send(baseUser)
      .expect(201)

    expect(res.body).to.have.property('id')
  })

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: baseUser.email,
          password: baseUser.password
        })
        .expect(200)

      console.log('Login response body:', res.body);

      expect(res.body).to.have.property('resident')
      expect(res.body).to.have.property('token')
      expect(res.body.resident).to.not.have.property('password')
    })

    it('should return 400 for missing credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 401 for invalid email', async () =>{
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'notexist@example.com',
          password: 'password123'
        })
        .expect(401)

      expect(res.body).to.have.property('error')
    })

    it('should return 401 for invalid password', async  () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: baseUser.email,
          password: 'wrongpassword'
        })
        .expect(401)

      expect(res.body).to.have.property('error')
    })

    it('should return 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid-format',
          password: 'password123'
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })
  })
})