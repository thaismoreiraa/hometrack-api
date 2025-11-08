describe('API - Produtos', () => {
  let token
  let categoryId

  before(() => {
    const email = `product${Date.now()}@example.com`
    const password = '123456'

    cy.register(email, password)
    cy.login(email, password).then(() => {
      token = Cypress.env('token')

      // Criar uma categoria para usar nos testes
      cy.request({
        method: 'POST',
        url: `${Cypress.env('apiUrl')}/categories`,
        headers: { Authorization: `Bearer ${token}` },
        body: { name: 'Alimentos', description: 'Categoria de alimentos' }
      }).then((res) => {
        categoryId = res.body.id
      })
    })
  })

  it('Deve listar produtos', () => {
    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/products`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      expect(res.status).to.eq(200)
      expect(res.body).to.be.an('array')
    })
  })

  it('Deve criar um produto', () => {
    const body = {
      name: 'Arroz',
      category: categoryId,
      currentQuantity: 10,
      minimumQuantity: 5,
      unit: 'kg',
      description: 'Arroz branco'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/products`,
      headers: { Authorization: `Bearer ${token}` },
      body,
    }).then((res) => {
      expect(res.status).to.eq(201)
      expect(res.body).to.have.property('name', 'Arroz')
      expect(res.body).to.have.property('currentQuantity', 10)
      expect(res.body).to.have.property('minimumQuantity', 5)
    })
  })

  it('Deve atualizar um produto', () => {
    // Criar produto
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/products`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Feijão',
        category: categoryId,
        currentQuantity: 8,
        minimumQuantity: 3,
        unit: 'kg'
      },
    }).then((createRes) => {
      const productId = createRes.body.id

      // Atualizar produto
      cy.request({
        method: 'PUT',
        url: `${Cypress.env('apiUrl')}/products/${productId}`,
        headers: { Authorization: `Bearer ${token}` },
        body: {
          name: 'Feijão Preto',
          currentQuantity: 15,
          minimumQuantity: 5
        },
      }).then((updateRes) => {
        expect(updateRes.status).to.eq(200)
        expect(updateRes.body).to.have.property('name', 'Feijão Preto')
        expect(updateRes.body).to.have.property('currentQuantity', 15)
      })
    })
  })

  it('Deve deletar um produto', () => {
    // Criar produto
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/products`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Produto Para Deletar',
        category: categoryId,
        currentQuantity: 1,
        minimumQuantity: 1,
        unit: 'un'
      },
    }).then((createRes) => {
      const productId = createRes.body.id

      // Deletar produto
      cy.request({
        method: 'DELETE',
        url: `${Cypress.env('apiUrl')}/products/${productId}`,
        headers: { Authorization: `Bearer ${token}` },
      }).then((deleteRes) => {
        expect(deleteRes.status).to.eq(200)

        // Verificar que não existe mais
        cy.request({
          method: 'GET',
          url: `${Cypress.env('apiUrl')}/products/${productId}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false
        }).then((getRes) => {
          expect(getRes.status).to.eq(404)
        })
      })
    })
  })

  it('Deve identificar produto com estoque baixo', () => {
    // Criar produto com estoque baixo
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/products`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Produto Estoque Baixo',
        category: categoryId,
        currentQuantity: 2,
        minimumQuantity: 5,
        unit: 'un'
      },
    }).then((res) => {
      expect(res.status).to.eq(201)
      expect(res.body.currentQuantity).to.be.lessThan(res.body.minimumQuantity)
    })
  })
})
