import { api } from './api';

const reviewService = {
  // Create a new review
  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },

  // Get reviews for a product
  getProductReviews: async (productId, params = {}) => {
    const { page = 1, limit = 10, sort = '-createdAt', rating } = params;
    const queryParams = new URLSearchParams({
      page,
      limit,
      sort,
      ...(rating && { rating })
    });

    const response = await api.get(`/reviews/product/${productId}?${queryParams}`);
    return response.data;
  },

  // Get current user's reviews
  getUserReviews: async (page = 1, limit = 10) => {
    const response = await api.get(`/reviews/user/me?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Update a review
  updateReview: async (reviewId, reviewData) => {
    const response = await api.put(`/reviews/${reviewId}`, reviewData);
    return response.data;
  },

  // Delete a review
  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },

  // Mark review as helpful
  markHelpful: async (reviewId) => {
    const response = await api.post(`/reviews/${reviewId}/helpful`);
    return response.data;
  },

  // Check if user can review a product
  checkEligibility: async (productId) => {
    const response = await api.get(`/reviews/${productId}/eligibility`);
    return response.data;
  }
};

export default reviewService;
