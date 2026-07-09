const Review = require('../models/Review');
const reviewService = require('../services/reviewService');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');
const mongoose = require('mongoose');

/**
 * Create a new review
 * POST /api/reviews
 */
const createReview = asyncHandler(async (req, res) => {
  const { product, rating, title, comment, images } = req.body;
  const userId = req.user._id;

  // Check if user can review
  const { canReview, reason } = await reviewService.canUserReview(userId, product);

  if (!canReview) {
    throw new AppError(reason, 400);
  }

  // Check if user purchased the product
  const verified = await reviewService.verifyPurchase(userId, product);

  // Create review
  const review = await Review.create({
    product,
    user: userId,
    rating,
    title,
    comment,
    images: images || [],
    verified
  });

  // Populate user info
  await review.populate('user', 'username fullName avatar');

  // Update product rating
  await reviewService.calculateProductRating(product);

  res.status(201).json(new ApiResponse(201, review, 'Review created successfully'));
});

/**
 * Get reviews for a product
 * GET /api/reviews/product/:productId
 */
const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { page = 1, limit = 10, sort = '-createdAt', rating } = req.query;

  // Build query
  const query = { product: productId };

  // Filter by rating if specified
  if (rating) {
    query.rating = parseInt(rating);
  }

  // Pagination
  const skip = (page - 1) * limit;

  // Get reviews
  const reviews = await Review.find(query)
    .populate('user', 'username fullName avatar')
    .sort(sort)
    .limit(parseInt(limit))
    .skip(skip);

  // Get total count
  const total = await Review.countDocuments(query);

  // Get rating breakdown
  const breakdown = await reviewService.getRatingBreakdown(productId);

  res.json(new ApiResponse(200, {
    reviews,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    },
    breakdown
  }, 'Reviews fetched successfully'));
});

/**
 * Get user's reviews
 * GET /api/reviews/user/me
 */
const getUserReviews = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;

  const reviews = await Review.find({ user: userId })
    .populate('product', 'name imageUrl price')
    .sort('-createdAt')
    .limit(parseInt(limit))
    .skip(skip);

  const total = await Review.countDocuments({ user: userId });

  res.json(new ApiResponse(200, {
    reviews,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  }, 'User reviews fetched successfully'));
});

/**
 * Update a review
 * PUT /api/reviews/:id
 */
const updateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, title, comment, images } = req.body;
  const userId = req.user._id;

  const review = await Review.findById(id);

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  // Check if user owns the review
  if (review.user.toString() !== userId.toString()) {
    throw new AppError('You can only update your own reviews', 403);
  }

  // Update fields
  if (rating) review.rating = rating;
  if (title !== undefined) review.title = title;
  if (comment) review.comment = comment;
  if (images) review.images = images;

  await review.save();
  await review.populate('user', 'username fullName avatar');

  // Recalculate product rating
  await reviewService.calculateProductRating(review.product);

  res.json(new ApiResponse(200, review, 'Review updated successfully'));
});

/**
 * Delete a review
 * DELETE /api/reviews/:id
 */
const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  const review = await Review.findById(id);

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  // Check if user owns the review or is admin
  if (review.user.toString() !== userId.toString() && userRole !== 'admin') {
    throw new AppError('You can only delete your own reviews', 403);
  }

  const productId = review.product;

  await Review.findByIdAndDelete(id);

  // Recalculate product rating
  await reviewService.calculateProductRating(productId);

  res.json(new ApiResponse(200, {}, 'Review deleted successfully'));
});

/**
 * Mark review as helpful
 * POST /api/reviews/:id/helpful
 */
const markHelpful = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const review = await Review.findById(id);

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  // Check if user already marked as helpful
  const alreadyMarked = review.helpful.some(
    uid => uid.toString() === userId.toString()
  );

  if (alreadyMarked) {
    // Remove from helpful
    review.helpful = review.helpful.filter(
      uid => uid.toString() !== userId.toString()
    );
  } else {
    // Add to helpful
    review.helpful.push(userId);
  }

  await review.save();

  res.json(new ApiResponse(200, {
    helpful: review.helpful.length,
    marked: !alreadyMarked
  }, alreadyMarked ? 'Removed from helpful' : 'Marked as helpful'));
});

/**
 * Check review eligibility
 * GET /api/reviews/:productId/eligibility
 */
const checkReviewEligibility = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const userId = req.user._id;

  const result = await reviewService.canUserReview(userId, productId);

  res.json(new ApiResponse(200, result, 'Eligibility checked successfully'));
});

module.exports = {
  createReview,
  getProductReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  markHelpful,
  checkReviewEligibility
};
