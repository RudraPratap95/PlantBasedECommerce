const Product = require('../models/Product');
const notificationService = require('./notificationService');

/**
 * Check if product is low on stock and notify seller
 */
const checkLowStock = async (productId) => {
  try {
    const product = await Product.findById(productId).populate('seller');

    if (!product || !product.seller) {
      return;
    }

    // Check if stock is below threshold and seller hasn't been notified yet
    if (product.stock <= product.lowStockThreshold && !product.lowStockNotified) {
      // Send notification to seller
      await notificationService.notifyLowStock(product, product.seller._id);

      // Mark as notified to avoid spam
      product.lowStockNotified = true;
      await product.save();

      console.log(`Low stock alert sent for product: ${product.name}`);
    }

    // Reset notification flag if stock is replenished
    if (product.stock > product.lowStockThreshold && product.lowStockNotified) {
      product.lowStockNotified = false;
      await product.save();
    }
  } catch (error) {
    console.error('Error checking low stock:', error);
  }
};

/**
 * Check all products for low stock (can be run as a cron job)
 */
const checkAllLowStock = async () => {
  try {
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      lowStockNotified: false,
      seller: { $exists: true }
    }).populate('seller');

    console.log(`Found ${lowStockProducts.length} products with low stock`);

    for (const product of lowStockProducts) {
      await notificationService.notifyLowStock(product, product.seller._id);
      product.lowStockNotified = true;
      await product.save();
    }

    return lowStockProducts.length;
  } catch (error) {
    console.error('Error checking all low stock:', error);
    return 0;
  }
};

/**
 * Get low stock products for a seller
 */
const getSellerLowStockProducts = async (sellerId) => {
  try {
    const products = await Product.find({
      seller: sellerId,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    }).sort({ stock: 1 });

    return products;
  } catch (error) {
    console.error('Error getting seller low stock products:', error);
    return [];
  }
};

module.exports = {
  checkLowStock,
  checkAllLowStock,
  getSellerLowStockProducts
};
