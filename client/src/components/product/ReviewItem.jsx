import { useState } from 'react';
import { ThumbsUp, BadgeCheck, Trash2, Edit } from 'lucide-react';
import ProductRating from './ProductRating';
import toast from 'react-hot-toast';
import reviewService from '../../services/reviewService';

const ReviewItem = ({ review, currentUser, onDelete, onUpdate }) => {
  const [helpful, setHelpful] = useState(review.helpful || []);
  const [isHelpfulLoading, setIsHelpfulLoading] = useState(false);

  const isOwner = currentUser && review.user._id === currentUser._id;
  const hasMarkedHelpful = currentUser && helpful.some(id => id === currentUser._id);

  const handleHelpful = async () => {
    if (!currentUser) {
      toast.error('Please login to mark reviews as helpful');
      return;
    }

    setIsHelpfulLoading(true);
    try {
      const response = await reviewService.markHelpful(review._id);

      if (response.marked) {
        setHelpful([...helpful, currentUser._id]);
      } else {
        setHelpful(helpful.filter(id => id !== currentUser._id));
      }
    } catch (error) {
      toast.error('Failed to update helpful status');
    } finally {
      setIsHelpfulLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await reviewService.deleteReview(review._id);
        toast.success('Review deleted successfully');
        if (onDelete) onDelete(review._id);
      } catch (error) {
        toast.error('Failed to delete review');
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="w-12 h-12 bg-gradient-to-br from-green-50 to-green-100 rounded-full flex items-center justify-center border border-green-200 shadow-inner">
            <span className="text-green-700 font-bold text-lg">
              {review.user.fullName?.charAt(0) || review.user.username?.charAt(0) || 'U'}
            </span>
          </div>

          <div>
            <div className="flex flex-col">
              <span className="font-bold text-gray-900 text-base">
                {review.user.fullName || review.user.username}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                {review.verified && (
                  <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    <BadgeCheck className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Verified Buyer</span>
                  </div>
                )}
                <span className="text-xs text-gray-400">•</span>
                <span className="text-xs text-gray-500 font-medium">{formatDate(review.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        {isOwner && (
          <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
            {onUpdate && (
              <button
                onClick={() => onUpdate(review)}
                className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
                title="Edit review"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleDelete}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              title="Delete review"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Rating & Title */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <ProductRating rating={review.rating} showCount={false} size="sm" />
          {review.title && (
            <h4 className="font-bold text-gray-900 text-lg leading-tight">{review.title}</h4>
          )}
        </div>
      </div>

      {/* Comment */}
      <div className="pl-0 md:pl-16">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{review.comment}</p>

        {/* Images */}
        {review.images && review.images.length > 0 && (
          <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
            {review.images.map((image, index) => (
              <div key={index} className="relative group shrink-0">
                <img
                  src={image}
                  alt={`Review ${index + 1}`}
                  className="w-24 h-24 object-cover rounded-lg border border-gray-100 shadow-sm cursor-pointer transition-transform hover:scale-105"
                  onClick={() => window.open(image, '_blank')}
                />
              </div>
            ))}
          </div>
        )}

        {/* Helpful Button */}
        <div className="mt-4 pt-4 border-t border-gray-50 flex items-center">
          <button
            onClick={handleHelpful}
            disabled={isHelpfulLoading}
            className={`flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-full transition-all ${hasMarkedHelpful
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
              }`}
          >
            <ThumbsUp className={`w-4 h-4 ${hasMarkedHelpful ? 'fill-current' : ''}`} />
            <span>
              Helpful {helpful.length > 0 && `(${helpful.length})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewItem;
