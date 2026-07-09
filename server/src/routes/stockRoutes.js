const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middleware/auth');
const stockController = require('../controllers/stockController');

// All routes require authentication
router.use(verifyJWT);

/**
 * @swagger
 * /stock/low-stock:
 *   get:
 *     tags: [Stock]
 *     summary: Get low stock products for seller
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of low stock products
 */
router.get('/low-stock', authorizeRoles('seller', 'admin', 'super_admin'), stockController.getLowStockProducts);

/**
 * @swagger
 * /stock/check-all:
 *   post:
 *     tags: [Stock]
 *     summary: Manually trigger low stock check (Admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stock check completed
 */
router.post('/check-all', authorizeRoles('admin', 'super_admin'), stockController.checkAllLowStock);

module.exports = router;
