const express = require('express');
const router = express.Router();
const { getAdminStats, getSalesChartData } = require('../controllers/analyticsController');
const { verifyJWT, authorizeRoles } = require('../middleware/auth');

// All analytics routes are protected and admin-only
router.use(verifyJWT);
router.use(authorizeRoles('admin', 'super_admin'));

router.get('/stats', getAdminStats);
router.get('/sales-chart', getSalesChartData);

module.exports = router;
