import { Link } from "react-router-dom";
import { Heart, Sun, Droplets, Star } from "lucide-react";
import { useContext } from "react";
import WishlistContext from "../../context/WishlistContext";

function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const isWishlisted = isInWishlist(product._id);

  // Computed Values — product.price is MRP, salePrice is what customer pays
  const originalPrice = product.price;
  const discountPercent = product.discountPercentage || 0;
  const salePrice = discountPercent > 0
    ? Math.round(originalPrice * (1 - discountPercent / 100))
    : originalPrice;
  const reviewsCount = product.totalReviews || 0;
  const rating = product.averageRating || 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 relative group hover:shadow-xl dark:hover:shadow-green-900/20 transition-all duration-300 flex flex-col h-full border border-gray-50 dark:border-slate-700">
      <button
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product);
        }}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 text-gray-400 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors shadow-sm"
        aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        aria-pressed={isWishlisted}
      >
        <Heart
          className={`w-5 h-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
        />
      </button>

      <Link to={`/product/${product._id}`} className="block flex-grow flex flex-col">
        {/* Main Image */}
        <div className="relative overflow-hidden rounded-lg mb-3">
          <img
            src={product.imageUrl || "/images/placeholder.jpg"}
            alt={product.name}
            loading="lazy"
            width="300"
            height="300"
            className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {discountPercent > 0 && (
            <div className="absolute bottom-0 left-0 bg-[#ff6b6b] text-white px-2 py-1 text-xs font-bold rounded-tr-lg">
              Save {discountPercent}%
            </div>
          )}
        </div>

        {/* Pricing */}
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-[#ff6b6b] font-bold text-xl md:text-2xl">
            ₹{salePrice.toLocaleString('en-IN')}
          </span>
          {discountPercent > 0 && (
            <span className="text-gray-400 line-through text-sm">
              ₹{originalPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm md:text-base leading-snug mb-2 line-clamp-2 min-h-[40px]">
          {product.name}
        </h3>

        {/* Ratings Review Row */}
        <div className="flex items-center gap-1.5 mb-3" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
          <div className="flex gap-0.5" aria-hidden="true">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < Math.floor(rating) ? "fill-amber-400 text-amber-400" : "stroke-gray-300 text-transparent"}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 dark:text-slate-400">{reviewsCount > 0 ? `${reviewsCount} reviews` : 'No reviews yet'}</span>
        </div>

        {/* Requirements Features (Bringing back original project features) */}
        <div className="flex flex-col gap-1.5 text-[11px] md:text-xs text-gray-600 dark:text-slate-300 mb-3 mt-auto">
          {product.sunlight && (
            <span className="flex items-center gap-1.5" title={product.sunlight}>
              <Sun size={14} className="text-amber-500 shrink-0" />
              <span className="truncate capitalize">{product.sunlight}</span>
            </span>
          )}
          {product.watering && (
            <span className="flex items-center gap-1.5" title={product.watering}>
              <Droplets size={14} className="text-blue-500 shrink-0" />
              <span className="truncate capitalize">{product.watering}</span>
            </span>
          )}
        </div>

        {product.benefits && product.benefits.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1 border-t border-gray-100 dark:border-slate-700 pt-3">
            {product.benefits.slice(0, 2).map((benefit, idx) => (
              <span key={idx} className="text-[10px] bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full border border-green-100 dark:border-green-800 truncate max-w-[80px]">
                {benefit}
              </span>
            ))}
          </div>
        )}

      </Link>
    </div>
  );
}

export default ProductCard;
