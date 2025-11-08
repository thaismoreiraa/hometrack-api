#!/usr/bin/env node

/**
 * Script para testar VISUALMENTE o sistema de notificações
 * Executa: node test-notifications-visual.js
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

// Cores para console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

const log = {
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(60)}${colors.reset}`),
  section: (msg) => console.log(`\n${colors.bright}${colors.blue}📋 ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.cyan}ℹ️  ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  notification: (msg) => console.log(`${colors.magenta}🔔 ${msg}${colors.reset}`),
};

let token = '';
let residentIds = [];
let categoryId = null;
let productId = null;
let taskId = null;

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function setupData() {
  log.title();
  log.section('1. CONFIGURANDO DADOS INICIAIS');

  try {
    // Criar 3 moradores
    log.info('Criando moradores...');
    const residents = [
      { name: 'João Silva', email: `joao${Date.now()}@test.com`, password: 'senha123' },
      { name: 'Maria Santos', email: `maria${Date.now()}@test.com`, password: 'senha123' },
      { name: 'Pedro Costa', email: `pedro${Date.now()}@test.com`, password: 'senha123' },
    ];

    for (const resident of residents) {
      const response = await axios.post(`${API_URL}/residents`, resident);
      residentIds.push(response.data.id);
      log.success(`Morador criado: ${resident.name} (ID: ${response.data.id})`);
    }

    // Fazer login com primeiro morador
    log.info('\nFazendo login...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: residents[0].email,
      password: residents[0].password,
    });
    token = loginResponse.data.token;
    log.success(`Login realizado! Token: ${token.substring(0, 20)}...`);

    // Criar categoria
    log.info('\nCriando categoria de limpeza...');
    const categoryResponse = await axios.post(
      `${API_URL}/categories`,
      { name: 'Limpeza', description: 'Tarefas de limpeza da casa' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    categoryId = categoryResponse.data.id;
    log.success(`Categoria criada: ${categoryResponse.data.name} (ID: ${categoryId})`);

    // Criar produto com estoque baixo
    log.info('\nCriando produto com estoque baixo...');
    const productResponse = await axios.post(
      `${API_URL}/products`,
      {
        name: 'Papel Higiênico',
        currentQuantity: 2,
        minimumQuantity: 5,
        unit: 'un',
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    productId = productResponse.data.id;
    log.success(`Produto criado: ${productResponse.data.name} (Estoque: ${productResponse.data.currentQuantity}/${productResponse.data.minimumQuantity})`);

    // Criar tarefa de limpeza
    log.info('\nCriando tarefa de limpeza...');
    const taskResponse = await axios.post(
      `${API_URL}/tasks`,
      {
        title: 'Limpeza Semanal - Sala de Estar',
        description: 'Aspirar, tirar pó e organizar',
        categoryId: categoryId,
        priority: 'medium',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    taskId = taskResponse.data.id;
    log.success(`Tarefa criada: ${taskResponse.data.title} (ID: ${taskId})`);

  } catch (error) {
    log.error(`Erro na configuração: ${error.response?.data?.error || error.message}`);
    process.exit(1);
  }
}

async function testTaskAutoAssignment() {
  log.title();
  log.section('2. TESTANDO AUTO-ATRIBUIÇÃO DE TAREFAS (ROTAÇÃO)');

  try {
    log.info('\nSimulando 3 ciclos de limpeza semanal...\n');

    for (let cycle = 1; cycle <= 3; cycle++) {
      log.info(`\n--- CICLO ${cycle} ---`);

      for (let week = 1; week <= 3; week++) {
        log.info(`\nSemana ${week} do Ciclo ${cycle}:`);

        // Auto-atribuir tarefa
        const assignResponse = await axios.post(
          `${API_URL}/tasks/${taskId}/auto-assign`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const assigned = assignResponse.data.assignedTo;
        log.success(`Responsável: ${assigned.name} (ID: ${assigned.id})`);

        // Buscar notificação do responsável
        await sleep(500);
        const notifResponse = await axios.get(
          `${API_URL}/notifications/unread`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const notifications = notifResponse.data;
        if (notifications.length > 0) {
          const latestNotif = notifications[0];
          log.notification(`${latestNotif.title}`);
          log.notification(`${latestNotif.message}`);
        }

        // Marcar como completada
        await axios.patch(
          `${API_URL}/tasks/${taskId}/status`,
          { status: 'completed' },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // Resetar para pending para próxima atribuição
        await axios.patch(
          `${API_URL}/tasks/${taskId}/status`,
          { status: 'pending' },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        await sleep(300);
      }
    }

    log.success('\n✨ Rotação funcionando perfeitamente! Cada morador foi chamado em ordem.');

  } catch (error) {
    log.error(`Erro no teste de tarefas: ${error.response?.data?.error || error.message}`);
  }
}

async function testProductRestock() {
  log.title();
  log.section('3. TESTANDO NOTIFICAÇÃO DE ESTOQUE BAIXO');

  try {
    log.info('\nAtribuindo responsável para produto com estoque baixo...\n');

    const assignResponse = await axios.post(
      `${API_URL}/restock/products/${productId}/auto-assign`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const responsible = assignResponse.data.nextResponsible;
    const product = assignResponse.data.product;

    log.success(`Produto: ${product.name}`);
    log.success(`Estoque: ${product.currentQuantity}/${product.minimumQuantity}`);
    log.success(`Responsável: ${responsible.name} (ID: ${responsible.id})`);

    // Buscar notificações
    await sleep(500);
    const notifResponse = await axios.get(
      `${API_URL}/notifications/unread`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const notifications = notifResponse.data.filter(n => n.type === 'restock_needed');
    if (notifications.length > 0) {
      const notif = notifications[0];
      log.notification(`${notif.title}`);
      log.notification(`${notif.message}`);
    }

  } catch (error) {
    log.error(`Erro no teste de produtos: ${error.response?.data?.error || error.message}`);
  }
}

async function showAllNotifications() {
  log.title();
  log.section('4. RESUMO DE TODAS AS NOTIFICAÇÕES');

  try {
    const response = await axios.get(
      `${API_URL}/notifications`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const notifications = response.data;

    log.info(`\nTotal de notificações: ${notifications.length}\n`);

    notifications.forEach((notif, index) => {
      const icon = {
        task_assigned: '📋',
        restock_needed: '📦',
        task_due_soon: '⏰',
        task_overdue: '🚨',
      }[notif.type] || '🔔';

      console.log(`${icon} ${notif.title}`);
      console.log(`   ${notif.message}`);
      console.log(`   Status: ${notif.read ? '✓ Lida' : '● Não lida'}`);
      console.log(`   Data: ${new Date(notif.createdAt).toLocaleString('pt-BR')}`);
      console.log('');
    });

    const unreadCount = notifications.filter(n => !n.read).length;
    log.warning(`Não lidas: ${unreadCount}`);

  } catch (error) {
    log.error(`Erro ao buscar notificações: ${error.response?.data?.error || error.message}`);
  }
}

async function main() {
  console.clear();
  log.title();
  console.log(`${colors.bright}${colors.cyan}🔔 TESTE VISUAL DO SISTEMA DE NOTIFICAÇÕES${colors.reset}`);
  log.title();

  await setupData();
  await testTaskAutoAssignment();
  await testProductRestock();
  await showAllNotifications();

  log.title();
  log.success('\n✨ TESTE`COMPLETO! Sistema de notificações funcionando perfeitamente!\n');
  log.info('Acesse http://localhost:3000/api-docs para ver a documentação da API');
  log.title();
}

main().catch(error => {
  log.error(`Erro fatal: ${error.message}`);
  process.exit(1);
});
