const express = require('express');
const router = express.Router();
const { verifyJWT } = require('../middleware/auth');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartTotal
} = require('../controllers/cartController');

router.use(verifyJWT);

router.get('/user/:userId', getCart);
router.post('/items', addToCart);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeFromCart);
router.delete('/user/:userId', clearCart);
router.get('/user/:userId/total', getCartTotal);

module.exports = router;
