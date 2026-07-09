const express = require('express');
const router = express.Router();
const { applyBecomeSeller, getSellerStats, getSellerOrders, updateSellerProfile } = require('../controllers/sellerController');
const { verifyJWT, verifyAdmin } = require('../middleware/auth');

// Middleware to verify if user is a seller
const verifySeller = (req, res, next) => {
  if (req.user && (req.user.role === 'seller' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Seller role required." });
  }
};

router.post('/apply', verifyJWT, applyBecomeSeller);
router.get('/stats', verifyJWT, verifySeller, getSellerStats);
router.get('/orders', verifyJWT, verifySeller, getSellerOrders);
router.patch('/profile', verifyJWT, verifySeller, updateSellerProfile);

module.exports = router;
