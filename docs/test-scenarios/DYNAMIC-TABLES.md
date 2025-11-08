# 📊 Tabelas Dinâmicas de Teste (Dynamic Tables)

> **Dynamic Tables**: Técnica de teste que utiliza tabelas para cobrir múltiplas combinações de entradas e saídas esperadas, facilitando a visualização de casos de borda, equivalência e validações.

---

## 📋 Índice
1. [Autenticação](#1-autenticação)
2. [Validação de Moradores](#2-validação-de-moradores)
3. [Validação de Tarefas](#3-validação-de-tarefas)
4. [Operações de Estoque](#4-operações-de-estoque)
5. [Status de Tarefas](#5-status-de-tarefas)
6. [Prioridades](#6-prioridades)
7. [Filtros Combinados](#7-filtros-combinados)
8. [Códigos HTTP](#8-códigos-http)

---

## 1. Autenticação

### Tabela 1.1: Validação de Credenciais de Login

| ID | Email | Senha | Status HTTP | Resultado | Token | Observação |
|----|-------|-------|-------------|-----------|-------|------------|
| AL-01 | joao@email.com | senha123 | 200 | ✅ Sucesso | Sim | Login válido |
| AL-02 | joao@email.com | senhaerrada | 401 | ❌ Erro | Não | Senha incorreta |
| AL-03 | inexistente@email.com | senha123 | 401 | ❌ Erro | Não | Email não cadastrado |
| AL-04 | emailsem@ | senha123 | 400 | ❌ Erro | Não | Email inválido (formato) |
| AL-05 | joao@email.com | (vazio) | 400 | ❌ Erro | Não | Senha não fornecida |
| AL-06 | (vazio) | senha123 | 400 | ❌ Erro | Não | Email não fornecido |
| AL-07 | (vazio) | (vazio) | 400 | ❌ Erro | Não | Ambos vazios |
| AL-08 | JOAO@EMAIL.COM | senha123 | 200 | ✅ Sucesso | Sim | Case insensitive |
| AL-09 | joao@email.com | SENHA123 | 401 | ❌ Erro | Não | Senha case sensitive |
| AL-10 | joao@email.com | senha123456 | 401 | ❌ Erro | Não | Senha diferente |

**Classe de Equivalência:**
- Válido: Email cadastrado + Senha correta
- Inválido: Email não existe, senha incorreta, campos vazios, formato inválido

---

### Tabela 1.2: Validação de Formato de Email

| ID | Email | Válido? | Contém @ | Mensagem de Erro |
|----|-------|---------|----------|------------------|
| VE-01 | joao@email.com | ✅ | Sim | - |
| VE-02 | maria@empresa.com.br | ✅ | Sim | - |
| VE-03 | emailsemarroba | ❌ | Não | Email válido é obrigatório |
| VE-04 | @email.com | ❌ | Sim | Email válido é obrigatório |
| VE-05 | joao@ | ❌ | Sim | Email válido é obrigatório |
| VE-06 | (vazio) | ❌ | Não | Email e senha são obrigatórios |
| VE-07 | joao@@ | ❌ | Sim | Email válido é obrigatório |
| VE-08 | teste+tag@email.com | ✅ | Sim | - |

---

## 2. Validação de Moradores

### Tabela 2.1: Criação de Moradores - Validação de Campos

| ID | Nome | Email | Senha | Status | Mensagem de Erro |
|----|------|-------|-------|--------|------------------|
| CM-01 | Maria Silva | maria@email.com | senha123456 | 201 | - |
| CM-02 | (vazio) | teste@email.com | senha123 | 400 | Nome é obrigatório |
| CM-03 | João | emailinvalido | senha123 | 400 | Email válido é obrigatório |
| CM-04 | Ana | ana@email.com | 12345 | 400 | Senha deve ter no mínimo 6 caracteres |
| CM-05 | Pedro | pedro@email.com | 123 | 400 | Senha deve ter no mínimo 6 caracteres |
| CM-06 | Carlos | joao@email.com | senha123 | 409 | Email já cadastrado |
| CM-07 | M | m@e.com | senha123 | 201 | - |
| CM-08 | Nome Muito Longo Com Mais De 100 Caracteres... | teste@email.com | senha123 | 201 | - |
| CM-09 | João123 | joao123@email.com | 123456 | 201 | - |
| CM-10 | Maria | (vazio) | senha123 | 400 | Email válido é obrigatório |

**Análise de Valor Limite (Boundary):**
- Senha: mínimo 6 caracteres
  - 5 caracteres: ❌ Inválido
  - 6 caracteres: ✅ Válido
  - 7 caracteres: ✅ Válido

---

### Tabela 2.2: Validação de Senha - Análise de Valor Limite

| ID | Tamanho | Senha | Válido? | Status | Observação |
|----|---------|-------|---------|--------|------------|
| VS-01 | 5 | 12345 | ❌ | 400 | Abaixo do mínimo |
| VS-02 | 6 | 123456 | ✅ | 201 | Mínimo aceito |
| VS-03 | 7 | 1234567 | ✅ | 201 | Acima do mínimo |
| VS-04 | 10 | senha12345 | ✅ | 201 | Normal |
| VS-05 | 50 | senhamuitolongacomcaracteresespeciaisE123!@ | ✅ | 201 | Senha longa |
| VS-06 | 0 | (vazio) | ❌ | 400 | Vazio |
| VS-07 | 1 | a | ❌ | 400 | Um caractere |
| VS-08 | 3 | abc | ❌ | 400 | Três caracteres |
| VS-09 | 6 | @#$!&* | ✅ | 201 | Caracteres especiais |
| VS-10 | 6 | SENHA1 | ✅ | 201 | Maiúsculas e números |

---

### Tabela 2.3: Atualização de Email - Conflitos

| ID | Morador Atual | Email Novo | Email Existe? | Status | Resultado |
|----|---------------|------------|---------------|--------|-----------|
| AE-01 | João (ID 1) | joao.novo@email.com | Não | 200 | ✅ Atualizado |
| AE-02 | João (ID 1) | maria@email.com | Sim (ID 2) | 409 | ❌ Email já em uso |
| AE-03 | João (ID 1) | joao@email.com | Sim (próprio) | 200 | ✅ Mesmo email |
| AE-04 | Maria (ID 2) | MARIA@EMAIL.COM | Sim (próprio) | 200 | ✅ Case diferente |
| AE-05 | Pedro (ID 3) | pedro.costa@email.com | Não | 200 | ✅ Atualizado |

---

## 3. Validação de Tarefas

### Tabela 3.1: Criação de Tarefas - Campos Obrigatórios e Opcionais

| ID | Título | CategoryId | Priority | ResidentId | DueDate | Status | Resultado |
|----|--------|------------|----------|------------|---------|--------|-----------|
| CT-01 | Lavar louça | 1 | - | - | - | 201 | ✅ Criada (defaults) |
| CT-02 | Passar pano | 1 | high | 1 | 2025-12-31 | 201 | ✅ Criada completa |
| CT-03 | (vazio) | 1 | - | - | - | 400 | ❌ Título obrigatório |
| CT-04 | Limpar | - | - | - | - | 400 | ❌ Categoria obrigatória |
| CT-05 | Varrer | 999 | - | - | - | 404 | ❌ Categoria não existe |
| CT-06 | Tarefa | 1 | urgente | - | - | 400 | ❌ Prioridade inválida |
| CT-07 | Tarefa | 1 | low | 999 | - | 404 | ❌ Morador não existe |
| CT-08 | T | 1 | - | - | - | 201 | ✅ Título mínimo (1 char) |
| CT-09 | Tarefa longa... | 1 | medium | 1 | 2025-01-01 | 201 | ✅ Criada |
| CT-10 | Outra tarefa | 1 | high | - | - | 201 | ✅ Sem morador |

**Valores Padrão:**
- `priority`: "medium" (se não fornecido)
- `status`: "pending" (sempre)
- `description`: "" (string vazia)

---

### Tabela 3.2: Validação de Prioridades

| ID | Prioridade | Válido? | Status | Descrição |
|----|------------|---------|--------|-----------|
| VP-01 | low | ✅ | 201 | Prioridade baixa |
| VP-02 | medium | ✅ | 201 | Prioridade média |
| VP-03 | high | ✅ | 201 | Prioridade alta |
| VP-04 | LOW | ❌ | 400 | Case sensitive |
| VP-05 | urgente | ❌ | 400 | Valor não permitido |
| VP-06 | critical | ❌ | 400 | Não existe |
| VP-07 | (vazio) | ✅ | 201 | Assume "medium" |
| VP-08 | null | ✅ | 201 | Assume "medium" |
| VP-09 | 1 | ❌ | 400 | Número não aceito |
| VP-10 | Med | ❌ | 400 | Abreviação inválida |

---

### Tabela 3.3: Atualização de Status de Tarefas

| ID | Status Atual | Status Novo | Válido? | Status HTTP | Observação |
|----|--------------|-------------|---------|-------------|------------|
| ST-01 | pending | in_progress | ✅ | 200 | Iniciando tarefa |
| ST-02 | in_progress | completed | ✅ | 200 | Completando tarefa |
| ST-03 | pending | completed | ✅ | 200 | Completar direto |
| ST-04 | completed | pending | ✅ | 200 | Reabrir tarefa |
| ST-05 | pending | cancelada | ❌ | 400 | Status inválido |
| ST-06 | in_progress | done | ❌ | 400 | Status não existe |
| ST-07 | pending | PENDING | ❌ | 400 | Case sensitive |
| ST-08 | completed | completed | ✅ | 200 | Mesmo status |
| ST-09 | pending | (vazio) | ❌ | 400 | Status obrigatório |
| ST-10 | in_progress | pending | ✅ | 200 | Voltar para pending |

**Estados Válidos:**
- `pending`: Pendente
- `in_progress`: Em progresso
- `completed`: Completada

---

## 4. Operações de Estoque

### Tabela 4.1: Atualização de Estoque - Operações Matemáticas

| ID | Qtd Atual | Operação | Quantidade | Qtd Final | Status | Válido? |
|----|-----------|----------|------------|-----------|--------|---------|
| OE-01 | 5 | add | 3 | 8 | 200 | ✅ |
| OE-02 | 10 | subtract | 4 | 6 | 200 | ✅ |
| OE-03 | 7 | set | 15 | 15 | 200 | ✅ |
| OE-04 | 3 | subtract | 5 | -2 | 400 | ❌ Negativo |
| OE-05 | 0 | subtract | 1 | -1 | 400 | ❌ Negativo |
| OE-06 | 5 | add | 0 | 5 | 200 | ✅ Adicionar zero |
| OE-07 | 5 | subtract | 0 | 5 | 200 | ✅ Subtrair zero |
| OE-08 | 5 | set | 0 | 0 | 200 | ✅ Zerar estoque |
| OE-09 | 10 | multiplicar | 2 | - | 400 | ❌ Operação inválida |
| OE-10 | 5 | add | -3 | 2 | 200 | ✅ Adicionar negativo |
| OE-11 | 5 | set | 100 | 100 | 200 | ✅ Valor alto |
| OE-12 | 50 | subtract | 50 | 0 | 200 | ✅ Zerar |

**Operações Válidas:**
- `add`: Adicionar ao estoque atual
- `subtract`: Subtrair do estoque atual
- `set`: Definir valor absoluto

**Regras:**
- Estoque final não pode ser negativo
- Quantidade pode ser 0
- Operação case sensitive

---

### Tabela 4.2: Detecção de Estoque Baixo

| ID | Produto | Min Qty | Current Qty | Estoque Baixo? | Aparece em /low-stock? |
|----|---------|---------|-------------|----------------|------------------------|
| EB-01 | Sabão | 5 | 10 | ❌ | Não |
| EB-02 | Detergente | 5 | 5 | ✅ | Sim |
| EB-03 | Amaciante | 5 | 4 | ✅ | Sim |
| EB-04 | Esponja | 10 | 2 | ✅ | Sim |
| EB-05 | Shampoo | 3 | 0 | ✅ | Sim |
| EB-06 | Papel | 2 | 3 | ❌ | Não |
| EB-07 | Sabonete | 5 | 6 | ❌ | Não |
| EB-08 | Álcool | 4 | 4 | ✅ | Sim |

**Condição:** `currentQuantity <= minimumQuantity`

---

### Tabela 4.3: Validação de Quantidades - Valor Limite

| ID | Campo | Valor | Válido? | Status | Observação |
|----|-------|-------|---------|--------|------------|
| VQ-01 | minimumQuantity | 0 | ✅ | 201 | Mínimo permitido |
| VQ-02 | minimumQuantity | -1 | ❌ | 400 | Negativo inválido |
| VQ-03 | minimumQuantity | 1 | ✅ | 201 | Positivo |
| VQ-04 | minimumQuantity | 100 | ✅ | 201 | Valor alto |
| VQ-05 | currentQuantity | 0 | ✅ | 201 | Produto sem estoque |
| VQ-06 | currentQuantity | -5 | ❌ | 400 | Negativo inválido |
| VQ-07 | currentQuantity | 1 | ✅ | 201 | Uma unidade |
| VQ-08 | currentQuantity | 9999 | ✅ | 201 | Estoque alto |
| VQ-09 | minimumQuantity | 0.5 | ✅ | 201 | Decimal (para kg, L) |
| VQ-10 | currentQuantity | 2.75 | ✅ | 201 | Decimal |

---

## 5. Status de Tarefas

### Tabela 5.1: Fluxo de Status - Transições Válidas

| ID | De | Para | Válido? | Caso de Uso |
|----|----|------|---------|-------------|
| TS-01 | pending | in_progress | ✅ | Iniciar tarefa |
| TS-02 | pending | completed | ✅ | Completar direto |
| TS-03 | in_progress | completed | ✅ | Completar após iniciar |
| TS-04 | in_progress | pending | ✅ | Pausar tarefa |
| TS-05 | completed | pending | ✅ | Reabrir tarefa |
| TS-06 | completed | in_progress | ✅ | Reabrir e continuar |
| TS-07 | pending | pending | ✅ | Sem mudança |
| TS-08 | in_progress | in_progress | ✅ | Sem mudança |
| TS-09 | completed | completed | ✅ | Sem mudança |

**Observação:** Todas as transições são permitidas no sistema atual.

---

## 6. Prioridades

### Tabela 6.1: Ordenação por Prioridade

| ID | Tarefa | Prioridade | Ordem Esperada |
|----|--------|------------|----------------|
| OP-01 | Tarefa A | high | 1 |
| OP-02 | Tarefa B | medium | 2 |
| OP-03 | Tarefa C | low | 3 |
| OP-04 | Tarefa D | high | 1 |
| OP-05 | Tarefa E | high | 1 |

**Ordem de Prioridade:**
1. High (alta)
2. Medium (média)
3. Low (baixa)

---

## 7. Filtros Combinados

### Tabela 7.1: Filtros de Tarefas - Combinações

| ID | CategoryId | ResidentId | Status | Resultado Esperado |
|----|------------|------------|--------|--------------------|
| FC-01 | 1 | - | - | Tarefas da categoria 1 |
| FC-02 | - | 1 | - | Tarefas do morador 1 |
| FC-03 | - | - | pending | Tarefas pendentes |
| FC-04 | 1 | 1 | - | Categoria 1 E morador 1 |
| FC-05 | 1 | - | completed | Categoria 1 E completadas |
| FC-06 | - | 1 | pending | Morador 1 E pendentes |
| FC-07 | 1 | 1 | pending | Todos os 3 filtros |
| FC-08 | 2 | 1 | completed | Categoria 2, morador 1, completadas |
| FC-09 | - | - | - | Todas as tarefas |
| FC-10 | 999 | - | - | Array vazio (categoria não existe) |

**Lógica:** Filtros são aplicados com AND (E) - todos devem ser satisfeitos.

---

### Tabela 7.2: Matriz de Filtros - Resultado Esperado

| CategoryId | ResidentId | Status | Qtd Esperada | Exemplo |
|------------|------------|--------|--------------|---------|
| ✅ Fornecido | ✅ Fornecido | ✅ Fornecido | N | Busca mais específica |
| ✅ Fornecido | ✅ Fornecido | ❌ Não | N | Por categoria e morador |
| ✅ Fornecido | ❌ Não | ✅ Fornecido | N | Por categoria e status |
| ❌ Não | ✅ Fornecido | ✅ Fornecido | N | Por morador e status |
| ✅ Fornecido | ❌ Não | ❌ Não | N | Só por categoria |
| ❌ Não | ✅ Fornecido | ❌ Não | N | Só por morador |
| ❌ Não | ❌ Não | ✅ Fornecido | N | Só por status |
| ❌ Não | ❌ Não | ❌ Não | Todas | Sem filtros |

---

## 8. Códigos HTTP

### Tabela 8.1: Matriz de Status HTTP por Operação

| Operação | Sucesso | Criado | Não Autorizado | Não Encontrado | Conflito | Bad Request |
|----------|---------|--------|----------------|----------------|----------|-------------|
| GET /residents | 200 | - | 401 | 404 (ID) | - | - |
| POST /residents | - | 201 | - | - | 409 | 400 |
| PUT /residents/:id | 200 | - | 401 | 404 | 409 | 400 |
| DELETE /residents/:id | 200 | - | 401 | 404 | - | 400 |
| POST /auth/login | 200 | - | 401 | - | - | 400 |
| GET /tasks | 200 | - | 401 | - | - | - |
| POST /tasks | - | 201 | 401 | 404 | - | 400 |
| PATCH /tasks/:id/status | 200 | - | 401 | 404 | - | 400 |
| POST /products | - | 201 | 401 | - | - | 400 |
| PATCH /products/:id/stock | 200 | - | 401 | 404 | - | 400 |

---

### Tabela 8.2: Códigos de Erro e Mensagens

| Status | Código | Cenário | Mensagem Esperada |
|--------|--------|---------|-------------------|
| 400 | Bad Request | Campo obrigatório vazio | "Nome é obrigatório" |
| 400 | Bad Request | Formato inválido | "Email válido é obrigatório" |
| 400 | Bad Request | Validação falhou | "Senha deve ter no mínimo 6 caracteres" |
| 400 | Bad Request | Operação inválida | "Operação inválida. Use: add, subtract ou set" |
| 400 | Bad Request | Regra de negócio | "Quantidade não pode ser negativa" |
| 401 | Unauthorized | Login falhou | "Email ou senha inválidos" |
| 401 | Unauthorized | Token ausente | "Token não fornecido" |
| 401 | Unauthorized | Token inválido | "Token inválido ou expirado" |
| 403 | Forbidden | Sem permissão | "Você não tem permissão para..." |
| 404 | Not Found | Recurso não existe | "Morador não encontrado" |
| 409 | Conflict | Duplicado | "Email já cadastrado" |
| 409 | Conflict | Conflito | "Email já está em uso" |

---

## 9. Rotação de Responsáveis

### Tabela 9.1: Auto-atribuição - Sequência de Rotação

| Iteração | Último Responsável | Moradores Disponíveis | Próximo Atribuído | Lógica |
|----------|-------------------|----------------------|-------------------|---------|
| 1 | Nenhum | João, Maria, Pedro | João (ID 1) | Primeiro da lista |
| 2 | João (ID 1) | João, Maria, Pedro | Maria (ID 2) | Próximo na rotação |
| 3 | Maria (ID 2) | João, Maria, Pedro | Pedro (ID 3) | Próximo na rotação |
| 4 | Pedro (ID 3) | João, Maria, Pedro | João (ID 1) | Volta ao início |
| 5 | João (ID 1) | João, Maria, Pedro | Maria (ID 2) | Continua rotação |

**Fórmula:** `nextIndex = (lastIndex + 1) % totalMoradores`

---

### Tabela 9.2: Rotação com Diferentes Quantidades de Moradores

| ID | Total Moradores | Último | Próximo | Índice Último | Próximo Índice |
|----|-----------------|--------|---------|---------------|----------------|
| RR-01 | 2 | ID 1 | ID 2 | 0 | 1 |
| RR-02 | 2 | ID 2 | ID 1 | 1 | 0 |
| RR-03 | 3 | ID 1 | ID 2 | 0 | 1 |
| RR-04 | 3 | ID 3 | ID 1 | 2 | 0 |
| RR-05 | 4 | ID 4 | ID 1 | 3 | 0 |
| RR-06 | 1 | ID 1 | ID 1 | 0 | 0 |
| RR-07 | 5 | ID 3 | ID 4 | 2 | 3 |

---

## 10. Notificações

### Tabela 10.1: Tipos de Notificações

| ID | Tipo | Gatilho | Destinatário | Read Inicial | Ação |
|----|------|---------|--------------|--------------|------|
| TN-01 | task_assigned | Tarefa atribuída | Morador atribuído | false | Informar nova tarefa |
| TN-02 | restock_needed | Produto estoque baixo | Responsável | false | Solicitar compra |
| TN-03 | task_due_soon | Vencimento próximo (24h) | Responsável | false | Lembrete |
| TN-04 | task_overdue | Tarefa atrasada | Responsável | false | Alerta |

---

### Tabela 10.2: Permissões de Notificações

| ID | Usuário | Notificação Pertence a | Ação | Permitido? | Status | Mensagem |
|----|---------|------------------------|------|------------|--------|----------|
| PN-01 | Morador 1 | Morador 1 | Marcar lida | ✅ | 200 | - |
| PN-02 | Morador 1 | Morador 2 | Marcar lida | ❌ | 403 | Sem permissão |
| PN-03 | Morador 1 | Morador 1 | Deletar | ✅ | 200 | - |
| PN-04 | Morador 1 | Morador 2 | Deletar | ❌ | 403 | Sem permissão |
| PN-05 | Morador 1 | Morador 1 | Visualizar | ✅ | 200 | - |
| PN-06 | Morador 1 | Morador 2 | Visualizar | ❌ | 403 | Sem permissão |

**Regra:** Usuário só pode manipular suas próprias notificações.

---

## 11. Deletação e Integridade Referencial

### Tabela 11.1: Deletar Morador - Verificação de Integridade

| ID | Morador | Tarefas Pendentes | Tarefas In Progress | Tarefas Completed | Pode Deletar? | Status |
|----|---------|-------------------|---------------------|-------------------|---------------|--------|
| DM-01 | João | 0 | 0 | 5 | ✅ | 200 |
| DM-02 | Maria | 2 | 0 | 3 | ❌ | 400 |
| DM-03 | Pedro | 0 | 1 | 2 | ❌ | 400 |
| DM-04 | Ana | 1 | 1 | 0 | ❌ | 400 |
| DM-05 | Carlos | 0 | 0 | 0 | ✅ | 200 |

**Regra:** Morador só pode ser deletado se não tiver tarefas pendentes ou em progresso.

---

### Tabela 11.2: Deletar Categoria - Verificação de Integridade

| ID | Categoria | Total Tarefas | Pode Deletar? | Status | Mensagem |
|----|-----------|---------------|---------------|--------|----------|
| DC-01 | Limpeza | 5 | ❌ | 400 | Não é possível excluir categoria com tarefas |
| DC-02 | Jardinagem | 0 | ✅ | 200 | Categoria excluída com sucesso |
| DC-03 | Manutenção | 1 | ❌ | 400 | Não é possível excluir categoria com tarefas |
| DC-04 | Compras | 0 | ✅ | 200 | Categoria excluída com sucesso |

---

## 📊 Resumo de Tabelas Dinâmicas

| Categoria | Tabelas | Casos | Complexidade |
|-----------|---------|-------|--------------|
| Autenticação | 2 | 18 | Média |
| Moradores | 3 | 25 | Alta |
| Tarefas | 3 | 30 | Alta |
| Estoque | 3 | 28 | Alta |
| Status | 1 | 9 | Baixa |
| Filtros | 2 | 18 | Média |
| HTTP | 2 | 22 | Média |
| Rotação | 2 | 12 | Média |
| Notificações | 2 | 10 | Média |
| Integridade | 2 | 9 | Média |

**Total: 22 Tabelas | 181 Casos de Teste**

---

## 🎯 Técnicas Aplicadas

✅ **Particionamento de Equivalência**: Dividir dados em classes válidas e inválidas  
✅ **Análise de Valor Limite (Boundary)**: Testar limites de valores aceitos  
✅ **Tabela de Decisão**: Múltiplas condições e resultados  
✅ **Combinação de Filtros**: Todas as combinações possíveis  
✅ **Matriz de Permissões**: Testar autorização  
✅ **Fluxo de Estados**: Transições válidas e inválidas  
✅ **Integridade Referencial**: Dependências entre entidades  

---

## 📈 Cobertura de Teste

- ✅ Valores válidos e inválidos
- ✅ Limites inferiores e superiores
- ✅ Valores vazios e nulos
- ✅ Combinações lógicas (AND/OR)
- ✅ Case sensitivity
- ✅ Conflitos e duplicatas
- ✅ Permissões e autorização
- ✅ Integridade de dados
- ✅ Operações matemáticas
- ✅ Rotação e distribuição

---

*Documento gerado para HomeTrack API - Portfólio Final Mentoria 2.0*
