describe('API - Tarefas', () => {
  let token
  let categoryId
  let residentId

  before(() => {
    const email = `task${Date.now()}@example.com`
    const password = '123456'

    //Registra e depois faz o login
    cy.register(email, password).then(() => {
      cy.login(email, password).then((res) => {
        console.log('Resposta do login:', res.body)
        token = res.body.token
        residentId = res.body.resident.id
        Cypress.env('token', token)
        console.log('Token salvo no Cypress.env:', token)
        console.log('Resident ID:', residentId)

        // Criar uma categoria para usar nos testes
        cy.request({
          method: 'POST',
          url: `${Cypress.env('apiUrl')}/categories`,
          headers: { Authorization: `Bearer ${token}` },
          body: { name: 'Limpeza', description: 'Tarefas de limpeza' }
        }).then((catRes) => {
          categoryId = catRes.body.id
          console.log('Category ID:', categoryId)
        })
      })
    })
  })

  it('Deve listar tarefas', () => {
    console.log('Token usado para listar:', token)
    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      expect(res.status).to.eq(200)
      expect(res.body).to.be.an('array')
    })
  })

  it('Deve criar uma tarefa', () => {
    console.log('Criando tarefa com token:', token)
    const body = {
      title: 'Lavar a louça',
      description: 'Lavar toda a louça do almoço',
      categoryId: categoryId,
      residentId: residentId,
      status: 'pending',
      priority: 'medium',
      dueDate: new Date().toISOString().split('T')[0]
    }

    console.log('Corpo enviado:', body)

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
      body,
    }).then((res) => {
      console.log('Resposta do servidor:', res.body)
      expect(res.status).to.eq(201)
      expect(res.body).to.have.property('title', 'Lavar a louça')
      expect(res.body).to.have.property('categoryId', categoryId)
      expect(res.body).to.have.property('status', 'pending')
    })
  })

  it('Deve atualizar uma tarefa', () => {
    // Primeiro criar uma tarefa
    const createBody = {
      title: 'Tarefa para atualizar',
      description: 'Descrição original',
      categoryId: categoryId,
      residentId: residentId,
      status: 'pending',
      priority: 'low'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
      body: createBody,
    }).then((createRes) => {
      const taskId = createRes.body.id

      // Depois atualizar
      const updateBody = {
        title: 'Tarefa atualizada',
        status: 'completed',
        priority: 'high'
      }

      cy.request({
        method: 'PUT',
        url: `${Cypress.env('apiUrl')}/tasks/${taskId}`,
        headers: { Authorization: `Bearer ${token}` },
        body: updateBody,
      }).then((updateRes) => {
        expect(updateRes.status).to.eq(200)
        expect(updateRes.body).to.have.property('title', 'Tarefa atualizada')
        expect(updateRes.body).to.have.property('status', 'completed')
        expect(updateRes.body).to.have.property('priority', 'high')
      })
    })
  })

  it('Deve deletar uma tarefa', () => {
    // Primeiro criar uma tarefa
    const createBody = {
      title: 'Tarefa para deletar',
      description: 'Esta tarefa será deletada',
      categoryId: categoryId,
      residentId: residentId,
      status: 'pending'
    }

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
      body: createBody,
    }).then((createRes) => {
      const taskId = createRes.body.id

      // Depois deletar
      cy.request({
        method: 'DELETE',
        url: `${Cypress.env('apiUrl')}/tasks/${taskId}`,
        headers: { Authorization: `Bearer ${token}` },
      }).then((deleteRes) => {
        expect(deleteRes.status).to.eq(200)

        // Verificar que não existe mais
        cy.request({
          method: 'GET',
          url: `${Cypress.env('apiUrl')}/tasks/${taskId}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false
        }).then((getRes) => {
          expect(getRes.status).to.eq(404)
        })
      })
    })
  })
})