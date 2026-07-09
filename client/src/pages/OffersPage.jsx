import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Tag, TrendingUp, Award, Clock, ChevronRight, Search, Flame } from 'lucide-react';
import productService from '../services/productService';
import AuthContext from '../context/AuthContext';
import toast from 'react-hot-toast';

const SECTIONS = [
  { key: 'on_sale', label: '🏷️ On Sale', icon: Flame, description: 'Products with active discounts', filter: (p) => (p.discountPercentage || 0) > 0, sort: (a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0) },
  { key: 'top_rated', label: '⭐ Top Rated', icon: Award, description: 'Products loved by customers', filter: (p) => p.averageRating >= 4, sort: (a, b) => b.averageRating - a.averageRating },
  { key: 'budget', label: '💰 Budget Picks', icon: Tag, description: 'Great plants under ₹299', filter: (p) => p.price <= 299, sort: (a, b) => a.price - b.price },
  { key: 'new', label: '✨ Just Arrived', icon: Clock, description: 'Freshest additions to our store', filter: () => true, sort: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  { key: 'popular', label: '🔥 Most Popular', icon: TrendingUp, description: 'Products with the most reviews', filter: (p) => p.totalReviews > 0, sort: (a, b) => b.totalReviews - a.totalReviews },
];

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <Star
        key={s}
        size={12}
        className={s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
      />
    ))}
  </div>
);

const ProductCard = ({ product, addToCart }) => {
  const discountPct = product.discountPercentage || 0;
  const salePrice = discountPct > 0
    ? Math.round(product.price * (1 - discountPct / 100))
    : product.price;

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100 flex flex-col">
      <Link to={`/product/${product._id}`} className="block relative overflow-hidden aspect-square bg-gray-50">
        <img
          src={product.imageUrl || product.images?.[0] || 'https://placehold.co/300x300/e8f5e9/2e7d32?text=Plant'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        {discountPct > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discountPct}%
          </span>
        )}
        {!discountPct && product.stock <= 10 && product.stock > 0 && (
          <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            Only {product.stock} left!
          </span>
        )}
        {product.averageRating >= 4.5 && (
          <span className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs font-black px-2 py-1 rounded-full flex items-center gap-1">
            ⭐ Top Pick
          </span>
        )}
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product._id}`}>
          <h3 className="font-bold text-gray-800 text-sm leading-tight mb-1 hover:text-green-700 transition line-clamp-2">{product.name}</h3>
        </Link>
        {product.totalReviews > 0 && (
          <div className="flex items-center gap-1.5 mb-2">
            <StarRating rating={product.averageRating} />
            <span className="text-xs text-gray-500">({product.totalReviews})</span>
          </div>
        )}
        <p className="text-xs text-gray-500 mb-3 line-clamp-2 flex-1">{product.description}</p>
        <div className="flex items-center justify-between mt-auto gap-2">
          <div>
            <span className="text-lg font-extrabold text-green-700">₹{salePrice}</span>
            {discountPct > 0 && (
              <span className="text-xs text-gray-400 line-through ml-1">₹{product.price}</span>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition ${product.stock === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow-md active:scale-95'
              }`}
          >
            <ShoppingCart size={14} />
            {product.stock === 0 ? 'Out of Stock' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
};

const OffersPage = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('on_sale');
  const [search, setSearch] = useState('');
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await productService.getAllProducts({ limit: 200 });
        const products = Array.isArray(data) ? data : (data?.products || data?.data || []);
        setAllProducts(products);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        toast.error('Could not load products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find((item) => item._id === product._id);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart:updated'));
    toast.success(`${product.name} added to cart! 🌿`);
  };

  const currentSection = SECTIONS.find((s) => s.key === activeSection);

  const displayedProducts = allProducts
    .filter(currentSection?.filter || (() => true))
    .filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .sort(currentSection?.sort || (() => 0))
    .slice(0, 24);

  const onSaleCount = allProducts.filter(p => (p.discountPercentage || 0) > 0).length;
  const topRatedCount = allProducts.filter(p => p.averageRating >= 4).length;
  const budgetCount = allProducts.filter(p => p.price <= 299).length;
  const totalCount = allProducts.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50/50 to-white">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-green-900 via-green-800 to-emerald-900 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full mix-blend-overlay blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-400 rounded-full mix-blend-overlay blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-20">
          <div className="text-center">
            <div className="inline-block bg-red-500 text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 animate-pulse">
              🔥 Limited Time Deals
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
              Today's Best Offers
            </h1>
            <p className="text-green-200 text-lg md:text-xl max-w-2xl mx-auto mb-8">
              Discover our handpicked selection of top-rated plants and garden essentials — best value, guaranteed green.
            </p>
            {/* Search */}
            <div className="flex items-center bg-white rounded-2xl px-5 py-3 max-w-lg mx-auto shadow-lg">
              <Search size={18} className="text-gray-400 mr-3 shrink-0" />
              <input
                type="text"
                placeholder="Search for plants, pots, seeds..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent outline-none text-gray-700 w-full text-sm font-medium"
              />
            </div>
          </div>

          {/* Stats Row */}
          <div className="mt-10 grid grid-cols-4 gap-4 max-w-xl mx-auto text-center">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
              <div className="text-2xl font-black text-white">{totalCount}+</div>
              <div className="text-green-300 text-xs mt-1 font-bold">Products</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
              <div className="text-2xl font-black text-red-300">{onSaleCount}</div>
              <div className="text-green-300 text-xs mt-1 font-bold">On Sale</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
              <div className="text-2xl font-black text-white">{topRatedCount}+</div>
              <div className="text-green-300 text-xs mt-1 font-bold">Top Rated</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
              <div className="text-2xl font-black text-white">{budgetCount}+</div>
              <div className="text-green-300 text-xs mt-1 font-bold">Under ₹299</div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="sticky top-[120px] z-30 bg-white/90 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-3">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.key}
                  onClick={() => { setActiveSection(section.key); setSearch(''); }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${activeSection === section.key
                    ? 'bg-green-600 text-white shadow-md scale-105'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                  <Icon size={15} />
                  {section.label}
                  {section.key === 'on_sale' && onSaleCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                      {onSaleCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Section Header */}
        {currentSection && (
          <div className="mb-8">
            <h2 className="text-2xl font-black text-gray-800 mb-1">{currentSection.label}</h2>
            <p className="text-gray-500">{currentSection.description}</p>
            {activeSection === 'on_sale' && onSaleCount === 0 && !loading && (
              <div className="mt-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl px-4 py-3 text-sm">
                💡 No active discounts yet. Set a <strong>Discount %</strong> on any product from the Admin panel to feature it here.
              </div>
            )}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-8 bg-gray-200 rounded mt-3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-500">Try a different filter or search term.</p>
            <button
              onClick={() => { setActiveSection('new'); setSearch(''); }}
              className="mt-6 bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition"
            >
              Browse All Products
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
              {displayedProducts.map((product) => (
                <ProductCard key={product._id} product={product} addToCart={addToCart} />
              ))}
            </div>
            <div className="text-center mt-12">
              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all text-sm"
              >
                Browse All Products
                <ChevronRight size={18} />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OffersPage;
