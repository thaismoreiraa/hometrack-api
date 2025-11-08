const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middlewares/auth');

router.use(authMiddleware);

/**
 * @swagger
 * /reports/weekly:
 *   get:
 *     tags: [Reports]
 *     summary: Relatório semanal de tarefas e participação
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Relatório semanal
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 period:
 *                   type: object
 *                   properties:
 *                     start:
 *                       type: string
 *                     end:
 *                       type: string
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalTasks:
 *                       type: integer
 *                     completed:
 *                       type: integer
 *                     pending:
 *                       type: integer
 *                     inProgress:
 *                       type: integer
 *                 residentParticipation:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get('/weekly', reportController.getWeeklyReport);

/**
 * @swagger
 * /reports/residents/{residentId}/performance:
 *   get:
 *     tags: [Reports]
 *     summary: Desempenho individual de um morador
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: residentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Desempenho do morador
 *       404:
 *         description: Morador não encontrado
 */
router.get('/residents/:residentId/performance', reportController.getResidentPerformance);

/**
 * @swagger
 * /reports/dashboard:
 *   get:
 *     tags: [Reports]
 *     summary: Dashboard com resumo geral
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do dashboard
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: object
 *                 todaysTasks:
 *                   type: array
 *                 lowStockProducts:
 *                   type: array
 *                 recentActivity:
 *                   type: array
 */
router.get('/dashboard', reportController.getDashboard);

module.exports = router;
