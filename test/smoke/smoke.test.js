const request = require('supertest')
const { expect } = require('chai')
const app = require('../../src/server')

describe('Smoke Test', () => {
  it('API deve responder no endpoint /health', async () => {
    const res = await request(app).get('/health')
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property('status', 'OK')
  });

  it('Deve retornar mensagem de boas-vindas no endpoint raiz /', async () => {
    const res = await request(app).get('/')
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property('message').that.includes('Bem-vindo')
  })
})