# 📝 Casos de Teste Detalhados (Test Cases)

> **Test Cases**: Casos de teste formais com pré-condições, passos detalhados, dados de teste e resultados esperados.

---

## 📋 Índice
1. [Autenticação](#1-autenticação)
2. [Gestão de Moradores](#2-gestão-de-moradores)
3. [Gestão de Categorias](#3-gestão-de-categorias)
4. [Gestão de Tarefas](#4-gestão-de-tarefas)
5. [Gestão de Produtos](#5-gestão-de-produtos)
6. [Reabastecimento](#6-reabastecimento)
7. [Notificações](#7-notificações)

---

## 1. Autenticação

### TC-AUTH-001: Login de usuário com sucesso
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Usuário "João Silva" está cadastrado com email "joao@email.com" e senha "senha123"

**Dados de Teste:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Passos:**
1. Enviar requisição POST para `/api/auth/login`
2. Incluir no body os dados de teste acima
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Resposta contém:
  - Campo `resident` com dados do usuário (sem password)
  - Campo `token` com JWT válido
- Token pode ser decodificado e contém `id` e `email`
- Password não é retornado na resposta

**Resultado Pós-teste:**
- Usuário pode usar o token para acessar endpoints protegidos

---

### TC-AUTH-002: Falha no login - credenciais inválidas
**Prioridade:** Alta  
**Tipo:** Funcional, Negativo  

**Pré-condições:**
- API está rodando
- Usuário "joao@email.com" existe

**Dados de Teste:**
```json
{
  "email": "joao@email.com",
  "password": "senhaerrada"
}
```

**Passos:**
1. Enviar requisição POST para `/api/auth/login`
2. Incluir senha incorreta no body
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 401 Unauthorized
- Mensagem de erro: "Email ou senha inválidos"
- Token não é gerado
- Não revela se o email existe ou não (segurança)

---

### TC-AUTH-003: Falha no login - campos obrigatórios vazios
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando

**Dados de Teste:**
```json
{
  "email": "",
  "password": ""
}
```

**Passos:**
1. Enviar requisição POST para `/api/auth/login`
2. Incluir campos vazios
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem de erro: "Email e senha são obrigatórios"

---

### TC-AUTH-004: Falha no login - formato de email inválido
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando

**Dados de Teste:**
```json
{
  "email": "emailsemarroba",
  "password": "senha123"
}
```

**Passos:**
1. Enviar requisição POST para `/api/auth/login`
2. Incluir email sem @
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem de erro: "Email válido é obrigatório"

---

## 2. Gestão de Moradores

### TC-RES-001: Criar novo morador com sucesso
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Email "maria@email.com" não está cadastrado

**Dados de Teste:**
```json
{
  "name": "Maria Silva",
  "email": "maria@email.com",
  "password": "senha123456"
}
```

**Passos:**
1. Enviar requisição POST para `/api/residents`
2. Incluir dados do novo morador
3. Verificar a resposta
4. Verificar se senha foi criptografada (hash bcrypt)

**Resultado Esperado:**
- Status Code: 201 Created
- Resposta contém:
  - `id` gerado automaticamente
  - `name`: "Maria Silva"
  - `email`: "maria@email.com"
  - Campo `password` NÃO está presente na resposta
- Morador pode fazer login com as credenciais fornecidas

**Resultado Pós-teste:**
- Morador está disponível na listagem GET /api/residents
- Password está armazenado como hash bcrypt no banco

---

### TC-RES-002: Falha ao criar morador - email duplicado
**Prioridade:** Alta  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Morador com email "joao@email.com" já existe

**Dados de Teste:**
```json
{
  "name": "Pedro Costa",
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Passos:**
1. Enviar requisição POST para `/api/residents`
2. Usar email já cadastrado
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 409 Conflict
- Mensagem de erro: "Email já cadastrado"
- Nenhum novo morador é criado

---

### TC-RES-003: Falha ao criar morador - senha muito curta
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando

**Dados de Teste:**
```json
{
  "name": "Ana Santos",
  "email": "ana@email.com",
  "password": "123"
}
```

**Passos:**
1. Enviar requisição POST para `/api/residents`
2. Incluir senha com menos de 6 caracteres
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem de erro: "Senha deve ter no mínimo 6 caracteres"

---

### TC-RES-004: Listar todos os moradores
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Pelo menos 1 morador cadastrado
- Usuário autenticado com token válido

**Passos:**
1. Fazer login e obter token
2. Enviar requisição GET para `/api/residents`
3. Incluir header `Authorization: Bearer <token>`
4. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Resposta é um array de moradores
- Cada morador contém: id, name, email
- Campo `password` NÃO está presente em nenhum morador
- Array está ordenado por ID ou data de criação

---

### TC-RES-005: Buscar morador por ID existente
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador com ID 1 existe
- Usuário autenticado

**Passos:**
1. Enviar requisição GET para `/api/residents/1`
2. Incluir token de autenticação
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Resposta contém dados do morador ID 1
- Campo `password` não está presente

---

### TC-RES-006: Buscar morador por ID inexistente
**Prioridade:** Média  
**Tipo:** Funcional, Negativo  

**Pré-condições:**
- API está rodando
- ID 999 não existe

**Passos:**
1. Enviar requisição GET para `/api/residents/999`
2. Incluir token de autenticação
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 404 Not Found
- Mensagem de erro: "Morador não encontrado"

---

### TC-RES-007: Atualizar dados do morador
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador ID 1 existe
- Usuário autenticado

**Dados de Teste:**
```json
{
  "name": "João Silva Atualizado",
  "email": "joao.novo@email.com"
}
```

**Passos:**
1. Enviar requisição PUT para `/api/residents/1`
2. Incluir dados atualizados no body
3. Incluir token de autenticação
4. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Morador retornado com dados atualizados
- Email foi atualizado no sistema
- Se password foi incluído, foi criptografado

**Resultado Pós-teste:**
- GET /api/residents/1 retorna dados atualizados
- Login com novo email funciona

---

### TC-RES-008: Falha ao atualizar - email já em uso
**Prioridade:** Alta  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Morador ID 1 existe
- Morador ID 2 existe com email "maria@email.com"

**Dados de Teste:**
```json
{
  "email": "maria@email.com"
}
```

**Passos:**
1. Enviar requisição PUT para `/api/residents/1`
2. Tentar atualizar email para um já existente
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 409 Conflict
- Mensagem de erro: "Email já está em uso"
- Dados do morador 1 não foram alterados

---

### TC-RES-009: Deletar morador sem tarefas pendentes
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador ID 5 existe
- Morador não possui tarefas pendentes (pending ou in_progress)

**Passos:**
1. Verificar tarefas do morador: GET /api/tasks?residentId=5
2. Confirmar que não há tarefas pendentes
3. Enviar requisição DELETE para `/api/residents/5`
4. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Mensagem: "Morador excluído com sucesso"

**Resultado Pós-teste:**
- GET /api/residents/5 retorna 404
- Morador não aparece na listagem

---

### TC-RES-010: Falha ao deletar - morador com tarefas pendentes
**Prioridade:** Alta  
**Tipo:** Regra de Negócio, Negativo  

**Pré-condições:**
- API está rodando
- Morador ID 1 existe
- Morador possui tarefas com status "pending" ou "in_progress"

**Passos:**
1. Criar tarefa para morador 1: POST /api/tasks
2. Tentar deletar: DELETE /api/residents/1
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem de erro: "Não é possível excluir morador com tarefas pendentes"
- Morador não foi excluído

**Resultado Pós-teste:**
- Morador ainda existe no sistema
- Tarefas permanecem vinculadas ao morador

---

## 3. Gestão de Categorias

### TC-CAT-001: Criar categoria com sucesso
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Usuário autenticado

**Dados de Teste:**
```json
{
  "name": "Limpeza",
  "description": "Tarefas relacionadas à limpeza da casa"
}
```

**Passos:**
1. Enviar requisição POST para `/api/categories`
2. Incluir dados da categoria
3. Incluir token de autenticação
4. Verificar a resposta

**Resultado Esperado:**
- Status Code: 201 Created
- Resposta contém:
  - `id` gerado automaticamente
  - `name`: "Limpeza"
  - `description`: "Tarefas relacionadas à limpeza da casa"

---

### TC-CAT-002: Falha ao criar categoria - nome vazio
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando

**Dados de Teste:**
```json
{
  "name": "",
  "description": "Descrição"
}
```

**Passos:**
1. Enviar requisição POST para `/api/categories`
2. Incluir nome vazio
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem de erro: "Nome da categoria é obrigatório"

---

### TC-CAT-003: Deletar categoria sem tarefas
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Categoria ID 5 existe
- Categoria não possui tarefas associadas

**Passos:**
1. Verificar: GET /api/tasks?categoryId=5 retorna array vazio
2. Enviar DELETE para `/api/categories/5`
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Mensagem: "Categoria excluída com sucesso"

---

### TC-CAT-004: Falha ao deletar categoria com tarefas
**Prioridade:** Alta  
**Tipo:** Regra de Negócio, Negativo  

**Pré-condições:**
- API está rodando
- Categoria ID 1 existe
- Categoria possui tarefas associadas

**Passos:**
1. Criar tarefa: POST /api/tasks com categoryId=1
2. Tentar deletar: DELETE /api/categories/1
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem: "Não é possível excluir categoria com tarefas associadas"
- Categoria não foi excluída

---

## 4. Gestão de Tarefas

### TC-TASK-001: Criar tarefa com dados mínimos
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Categoria ID 1 existe
- Usuário autenticado

**Dados de Teste:**
```json
{
  "title": "Lavar louça",
  "categoryId": 1
}
```

**Passos:**
1. Enviar requisição POST para `/api/tasks`
2. Incluir apenas campos obrigatórios
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 201 Created
- Tarefa criada com:
  - `title`: "Lavar louça"
  - `categoryId`: 1
  - `status`: "pending" (valor padrão)
  - `priority`: "medium" (valor padrão)
  - `description`: "" (string vazia)
  - `residentId`: null

---

### TC-TASK-002: Criar tarefa completa com atribuição
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Categoria ID 1 existe
- Morador ID 1 existe

**Dados de Teste:**
```json
{
  "title": "Passar aspirador na sala",
  "description": "Passar em todos os cantos",
  "categoryId": 1,
  "priority": "high",
  "residentId": 1,
  "dueDate": "2025-12-31"
}
```

**Passos:**
1. Enviar requisição POST para `/api/tasks`
2. Incluir todos os campos
3. Verificar a resposta
4. Verificar notificação criada

**Resultado Esperado:**
- Status Code: 201 Created
- Tarefa criada com todos os campos
- Notificação de atribuição criada para morador ID 1
- GET /api/notifications (morador 1) contém notificação

---

### TC-TASK-003: Falha ao criar tarefa - categoria inexistente
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Categoria ID 999 não existe

**Dados de Teste:**
```json
{
  "title": "Tarefa teste",
  "categoryId": 999
}
```

**Passos:**
1. Enviar requisição POST para `/api/tasks`
2. Usar categoryId inexistente
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 404 Not Found
- Mensagem de erro: "Categoria não encontrada"

---

### TC-TASK-004: Falha ao criar tarefa - prioridade inválida
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Categoria ID 1 existe

**Dados de Teste:**
```json
{
  "title": "Tarefa teste",
  "categoryId": 1,
  "priority": "urgentissima"
}
```

**Passos:**
1. Enviar requisição POST para `/api/tasks`
2. Usar prioridade não permitida
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem de erro: "Prioridade deve ser: low, medium ou high"

---

### TC-TASK-005: Listar tarefas com filtro por status
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Existem tarefas com diferentes status

**Passos:**
1. Criar 3 tarefas: 1 pending, 1 in_progress, 1 completed
2. Enviar GET para `/api/tasks?status=completed`
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém apenas tarefas com status "completed"
- Outras tarefas não aparecem no resultado

---

### TC-TASK-006: Listar tarefas com múltiplos filtros
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Existem tarefas variadas

**Passos:**
1. Enviar GET para `/api/tasks?categoryId=1&residentId=1&status=pending`
2. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém apenas tarefas que atendem TODOS os filtros:
  - categoryId = 1
  - residentId = 1
  - status = "pending"

---

### TC-TASK-007: Atribuir tarefa a morador
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Tarefa ID 1 existe (sem morador atribuído)
- Morador ID 2 existe

**Dados de Teste:**
```json
{
  "residentId": 2
}
```

**Passos:**
1. Enviar PATCH para `/api/tasks/1/assign`
2. Incluir residentId no body
3. Verificar a resposta
4. Verificar notificação

**Resultado Esperado:**
- Status Code: 200 OK
- Tarefa atualizada com residentId = 2
- Notificação criada para morador 2
- GET /api/notifications (morador 2) contém notificação

---

### TC-TASK-008: Atualizar status da tarefa
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Tarefa ID 1 existe com status "pending"

**Dados de Teste:**
```json
{
  "status": "in_progress"
}
```

**Passos:**
1. Enviar PATCH para `/api/tasks/1/status`
2. Atualizar para "in_progress"
3. Verificar a resposta
4. Atualizar para "completed"
5. Verificar novamente

**Resultado Esperado:**
- Status Code: 200 OK em ambas atualizações
- Primeira atualização: status = "in_progress"
- Segunda atualização: status = "completed"

---

### TC-TASK-009: Falha ao atualizar status - valor inválido
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Tarefa ID 1 existe

**Dados de Teste:**
```json
{
  "status": "cancelada"
}
```

**Passos:**
1. Enviar PATCH para `/api/tasks/1/status`
2. Usar status não permitido
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem: "Status inválido. Use: pending, in_progress ou completed"
- Status da tarefa não foi alterado

---

### TC-TASK-010: Auto-atribuir responsável (primeira atribuição)
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Tarefa ID 1 existe (categoria: Limpeza)
- Nenhuma tarefa dessa categoria foi completada antes
- Moradores cadastrados: [João (ID 1), Maria (ID 2), Pedro (ID 3)]

**Passos:**
1. Enviar POST para `/api/tasks/1/auto-assign`
2. Verificar a resposta
3. Verificar notificação

**Resultado Esperado:**
- Status Code: 200 OK
- Tarefa atribuída ao primeiro morador (João - ID 1)
- Resposta contém:
  - `task` com residentId = 1
  - `assignedTo` com dados de João
- Notificação criada para João

---

### TC-TASK-011: Auto-atribuir responsável (rotação)
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Última tarefa da categoria foi atribuída a João (ID 1)
- Moradores: [João (ID 1), Maria (ID 2), Pedro (ID 3)]

**Passos:**
1. Criar nova tarefa da mesma categoria
2. Enviar POST para `/api/tasks/{newId}/auto-assign`
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Tarefa atribuída ao próximo morador na rotação (Maria - ID 2)
- Notificação criada para Maria

---

### TC-TASK-012: Deletar tarefa existente
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Tarefa ID 10 existe

**Passos:**
1. Enviar DELETE para `/api/tasks/10`
2. Verificar a resposta
3. Tentar buscar a tarefa deletada

**Resultado Esperado:**
- Status Code: 200 OK
- Mensagem: "Tarefa excluída com sucesso"
- GET /api/tasks/10 retorna 404

---

## 5. Gestão de Produtos

### TC-PROD-001: Criar produto com estoque acima do mínimo
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Usuário autenticado

**Dados de Teste:**
```json
{
  "name": "Sabão em pó",
  "category": "Limpeza",
  "minimumQuantity": 2,
  "currentQuantity": 5,
  "unit": "un",
  "description": "Sabão para roupas 1kg"
}
```

**Passos:**
1. Enviar POST para `/api/products`
2. Incluir dados do produto
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 201 Created
- Produto criado com todos os campos
- `currentQuantity` (5) > `minimumQuantity` (2)
- Campo `needsRestock` não está presente ou é false

---

### TC-PROD-002: Criar produto com estoque baixo
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando

**Dados de Teste:**
```json
{
  "name": "Detergente",
  "minimumQuantity": 5,
  "currentQuantity": 2
}
```

**Passos:**
1. Enviar POST para `/api/products`
2. Criar produto com estoque abaixo do mínimo
3. Verificar a resposta
4. Verificar listagem de produtos em falta

**Resultado Esperado:**
- Status Code: 201 Created
- Produto criado normalmente
- GET /api/products/low-stock inclui este produto

---

### TC-PROD-003: Falha ao criar produto - quantidade negativa
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando

**Dados de Teste:**
```json
{
  "name": "Produto Teste",
  "minimumQuantity": -5,
  "currentQuantity": 10
}
```

**Passos:**
1. Enviar POST para `/api/products`
2. Usar quantidade mínima negativa
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem: "Quantidade mínima deve ser maior ou igual a zero"

---

### TC-PROD-004: Listar produtos com estoque baixo
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produtos existentes:
  - Produto A: min=5, atual=10 (OK)
  - Produto B: min=3, atual=2 (BAIXO)
  - Produto C: min=5, atual=5 (NO LIMITE - BAIXO)

**Passos:**
1. Enviar GET para `/api/products/low-stock`
2. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém apenas Produto B e Produto C
- Condição: `currentQuantity <= minimumQuantity`
- Produto A não aparece na lista

---

### TC-PROD-005: Atualizar estoque - adicionar quantidade
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe com currentQuantity = 5

**Dados de Teste:**
```json
{
  "quantity": 3,
  "operation": "add"
}
```

**Passos:**
1. Enviar PATCH para `/api/products/1/stock`
2. Adicionar 3 unidades
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- `currentQuantity` = 8 (5 + 3)
- Demais campos permanecem inalterados

---

### TC-PROD-006: Atualizar estoque - subtrair quantidade
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe com currentQuantity = 10

**Dados de Teste:**
```json
{
  "quantity": 4,
  "operation": "subtract"
}
```

**Passos:**
1. Enviar PATCH para `/api/products/1/stock`
2. Subtrair 4 unidades
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- `currentQuantity` = 6 (10 - 4)

---

### TC-PROD-007: Atualizar estoque - definir valor absoluto
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe com currentQuantity = 7

**Dados de Teste:**
```json
{
  "quantity": 15,
  "operation": "set"
}
```

**Passos:**
1. Enviar PATCH para `/api/products/1/stock`
2. Definir quantidade como 15
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- `currentQuantity` = 15 (valor absoluto)
- Quantidade anterior foi substituída

---

### TC-PROD-008: Falha ao atualizar estoque - operação inválida
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe

**Dados de Teste:**
```json
{
  "quantity": 5,
  "operation": "multiplicar"
}
```

**Passos:**
1. Enviar PATCH para `/api/products/1/stock`
2. Usar operação não suportada
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem: "Operação inválida. Use: add, subtract ou set"
- Estoque não foi alterado

---

### TC-PROD-009: Falha ao atualizar estoque - resultado negativo
**Prioridade:** Alta  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe com currentQuantity = 3

**Dados de Teste:**
```json
{
  "quantity": 10,
  "operation": "subtract"
}
```

**Passos:**
1. Enviar PATCH para `/api/products/1/stock`
2. Tentar subtrair mais do que existe
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 400 Bad Request
- Mensagem: "Quantidade não pode ser negativa"
- Estoque permanece = 3

---

### TC-PROD-010: Atribuir responsável por produto
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe
- Morador ID 2 existe

**Dados de Teste:**
```json
{
  "residentId": 2
}
```

**Passos:**
1. Enviar POST para `/api/products/1/assign-responsible`
2. Atribuir morador 2
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Produto com `nextResponsibleId` = 2

---

## 6. Reabastecimento

### TC-REST-001: Registrar reabastecimento válido
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 existe com currentQuantity = 2
- Morador ID 1 existe

**Dados de Teste:**
```json
{
  "productId": 1,
  "residentId": 1,
  "quantity": 5
}
```

**Passos:**
1. Anotar currentQuantity inicial do produto (2)
2. Enviar POST para `/api/restock`
3. Verificar a resposta
4. Verificar estoque do produto
5. Verificar histórico

**Resultado Esperado:**
- Status Code: 201 Created
- Histórico de reabastecimento criado com:
  - productId = 1
  - residentId = 1
  - quantity = 5
  - productName (preenchido automaticamente)
  - residentName (preenchido automaticamente)
- GET /api/products/1 mostra currentQuantity = 7 (2 + 5)
- GET /api/restock/history inclui novo registro

---

### TC-REST-002: Falha ao registrar reabastecimento - produto inexistente
**Prioridade:** Média  
**Tipo:** Validação, Negativo  

**Pré-condições:**
- API está rodando
- Produto ID 999 não existe

**Dados de Teste:**
```json
{
  "productId": 999,
  "residentId": 1,
  "quantity": 5
}
```

**Passos:**
1. Enviar POST para `/api/restock`
2. Usar produto inexistente
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 404 Not Found
- Mensagem: "Produto não encontrado"
- Nenhum registro criado

---

### TC-REST-003: Listar histórico de reabastecimento
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Existem registros de reabastecimento

**Passos:**
1. Criar 3 reabastecimentos diferentes
2. Enviar GET para `/api/restock/history`
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array com todos os reabastecimentos
- Cada registro contém: id, productId, productName, residentId, residentName, quantity, createdAt

---

### TC-REST-004: Listar histórico filtrado por produto
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 tem reabastecimentos
- Produto ID 2 tem reabastecimentos

**Passos:**
1. Enviar GET para `/api/restock/history?productId=1`
2. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém apenas reabastecimentos do produto 1
- Registros do produto 2 não aparecem

---

### TC-REST-005: Auto-atribuir responsável por reabastecimento
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produto ID 1 está com estoque baixo
- Moradores: [João (ID 1), Maria (ID 2)]
- Último reabastecimento foi feito por João

**Passos:**
1. Enviar POST para `/api/restock/products/1/auto-assign`
2. Verificar a resposta
3. Verificar notificação

**Resultado Esperado:**
- Status Code: 200 OK
- Produto atualizado com nextResponsibleId = 2 (Maria)
- Resposta contém:
  - `product` com nextResponsibleId
  - `nextResponsible` com dados de Maria
- Notificação criada para Maria
- GET /api/notifications (Maria) contém notificação de reabastecimento

---

### TC-REST-006: Listar produtos que precisam reabastecimento
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Produtos em estoque baixo existem
- Alguns têm responsável atribuído, outros não

**Passos:**
1. Criar produto A: estoque baixo, com responsável
2. Criar produto B: estoque baixo, sem responsável
3. Enviar GET para `/api/restock/needed`
4. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém produtos A e B
- Produto A tem campo `responsible` preenchido
- Produto B teve responsável auto-atribuído e aparece no retorno

---

## 7. Notificações

### TC-NOT-001: Listar notificações do usuário autenticado
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador ID 1 autenticado
- Existem notificações para morador 1 e morador 2

**Passos:**
1. Fazer login como morador 1
2. Enviar GET para `/api/notifications`
3. Incluir token no header
4. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém apenas notificações do morador 1
- Notificações de outros moradores não aparecem
- Ordenado por data (mais recentes primeiro)

---

### TC-NOT-002: Listar apenas notificações não lidas
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador autenticado
- Morador possui notificações lidas e não lidas

**Passos:**
1. Enviar GET para `/api/notifications/unread`
2. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Array contém apenas notificações com `read: false`
- Notificações lidas não aparecem

---

### TC-NOT-003: Obter contagem de notificações não lidas
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador autenticado possui 3 notificações não lidas

**Passos:**
1. Enviar GET para `/api/notifications/unread/count`
2. Verificar a resposta

**Resultado Esperado:**
- Status Code: 200 OK
- Resposta: número 3

---

### TC-NOT-004: Marcar notificação como lida
**Prioridade:** Alta  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador 1 autenticado
- Notificação ID 5 pertence ao morador 1 e está não lida

**Passos:**
1. Verificar: GET /api/notifications/5 tem read=false
2. Enviar PATCH para `/api/notifications/5/read`
3. Verificar a resposta
4. Buscar notificação novamente

**Resultado Esperado:**
- Status Code: 200 OK
- Notificação atualizada com `read: true`
- GET /api/notifications/5 mostra read=true

---

### TC-NOT-005: Falha ao marcar notificação de outro usuário
**Prioridade:** Alta  
**Tipo:** Segurança, Negativo  

**Pré-condições:**
- API está rodando
- Morador 1 autenticado
- Notificação ID 10 pertence ao morador 2

**Passos:**
1. Enviar PATCH para `/api/notifications/10/read`
2. Usar token do morador 1
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 403 Forbidden
- Mensagem: "Você não tem permissão para marcar esta notificação"
- Notificação não foi alterada

---

### TC-NOT-006: Marcar todas notificações como lidas
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador 1 autenticado
- Morador possui 5 notificações não lidas

**Passos:**
1. Verificar: GET /api/notifications/unread/count retorna 5
2. Enviar PATCH para `/api/notifications/read-all`
3. Verificar a resposta
4. Verificar contagem novamente

**Resultado Esperado:**
- Status Code: 200 OK
- Todas notificações do morador marcadas como lidas
- GET /api/notifications/unread/count retorna 0
- Notificações de outros moradores não foram afetadas

---

### TC-NOT-007: Deletar notificação própria
**Prioridade:** Média  
**Tipo:** Funcional, Positivo  

**Pré-condições:**
- API está rodando
- Morador 1 autenticado
- Notificação ID 3 pertence ao morador 1

**Passos:**
1. Enviar DELETE para `/api/notifications/3`
2. Verificar a resposta
3. Tentar buscar notificação deletada

**Resultado Esperado:**
- Status Code: 200 OK
- Notificação excluída
- GET /api/notifications/3 retorna 404

---

### TC-NOT-008: Falha ao deletar notificação de outro usuário
**Prioridade:** Alta  
**Tipo:** Segurança, Negativo  

**Pré-condições:**
- API está rodando
- Morador 1 autenticado
- Notificação ID 7 pertence ao morador 2

**Passos:**
1. Enviar DELETE para `/api/notifications/7`
2. Usar token do morador 1
3. Verificar a resposta

**Resultado Esperado:**
- Status Code: 403 Forbidden
- Mensagem: "Você não tem permissão para excluir esta notificação"
- Notificação não foi excluída

---

### TC-NOT-009: Notificação automática ao atribuir tarefa
**Prioridade:** Alta  
**Tipo:** Integração, Positivo  

**Pré-condições:**
- API está rodando
- Morador 2 existe
- Tarefa será criada e atribuída

**Passos:**
1. Anotar contagem de notificações do morador 2
2. Criar tarefa atribuída ao morador 2: POST /api/tasks
3. Aguardar processamento
4. Consultar notificações: GET /api/notifications (morador 2)
5. Verificar nova notificação

**Resultado Esperado:**
- Notificação criada automaticamente
- Tipo: "task_assigned"
- Contém informações da tarefa
- Notificação está não lida (read=false)

---

### TC-NOT-010: Notificação automática de reabastecimento
**Prioridade:** Alta  
**Tipo:** Integração, Positivo  

**Pré-condições:**
- API está rodando
- Produto em estoque baixo
- Morador 1 será atribuído

**Passos:**
1. Enviar POST para `/api/restock/products/1/auto-assign`
2. Consultar notificações do morador atribuído
3. Verificar nova notificação

**Resultado Esperado:**
- Notificação criada automaticamente
- Tipo: "restock_needed"
- Contém informações do produto
- Notificação está não lida

---

## 📊 Resumo de Casos de Teste

| Módulo | Casos | Positivos | Negativos | Prioridade Alta |
|--------|-------|-----------|-----------|-----------------|
| Autenticação | 4 | 1 | 3 | 2 |
| Moradores | 10 | 5 | 5 | 7 |
| Categorias | 4 | 2 | 2 | 2 |
| Tarefas | 12 | 8 | 4 | 9 |
| Produtos | 10 | 7 | 3 | 7 |
| Reabastecimento | 6 | 5 | 1 | 3 |
| Notificações | 10 | 7 | 3 | 6 |

**Total: 56 Casos de Teste Detalhados**

---

## 🏷️ Tags e Classificações

### Por Tipo:
- **Funcional**: Testa funcionalidades principais
- **Validação**: Testa regras de validação de dados
- **Integração**: Testa interação entre módulos
- **Segurança**: Testa permissões e autenticação
- **Regra de Negócio**: Testa lógicas específicas do domínio

### Por Resultado:
- **Positivo**: Fluxo esperado com sucesso
- **Negativo**: Comportamento de erro esperado

### Por Prioridade:
- **Alta**: Funcionalidades críticas
- **Média**: Funcionalidades importantes mas não críticas
- **Baixa**: Funcionalidades secundárias

---

*Documento gerado para HomeTrack API - Portfólio Final Mentoria 2.0*
