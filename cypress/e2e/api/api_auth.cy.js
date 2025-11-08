describe('API - Autenticação', () => {
  it('Deve registrar um novo usuário', () => {
    const email = `test${Date.now()}@example.com`

    cy.request('POST', `${Cypress.env('apiUrl')}/residents`, {
      name: 'User Test',
      email,
      password: '123456'
    }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body).to.have.property('email', email)
    })
  })

  it('Deve realizar login e retornar token', () => {
    const email = `login${Date.now()}@example.com`
    const password = '123456'

    cy.register(email, password)
    cy.login(email, password).then(() => {
      expect(Cypress.env('token')).to.exist
    })
  })
})