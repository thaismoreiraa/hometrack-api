describe('API - Reabastecimento', () => {
  let token
  let productId
  let residentId

  before(() => {
    const email = `restock${Date.now()}@example.com`
    const password = '123456'

    cy.register(email, password)
    cy.login(email, password).then((res) => {
      token = Cypress.env('token')
      residentId = res.body.resident.id

      // Criar categoria e produto para usar nos testes
      cy.request({
        method: 'POST',
        url: `${Cypress.env('apiUrl')}/categories`,
        headers: { Authorization: `Bearer ${token}` },
        body: { name: 'Limpeza', description: 'Produtos de limpeza' }
      }).then((catRes) => {
        cy.request({
          method: 'POST',
          url: `${Cypress.env('apiUrl')}/products`,
          headers: { Authorization: `Bearer ${token}` },
          body: {
            name: 'Sabão em Pó',
            category: catRes.body.id,
            currentQuantity: 5,
            minimumQuantity: 3,
            unit: 'kg'
          }
        }).then((prodRes) => {
          productId = prodRes.body.id
        })
      })
    })
  })

  it('Deve listar histórico de reabastecimento', () => {
    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/restock`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      expect(res.status).to.eq(200)
      expect(res.body).to.be.an('array')
    })
  })

  it('Deve registrar um reabastecimento', () => {
    const body = {
      productId: productId,
      residentId: residentId,
      quantity: 10,
      notes: 'Reabastecimento de teste'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/restock`,
      headers: { Authorization: `Bearer ${token}` },
      body,
    }).then((res) => {
      expect(res.status).to.eq(201)
      expect(res.body).to.have.property('productId', productId)
      expect(res.body).to.have.property('quantity', 10)

      // Verificar que o estoque do produto foi atualizado
      cy.request({
        method: 'GET',
        url: `${Cypress.env('apiUrl')}/products/${productId}`,
        headers: { Authorization: `Bearer ${token}` },
      }).then((prodRes) => {
        expect(prodRes.body.currentQuantity).to.be.greaterThan(5)
      })
    })
  })

  it('Deve atualizar um registro de reabastecimento', () => {
    // Criar reabastecimento
    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/restock`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        productId: productId,
        residentId: residentId,
        quantity: 5,
        notes: 'Reabastecimento original'
      },
    }).then((createRes) => {
      const restockId = createRes.body.id

      // Atualizar reabastecimento
      cy.request({
        method: 'PUT',
        url: `${Cypress.env('apiUrl')}/restock/${restockId}`,
        headers: { Authorization: `Bearer ${token}` },
        body: {
          quantity: 8,
          notes: 'Reabastecimento atualizado'
        },
      }).then((updateRes) => {
        expect(updateRes.status).to.eq(200)
        expect(updateRes.body).to.have.property('quantity', 8)
      })
    })
  })

  it('Deve deletar um registro de reabastecimento', () => {
    // Obter estoque atual
    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/products/${productId}`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((initialProdRes) => {
      const initialStock = initialProdRes.body.currentQuantity

      // Criar reabastecimento
      cy.request({
        method: 'POST',
        url: `${Cypress.env('apiUrl')}/restock`,
        headers: { Authorization: `Bearer ${token}` },
        body: {
          productId: productId,
          residentId: residentId,
          quantity: 3,
          notes: 'Reabastecimento para deletar'
        },
      }).then((createRes) => {
        const restockId = createRes.body.id

        // Deletar reabastecimento
        cy.request({
          method: 'DELETE',
          url: `${Cypress.env('apiUrl')}/restock/${restockId}`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((deleteRes) => {
          expect(deleteRes.status).to.eq(200)

          // Verificar que o estoque foi revertido
          cy.request({
            method: 'GET',
            url: `${Cypress.env('apiUrl')}/products/${productId}`,
            headers: { Authorization: `Bearer ${token}` },
          }).then((finalProdRes) => {
            expect(finalProdRes.body.currentQuantity).to.be.lessThan(initialStock + 3)
          })
        })
      })
    })
  })
})
