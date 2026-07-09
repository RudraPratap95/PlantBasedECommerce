import { Star } from 'lucide-react';

const RatingBreakdown = ({ breakdown = {}, totalReviews = 0, onFilterByRating }) => {
  const ratings = [5, 4, 3, 2, 1];

  const getPercentage = (count) => {
    if (totalReviews === 0) return 0;
    return Math.round((count / totalReviews) * 100);
  };

  return (
    <div className="space-y-1.5">
      {ratings.map((rating) => {
        const count = breakdown[rating] || 0;
        const percentage = getPercentage(count);

        return (
          <div
            key={rating}
            className={`flex items-center gap-3 group cursor-pointer transition-colors px-2 py-1 -mx-2 rounded-lg ${onFilterByRating ? 'hover:bg-gray-50' : ''}`}
            onClick={() => onFilterByRating && onFilterByRating(rating)}
          >
            <div className="flex items-center gap-1 w-12 shrink-0">
              <span className="text-sm font-bold text-gray-700">{rating}</span>
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>

            <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all duration-500 ease-out group-hover:bg-amber-500"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <span className="text-sm text-gray-500 w-12 text-right shrink-0 font-medium">
              {percentage}%
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default RatingBreakdown;
