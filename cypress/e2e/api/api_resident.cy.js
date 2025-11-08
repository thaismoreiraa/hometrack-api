describe('API - Moradores', () => {
  let token;

  before(() => {
    const email = `resident${Date.now()}@example.com`
    const password = '123456'

    cy.register(email, password)
    cy.login(email, password).then(() => {
      token = Cypress.env('token')
    })
  })

  it('Deve listar moradores', () => {
    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/residents`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      expect(res.status).to.eq(200)
      expect(res.body).to.be.an('array')
      expect(res.body.length).to.be.greaterThan(0)
    })
  })

  it('Deve criar um novo morador', () => {
    const email = `newresident${Date.now()}@example.com`

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/residents`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Novo Morador Teste',
        email: email,
        password: '123456',
        phone: '11999999999',
        room: '101'
      }
    }).then((res) => {
      expect(res.status).to.eq(201)
      expect(res.body).to.have.property('email', email)
      expect(res.body).to.have.property('name', 'Novo Morador Teste')
    })
  })

  it('Deve atualizar um morador', () => {
    const email = `updateresident${Date.now()}@example.com`

    // Criar morador
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/residents`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Morador Original',
        email: email,
        password: '123456'
      }
    }).then((createRes) => {
      const residentId = createRes.body.id

      // Atualizar morador
      cy.request({
        method: 'PUT',
        url: `${Cypress.env('apiUrl')}/residents/${residentId}`,
        headers: { Authorization: `Bearer ${token}` },
        body: {
          name: 'Morador Atualizado',
          phone: '11988888888',
          room: '202'
        }
      }).then((updateRes) => {
        expect(updateRes.status).to.eq(200)
        expect(updateRes.body).to.have.property('name', 'Morador Atualizado')
        expect(updateRes.body).to.have.property('phone', '11988888888')
      })
    })
  })

  it('Deve deletar um morador', () => {
    const email = `deleteresident${Date.now()}@example.com`

    // Criar morador
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/residents`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Morador Para Deletar',
        email: email,
        password: '123456'
      }
    }).then((createRes) => {
      const residentId = createRes.body.id

      // Deletar morador
      cy.request({
        method: 'DELETE',
        url: `${Cypress.env('apiUrl')}/residents/${residentId}`,
        headers: { Authorization: `Bearer ${token}` },
      }).then((deleteRes) => {
        expect(deleteRes.status).to.eq(200)

        // Verificar que não existe mais
        cy.request({
          method: 'GET',
          url: `${Cypress.env('apiUrl')}/residents/${residentId}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false
        }).then((getRes) => {
          expect(getRes.status).to.eq(404)
        })
      })
    })
  })
})