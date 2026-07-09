import { useParams, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect, useRef } from "react";
import CartContext from "../context/CartContext";
import WishlistContext from "../context/WishlistContext";
import { AuthContext } from "../context/AuthContext";
import productService from "../services/productService";
import authService from "../services/authService";
import categoryService from "../services/categoryService";
import { Heart, Sun, Droplets, ShoppingCart, Star, ChevronRight, Tag, Store } from "lucide-react";
import WriteReview from "../components/product/WriteReview";
import ReviewList from "../components/product/ReviewList";
import toast from "react-hot-toast";
import reviewService from "../services/reviewService";

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { isInWishlist, toggleWishlist } = useContext(WishlistContext);
  const { user } = useContext(AuthContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [reviewEligibility, setReviewEligibility] = useState({ canReview: false, reason: "" });
  const [similarProducts, setSimilarProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const reviewsRef = useRef(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await productService.getProductById(id);
        setProduct(data);
      } catch (err) {
        setError(err.message || "Failed to fetch product");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    const checkEligibility = async () => {
      if (user && id) {
        try {
          const eligibility = await reviewService.checkEligibility(id);
          setReviewEligibility(eligibility);
        } catch (err) {
          setReviewEligibility({ canReview: false, reason: "Failed to check eligibility" });
        }
      } else {
        setReviewEligibility({ canReview: false, reason: "" });
      }
    };
    checkEligibility();
  }, [id, user]);

  useEffect(() => {
    const fetchSimilar = async () => {
      const categoryId =
        product?.categories?.[0]?._id ||
        product?.categories?.[0] ||
        product?.category?._id ||
        product?.category;
      if (categoryId) {
        try {
          const data = await productService.getProductsByCategory(categoryId);
          if (Array.isArray(data)) {
            setSimilarProducts(data.filter((p) => p._id !== product._id).slice(0, 4));
          }
        } catch (err) {
          console.error("Failed to fetch similar products", err);
        }
      }
    };
    if (product) fetchSimilar();
  }, [product]);

  // Fetch recommended plants & flowers (runs once on mount)
  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const cats = await categoryService.getAllCategories();
        const targetNames = ["plants", "flowers", "gardening"];
        const matched = (Array.isArray(cats) ? cats : []).filter(
          (c) => targetNames.some((t) => c.name?.toLowerCase().includes(t))
        );

        // Fetch products for each matched category
        const results = await Promise.all(
          matched.map((c) => productService.getProductsByCategory(c._id).catch(() => []))
        );

        // Flatten, dedupe, shuffle a bit, limit to 12
        const seen = new Set();
        const merged = results
          .flat()
          .filter((p) => {
            if (seen.has(p._id)) return false;
            seen.add(p._id);
            return true;
          })
          .sort(() => Math.random() - 0.5)
          .slice(0, 12);

        setRecommendedProducts(merged);
      } catch (err) {
        console.error("Failed to fetch recommended products", err);
      }
    };
    fetchRecommended();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-green-700 font-medium text-sm">Loading product…</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="text-xl text-red-600 font-bold">Error: {error || "Product not found"}</div>
      </div>
    );
  }

  const { name, price, description, sunlight, watering, benefits, categories, category, imageUrl, image, seller } = product;
  const nurseryName = seller?.businessDetails?.businessName || seller?.fullName || null;

  const categoryNames =
    categories && categories.length > 0
      ? categories.map((c) => c.name || c).join(" • ")
      : category?.name || "Plant";

  const displayImage = imageUrl || image || "/images/placeholder.jpg";
  const isWishlisted = isInWishlist(product._id);
  const rawRating = product.averageRating || 0;
  const numReviews = product.totalReviews || 0;

  const discountPercent = product.discountPercentage || 0;
  const salePrice = discountPercent > 0 ? Math.round(price * (1 - discountPercent / 100)) : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">

      {/* ── BREADCRUMB ───────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
        <nav className="flex items-center gap-1.5 text-xs text-gray-400">
          <button onClick={() => navigate("/")} className="hover:text-green-700 transition">Home</button>
          <ChevronRight size={12} />
          <span className="text-gray-600 font-medium truncate">{name}</span>
        </nav>
      </div>

      {/* ── MAIN CARD ────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
          <div className="flex flex-col lg:flex-row">

            {/* LEFT – IMAGE */}
            <div className="lg:w-[48%] bg-gradient-to-br from-green-50 to-gray-50 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center p-8 min-h-[340px] lg:min-h-[500px] relative transition-colors">
              <img
                src={displayImage}
                alt={name}
                className="max-h-[420px] max-w-full w-auto object-contain drop-shadow-xl transition-transform duration-500 hover:scale-105"
              />
              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                  Save {discountPercent}%
                </span>
              )}
              {/* Wishlist overlay */}
              <button
                onClick={() => toggleWishlist(product)}
                className={`absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all ${isWishlisted ? "bg-red-500 text-white" : "bg-white text-gray-400 hover:text-red-500"
                  }`}
              >
                <Heart className={`w-4.5 h-4.5 ${isWishlisted ? "fill-white" : ""}`} size={18} />
              </button>
            </div>

            {/* RIGHT – DETAILS */}
            <div className="lg:w-[52%] p-6 sm:p-8 flex flex-col gap-5">

              {/* Category tag */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <Tag size={12} className="text-green-600" />
                <span className="text-xs font-semibold text-green-700 uppercase tracking-widest">
                  {categoryNames}
                </span>
              </div>

              {/* Name */}
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight transition-colors">{name}</h1>

                {/* Stars row */}
                <button
                  onClick={() => reviewsRef.current?.scrollIntoView({ behavior: "smooth" })}
                  className="mt-2 flex items-center gap-1.5 group"
                >
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={15}
                        className={s <= Math.round(rawRating) ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 group-hover:text-green-700 transition">
                    {rawRating.toFixed(1)} ({numReviews} {numReviews === 1 ? "review" : "reviews"})
                  </span>
                </button>
              </div>

              {/* Price */}
              <div className="flex items-end gap-3">
                <span className="text-4xl font-black text-green-600">
                  ₹{salePrice !== null ? salePrice : price}
                </span>
                {salePrice !== null && (
                  <span className="text-lg text-gray-400 line-through mb-1">₹{price}</span>
                )}
                {discountPercent > 0 && (
                  <span className="text-sm font-bold text-red-500 mb-1">{discountPercent}% off</span>
                )}
              </div>

              {/* Sold by – Nursery name (like Amazon) */}
              {nurseryName && (
                <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl px-4 py-2.5 transition-colors">
                  <Store size={15} className="text-green-600 shrink-0" />
                  <p className="text-sm text-gray-600 dark:text-slate-300">
                    Sold by{" "}
                    <span className="font-bold text-green-700 dark:text-green-400">{nurseryName}</span>
                  </p>
                </div>
              )}

              {/* Description */}
              {description && (
                <p className="text-gray-600 text-sm leading-relaxed border-l-2 border-green-200 pl-3">
                  {description}
                </p>
              )}

              {/* Info chips */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                    <Sun size={16} className="text-amber-500" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Sunlight</p>
                    <p className="text-sm font-bold text-gray-800 leading-none mt-0.5">{sunlight || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <Droplets size={16} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Watering</p>
                    <p className="text-sm font-bold text-gray-800 leading-none mt-0.5">{watering || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Benefits */}
              {Array.isArray(benefits) && benefits.length > 0 && (
                <div className="bg-green-50 rounded-xl px-4 py-3 border border-green-100">
                  <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">🌿 Benefits</p>
                  <div className="flex flex-wrap gap-2">
                    {benefits.map((b, i) => (
                      <span key={i} className="text-xs bg-white border border-green-200 text-green-800 rounded-full px-3 py-0.5 font-medium">
                        ✓ {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => addToCart(product)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all text-sm active:scale-[0.98]"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all shrink-0 ${isWishlisted
                    ? "bg-red-50 border-red-400 text-red-500"
                    : "border-gray-200 text-gray-400 hover:border-red-300 hover:text-red-400"
                    }`}
                >
                  <Heart size={18} className={isWishlisted ? "fill-red-500 text-red-500" : ""} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── SIMILAR PRODUCTS ─────────────────────────── */}
        {similarProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100 mb-4 transition-colors">🌿 You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {similarProducts.map((item) => (
                <div
                  key={item._id}
                  className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md dark:hover:shadow-green-900/20 transition p-3 cursor-pointer group"
                  onClick={() => navigate(`/product/${item._id}`)}
                >
                  <div className="bg-gray-50 rounded-lg h-28 flex items-center justify-center mb-3 overflow-hidden">
                    <img
                      src={item.imageUrl || item.image || "/images/placeholder.jpg"}
                      alt={item.name}
                      className="h-24 w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="font-semibold text-gray-800 text-sm line-clamp-1">{item.name}</p>
                  <p className="text-green-600 font-bold text-sm">₹{item.price}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── RECOMMENDED PLANTS & FLOWERS ─────────────── */}
        {recommendedProducts.length > 0 && (
          <div className="mt-14 pb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 transition-colors">🌸 Recommended Plants & Flowers</h2>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Handpicked from our garden collection</p>
              </div>
            </div>

            {/* Horizontal scroll strip */}
            <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide -mx-1 px-1">
              {recommendedProducts.map((item) => (
                <div
                  key={item._id}
                  onClick={() => navigate(`/product/${item._id}`)}
                  className="flex-shrink-0 w-40 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md dark:hover:shadow-green-900/20 transition-all cursor-pointer group overflow-hidden"
                >
                  {/* Image */}
                  <div className="h-36 bg-gradient-to-br from-green-50 to-gray-50 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.imageUrl || item.image || "/images/placeholder.jpg"}
                      alt={item.name}
                      className="h-28 w-full object-contain transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <p className="text-sm font-semibold text-gray-800 line-clamp-1 mb-1">{item.name}</p>
                    {item.rating > 0 && (
                      <div className="flex items-center gap-1 mb-1">
                        <Star size={11} className="fill-amber-400 text-amber-400" />
                        <span className="text-xs text-gray-500">{item.rating.toFixed(1)}</span>
                      </div>
                    )}
                    <p className="text-green-600 font-bold text-sm">₹{item.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── REVIEWS ──────────────────────────────────── */}
        <div ref={reviewsRef} className="mt-12">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden transition-colors">
            {/* Reviews header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Customer Reviews</h2>
              {!showWriteReview && (
                <button
                  onClick={() => {
                    if (!user) {
                      navigate("/login", { state: { from: `/product/${id}` } });
                      return;
                    }
                    if (!reviewEligibility.canReview) {
                      toast.error(reviewEligibility.reason || "You must purchase this product to review it");
                      return;
                    }
                    setShowWriteReview(true);
                  }}
                  className="text-xs bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-lg transition"
                >
                  Write a Review
                </button>
              )}
            </div>

            <div className="p-6">
              {showWriteReview && (
                <div className="mb-6">
                  <WriteReview
                    productId={product._id}
                    onReviewSubmitted={() => {
                      setShowWriteReview(false);
                      window.location.reload();
                    }}
                    onCancel={() => setShowWriteReview(false)}
                  />
                </div>
              )}

              <ReviewList
                productId={product._id}
                currentUser={user}
                onReviewDeleted={() => window.location.reload()}
                productRating={rawRating}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ProductDetailPage;
