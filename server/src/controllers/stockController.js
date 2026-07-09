const stockService = require('../services/stockService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get low stock products for seller
 * @route   GET /api/stock/low-stock
 * @access  Private (Seller/Admin)
 */
const getLowStockProducts = asyncHandler(async (req, res) => {
  const products = await stockService.getSellerLowStockProducts(req.user._id);

  res.json(new ApiResponse(200, products, 'Low stock products fetched successfully'));
});

/**
 * @desc    Manually trigger low stock check for all products
 * @route   POST /api/stock/check-all
 * @access  Private (Admin)
 */
const checkAllLowStock = asyncHandler(async (req, res) => {
  const count = await stockService.checkAllLowStock();

  res.json(new ApiResponse(200, { count }, `Checked all products, ${count} low stock alerts sent`));
});

module.exports = {
  getLowStockProducts,
  checkAllLowStock
};
