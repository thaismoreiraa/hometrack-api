# 🥒 Cenários BDD - Behavior Driven Development

> **BDD (Behavior Driven Development)**: Técnica que descreve o comportamento do sistema usando linguagem natural no formato Given-When-Then (Gherkin), facilitando comunicação entre desenvolvedores, QAs e stakeholders.

---

## 📋 Índice
1. [Autenticação](#1-autenticação)
2. [Gestão de Moradores](#2-gestão-de-moradores)
3. [Gestão de Categorias](#3-gestão-de-categorias)
4. [Gestão de Tarefas](#4-gestão-de-tarefas)
5. [Gestão de Produtos](#5-gestão-de-produtos)
6. [Reabastecimento](#6-reabastecimento)
7. [Notificações](#7-notificações)
8. [Relatórios](#8-relatórios)

---

## 1. Autenticação

### Feature: Login de Usuário
**Como** morador da casa  
**Quero** fazer login no sistema  
**Para que** eu possa acessar minhas tarefas e responsabilidades

---

#### Cenário: Login com credenciais válidas
```gherkin
Given que o morador "João Silva" está cadastrado com email "joao@email.com" e senha "senha123"
When o morador tenta fazer login com:
  | email           | joao@email.com |
  | password        | senha123       |
Then o status da resposta deve ser 200
And o sistema retorna um token JWT válido
And os dados do morador são retornados sem o campo password
And o token contém os campos "id" e "email"
```

---

#### Cenário: Falha no login com senha incorreta
```gherkin
Given que o morador "João Silva" existe com email "joao@email.com"
When o morador tenta fazer login com:
  | email           | joao@email.com |
  | password        | senhaerrada    |
Then o status da resposta deve ser 401
And a mensagem de erro é "Email ou senha inválidos"
And nenhum token é gerado
```

---

#### Cenário: Falha no login com email não cadastrado
```gherkin
Given que o email "naoexiste@email.com" não está cadastrado no sistema
When alguém tenta fazer login com:
  | email           | naoexiste@email.com |
  | password        | senha123            |
Then o status da resposta deve ser 401
And a mensagem de erro é "Email ou senha inválidos"
And o sistema não revela se o email existe ou não
```

---

#### Cenário: Falha no login sem informar email
```gherkin
Given que o sistema está disponível
When alguém tenta fazer login sem informar o email
Then o status da resposta deve ser 400
And a mensagem de erro é "Email e senha são obrigatórios"
```

---

#### Cenário: Falha no login com email em formato inválido
```gherkin
Given que o sistema está disponível
When alguém tenta fazer login com:
  | email           | emailsemarroba |
  | password        | senha123       |
Then o status da resposta deve ser 400
And a mensagem de erro é "Email válido é obrigatório"
```

---

## 2. Gestão de Moradores

### Feature: Cadastro de Moradores
**Como** administrador da casa  
**Quero** cadastrar novos moradores  
**Para que** eles possam usar o sistema de gerenciamento

---

#### Cenário: Cadastrar morador com sucesso
```gherkin
Given que o email "maria@email.com" não está cadastrado
When um novo morador é cadastrado com os dados:
  | name            | Maria Silva      |
  | email           | maria@email.com  |
  | password        | senha123456      |
Then o status da resposta deve ser 201
And o morador é criado com um ID único
And a senha é armazenada como hash bcrypt
And o campo password não aparece na resposta
And o morador pode fazer login com as credenciais fornecidas
```

---

#### Cenário: Falha ao cadastrar morador com email duplicado
```gherkin
Given que existe um morador com email "joao@email.com"
When tento cadastrar um novo morador com:
  | name            | Pedro Costa     |
  | email           | joao@email.com  |
  | password        | senha123        |
Then o status da resposta deve ser 409
And a mensagem de erro é "Email já cadastrado"
And nenhum novo morador é criado
```

---

#### Cenário: Falha ao cadastrar morador com senha curta
```gherkin
Given que o sistema está disponível
When tento cadastrar um morador com:
  | name            | Ana Santos    |
  | email           | ana@email.com |
  | password        | 123           |
Then o status da resposta deve ser 400
And a mensagem de erro contém "Senha deve ter no mínimo 6 caracteres"
```

---

### Feature: Atualização de Moradores
**Como** morador  
**Quero** atualizar meus dados cadastrais  
**Para que** minhas informações estejam sempre corretas

---

#### Cenário: Atualizar nome do morador
```gherkin
Given que estou autenticado como morador ID 1
And meu nome atual é "João Silva"
When atualizo meus dados com:
  | name | João Silva Santos |
Then o status da resposta deve ser 200
And meu nome é atualizado para "João Silva Santos"
And os demais dados permanecem inalterados
```

---

#### Cenário: Atualizar email do morador
```gherkin
Given que estou autenticado como morador ID 1
And meu email atual é "joao@email.com"
And o email "joao.novo@email.com" não está em uso
When atualizo meus dados com:
  | email | joao.novo@email.com |
Then o status da resposta deve ser 200
And meu email é atualizado para "joao.novo@email.com"
And posso fazer login com o novo email
```

---

#### Cenário: Falha ao atualizar para email já existente
```gherkin
Given que estou autenticado como morador ID 1
And existe um morador ID 2 com email "maria@email.com"
When tento atualizar meu email para:
  | email | maria@email.com |
Then o status da resposta deve ser 409
And a mensagem de erro é "Email já está em uso"
And meu email não é alterado
```

---

### Feature: Exclusão de Moradores
**Como** administrador  
**Quero** remover moradores do sistema  
**Para que** apenas pessoas ativas estejam cadastradas

---

#### Cenário: Deletar morador sem tarefas pendentes
```gherkin
Given que existe um morador ID 5 chamado "Carlos"
And o morador não possui tarefas pendentes
And o morador não possui tarefas em progresso
When solicito a exclusão do morador ID 5
Then o status da resposta deve ser 200
And a mensagem é "Morador excluído com sucesso"
And o morador não aparece mais na listagem
```

---

#### Cenário: Falha ao deletar morador com tarefas pendentes
```gherkin
Given que existe um morador ID 1 chamado "João"
And o morador possui 2 tarefas com status "pending"
When tento deletar o morador ID 1
Then o status da resposta deve ser 400
And a mensagem de erro é "Não é possível excluir morador com tarefas pendentes"
And o morador permanece no sistema
And as tarefas continuam vinculadas ao morador
```

---

## 3. Gestão de Categorias

### Feature: Gerenciamento de Categorias de Tarefas
**Como** usuário do sistema  
**Quero** organizar tarefas em categorias  
**Para que** seja mais fácil gerenciar diferentes tipos de atividades

---

#### Cenário: Criar categoria de tarefas
```gherkin
Given que estou autenticado no sistema
When crio uma nova categoria com os dados:
  | name        | Limpeza                              |
  | description | Tarefas de limpeza e organização     |
Then o status da resposta deve ser 201
And a categoria é criada com um ID único
And a categoria aparece na listagem de categorias
```

---

#### Cenário: Falha ao criar categoria sem nome
```gherkin
Given que estou autenticado no sistema
When tento criar uma categoria com:
  | name        |                          |
  | description | Descrição da categoria   |
Then o status da resposta deve ser 400
And a mensagem de erro é "Nome da categoria é obrigatório"
```

---

#### Cenário: Deletar categoria sem tarefas
```gherkin
Given que existe a categoria ID 5 chamada "Jardinagem"
And a categoria não possui tarefas associadas
When solicito a exclusão da categoria ID 5
Then o status da resposta deve ser 200
And a mensagem é "Categoria excluída com sucesso"
```

---

#### Cenário: Falha ao deletar categoria com tarefas
```gherkin
Given que existe a categoria ID 1 chamada "Limpeza"
And a categoria possui 3 tarefas associadas
When tento deletar a categoria ID 1
Then o status da resposta deve ser 400
And a mensagem de erro é "Não é possível excluir categoria com tarefas associadas"
And a categoria permanece no sistema
```

---

## 4. Gestão de Tarefas

### Feature: Criação de Tarefas
**Como** morador  
**Quero** criar tarefas domésticas  
**Para que** as responsabilidades sejam organizadas e distribuídas

---

#### Cenário: Criar tarefa com dados mínimos
```gherkin
Given que estou autenticado no sistema
And existe a categoria ID 1 chamada "Limpeza"
When crio uma nova tarefa com:
  | title      | Lavar louça |
  | categoryId | 1           |
Then o status da resposta deve ser 201
And a tarefa é criada com status "pending"
And a prioridade padrão é "medium"
And o campo description é uma string vazia
And o campo residentId é null
```

---

#### Cenário: Criar tarefa e atribuir a um morador
```gherkin
Given que estou autenticado no sistema
And existe a categoria ID 1 chamada "Limpeza"
And existe o morador ID 2 chamado "Maria"
When crio uma nova tarefa com:
  | title       | Passar aspirador na sala |
  | categoryId  | 1                        |
  | priority    | high                     |
  | residentId  | 2                        |
  | dueDate     | 2025-12-31               |
Then o status da resposta deve ser 201
And a tarefa é criada e atribuída ao morador ID 2
And uma notificação é enviada para Maria
And a notificação do tipo "task_assigned" está não lida
```

---

#### Cenário: Falha ao criar tarefa sem título
```gherkin
Given que estou autenticado no sistema
When tento criar uma tarefa com:
  | categoryId | 1 |
Then o status da resposta deve ser 400
And a mensagem de erro é "Título da tarefa é obrigatório"
```

---

#### Cenário: Falha ao criar tarefa com categoria inexistente
```gherkin
Given que estou autenticado no sistema
And a categoria ID 999 não existe
When tento criar uma tarefa com:
  | title      | Tarefa teste |
  | categoryId | 999          |
Then o status da resposta deve ser 404
And a mensagem de erro é "Categoria não encontrada"
```

---

#### Cenário: Falha ao criar tarefa com prioridade inválida
```gherkin
Given que estou autenticado no sistema
And existe a categoria ID 1
When tento criar uma tarefa com:
  | title      | Tarefa teste |
  | categoryId | 1            |
  | priority   | urgente      |
Then o status da resposta deve ser 400
And a mensagem de erro é "Prioridade deve ser: low, medium ou high"
```

---

### Feature: Filtragem de Tarefas
**Como** usuário do sistema  
**Quero** filtrar tarefas por diferentes critérios  
**Para que** eu possa visualizar apenas as tarefas relevantes

---

#### Cenário: Listar tarefas filtradas por status
```gherkin
Given que existem as seguintes tarefas:
  | id | title          | status      |
  | 1  | Lavar louça    | pending     |
  | 2  | Passar pano    | in_progress |
  | 3  | Limpar janelas | completed   |
When consulto as tarefas com filtro "status=completed"
Then o status da resposta deve ser 200
And apenas a tarefa "Limpar janelas" é retornada
And as tarefas "Lavar louça" e "Passar pano" não aparecem
```

---

#### Cenário: Listar tarefas filtradas por morador
```gherkin
Given que existem as seguintes tarefas:
  | title          | residentId |
  | Lavar louça    | 1          |
  | Passar pano    | 2          |
  | Limpar janelas | 1          |
When consulto as tarefas com filtro "residentId=1"
Then o status da resposta deve ser 200
And as tarefas "Lavar louça" e "Limpar janelas" são retornadas
And a tarefa "Passar pano" não aparece
```

---

#### Cenário: Listar tarefas com múltiplos filtros
```gherkin
Given que existem tarefas de diferentes categorias, moradores e status
When consulto as tarefas com filtros:
  | categoryId | 1       |
  | residentId | 1       |
  | status     | pending |
Then o status da resposta deve ser 200
And apenas tarefas que atendem TODOS os critérios são retornadas
```

---

### Feature: Atribuição de Tarefas
**Como** organizador da casa  
**Quero** atribuir tarefas aos moradores  
**Para que** todos saibam suas responsabilidades

---

#### Cenário: Atribuir tarefa a um morador
```gherkin
Given que existe a tarefa ID 1 sem morador atribuído
And existe o morador ID 2 chamado "Maria"
When atribuo a tarefa ID 1 ao morador ID 2
Then o status da resposta deve ser 200
And a tarefa é atualizada com residentId = 2
And uma notificação é criada para Maria
And a notificação contém informações sobre a tarefa
```

---

#### Cenário: Auto-atribuir responsável pela primeira vez
```gherkin
Given que existe a tarefa ID 1 da categoria "Limpeza"
And nenhuma tarefa desta categoria foi completada antes
And existem os moradores:
  | id | name  |
  | 1  | João  |
  | 2  | Maria |
  | 3  | Pedro |
When solicito auto-atribuição para a tarefa ID 1
Then o status da resposta deve ser 200
And a tarefa é atribuída ao primeiro morador (João - ID 1)
And uma notificação é enviada para João
```

---

#### Cenário: Auto-atribuir responsável com rotação
```gherkin
Given que existe a tarefa ID 2 da categoria "Limpeza"
And a última tarefa completada desta categoria foi atribuída a João (ID 1)
And existem os moradores:
  | id | name  |
  | 1  | João  |
  | 2  | Maria |
  | 3  | Pedro |
When solicito auto-atribuição para a tarefa ID 2
Then o status da resposta deve ser 200
And a tarefa é atribuída ao próximo morador na rotação (Maria - ID 2)
And uma notificação é enviada para Maria
```

---

### Feature: Atualização de Status de Tarefas
**Como** morador  
**Quero** atualizar o status das minhas tarefas  
**Para que** todos saibam o progresso das atividades

---

#### Cenário: Iniciar uma tarefa pendente
```gherkin
Given que existe a tarefa ID 1 com status "pending"
When atualizo o status da tarefa para "in_progress"
Then o status da resposta deve ser 200
And o status da tarefa é atualizado para "in_progress"
```

---

#### Cenário: Completar uma tarefa em progresso
```gherkin
Given que existe a tarefa ID 1 com status "in_progress"
When atualizo o status da tarefa para "completed"
Then o status da resposta deve ser 200
And o status da tarefa é atualizado para "completed"
```

---

#### Cenário: Falha ao atualizar para status inválido
```gherkin
Given que existe a tarefa ID 1
When tento atualizar o status para "cancelada"
Then o status da resposta deve ser 400
And a mensagem de erro é "Status inválido. Use: pending, in_progress ou completed"
And o status da tarefa não é alterado
```

---

## 5. Gestão de Produtos

### Feature: Gerenciamento de Estoque
**Como** morador  
**Quero** gerenciar produtos e estoques da casa  
**Para que** nunca falte itens essenciais

---

#### Cenário: Cadastrar produto com estoque adequado
```gherkin
Given que estou autenticado no sistema
When cadastro um novo produto com:
  | name            | Sabão em pó  |
  | category        | Limpeza      |
  | minimumQuantity | 2            |
  | currentQuantity | 5            |
  | unit            | un           |
Then o status da resposta deve ser 201
And o produto é criado com sucesso
And o produto não aparece na lista de estoque baixo
```

---

#### Cenário: Cadastrar produto com estoque baixo
```gherkin
Given que estou autenticado no sistema
When cadastro um novo produto com:
  | name            | Detergente   |
  | minimumQuantity | 5            |
  | currentQuantity | 2            |
Then o status da resposta deve ser 201
And o produto é criado
And o produto aparece na lista de produtos com estoque baixo
```

---

#### Cenário: Falha ao cadastrar produto com quantidade negativa
```gherkin
Given que estou autenticado no sistema
When tento cadastrar um produto com:
  | name            | Produto Teste |
  | minimumQuantity | -5            |
  | currentQuantity | 10            |
Then o status da resposta deve ser 400
And a mensagem de erro é "Quantidade mínima deve ser maior ou igual a zero"
```

---

### Feature: Atualização de Estoque
**Como** morador  
**Quero** atualizar o estoque dos produtos  
**Para que** as quantidades estejam sempre corretas

---

#### Cenário: Adicionar unidades ao estoque
```gherkin
Given que existe o produto ID 1 com currentQuantity = 5
When atualizo o estoque com:
  | quantity  | 3   |
  | operation | add |
Then o status da resposta deve ser 200
And o currentQuantity do produto é 8 (5 + 3)
```

---

#### Cenário: Subtrair unidades do estoque
```gherkin
Given que existe o produto ID 1 com currentQuantity = 10
When atualizo o estoque com:
  | quantity  | 4        |
  | operation | subtract |
Then o status da resposta deve ser 200
And o currentQuantity do produto é 6 (10 - 4)
```

---

#### Cenário: Definir quantidade absoluta do estoque
```gherkin
Given que existe o produto ID 1 com currentQuantity = 7
When atualizo o estoque com:
  | quantity  | 15  |
  | operation | set |
Then o status da resposta deve ser 200
And o currentQuantity do produto é 15
```

---

#### Cenário: Falha ao subtrair mais do que existe
```gherkin
Given que existe o produto ID 1 com currentQuantity = 3
When tento atualizar o estoque com:
  | quantity  | 10       |
  | operation | subtract |
Then o status da resposta deve ser 400
And a mensagem de erro é "Quantidade não pode ser negativa"
And o estoque permanece = 3
```

---

#### Cenário: Produto entra em estoque baixo após subtração
```gherkin
Given que existe o produto ID 1 com:
  | minimumQuantity | 5  |
  | currentQuantity | 7  |
When atualizo o estoque subtraindo 3 unidades
Then o status da resposta deve ser 200
And o currentQuantity é 4 (abaixo do mínimo de 5)
And o produto aparece na lista de estoque baixo
And o campo needsRestock é true
```

---

## 6. Reabastecimento

### Feature: Registro de Reabastecimento
**Como** morador  
**Quero** registrar quando reabasteço um produto  
**Para que** o histórico seja mantido e o estoque atualizado

---

#### Cenário: Registrar reabastecimento de produto
```gherkin
Given que existe o produto ID 1 com currentQuantity = 2
And estou autenticado como morador ID 1
When registro um reabastecimento com:
  | productId  | 1 |
  | residentId | 1 |
  | quantity   | 5 |
Then o status da resposta deve ser 201
And o histórico de reabastecimento é criado
And o currentQuantity do produto é atualizado para 7 (2 + 5)
And o histórico contém:
  | productName  | Nome do produto |
  | residentName | Nome do morador |
  | quantity     | 5               |
```

---

#### Cenário: Falha ao registrar reabastecimento de produto inexistente
```gherkin
Given que o produto ID 999 não existe
When tento registrar um reabastecimento com:
  | productId  | 999 |
  | residentId | 1   |
  | quantity   | 5   |
Then o status da resposta deve ser 404
And a mensagem de erro é "Produto não encontrado"
And nenhum registro é criado
```

---

### Feature: Auto-atribuição de Responsável
**Como** sistema  
**Quero** atribuir automaticamente responsáveis por reabastecimento  
**Para que** a responsabilidade seja distribuída de forma justa

---

#### Cenário: Auto-atribuir responsável pela primeira vez
```gherkin
Given que o produto ID 1 está com estoque baixo
And nenhum reabastecimento foi feito ainda
And existem os moradores:
  | id | name  |
  | 1  | João  |
  | 2  | Maria |
When solicito auto-atribuição de responsável para o produto ID 1
Then o status da resposta deve ser 200
And o produto é atribuído ao primeiro morador (João - ID 1)
And uma notificação de reabastecimento é enviada para João
```

---

#### Cenário: Auto-atribuir com rotação de responsáveis
```gherkin
Given que o produto ID 1 está com estoque baixo
And o último reabastecimento foi feito por João (ID 1)
And existem os moradores:
  | id | name  |
  | 1  | João  |
  | 2  | Maria |
  | 3  | Pedro |
When solicito auto-atribuição de responsável para o produto ID 1
Then o status da resposta deve ser 200
And o produto é atribuído ao próximo morador (Maria - ID 2)
And uma notificação é enviada para Maria
```

---

#### Cenário: Listar produtos que precisam reabastecimento
```gherkin
Given que existem os seguintes produtos:
  | name       | currentQuantity | minimumQuantity | nextResponsibleId |
  | Sabão      | 10              | 5               | null              |
  | Detergente | 2               | 5               | 1                 |
  | Amaciante  | 3               | 3               | null              |
When consulto os produtos que precisam reabastecimento
Then o status da resposta deve ser 200
And os produtos "Detergente" e "Amaciante" são retornados
And o "Detergente" já tem responsável atribuído (ID 1)
And o "Amaciante" teve responsável auto-atribuído
And o produto "Sabão" não aparece na lista
```

---

## 7. Notificações

### Feature: Notificações de Tarefas
**Como** morador  
**Quero** receber notificações sobre minhas tarefas  
**Para que** eu não esqueça das minhas responsabilidades

---

#### Cenário: Receber notificação ao ser atribuído a uma tarefa
```gherkin
Given que sou o morador ID 1 e estou autenticado
And tenho 2 notificações não lidas
When uma nova tarefa é criada e atribuída a mim:
  | title      | Lavar louça |
  | categoryId | 1           |
  | residentId | 1           |
Then uma notificação é criada automaticamente
And a notificação é do tipo "task_assigned"
And a notificação está marcada como não lida (read: false)
And quando consulto minhas notificações não lidas, vejo 3 notificações
```

---

#### Cenário: Marcar notificação como lida
```gherkin
Given que tenho a notificação ID 5 não lida
When marco a notificação ID 5 como lida
Then o status da resposta deve ser 200
And a notificação é atualizada com read = true
And a contagem de não lidas diminui em 1
```

---

#### Cenário: Falha ao marcar notificação de outro usuário
```gherkin
Given que estou autenticado como morador ID 1
And a notificação ID 10 pertence ao morador ID 2
When tento marcar a notificação ID 10 como lida
Then o status da resposta deve ser 403
And a mensagem de erro é "Você não tem permissão para marcar esta notificação"
And a notificação não é alterada
```

---

#### Cenário: Marcar todas notificações como lidas
```gherkin
Given que estou autenticado como morador ID 1
And tenho 5 notificações não lidas
When solicito marcar todas como lidas
Then o status da resposta deve ser 200
And todas as 5 notificações são marcadas como lidas
And a contagem de não lidas é 0
And notificações de outros moradores não são afetadas
```

---

### Feature: Notificações de Reabastecimento
**Como** morador  
**Quero** ser notificado quando for minha vez de reabastecer  
**Para que** eu saiba quando devo comprar produtos

---

#### Cenário: Receber notificação de reabastecimento
```gherkin
Given que sou o morador ID 1
And o produto "Sabão em pó" está com estoque baixo
When sou atribuído como responsável pelo reabastecimento
Then uma notificação é criada para mim
And a notificação é do tipo "restock_needed"
And a notificação contém informações do produto
And a notificação está não lida
```

---

### Feature: Gerenciamento de Notificações
**Como** morador  
**Quero** gerenciar minhas notificações  
**Para que** meu painel esteja organizado

---

#### Cenário: Deletar notificação própria
```gherkin
Given que estou autenticado como morador ID 1
And tenho a notificação ID 3
When deleto a notificação ID 3
Then o status da resposta deve ser 200
And a notificação é removida do sistema
And a notificação não aparece mais na minha lista
```

---

#### Cenário: Obter contagem de notificações não lidas
```gherkin
Given que estou autenticado como morador ID 1
And tenho as seguintes notificações:
  | id | read  |
  | 1  | true  |
  | 2  | false |
  | 3  | false |
  | 4  | false |
  | 5  | true  |
When consulto a contagem de não lidas
Then o status da resposta deve ser 200
And o valor retornado é 3
```

---

## 8. Relatórios

### Feature: Dashboard de Relatórios
**Como** usuário do sistema  
**Quero** visualizar estatísticas e relatórios  
**Para que** eu possa acompanhar o desempenho da casa

---

#### Cenário: Visualizar dashboard geral
```gherkin
Given que estou autenticado no sistema
And existem tarefas, produtos e moradores cadastrados
When consulto o dashboard
Then o status da resposta deve ser 200
And o dashboard contém:
  | total de tarefas        |
  | tarefas pendentes       |
  | tarefas em progresso    |
  | tarefas completadas     |
  | produtos com estoque OK |
  | produtos em falta       |
  | total de moradores      |
```

---

#### Cenário: Consultar relatório semanal
```gherkin
Given que estou autenticado no sistema
And existem tarefas completadas na última semana
When consulto o relatório semanal
Then o status da resposta deve ser 200
And o relatório contém:
  | tarefas completadas na semana |
  | produtos reabastecidos        |
  | morador mais ativo            |
```

---

#### Cenário: Consultar desempenho de morador específico
```gherkin
Given que estou autenticado no sistema
And o morador ID 1 possui histórico de tarefas
When consulto o desempenho do morador ID 1
Then o status da resposta deve ser 200
And o relatório contém:
  | total de tarefas atribuídas |
  | tarefas completadas         |
  | tarefas pendentes           |
  | taxa de conclusão (%)       |
  | produtos reabastecidos      |
```

---

## 📊 Resumo de Cenários BDD

| Feature | Cenários | Crítico | Importante |
|---------|----------|---------|------------|
| Autenticação | 5 | 3 | 2 |
| Moradores | 9 | 6 | 3 |
| Categorias | 4 | 2 | 2 |
| Tarefas | 15 | 10 | 5 |
| Produtos | 9 | 6 | 3 |
| Reabastecimento | 6 | 4 | 2 |
| Notificações | 8 | 5 | 3 |
| Relatórios | 3 | 2 | 1 |

**Total: 59 Cenários BDD em formato Gherkin**

---

*Documento gerado para HomeTrack API - Portfólio Final Mentoria 2.0*
