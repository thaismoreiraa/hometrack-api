const express = require('express');
const router = express.Router();
const residentController = require('../controllers/residentController');
const authMiddleware = require('../middlewares/auth');

/**
 * @swagger
 * /residents:
 *   post:
 *     tags: [Residents]
 *     summary: Registrar novo morador
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Morador registrado com sucesso
 *       400:
 *         description: Dados inválidos
 *       409:
 *         description: Email já cadastrado
 */
router.post('/', residentController.create);

// All routes require authentication
router.use(authMiddleware);

/**
 * @swagger
 * /residents:
 *   get:
 *     tags: [Residents]
 *     summary: Listar todos os moradores
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de moradores
 *       401:
 *         description: Não autorizado
 */
router.get('/', residentController.getAll);

/**
 * @swagger
 * /residents/{id}:
 *   get:
 *     tags: [Residents]
 *     summary: Buscar morador por ID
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
 *         description: Dados do morador
 *       404:
 *         description: Morador não encontrado
 */
router.get('/:id', residentController.getById);

/**
 * @swagger
 * /residents/{id}:
 *   put:
 *     tags: [Residents]
 *     summary: Atualizar morador
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Morador atualizado
 *       404:
 *         description: Morador não encontrado
 */
router.put('/:id', residentController.update);

/**
 * @swagger
 * /residents/{id}:
 *   delete:
 *     tags: [Residents]
 *     summary: Excluir morador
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
 *         description: Morador excluído
 *       400:
 *         description: Morador tem tarefas pendentes
 *       404:
 *         description: Morador não encontrado
 */
router.delete('/:id', residentController.delete);

module.exports = router;
