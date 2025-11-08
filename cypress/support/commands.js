// API Authentication Commands
Cypress.Commands.add('login', (email, password) => {
  return cy.request('POST', `${Cypress.env('apiUrl')}/auth/login`, { email, password })
    .then((res) => {
      expect(res.status).to.eq(200)
      Cypress.env('token', res.body.token)
      return res
    })
})

Cypress.Commands.add('register', (email, password, name = 'Cypress User') => {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/residents`,
    body: {
      name,
      email,
      password
    }
  })
})

Cypress.Commands.add('authHeaders', () => {
  return {
    Authorization: `Bearer ${Cypress.env('token')}`,
  }
})

Cypress.Commands.add('apiRequest', (method, endpoint, body = null) => {
  const options = {
    method,
    url: `${Cypress.env('apiUrl')}${endpoint}`,
    headers: {
      Authorization: `Bearer ${Cypress.env('token')}`
    }
  }

  if (body) {
    options.body = body
  }

  return cy.request(options)
})