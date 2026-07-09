import { useState, useEffect } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import ReviewItem from './ReviewItem';
import RatingBreakdown from './RatingBreakdown';
import reviewService from '../../services/reviewService';
import toast from 'react-hot-toast';

const ReviewList = ({ productId, currentUser, onReviewDeleted, productRating }) => {
  const [reviews, setReviews] = useState([]);
  const [breakdown, setBreakdown] = useState({});
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('-createdAt');
  const [filterRating, setFilterRating] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await reviewService.getProductReviews(productId, {
        page: currentPage,
        limit: 10,
        sort: sortBy,
        rating: filterRating
      });

      setReviews(response.reviews || []);
      setPagination(response.pagination || {});
      setBreakdown(response.breakdown || {});
    } catch (error) {
      console.error('Failed to load reviews:', error);
      toast.error('Failed to load reviews');
      setReviews([]);
      setPagination({});
      setBreakdown({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId, currentPage, sortBy, filterRating]);

  const handleFilterByRating = (rating) => {
    if (filterRating === rating) {
      setFilterRating(null); // Remove filter
    } else {
      setFilterRating(rating);
    }
    setCurrentPage(1); // Reset to first page
  };

  const handleDelete = (reviewId) => {
    setReviews(reviews.filter(r => r._id !== reviewId));
    if (onReviewDeleted) onReviewDeleted();
  };

  const sortOptions = [
    { value: '-createdAt', label: 'Most Recent' },
    { value: 'createdAt', label: 'Oldest First' },
    { value: '-rating', label: 'Highest Rating' },
    { value: 'rating', label: 'Lowest Rating' },
    { value: '-helpful', label: 'Most Helpful' }
  ];

  if (loading && reviews.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  // Use productRating passed from parent if available, otherwise calculate from breakdown
  let avgRating = "0.0";
  if (productRating && productRating > 0) {
    avgRating = Number(productRating).toFixed(1);
  } else if (breakdown && pagination.total > 0) {
    const sum = Object.entries(breakdown).reduce((acc, [stars, count]) => {
      return acc + (Number(stars) * Number(count));
    }, 0);
    avgRating = (sum / pagination.total).toFixed(1);
  }

  return (
    <div className="space-y-5">
      {/* Compact Summary Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
        {/* Left: big number + stars */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-4xl font-black text-gray-900">{avgRating}</span>
          <div>
            <div className="flex gap-0.5 mb-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  className={star <= Math.round(Number(avgRating)) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}
                />
              ))}
            </div>
            <p className="text-xs text-gray-400">{pagination.total || 0} reviews</p>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-12 bg-gray-200 mx-2" />

        {/* Right: compact bars */}
        <div className="flex-1 w-full">
          <RatingBreakdown
            breakdown={breakdown}
            totalReviews={pagination.total || 0}
            onFilterByRating={handleFilterByRating}
          />
        </div>
      </div>

      {/* Controls & Filter Status */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-900 text-lg">
            {pagination.total || 0} Reviews
          </h3>
          {filterRating && (
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
              {filterRating} Stars
              <button
                onClick={() => setFilterRating(null)}
                className="hover:text-green-900 ml-1"
              >
                &times;
              </button>
            </span>
          )}
        </div>

        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="appearance-none bg-white border border-gray-200 rounded-lg pl-4 pr-10 py-2 text-sm font-medium text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent cursor-pointer hover:border-gray-300 transition-colors"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-gray-300" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No reviews yet</h3>
          <p className="text-gray-500">
            {filterRating
              ? `There are no ${filterRating}-star reviews.`
              : "Be the first to share your thoughts on this product!"}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map(review => (
            <ReviewItem
              key={review._id}
              review={review}
              currentUser={currentUser}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 pt-8">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            Previous
          </button>

          <span className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg">
            Page {currentPage} of {pagination.pages}
          </span>

          <button
            onClick={() => setCurrentPage(p => Math.min(pagination.pages, p + 1))}
            disabled={currentPage === pagination.pages}
            className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewList;
