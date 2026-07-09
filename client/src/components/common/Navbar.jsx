import { useContext, useState, useEffect, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Search, ShoppingCart, ChevronDown, MapPin, LayoutDashboard, User, ShoppingBag, Sun, Moon } from "lucide-react";
import SearchContext from "../../context/SearchContext";
import AuthContext from "../../context/AuthContext";
import ThemeContext from "../../context/ThemeContext";
import CartIcon from "../cart/CartIcon";
import categoryService from "../../services/categoryService";
import NotificationBell from "../NotificationBell";
const LocationModal = lazy(() => import("./LocationModal"));
import { Link as RouterLink } from "react-router-dom"; // Needed if not already imported correctly, though Link is used above. Just a sanity check snippet. We see Link is on line 2.

function Navbar() {
  const { searchTerm, setSearchTerm } = useContext(SearchContext);
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showCategories, setShowCategories] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [location, setLocation] = useState(JSON.parse(localStorage.getItem('userLocation')) || null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getAllCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories in navbar", error);
      }
    };
    fetchCategories();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setIsMenuOpen(false);
  };

  const handleSelectLocation = (loc) => {
    setLocation(loc);
    localStorage.setItem('userLocation', JSON.stringify(loc));
    // Trigger a refresh of products on HomePage if needed, though location change
    // will be picked up by HomePage from localStorage or state
    window.location.reload(); // Simple way to refresh all data based on new location
  };

  return (
    <header className="sticky top-0 z-50">
      {/* TOP NAVIGATION BAR */}
      <nav className="bg-white dark:bg-slate-900 border-b dark:border-slate-800 shadow-sm py-3 px-6 transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <img
              src="/images/logo.png"
              alt="NURसरी Logo"
              className="h-8 w-8 md:h-12 md:w-12 object-contain transition-transform group-hover:scale-110"
              fetchPriority="high"
              width="48"
              height="48"
            />
            <span className="text-green-900 dark:text-green-400 font-bold text-lg md:text-2xl tracking-tighter transition-colors">
              NUR<span className="text-green-600 dark:text-green-500">सरी</span>
            </span>
          </Link>

          {/* SEARCH BAR (DESKTOP) */}
          <div className="hidden lg:flex flex-1 max-w-2xl items-center bg-gray-100 dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-transparent focus-within:border-green-600 dark:focus-within:border-green-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
            <label htmlFor="desktop-search" className="sr-only">Search products</label>
            <input
              id="desktop-search"
              type="search"
              placeholder="What are you looking for?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none text-gray-700 dark:text-slate-200 w-full text-sm font-medium"
              aria-label="Search products"
            />
            <Search size={20} className="text-gray-400 hover:text-green-700 dark:hover:text-green-500 ml-2 cursor-pointer transition-colors" aria-hidden="true" />
          </div>

          {/* RIGHT SECTION: LOCATION + AUTH + CART */}
          <div className="flex items-center gap-3 md:gap-6 text-sm font-bold text-gray-700 dark:text-slate-200 transition-colors">
            {/* Location Selector (Tablet+) */}
            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-green-50 dark:hover:bg-slate-700 rounded-full border border-gray-200 dark:border-slate-700 transition-colors group"
              aria-label="Select delivery location"
            >
              <MapPin size={18} className="text-green-700 dark:text-green-500 group-hover:animate-bounce" />
              <div className="text-left w-24 md:w-32 truncate">
                <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase block leading-none">Deliver to</span>
                <span className="text-xs text-gray-800 dark:text-slate-200 truncate block">{location?.address?.split(',')[0] || "Select Location"}</span>
              </div>
              <ChevronDown size={14} className="text-gray-400 dark:text-gray-500" />
            </button>

            {/* User Interaction Area */}
            <div className="flex items-center gap-3 md:gap-4">
              {user ? (
                <>
                  <NotificationBell theme="dark" />

                  {/* Dashboard Link (Desktop) */}
                  {user.role === 'super_admin' && (
                    <Link
                      to="/super-admin"
                      className="hidden lg:flex items-center gap-1 bg-purple-50 text-purple-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-purple-100 transition border border-purple-200"
                    >
                      <LayoutDashboard size={14} />
                      Super Admin
                    </Link>
                  )}
                  {(user.role === 'seller' || user.role === 'admin' || user.role === 'super_admin') && (
                    <Link
                      to={(user.role === 'admin' || user.role === 'super_admin') ? "/admin" : "/seller-dashboard"}
                      className="hidden lg:flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-green-100 transition border border-green-200"
                    >
                      <LayoutDashboard size={14} />
                      {user.role === 'super_admin' ? 'Store Admin' : 'Dashboard'}
                    </Link>
                  )}

                  {/* Profile Link (Desktop) */}
                  <Link
                    to="/profile"
                    className="hidden md:flex items-center gap-2 hover:text-green-700 transition"
                  >
                    <div className="w-9 h-9 flex items-center justify-center bg-green-100 text-green-700 rounded-full font-extrabold border-2 border-green-200 overflow-hidden">
                      {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.username?.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden lg:block"> {user.fullName?.split(' ')[0]}</span>
                  </Link>

                  <button onClick={handleLogout} className="hidden lg:block text-red-600 hover:underline">Logout</button>
                </>
              ) : (
                <div className="hidden md:flex items-center gap-3">
                  <Link to="/login" className="hover:text-green-700 dark:text-slate-200 dark:hover:text-green-400 transition">Login</Link>
                  <Link to="/register" className="px-4 py-2 bg-green-800 dark:bg-green-600 text-white rounded-full hover:bg-green-900 dark:hover:bg-green-700 transition shadow-sm">Register</Link>
                </div>
              )}

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2 ml-1 text-gray-500 hover:text-green-700 dark:text-slate-400 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              <CartIcon />

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden text-green-900 p-2 hover:bg-green-50 rounded-lg transition-colors"
                aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* SECONDARY NAVIGATION BAR (CATEGORIES) */}
      <nav className="bg-white dark:bg-slate-900 border-b dark:border-slate-800 overflow-x-auto no-scrollbar hidden md:block transition-colors">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-center gap-8 whitespace-nowrap text-sm font-bold text-gray-600 dark:text-slate-400 uppercase tracking-widest">
          {categories.slice(0, 9).map((category) => (
            <Link
              key={category._id}
              to={`/?category=${category.name}`}
              className="hover:text-green-700 dark:hover:text-green-400 transition relative group py-1"
            >
              {category.name}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all group-hover:w-full"></span>
            </Link>
          ))}
          <Link to="/bulk-orders" className="hover:text-green-700 transition relative group py-1 flex items-center gap-1">
            <ShoppingBag size={16} /> BULK ORDERS
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-600 transition-all group-hover:w-full"></span>
          </Link>
          <Link to="/offers" className="text-red-600 hover:text-red-700 bg-red-50 px-3 py-1 rounded-lg animate-pulse">
            Offers 🔥
          </Link>
        </div>
      </nav>

      {/* LOCATION MODAL */}
      {isLocationModalOpen && (
        <Suspense fallback={null}>
          <LocationModal
            isOpen={isLocationModalOpen}
            onClose={() => setIsLocationModalOpen(false)}
            onSelectLocation={handleSelectLocation}
          />
        </Suspense>
      )}

      {/* MOBILE FULL SEARCH */}
      <div className="lg:hidden bg-white dark:bg-slate-900 border-b dark:border-slate-800 p-3 transition-colors">
        <div className="flex items-center bg-gray-100 dark:bg-slate-800 px-4 py-2 rounded-xl">
          <Search size={18} className="text-gray-400 mr-2" aria-hidden="true" />
          <label htmlFor="mobile-search" className="sr-only">Search plants</label>
          <input
            id="mobile-search"
            type="search"
            placeholder="Search plants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent outline-none text-gray-700 dark:text-slate-200 w-full text-sm"
            aria-label="Search plants"
          />
        </div>
        {/* Mobile Location bar */}
        <button
          onClick={() => setIsLocationModalOpen(true)}
          className="w-full flex items-center gap-2 mt-2 px-1 text-xs text-gray-500 font-bold"
        >
          <MapPin size={14} className="text-green-700" />
          Deliver to: {location?.address?.split(',')[0] || "Select Delivery Location"}
          <ChevronDown size={12} className="ml-auto" />
        </button>
      </div>

      {/* MOBILE MENU OVERLAY */}
      <div className={`lg:hidden fixed inset-0 z-[60] transform ${isMenuOpen ? "translate-x-0" : "translate-x-full"} transition-transform duration-300 ease-in-out`}>
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)}></div>
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-y-auto transition-colors">
          <div className="p-6 border-b dark:border-slate-800 flex items-center justify-between bg-green-900 text-white transition-colors">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold">Menu</span>
              {user && <NotificationBell theme="light" />}
            </div>
            <button onClick={() => setIsMenuOpen(false)} aria-label="Close menu"><X size={24} aria-hidden="true" /></button>
          </div>

          <div className="p-6 space-y-8">
            {/* User Profile in Mobile Menu */}
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-green-50 dark:bg-slate-800 rounded-2xl transition-colors">
                  <div className="w-12 h-12 flex items-center justify-center bg-green-600 text-white rounded-full font-bold text-xl">
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white leading-none transition-colors">{user.fullName || user.username}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 capitalize transition-colors">{user.role}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-xl text-gray-700 dark:text-slate-300 font-bold transition-colors">
                    <User size={20} className="text-green-600" /> My Profile
                  </Link>
                  {user.role === 'super_admin' && (
                    <Link to="/super-admin" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-3 hover:bg-purple-50 dark:hover:bg-slate-800 rounded-xl text-purple-700 dark:text-purple-400 font-bold transition-colors">
                      <LayoutDashboard size={20} className="text-purple-600 dark:text-purple-500" /> Super Admin
                    </Link>
                  )}
                  {(user.role === 'seller' || user.role === 'admin' || user.role === 'super_admin') && (
                    <Link to={(user.role === 'admin' || user.role === 'super_admin') ? "/admin" : "/seller-dashboard"} onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-xl text-gray-700 dark:text-slate-300 font-bold transition-colors">
                      <LayoutDashboard size={20} className="text-green-600" />
                      {user.role === 'super_admin' ? 'Store Admin' : 'Dashboard'}
                    </Link>
                  )}
                  <button onClick={handleLogout} className="flex items-center gap-3 p-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl text-red-600 dark:text-red-400 font-bold w-full text-left transition-colors">
                    <X size={20} /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-center p-3 border-2 border-green-600 dark:border-green-500 text-green-600 dark:text-green-500 font-bold rounded-xl transition">Login</Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-center p-3 bg-green-600 dark:bg-green-500 text-white font-bold rounded-xl transition">Register</Link>
              </div>
            )}

            {/* Categories in Mobile Menu */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest transition-colors">Shop Categories</h3>
              <div className="grid grid-cols-1 gap-1">
                {categories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/?category=${category.name}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="p-3 text-gray-600 dark:text-slate-300 font-bold hover:text-green-700 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-slate-800 rounded-xl transition-all"
                  >
                    {category.name}
                  </Link>
                ))}
                <div className="border-t border-gray-100 dark:border-slate-800 my-2 pt-2 transition-colors">
                  <Link
                    to="/bulk-orders"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2 p-3 text-gray-600 dark:text-slate-300 font-bold hover:text-green-700 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-slate-800 rounded-xl transition-all"
                  >
                    <ShoppingBag size={18} /> Bulk Orders
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
