const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get user cart
// @route   GET /api/cart/user/:userId
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart) {
    return res.status(200).json(
      new ApiResponse(200, { items: [], totalPrice: 0 }, "Empty cart fetched")
    );
  }

  return res.status(200).json(
    new ApiResponse(200, cart, "Cart fetched successfully")
  );
});

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user._id;

  if (!userId) {
    throw new ApiError(401, "User ID is required");
  }

  // 1. Check if product exists and has stock
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (product.stock < quantity) {
    throw new ApiError(400, 'Insufficient stock');
  }

  // 2. Find cart for user
  let cart = await Cart.findOne({ user: userId });

  if (cart) {
    // Cart exists, check if item exists
    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      // Product exists in cart, update quantity
      cart.items[itemIndex].quantity += quantity;
    } else {
      // Product does not exist in cart, add new item
      cart.items.push({ product: productId, quantity });
    }
  } else {
    // No cart for user, create new cart
    cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity }]
    });
  }

  await cart.save();
  // Re-fetch to populate
  const updatedCart = await Cart.findOne({ user: userId }).populate('items.product');

  return res.status(200).json(
    new ApiResponse(200, updatedCart, "Item added to cart")
  );
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:itemId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const userId = req.user._id;
  const { itemId } = req.params;

  if (quantity < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  const item = cart.items.id(itemId);
  if (!item) {
    throw new ApiError(404, 'Item not found in cart');
  }

  const product = await Product.findById(item.product);
  if (product.stock < quantity) {
    throw new ApiError(400, `Only ${product.stock} items available`);
  }

  item.quantity = quantity;
  await cart.save();

  const updatedCart = await Cart.findOne({ user: userId }).populate('items.product');

  return res.status(200).json(
    new ApiResponse(200, updatedCart, "Cart item updated")
  );
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:itemId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  cart.items.pull(req.params.itemId);
  await cart.save();

  const updatedCart = await Cart.findOne({ user: userId }).populate('items.product');

  return res.status(200).json(
    new ApiResponse(200, updatedCart, "Item removed from cart")
  );
});

// @desc    Clear cart
// @route   DELETE /api/cart/user/:userId
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const cart = await Cart.findOne({ user: userId });

  if (cart) {
    cart.items = [];
    await cart.save();
  }

  return res.status(200).json(
    new ApiResponse(200, { items: [] }, "Cart cleared")
  );
});

// @desc    Get cart total
// @route   GET /api/cart/user/:userId/total
// @access  Private
const getCartTotal = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart) {
    return res.status(200).json(
      new ApiResponse(200, { total: 0 }, "Cart total fetched")
    );
  }

  return res.status(200).json(
    new ApiResponse(200, { total: cart.totalPrice }, "Cart total fetched")
  );
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartTotal
};
