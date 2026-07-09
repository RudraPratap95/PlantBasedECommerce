import { useNavigate, Link } from "react-router-dom";
import { useContext } from "react";
import WishlistContext from "../../context/WishlistContext";
import CartContext from "../../context/CartContext";
import { Trash2, ShoppingCart, Heart } from "lucide-react";

function Wishlist() {
  const { wishlistItems, removeFromWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const handleRemove = (id) => {
    removeFromWishlist(id);
  };

  const handleAddToCart = (item) => {
    addToCart(item);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 transition-colors">My Wishlist</h2>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-slate-800/50 rounded-lg transition-colors">
          <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-slate-400 text-lg transition-colors">Your wishlist is empty.</p>
          <button
            onClick={() => navigate("/")}
            className="mt-4 text-green-600 font-medium hover:underline"
          >
            Browse Plants
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <div
              key={item._id}
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 group relative transition-colors"
            >
              <Link to={`/product/${item._id}`} className="block">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.imageUrl || item.images?.[0] || '/images/placeholder.jpg'}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {!item.inStock && item.inStock !== undefined && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-800 dark:text-white text-lg hover:text-green-600 transition-colors">
                      {item.name}
                    </h3>
                    <span className="font-bold text-green-700">₹{item.price}</span>
                  </div>
                </div>
              </Link>

              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleRemove(item._id);
                }}
                className="absolute top-2 right-2 p-2 bg-white dark:bg-slate-800/90 rounded-full text-red-500 hover:bg-red-50 hover:text-red-700 transition z-10 shadow-sm transition-colors"
                title="Remove from Wishlist"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="px-4 pb-4">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleAddToCart(item);
                  }}
                  disabled={item.inStock === false}
                  className={`w-full mt-2 py-2 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors ${item.inStock !== false
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-200 text-gray-400 dark:text-slate-500 cursor-not-allowed"
                    }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {item.inStock !== false ? "Add to Cart" : "Out of Stock"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
