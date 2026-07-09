const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');

/**
 * Check if user has purchased the product
 */
const verifyPurchase = async (userId, productId) => {
  const order = await Order.findOne({
    user: userId,
    'items.product': productId,
    status: { $in: ['delivered', 'processing', 'shipped'] } // Exclude cancelled orders
  });

  return !!order;
};

/**
 * Check if user can review the product
 */
const canUserReview = async (userId, productId) => {
  // Check if user already reviewed this product
  const existingReview = await Review.findOne({
    user: userId,
    product: productId
  });

  if (existingReview) {
    return { canReview: false, reason: 'You have already reviewed this product' };
  }

  // Check if user purchased the product
  const hasPurchased = await verifyPurchase(userId, productId);

  if (!hasPurchased) {
    return { canReview: false, reason: 'You must purchase this product before reviewing' };
  }

  return { canReview: true };
};

/**
 * Calculate and update product rating
 */
const calculateProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });

  if (reviews.length === 0) {
    // No reviews, reset to defaults
    await Product.findByIdAndUpdate(productId, {
      averageRating: 0,
      totalReviews: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    });
    return;
  }

  // Calculate average rating
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  // Calculate rating distribution
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach(review => {
    distribution[review.rating]++;
  });

  // Update product
  await Product.findByIdAndUpdate(productId, {
    averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
    totalReviews: reviews.length,
    ratingDistribution: distribution
  });
};

/**
 * Get rating breakdown for a product
 */
const getRatingBreakdown = async (productId) => {
  const breakdown = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: -1 } }
  ]);

  // Format as object with all ratings
  const result = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0
  };

  breakdown.forEach(item => {
    result[item._id] = item.count;
  });

  return result;
};

module.exports = {
  verifyPurchase,
  canUserReview,
  calculateProductRating,
  getRatingBreakdown
};
