const express = require('express');
const router = express.Router();
const restockController = require('../controllers/restockController');
const authMiddleware = require('../middlewares/auth');

router.use(authMiddleware);

/**
 * @swagger
 * /restock:
 *   get:
 *     tags: [Restock]
 *     summary: Listar todos os reabastecimentos
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reabastecimentos
 */
router.get('/', restockController.getAll);

/**
 * @swagger
 * /restock/history:
 *   get:
 *     tags: [Restock]
 *     summary: Buscar histórico de reabastecimento
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: productId
 *         schema:
 *           type: integer
 *         description: Filtrar por produto específico
 *     responses:
 *       200:
 *         description: Histórico de reabastecimento
 */
router.get('/history', restockController.getHistory);

/**
 * @swagger
 * /restock/needed:
 *   get:
 *     tags: [Restock]
 *     summary: Listar produtos que precisam de reabastecimento
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de produtos com estoque baixo e responsáveis
 */
router.get('/needed', restockController.getProductsNeedingRestock);

/**
 * @swagger
 * /restock:
 *   post:
 *     tags: [Restock]
 *     summary: Registrar reabastecimento
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - residentId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: integer
 *               residentId:
 *                 type: integer
 *               quantity:
 *                 type: number
 *     responses:
 *       201:
 *         description: Reabastecimento registrado
 *       404:
 *         description: Produto ou morador não encontrado
 */
router.post('/', restockController.createRecord);

/**
 * @swagger
 * /restock/{id}:
 *   get:
 *     tags: [Restock]
 *     summary: Buscar reabastecimento por ID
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
 *         description: Reabastecimento encontrado
 *       404:
 *         description: Reabastecimento não encontrado
 */
router.get('/:id', restockController.getById);

/**
 * @swagger
 * /restock/{id}:
 *   put:
 *     tags: [Restock]
 *     summary: Atualizar reabastecimento
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Reabastecimento atualizado
 *       404:
 *         description: Reabastecimento não encontrado
 */
router.put('/:id', restockController.update);

/**
 * @swagger
 * /restock/{id}:
 *   delete:
 *     tags: [Restock]
 *     summary: Excluir reabastecimento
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
 *         description: Reabastecimento excluído
 *       404:
 *         description: Reabastecimento não encontrado
 */
router.delete('/:id', restockController.delete);

/**
 * @swagger
 * /restock/products/{productId}/auto-assign:
 *   post:
 *     tags: [Restock]
 *     summary: Atribuir automaticamente próximo responsável (rotativo)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Responsável atribuído
 *       404:
 *         description: Produto não encontrado
 */
router.post('/products/:productId/auto-assign', restockController.autoAssign);

module.exports = router;
