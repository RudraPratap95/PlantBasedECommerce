const Review = require('../models/Review');
const Product = require('../models/Product');

/**
 * Calculate and update product rating based on all reviews
 * @param {String} productId - Product ID
 */
const updateProductRating = async (productId) => {
    try {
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

    } catch (error) {
        console.error('Error updating product rating:', error);
        throw error;
    }
};

module.exports = { updateProductRating };
