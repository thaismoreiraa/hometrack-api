# 🎯 Cenários de Teste - Black Box Testing

> **Black Box Testing**: Técnica de teste que valida funcionalidades sem conhecimento da estrutura interna do código, focando apenas em entradas e saídas esperadas.

---

## 📋 Índice
1. [Autenticação](#autenticação)
2. [Moradores](#moradores)
3. [Categorias](#categorias)
4. [Tarefas](#tarefas)
5. [Produtos](#produtos)
6. [Reabastecimento](#reabastecimento)
7. [Notificações](#notificações)

---

## 1. Autenticação

### BB-AUTH-001: Login com credenciais válidas
**Entrada:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 200
- Resposta contém: `{ "resident": {...}, "token": "..." }`
- Token JWT válido

### BB-AUTH-002: Login sem email
**Entrada:**
```json
{
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Email e senha são obrigatórios"

### BB-AUTH-003: Login sem senha
**Entrada:**
```json
{
  "email": "joao@email.com"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Email e senha são obrigatórios"

### BB-AUTH-004: Login com email inválido (sem @)
**Entrada:**
```json
{
  "email": "joaoemail.com",
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Email válido é obrigatório"

### BB-AUTH-005: Login com email não cadastrado
**Entrada:**
```json
{
  "email": "naoexiste@email.com",
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 401
- Mensagem: "Email ou senha inválidos"

### BB-AUTH-006: Login com senha incorreta
**Entrada:**
```json
{
  "email": "joao@email.com",
  "password": "senhaerrada"
}
```
**Saída Esperada:**
- Status: 401
- Mensagem: "Email ou senha inválidos"

### BB-AUTH-007: Login com campos vazios
**Entrada:**
```json
{
  "email": "",
  "password": ""
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Email e senha são obrigatórios"

---

## 2. Moradores

### BB-RES-001: Criar morador com dados válidos
**Entrada:**
```json
{
  "name": "Maria Silva",
  "email": "maria@email.com",
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 201
- Resposta contém morador criado sem campo password
- ID gerado automaticamente

### BB-RES-002: Criar morador sem nome
**Entrada:**
```json
{
  "email": "teste@email.com",
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Nome é obrigatório"

### BB-RES-003: Criar morador com email inválido
**Entrada:**
```json
{
  "name": "João",
  "email": "emailinvalido",
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Email válido é obrigatório"

### BB-RES-004: Criar morador com senha menor que 6 caracteres
**Entrada:**
```json
{
  "name": "João",
  "email": "joao@email.com",
  "password": "123"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Senha deve ter no mínimo 6 caracteres"

### BB-RES-005: Criar morador com email duplicado
**Entrada:**
```json
{
  "name": "Pedro",
  "email": "joao@email.com",  // Email já existente
  "password": "senha123"
}
```
**Saída Esperada:**
- Status: 409
- Mensagem: "Email já cadastrado"

### BB-RES-006: Buscar morador existente por ID
**Entrada:**
- GET /api/residents/1

**Saída Esperada:**
- Status: 200
- Resposta contém dados do morador sem password

### BB-RES-007: Buscar morador inexistente
**Entrada:**
- GET /api/residents/999

**Saída Esperada:**
- Status: 404
- Mensagem: "Morador não encontrado"

### BB-RES-008: Listar todos os moradores
**Entrada:**
- GET /api/residents

**Saída Esperada:**
- Status: 200
- Array de moradores (sem campo password)

### BB-RES-009: Atualizar morador com dados válidos
**Entrada:**
- PUT /api/residents/1
```json
{
  "name": "João Silva Atualizado",
  "email": "joao.novo@email.com"
}
```
**Saída Esperada:**
- Status: 200
- Morador atualizado sem password

### BB-RES-010: Atualizar morador com email já em uso
**Entrada:**
- PUT /api/residents/1
```json
{
  "email": "maria@email.com"  // Email de outro morador
}
```
**Saída Esperada:**
- Status: 409
- Mensagem: "Email já está em uso"

### BB-RES-011: Deletar morador sem tarefas pendentes
**Entrada:**
- DELETE /api/residents/1

**Saída Esperada:**
- Status: 200
- Mensagem: "Morador excluído com sucesso"

### BB-RES-012: Deletar morador com tarefas pendentes
**Entrada:**
- DELETE /api/residents/1 (com tarefas pendentes)

**Saída Esperada:**
- Status: 400
- Mensagem: "Não é possível excluir morador com tarefas pendentes"

### BB-RES-013: Deletar morador inexistente
**Entrada:**
- DELETE /api/residents/999

**Saída Esperada:**
- Status: 404
- Mensagem: "Morador não encontrado"

---

## 3. Categorias

### BB-CAT-001: Criar categoria com nome válido
**Entrada:**
```json
{
  "name": "Limpeza",
  "description": "Tarefas de limpeza da casa"
}
```
**Saída Esperada:**
- Status: 201
- Categoria criada com ID gerado

### BB-CAT-002: Criar categoria sem nome
**Entrada:**
```json
{
  "description": "Descrição"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Nome da categoria é obrigatório"

### BB-CAT-003: Listar todas as categorias
**Entrada:**
- GET /api/categories

**Saída Esperada:**
- Status: 200
- Array de categorias

### BB-CAT-004: Buscar categoria existente
**Entrada:**
- GET /api/categories/1

**Saída Esperada:**
- Status: 200
- Dados da categoria

### BB-CAT-005: Buscar categoria inexistente
**Entrada:**
- GET /api/categories/999

**Saída Esperada:**
- Status: 404
- Mensagem: "Categoria não encontrada"

### BB-CAT-006: Atualizar categoria válida
**Entrada:**
- PUT /api/categories/1
```json
{
  "name": "Limpeza Geral",
  "description": "Nova descrição"
}
```
**Saída Esperada:**
- Status: 200
- Categoria atualizada

### BB-CAT-007: Deletar categoria sem tarefas
**Entrada:**
- DELETE /api/categories/1

**Saída Esperada:**
- Status: 200
- Mensagem: "Categoria excluída com sucesso"

### BB-CAT-008: Deletar categoria com tarefas associadas
**Entrada:**
- DELETE /api/categories/1 (com tarefas)

**Saída Esperada:**
- Status: 400
- Mensagem: "Não é possível excluir categoria com tarefas associadas"

---

## 4. Tarefas

### BB-TASK-001: Criar tarefa com dados mínimos obrigatórios
**Entrada:**
```json
{
  "title": "Lavar louça",
  "categoryId": 1
}
```
**Saída Esperada:**
- Status: 201
- Tarefa criada com status "pending" e priority "medium"

### BB-TASK-002: Criar tarefa completa
**Entrada:**
```json
{
  "title": "Passar aspirador",
  "description": "Passar em todos os cômodos",
  "categoryId": 1,
  "priority": "high",
  "residentId": 1,
  "dueDate": "2025-12-31"
}
```
**Saída Esperada:**
- Status: 201
- Tarefa criada e notificação enviada ao morador

### BB-TASK-003: Criar tarefa sem título
**Entrada:**
```json
{
  "categoryId": 1
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Título da tarefa é obrigatório"

### BB-TASK-004: Criar tarefa sem categoria
**Entrada:**
```json
{
  "title": "Tarefa sem categoria"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Categoria é obrigatória"

### BB-TASK-005: Criar tarefa com categoria inexistente
**Entrada:**
```json
{
  "title": "Tarefa",
  "categoryId": 999
}
```
**Saída Esperada:**
- Status: 404
- Mensagem: "Categoria não encontrada"

### BB-TASK-006: Criar tarefa com prioridade inválida
**Entrada:**
```json
{
  "title": "Tarefa",
  "categoryId": 1,
  "priority": "urgente"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Prioridade deve ser: low, medium ou high"

### BB-TASK-007: Criar tarefa com morador inexistente
**Entrada:**
```json
{
  "title": "Tarefa",
  "categoryId": 1,
  "residentId": 999
}
```
**Saída Esperada:**
- Status: 404
- Mensagem: "Morador não encontrado"

### BB-TASK-008: Listar todas as tarefas
**Entrada:**
- GET /api/tasks

**Saída Esperada:**
- Status: 200
- Array de tarefas

### BB-TASK-009: Listar tarefas filtradas por categoria
**Entrada:**
- GET /api/tasks?categoryId=1

**Saída Esperada:**
- Status: 200
- Array apenas com tarefas da categoria 1

### BB-TASK-010: Listar tarefas filtradas por morador
**Entrada:**
- GET /api/tasks?residentId=1

**Saída Esperada:**
- Status: 200
- Array apenas com tarefas do morador 1

### BB-TASK-011: Listar tarefas filtradas por status
**Entrada:**
- GET /api/tasks?status=completed

**Saída Esperada:**
- Status: 200
- Array apenas com tarefas completadas

### BB-TASK-012: Buscar tarefa existente
**Entrada:**
- GET /api/tasks/1

**Saída Esperada:**
- Status: 200
- Dados da tarefa

### BB-TASK-013: Buscar tarefa inexistente
**Entrada:**
- GET /api/tasks/999

**Saída Esperada:**
- Status: 404
- Mensagem: "Tarefa não encontrada"

### BB-TASK-014: Atribuir tarefa a morador válido
**Entrada:**
- PATCH /api/tasks/1/assign
```json
{
  "residentId": 2
}
```
**Saída Esperada:**
- Status: 200
- Tarefa atualizada e notificação enviada

### BB-TASK-015: Atribuir tarefa a morador inexistente
**Entrada:**
- PATCH /api/tasks/1/assign
```json
{
  "residentId": 999
}
```
**Saída Esperada:**
- Status: 404
- Mensagem: "Morador não encontrado"

### BB-TASK-016: Atualizar status para in_progress
**Entrada:**
- PATCH /api/tasks/1/status
```json
{
  "status": "in_progress"
}
```
**Saída Esperada:**
- Status: 200
- Tarefa com status atualizado

### BB-TASK-017: Atualizar status para completed
**Entrada:**
- PATCH /api/tasks/1/status
```json
{
  "status": "completed"
}
```
**Saída Esperada:**
- Status: 200
- Tarefa com status atualizado

### BB-TASK-018: Atualizar status inválido
**Entrada:**
- PATCH /api/tasks/1/status
```json
{
  "status": "cancelada"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Status inválido. Use: pending, in_progress ou completed"

### BB-TASK-019: Auto-atribuir responsável (primeira vez)
**Entrada:**
- POST /api/tasks/1/auto-assign

**Saída Esperada:**
- Status: 200
- Tarefa atribuída ao primeiro morador
- Notificação enviada

### BB-TASK-020: Auto-atribuir responsável (rotação)
**Entrada:**
- POST /api/tasks/1/auto-assign (segunda vez)

**Saída Esperada:**
- Status: 200
- Tarefa atribuída ao próximo morador na rotação

### BB-TASK-021: Atualizar tarefa completa
**Entrada:**
- PUT /api/tasks/1
```json
{
  "title": "Título atualizado",
  "description": "Nova descrição",
  "priority": "low",
  "dueDate": "2026-01-01"
}
```
**Saída Esperada:**
- Status: 200
- Tarefa atualizada

### BB-TASK-022: Deletar tarefa existente
**Entrada:**
- DELETE /api/tasks/1

**Saída Esperada:**
- Status: 200
- Mensagem: "Tarefa excluída com sucesso"

---

## 5. Produtos

### BB-PROD-001: Criar produto com dados válidos
**Entrada:**
```json
{
  "name": "Sabão em pó",
  "category": "Limpeza",
  "minimumQuantity": 2,
  "currentQuantity": 5,
  "unit": "un",
  "description": "Sabão para roupas"
}
```
**Saída Esperada:**
- Status: 201
- Produto criado

### BB-PROD-002: Criar produto sem nome
**Entrada:**
```json
{
  "minimumQuantity": 2,
  "currentQuantity": 5
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Nome do produto é obrigatório"

### BB-PROD-003: Criar produto com quantidade mínima negativa
**Entrada:**
```json
{
  "name": "Produto",
  "minimumQuantity": -1,
  "currentQuantity": 5
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Quantidade mínima deve ser maior ou igual a zero"

### BB-PROD-004: Criar produto com quantidade atual negativa
**Entrada:**
```json
{
  "name": "Produto",
  "minimumQuantity": 2,
  "currentQuantity": -5
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Quantidade atual deve ser maior ou igual a zero"

### BB-PROD-005: Listar todos os produtos
**Entrada:**
- GET /api/products

**Saída Esperada:**
- Status: 200
- Array de produtos

### BB-PROD-006: Listar produtos com estoque baixo
**Entrada:**
- GET /api/products/low-stock

**Saída Esperada:**
- Status: 200
- Array apenas com produtos onde currentQuantity <= minimumQuantity

### BB-PROD-007: Buscar produto existente
**Entrada:**
- GET /api/products/1

**Saída Esperada:**
- Status: 200
- Dados do produto

### BB-PROD-008: Buscar produto inexistente
**Entrada:**
- GET /api/products/999

**Saída Esperada:**
- Status: 404
- Mensagem: "Produto não encontrado"

### BB-PROD-009: Atualizar estoque (adicionar)
**Entrada:**
- PATCH /api/products/1/stock
```json
{
  "quantity": 3,
  "operation": "add"
}
```
**Saída Esperada:**
- Status: 200
- currentQuantity aumentado em 3

### BB-PROD-010: Atualizar estoque (subtrair)
**Entrada:**
- PATCH /api/products/1/stock
```json
{
  "quantity": 2,
  "operation": "subtract"
}
```
**Saída Esperada:**
- Status: 200
- currentQuantity diminuído em 2

### BB-PROD-011: Atualizar estoque (definir)
**Entrada:**
- PATCH /api/products/1/stock
```json
{
  "quantity": 10,
  "operation": "set"
}
```
**Saída Esperada:**
- Status: 200
- currentQuantity = 10

### BB-PROD-012: Atualizar estoque com operação inválida
**Entrada:**
- PATCH /api/products/1/stock
```json
{
  "quantity": 5,
  "operation": "multiplicar"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Operação inválida. Use: add, subtract ou set"

### BB-PROD-013: Atualizar estoque resultando em negativo
**Entrada:**
- PATCH /api/products/1/stock (com currentQuantity = 2)
```json
{
  "quantity": 5,
  "operation": "subtract"
}
```
**Saída Esperada:**
- Status: 400
- Mensagem: "Quantidade não pode ser negativa"

### BB-PROD-014: Atribuir responsável a produto
**Entrada:**
- POST /api/products/1/assign-responsible
```json
{
  "residentId": 1
}
```
**Saída Esperada:**
- Status: 200
- Produto com nextResponsibleId atualizado

### BB-PROD-015: Deletar produto existente
**Entrada:**
- DELETE /api/products/1

**Saída Esperada:**
- Status: 200
- Mensagem: "Produto excluído com sucesso"

---

## 6. Reabastecimento

### BB-REST-001: Registrar reabastecimento válido
**Entrada:**
- POST /api/restock
```json
{
  "productId": 1,
  "residentId": 1,
  "quantity": 5
}
```
**Saída Esperada:**
- Status: 201
- Histórico criado e estoque do produto aumentado

### BB-REST-002: Registrar reabastecimento com produto inexistente
**Entrada:**
```json
{
  "productId": 999,
  "residentId": 1,
  "quantity": 5
}
```
**Saída Esperada:**
- Status: 404
- Mensagem: "Produto não encontrado"

### BB-REST-003: Registrar reabastecimento com morador inexistente
**Entrada:**
```json
{
  "productId": 1,
  "residentId": 999,
  "quantity": 5
}
```
**Saída Esperada:**
- Status: 404
- Mensagem: "Morador não encontrado"

### BB-REST-004: Listar histórico completo
**Entrada:**
- GET /api/restock/history

**Saída Esperada:**
- Status: 200
- Array com todos os reabastecimentos

### BB-REST-005: Listar histórico de produto específico
**Entrada:**
- GET /api/restock/history?productId=1

**Saída Esperada:**
- Status: 200
- Array com reabastecimentos apenas do produto 1

### BB-REST-006: Listar produtos que precisam reabastecimento
**Entrada:**
- GET /api/restock/needed

**Saída Esperada:**
- Status: 200
- Array com produtos em estoque baixo e responsáveis atribuídos

### BB-REST-007: Auto-atribuir responsável por reabastecimento
**Entrada:**
- POST /api/restock/products/1/auto-assign

**Saída Esperada:**
- Status: 200
- Produto com responsável atribuído
- Notificação enviada ao morador

---

## 7. Notificações

### BB-NOT-001: Listar notificações do usuário
**Entrada:**
- GET /api/notifications (com token do morador 1)

**Saída Esperada:**
- Status: 200
- Array de notificações do morador 1

### BB-NOT-002: Listar notificações não lidas
**Entrada:**
- GET /api/notifications/unread

**Saída Esperada:**
- Status: 200
- Array apenas com notificações read=false

### BB-NOT-003: Obter contagem de não lidas
**Entrada:**
- GET /api/notifications/unread/count

**Saída Esperada:**
- Status: 200
- Número de notificações não lidas

### BB-NOT-004: Marcar notificação como lida
**Entrada:**
- PATCH /api/notifications/1/read

**Saída Esperada:**
- Status: 200
- Notificação com read=true

### BB-NOT-005: Marcar notificação de outro usuário
**Entrada:**
- PATCH /api/notifications/5/read (notificação do morador 2)

**Saída Esperada:**
- Status: 403
- Mensagem: "Você não tem permissão para marcar esta notificação"

### BB-NOT-006: Marcar todas como lidas
**Entrada:**
- PATCH /api/notifications/read-all

**Saída Esperada:**
- Status: 200
- Todas notificações do usuário marcadas como lidas

### BB-NOT-007: Deletar notificação própria
**Entrada:**
- DELETE /api/notifications/1

**Saída Esperada:**
- Status: 200
- Notificação excluída

### BB-NOT-008: Deletar notificação de outro usuário
**Entrada:**
- DELETE /api/notifications/5 (notificação do morador 2)

**Saída Esperada:**
- Status: 403
- Mensagem: "Você não tem permissão para excluir esta notificação"

---

## 8. Autenticação e Autorização

### BB-SEC-001: Acessar endpoint protegido sem token
**Entrada:**
- GET /api/residents (sem header Authorization)

**Saída Esperada:**
- Status: 401
- Mensagem: "Token não fornecido"

### BB-SEC-002: Acessar endpoint com token malformatado
**Entrada:**
- GET /api/residents
- Header: `Authorization: token123`

**Saída Esperada:**
- Status: 401
- Mensagem: "Erro no formato do token"

### BB-SEC-003: Acessar endpoint com token inválido
**Entrada:**
- GET /api/residents
- Header: `Authorization: Bearer tokeninvalido`

**Saída Esperada:**
- Status: 401
- Mensagem: "Token inválido ou expirado"

### BB-SEC-004: Acessar endpoint com token válido
**Entrada:**
- GET /api/residents
- Header: `Authorization: Bearer <token-valido>`

**Saída Esperada:**
- Status: 200
- Dados retornados normalmente

---

## 📊 Resumo de Cobertura

| Módulo | Cenários | Cobertura |
|--------|----------|-----------|
| Autenticação | 7 | Validações de entrada, credenciais, formatos |
| Moradores | 13 | CRUD completo, validações, conflitos |
| Categorias | 8 | CRUD completo, relacionamentos |
| Tarefas | 22 | CRUD, filtros, atribuições, status, rotação |
| Produtos | 15 | CRUD, estoque, validações numéricas |
| Reabastecimento | 7 | Criação, histórico, auto-atribuição |
| Notificações | 8 | Listagem, marcação, permissões |
| Segurança | 4 | Token JWT, autorização |

**Total de Cenários Black Box: 84**

---

## 🎯 Tipos de Testes Cobertos

✅ **Testes Positivos**: Validam fluxo normal com dados válidos  
✅ **Testes Negativos**: Validam comportamento com dados inválidos  
✅ **Testes de Validação**: Verificam regras de negócio  
✅ **Testes de Boundary**: Limites de valores (negativos, zero, vazios)  
✅ **Testes de Conflito**: Duplicatas, relacionamentos, integridade  
✅ **Testes de Autorização**: Permissões e acesso a recursos  

---

*Documento gerado para HomeTrack API - Portfólio Final Mentoria 2.0*
