import { useState, useContext, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/products/ProductCard";
import SearchContext from "../context/SearchContext";
import productService from "../services/productService";
import categoryService from "../services/categoryService";

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const sortParam = searchParams.get("sort") || "newest";
  const minPriceParam = searchParams.get("minPrice") || "";
  const maxPriceParam = searchParams.get("maxPrice") || "";
  const subCategoryParam = searchParams.get("subCategory") || "";
  const sunlightParam = searchParams.get("sunlight") || "";
  const wateringParam = searchParams.get("watering") || "";

  const [animate, setAnimate] = useState(false);
  const { searchTerm } = useContext(SearchContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userLocation = JSON.parse(localStorage.getItem('userLocation'));

  const categoryIcons = [
    { name: 'Offers', icon: 'https://cdn-icons-png.flaticon.com/512/3655/3655381.png', color: 'bg-red-100' },
    { name: 'Gardening', icon: 'https://cdn-icons-png.flaticon.com/512/1518/1518915.png', color: 'bg-green-100' },
    { name: 'Plants', icon: 'https://cdn-icons-png.flaticon.com/512/628/628283.png', color: 'bg-emerald-100' },
    { name: 'Seeds', icon: 'https://cdn-icons-png.flaticon.com/512/2855/2855799.png', color: 'bg-yellow-100' },
    { name: 'Bulbs', icon: 'https://cdn-icons-png.flaticon.com/512/4148/4148404.png', color: 'bg-orange-100' },
    { name: 'Pots', icon: 'https://cdn-icons-png.flaticon.com/512/1154/1154233.png', color: 'bg-stone-100' },
    { name: 'Fertilizers', icon: 'https://cdn-icons-png.flaticon.com/512/2619/2619207.png', color: 'bg-blue-100' },
    { name: 'Corporate', icon: 'https://cdn-icons-png.flaticon.com/512/4300/4300058.png', color: 'bg-purple-100' },
  ];

  const updateFilters = (newFilters) => {
    const updatedParams = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        updatedParams.set(key, value);
      } else {
        updatedParams.delete(key);
      }
    });
    setSearchParams(updatedParams);
  };

  const handleCategoryChange = (category) => {
    if (category === "All") {
      updateFilters({ category: "" });
    } else {
      updateFilters({ category });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const params = {};
        if (categoryParam && categoryParam !== "All") params.category = categoryParam;
        if (sortParam) params.sort = sortParam;
        if (minPriceParam) params.minPrice = minPriceParam;
        if (maxPriceParam) params.maxPrice = maxPriceParam;
        if (subCategoryParam) params.subCategory = subCategoryParam;
        if (sunlightParam) params.sunlight = sunlightParam;
        if (wateringParam) params.watering = wateringParam;

        if (userLocation?.lat && userLocation?.lng) {
          params.lat = userLocation.lat;
          params.lng = userLocation.lng;
        }

        const [productsResponse, categoriesData, subCategoriesData] = await Promise.all([
          productService.getAllProducts(params),
          categoryService.getAllCategories(),
          categoryService.getAllSubCategories(),
        ]);

        const productsData = Array.isArray(productsResponse)
          ? productsResponse
          : (productsResponse.products || []);

        setProducts(productsData);
        setCategories(categoriesData);
        setSubCategories(Array.isArray(subCategoriesData) ? subCategoriesData : []);
        setAnimate(true);
      } catch (err) {
        setError(err.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [categoryParam, sortParam, minPriceParam, maxPriceParam, subCategoryParam, sunlightParam, wateringParam, searchTerm]);

  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat._id === categoryId);
    return category ? category.name : "Unknown";
  };

  const filteredProducts = Array.isArray(products) ? products.filter((product) => {
    if (!product?.name) return false;
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    return matchesSearch;
  }) : [];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50 dark:bg-slate-900 transition-colors">
        <div className="text-xl text-red-600 font-bold">Error: {error}</div>
      </div>
    );
  }

  // Skeleton card shown while products are loading
  const SkeletonCard = () => (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-4 flex flex-col h-full border border-gray-50 dark:border-slate-700 animate-pulse transition-colors">
      <div className="w-full aspect-square bg-gray-200 dark:bg-slate-700 rounded-lg mb-3" />
      <div className="h-5 bg-gray-200 dark:bg-slate-700 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-3" />
      <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/3 mb-3" />
      <div className="flex gap-1 mb-2">
        {[...Array(5)].map((_, i) => <div key={i} className="w-3 h-3 bg-gray-200 dark:bg-slate-700 rounded-full" />)}
      </div>
      <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-2/3" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-100 to-green-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-500">

      {/* HERO SECTION */}
      <div className="relative overflow-hidden bg-green-950 dark:bg-slate-950 text-white py-12 md:py-20 px-6 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          <div className="absolute w-[500px] h-[500px] bg-green-400 opacity-10 blur-[120px] rounded-full -top-40 -left-20 animate-pulse"></div>
          <div className="absolute w-[500px] h-[500px] bg-emerald-300 opacity-10 blur-[120px] rounded-full -bottom-40 -right-20 animate-pulse"></div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 animate-fadeIn text-center leading-tight">
            Happiness <span className="text-green-400">is growing</span><br />
            your own <span className="italic font-serif">food</span>
          </h1>

          <p className="text-green-200 text-xl font-bold mb-8 text-center max-w-xl">
            Bring Nature Home 🌿 Get up to <span className="text-yellow-400 text-3xl">70% OFF</span> on your first order.
          </p>

          <button
            onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-white text-green-900 px-10 py-4 rounded-full font-black text-lg hover:bg-green-100 hover:scale-110 transition shadow-2xl active:scale-95"
            aria-label="Scroll to shop products"
          >
            SHOP NOW
          </button>
        </div>
      </div>

      {/* QUICK CATEGORY ICONS */}
      <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md py-8 border-b dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-8 md:gap-12 overflow-x-auto no-scrollbar">
          {categoryIcons.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategoryChange(cat.name === 'Offers' ? 'All' : cat.name)}
              className="flex flex-col items-center gap-2 group min-w-[80px]"
              aria-label={`Browse ${cat.name}`}
            >
              <div className={`w-16 h-16 md:w-20 md:h-20 ${cat.color} rounded-full flex items-center justify-center p-3 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-lg shadow-sm border border-white`}>
                <img src={cat.icon} alt="" aria-hidden="true" loading="lazy" width="64" height="64" className="w-full h-full object-contain" />
              </div>
              <span className="text-[10px] md:text-xs font-black text-gray-700 group-hover:text-green-700 uppercase tracking-widest">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* PROXIMITY ALERT */}
      {userLocation && (
        <div className="bg-green-100/50 text-green-800 border-b border-green-200">
          <p className="text-center text-xs font-bold text-green-700 py-2 flex items-center justify-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            Showing plants ordered by proximity to: {userLocation?.address?.split(',')[0]}
          </p>
        </div>
      )}

      <div className="flex flex-col md:flex-row px-4 md:px-6 py-6 md:py-10 gap-6 md:gap-8">

        {/* SIDEBAR - FILTERS */}
        <div className="hidden md:block w-72 bg-white/90 dark:bg-slate-800/90 backdrop-blur-lg shadow-2xl dark:shadow-none p-6 rounded-3xl sticky top-24 h-fit transition-all duration-700 hover:shadow-green-300 dark:hover:shadow-green-900/20 space-y-8">

          {/* SORT BY */}
          <div>
            <h3 className="text-sm font-black text-green-900 dark:text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Sort By
            </h3>
            <div>
              <label htmlFor="sort-select" className="sr-only">Sort products by</label>
              <select
                id="sort-select"
                value={sortParam}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="w-full bg-gray-100 dark:bg-slate-700 dark:text-white border-none rounded-xl px-4 py-2.5 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Best Rating</option>
                <option value="name">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>

          {/* PRICE RANGE */}
          <div>
            <h3 className="text-sm font-black text-green-900 dark:text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Price Range
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPriceParam}
                onChange={(e) => updateFilters({ minPrice: e.target.value })}
                className="w-full bg-gray-100 dark:bg-slate-700 dark:text-white dark:placeholder-slate-400 border-none rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              />
              <span className="text-gray-400 dark:text-slate-400 font-bold">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPriceParam}
                onChange={(e) => updateFilters({ maxPrice: e.target.value })}
                className="w-full bg-gray-100 dark:bg-slate-700 dark:text-white dark:placeholder-slate-400 border-none rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              />
            </div>
          </div>

          {/* SUBCATEGORIES */}
          <div>
            <h3 className="text-sm font-black text-green-900 dark:text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Sub Category
            </h3>
            <div className="flex flex-wrap gap-2">
              {subCategories.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-slate-500">No subcategories found.</p>
              ) : (
                subCategories.map(sub => (
                  <button
                    key={sub._id}
                    onClick={() => updateFilters({ subCategory: subCategoryParam === sub._id ? "" : sub._id })}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                      subCategoryParam === sub._id
                        ? "bg-green-700 text-white border-green-700"
                        : "bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-200 border-gray-200 dark:border-slate-600 hover:border-green-400 hover:text-green-600 dark:hover:text-green-400"
                    }`}
                  >
                    {sub.name}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* LIGHT */}
          <div>
            <h3 className="text-sm font-black text-green-900 dark:text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Light
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Full Sun', 'Partial Shade', 'Low Light'].map(light => (
                <button
                  key={light}
                  onClick={() => updateFilters({ sunlight: sunlightParam === light ? "" : light })}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                    sunlightParam === light
                      ? "bg-green-700 text-white border-green-700"
                      : "bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-200 border-gray-200 dark:border-slate-600 hover:border-green-400 hover:text-green-600 dark:hover:text-green-400"
                  }`}
                >
                  {light}
                </button>
              ))}
            </div>
          </div>

          {/* WATERING */}
          <div>
            <h3 className="text-sm font-black text-green-900 dark:text-green-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Watering
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Daily', 'Weekly', 'Bi-weekly', 'Monthly'].map(w => (
                <button
                  key={w}
                  onClick={() => updateFilters({ watering: wateringParam === w ? "" : w })}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                    wateringParam === w
                      ? "bg-green-700 text-white border-green-700"
                      : "bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-200 border-gray-200 dark:border-slate-600 hover:border-green-400 hover:text-green-600 dark:hover:text-green-400"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => updateFilters({ category: "", sort: "newest", minPrice: "", maxPrice: "", subCategory: "", sunlight: "", watering: "" })}
            className="w-full py-2 text-[10px] font-black text-red-500 dark:text-red-400 uppercase tracking-[3px] border border-red-100 dark:border-red-900/40 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition"
          >
            Clear All Filters
          </button>
        </div>

        {/* PRODUCT SECTION */}
        <div id="products-section" className="flex-1">

          <h2 className="text-2xl font-bold text-green-900 dark:text-green-400 mb-8 border-l-4 border-green-500 pl-4 transition-colors">
            {categoryParam || "All"} Items
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
            {loading ? (
              // Skeleton placeholders — layout visible immediately
              Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
            ) : filteredProducts.length === 0 ? (
              <p className="col-span-full text-center text-gray-500 text-lg">
                No products found
              </p>
            ) : (
              filteredProducts.map((product, index) => (
                <div
                  key={product._id}
                  className={`transition-all duration-700 ${animate ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
                  style={{ transitionDelay: `${index * 60}ms` }}
                >
                  <ProductCard product={product} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
