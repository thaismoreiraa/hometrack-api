const notificationService = require('../services/notificationService');

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Listar todas as notificações do usuário
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de notificações
 *       401:
 *         description: Não autorizado
 */
exports.getAll = async (req, res) => {
  try {
    const residentId = req.userId; // Do middleware de autenticação
    const notifications = await notificationService.getNotificationsByResident(residentId);

    return res.status(200).json(notifications);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

/**
 * @swagger
 * /api/notifications/unread:
 *   get:
 *     summary: Listar notificações não lidas
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de notificações não lidas
 */
exports.getUnread = async (req, res) => {
  try {
    const residentId = req.userId;
    const notifications = await notificationService.getUnreadNotifications(residentId);

    return res.status(200).json(notifications);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

/**
 * @swagger
 * /api/notifications/unread/count:
 *   get:
 *     summary: Contar notificações não lidas
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Contagem de notificações não lidas
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const residentId = req.userId;
    const count = await notificationService.getUnreadCount(residentId);

    return res.status(200).json({ count });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Marcar notificação como lida
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notificação marcada como lida
 *       404:
 *         description: Notificação não encontrada
 */
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const residentId = req.userId;

    const notification = await notificationService.markAsRead(parseInt(id), residentId);

    if (!notification) {
      return res.status(404).json({ error: 'Notificação não encontrada' });
    }

    return res.status(200).json(notification);
  } catch (error) {
    if (error.message.includes('não encontrada')) {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('permissão')) {
      return res.status(403).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
};

/**
 * @swagger
 * /api/notifications/read-all:
 *   patch:
 *     summary: Marcar todas as notificações como lidas
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Todas as notificações marcadas como lidas
 */
exports.markAllAsRead = async (req, res) => {
  try {
    const residentId = req.userId;
    const notifications = await notificationService.markAllAsRead(residentId);

    return res.status(200).json({
      message: 'Todas as notificações foram marcadas como lidas',
      count: notifications.length
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     summary: Excluir notificação
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notificação excluída
 *       404:
 *         description: Notificação não encontrada
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    const residentId = req.userId;

    const deleted = await notificationService.deleteNotification(parseInt(id), residentId);

    if (!deleted) {
      return res.status(404).json({ error: 'Notificação não encontrada' });
    }

    return res.status(200).json({ message: 'Notificação excluída com sucesso' });
  } catch (error) {
    if (error.message.includes('não encontrada')) {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('permissão')) {
      return res.status(403).json({ error: error.message });
    }
    return res.status(500).json({ error: error.message });
  }
};
