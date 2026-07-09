const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
  getPaymentStatus,
  handlePaymentFailure,
  razorpayWebhook
} = require('../controllers/paymentController');
const { verifyJWT } = require('../middleware/auth');

// Public Webhook Route (no authentication needed)
// IMPORTANT: We need the raw body for crypto validation!
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  razorpayWebhook
);

// All regular routes require authentication
router.post('/create-order', verifyJWT, createRazorpayOrder);
router.post('/verify', verifyJWT, verifyPayment);
router.post('/failure', verifyJWT, handlePaymentFailure);
router.get('/status/:orderId', verifyJWT, getPaymentStatus);

module.exports = router;