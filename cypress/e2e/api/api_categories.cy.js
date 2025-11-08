describe('API - Categorias', () => {
  let token

  before(() => {
    const email = `category${Date.now()}@example.com`
    const password = '123456'

    cy.register(email, password)
    cy.login(email, password).then(() => {
      token = Cypress.env('token')
    })
  })

  it('Deve listar categorias', () => {
    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/categories`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      expect(res.status).to.eq(200)
      expect(res.body).to.be.an('array')
    })
  })

  it('Deve criar uma categoria', () => {
    const body = {
      name: `Categoria Teste ${Date.now()}`,
      description: 'Descrição da categoria de teste'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/categories`,
      headers: { Authorization: `Bearer ${token}` },
      body,
    }).then((res) => {
      expect(res.status).to.eq(201)
      expect(res.body).to.have.property('name')
      expect(res.body).to.have.property('description', body.description)
    })
  })

  it('Deve atualizar uma categoria', () => {
    // Criar categoria
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/categories`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Categoria Original',
        description: 'Descrição original'
      },
    }).then((createRes) => {
      const categoryId = createRes.body.id

      // Atualizar categoria
      cy.request({
        method: 'PUT',
        url: `${Cypress.env('apiUrl')}/categories/${categoryId}`,
        headers: { Authorization: `Bearer ${token}` },
        body: {
          name: 'Categoria Atualizada',
          description: 'Descrição atualizada'
        },
      }).then((updateRes) => {
        expect(updateRes.status).to.eq(200)
        expect(updateRes.body).to.have.property('name', 'Categoria Atualizada')
        expect(updateRes.body).to.have.property('description', 'Descrição atualizada')
      })
    })
  })

  it('Deve deletar uma categoria', () => {
    // Criar categoria
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/categories`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Categoria Para Deletar',
        description: 'Esta categoria será deletada'
      },
    }).then((createRes) => {
      const categoryId = createRes.body.id

      // Deletar categoria
      cy.request({
        method: 'DELETE',
        url: `${Cypress.env('apiUrl')}/categories/${categoryId}`,
        headers: { Authorization: `Bearer ${token}` },
      }).then((deleteRes) => {
        expect(deleteRes.status).to.eq(200)

        // Verificar que não existe mais
        cy.request({
          method: 'GET',
          url: `${Cypress.env('apiUrl')}/categories/${categoryId}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false
        }).then((getRes) => {
          expect(getRes.status).to.eq(404)
        })
      })
    })
  })
})
