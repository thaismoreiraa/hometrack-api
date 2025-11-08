const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Resident API - Integration Tests', () => {
  let authToken
  let residentId

  before(async function () {
    const testUser = {
      name: 'Resident Test User',
      email: `residenttest${Date.now()}@example.com`,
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
  })

  //  GET all residents
  describe('GET /api/residents', () => {
    it('should get all residents', async () => {
      const res = await request(app)
        .get('/api/residents')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.be.an('array')
      expect(res.body.length).to.be.greaterThan(0)
      res.body.forEach(r => {
        expect(r).to.not.have.property('password')
      })
    })

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/residents')
        .expect(401)
    })
  })

  describe('GET /api/residents/:id', () => {
    it('should get resident by id', async () => {
      const res = await request(app)
        .get(`/api/residents/${residentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('id', residentId)
      expect(res.body).to.have.property('name')
      expect(res.body).to.have.property('email')
      expect(res.body).to.not.have.property('password')
    })

    it('should return 404 for non-existent resident', async () => {
      const res = await request(app)
        .get('/api/residents/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)

      expect(res.body).to.have.property('error')
    })
  })

  
  describe('POST /api/residents', () => {
    it('should register a new resident successfully', async () => {
      const newUser = {
        name: 'Test Resident',
        email: `newuser${Date.now()}@example.com`,
        password: 'password123'
      }

      const res = await request(app)
        .post('/api/residents')
        .send(newUser)
        .expect(201)

      expect(res.body.email).to.equal(newUser.email)
      expect(res.body).to.not.have.property('password')
    })

    it('should return 400 for invalid email', async  () => {
      const res = await request(app)
        .post('/api/residents')
        .send({
          name: 'Invalid Email User',
          email: 'invalid-email',
          password: 'password123'
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 400 for short password', async () => {
      const res = await request(app)
        .post('/api/residents')
        .send({
          name: 'Short Password',
          email: `short${Date.now()}@example.com`,
          password: '123'
        })
        .expect(400)

      expect(res.body).to.have.property('error')
    })

    it('should return 409 for duplicate email', async () => {
      const dupUser = {
        name: 'Duplicate User',
        email: `dup${Date.now()}@example.com`,
        password: 'password123'
      }

      await request(app)
        .post('/api/residents')
        .send(dupUser)
        .expect(201)

      const res = await request(app)
        .post('/api/residents')
        .send(dupUser)
        .expect(409)

      expect(res.body).to.have.property('error')
    })
  })


  describe('PUT /api/residents/:id', () => {
    it('should update resident name', async () => {
      const res = await request(app)
        .put(`/api/residents/${residentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Resident' })
        .expect(200)

      expect(res.body.name).to.equal('Updated Resident')
      expect(res.body).to.not.have.property('password')
    })

    it('should update resident password', async () => {
      const res = await request(app)
        .put(`/api/residents/${residentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ password: 'newpassword123' })
        .expect(200)

      expect(res.body).to.not.have.property('password')
    })

    it('should return 404 for non-existent resident', async () => {
      await request(app)
        .put('/api/residents/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Not Found' })
        .expect(404)
    })
  })

  
  describe('DELETE /api/residents/:id', () => {
    let tempResidentId
    let tempToken

    before(async () => {
      const tempUser = {
        name: 'Temp User',
        email: `temp${Date.now()}@example.com`,
        password: 'password123'
      }

      const register = await request(app)
        .post('/api/residents')
        .send(tempUser)
        .expect(201)

      tempResidentId = register.body.id

   
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: tempUser.email,
          password: tempUser.password
        })
        .expect(200)

      tempToken = loginRes.body.token
    })

    it('should delete resident successfully', async () => {
      const res = await request(app)
        .delete(`/api/residents/${tempResidentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)

      expect(res.body).to.have.property('message')
    })

    it('should return 404 for non-existent resident', async () => {
      const res = await request(app)
        .delete('/api/residents/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404)

      expect(res.body).to.have.property('error')
    })
  })
})