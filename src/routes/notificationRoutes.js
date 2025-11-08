const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middlewares/auth');

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// Listar todas as notificações
router.get('/', notificationController.getAll);

// Listar notificações não lidas
router.get('/unread', notificationController.getUnread);

// Contar notificações não lidas
router.get('/unread/count', notificationController.getUnreadCount);

// Marcar todas como lidas
router.patch('/read-all', notificationController.markAllAsRead);

// Marcar notificação como lida
router.patch('/:id/read', notificationController.markAsRead);

// Excluir notificação
router.delete('/:id', notificationController.delete);

module.exports = router;
