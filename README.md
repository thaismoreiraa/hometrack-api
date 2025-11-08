# HomeTrack API

API REST para gerenciamento de rotinas domésticas, incluindo tarefas, produtos, estoque e notificações.

## 📋 Sobre o Projeto

HomeTrack é uma API robusta para gerenciar as rotinas de uma casa compartilhada, permitindo:

- **Gerenciamento de Moradores**: Cadastro, autenticação e perfis de usuários
- **Tarefas Domésticas**: Criação, atribuição e acompanhamento de tarefas
- **Controle de Estoque**: Gerenciamento de produtos e notificações de reabastecimento
- **Notificações**: Sistema de notificações em tempo real para os moradores
- **Relatórios**: Dashboard e relatórios de desempenho

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **JWT** - Autenticação via tokens
- **bcryptjs** - Hash de senhas
- **Swagger** - Documentação da API
- **Mocha/Chai** - Testes unitários e de integração
- **Cypress** - Testes E2E
- **k6** - Testes de performance

## 📦 Instalação

### Pré-requisitos

- Node.js 16+ 
- npm ou yarn

### Passos

1. Clone o repositório:
```bash
git clone <repository-url>
cd hometrack-api
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
PORT=3000
JWT_SECRET=your_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:4000
```

4. Inicie o servidor:
```bash
npm start
```

Ou em modo de desenvolvimento:
```bash
npm run dev
```

## 🔌 Endpoints da API

A API estará disponível em `http://localhost:3000`

### Autenticação
- `POST /api/auth/login` - Login de morador

### Moradores
- `GET /api/residents` - Listar todos os moradores
- `GET /api/residents/:id` - Buscar morador por ID
- `POST /api/residents` - Cadastrar novo morador
- `PUT /api/residents/:id` - Atualizar morador
- `DELETE /api/residents/:id` - Deletar morador

### Categorias
- `GET /api/categories` - Listar categorias
- `POST /api/categories` - Criar categoria
- `PUT /api/categories/:id` - Atualizar categoria
- `DELETE /api/categories/:id` - Deletar categoria

### Tarefas
- `GET /api/tasks` - Listar tarefas (com filtros)
- `GET /api/tasks/:id` - Buscar tarefa por ID
- `POST /api/tasks` - Criar tarefa
- `PUT /api/tasks/:id` - Atualizar tarefa
- `PATCH /api/tasks/:id/assign` - Atribuir tarefa
- `PATCH /api/tasks/:id/status` - Atualizar status
- `DELETE /api/tasks/:id` - Deletar tarefa

### Produtos
- `GET /api/products` - Listar produtos
- `GET /api/products/low-stock` - Produtos com estoque baixo
- `GET /api/products/:id` - Buscar produto por ID
- `POST /api/products` - Criar produto
- `PUT /api/products/:id` - Atualizar produto
- `PATCH /api/products/:id/stock` - Atualizar estoque
- `DELETE /api/products/:id` - Deletar produto

### Reabastecimento
- `GET /api/restock/history` - Histórico de reabastecimento
- `GET /api/restock/needed` - Produtos que precisam reabastecimento
- `POST /api/restock` - Registrar reabastecimento
- `POST /api/restock/products/:id/auto-assign` - Atribuir responsável automaticamente

### Notificações
- `GET /api/notifications` - Listar notificações do usuário
- `GET /api/notifications/unread` - Notificações não lidas
- `GET /api/notifications/unread/count` - Contador de não lidas
- `PATCH /api/notifications/:id/read` - Marcar como lida
- `PATCH /api/notifications/read-all` - Marcar todas como lidas
- `DELETE /api/notifications/:id` - Deletar notificação

### Relatórios
- `GET /api/reports/dashboard` - Dashboard geral
- `GET /api/reports/weekly` - Relatório semanal
- `GET /api/reports/residents/:id/performance` - Desempenho do morador

## 📚 Documentação

A documentação interativa da API está disponível via Swagger:

```
http://localhost:3000/api-docs
```

## 🧪 Testes

### Testes Unitários
```bash
npm run test:unit
```

### Testes de Integração
```bash
npm run test:integration
```

### Todos os Testes
```bash
npm test
```

### Testes com Cobertura
```bash
npm run test:coverage
npm run test:open  # Abre relatório no navegador
```

### Testes E2E (Cypress)
```bash
npx cypress open
```

### Testes de Performance (k6)

#### Smoke Test (teste rápido)
```bash
npm run perf:smoke
```

#### Load Test (carga normal)
```bash
npm run perf:load
```

#### Stress Test (teste de estresse)
```bash
npm run perf:stress
```

#### Spike Test (picos de tráfego)
```bash
npm run perf:spike
```

#### Soak Test (teste prolongado)
```bash
npm run perf:soak
```

#### Todos os testes de performance
```bash
npm run perf:all
```

## 🏗️ Estrutura do Projeto

```
hometrack-api/
├── src/
│   ├── config/          # Configurações (DB, Swagger, env)
│   ├── controllers/     # Controladores da API
│   ├── middlewares/     # Middlewares (auth, etc)
│   ├── models/          # Modelos de dados
│   ├── routes/          # Rotas da API
│   ├── services/        # Lógica de negócio
│   └── server.js        # Entrada da aplicação
├── test/
│   ├── unit/            # Testes unitários
│   ├── integration/     # Testes de integração
│   ├── performance/     # Testes de performance (k6)
│   └── setup.js         # Setup dos testes
├── cypress/             # Testes E2E
│   ├── e2e/
│   ├── fixtures/
│   └── support/
├── reports/             # Relatórios de testes
└── package.json
```

## 🔐 Autenticação

A API utiliza JWT (JSON Web Tokens) para autenticação. Para acessar endpoints protegidos:

1. Faça login via `POST /api/auth/login`
2. Inclua o token retornado no header das requisições:
```
Authorization: Bearer <seu-token-aqui>
```

## 🛠️ Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm start` | Inicia o servidor em modo produção |
| `npm run dev` | Inicia o servidor com nodemon (hot reload) |
| `npm run dev:debug` | Inicia com inspector para debug |
| `npm test` | Executa todos os testes |
| `npm run test:unit` | Executa testes unitários |
| `npm run test:integration` | Executa testes de integração |
| `npm run test:unit:watch` | Testes unitários em modo watch |
| `npm run test:integration:watch` | Testes de integração em modo watch |
| `npm run test:coverage` | Gera relatório de cobertura |
| `npm run perf:smoke` | Teste de performance básico |
| `npm run perf:load` | Teste de carga |
| `npm run perf:stress` | Teste de estresse |
| `npm run perf:spike` | Teste de picos de tráfego |
| `npm run perf:all` | Executa todos os testes de performance |

## 📊 Métricas de Qualidade

- **Cobertura de Testes**: 100+ testes (unitários + integração + E2E)
- **Performance**: Testado com k6 para diferentes cenários de carga
- **Documentação**: API totalmente documentada com Swagger/OpenAPI

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👥 Autor

Desenvolvido como parte do Portfólio Final da Mentoria 2.0 de Teste de Software.

## 🔗 Links Úteis

- [Documentação da API (Swagger)](http://localhost:3000/api-docs)
- [Relatórios de Testes](./reports/report.html)

---

⭐ Se este projeto foi útil para você, considere dar uma estrela!
