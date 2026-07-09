import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShoppingBag, ArrowRight } from "lucide-react";
import CartContext from "../context/CartContext";
import CartItem from "../components/cart/CartItem";

function CartPage() {
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();

  /* ================= EMPTY CART ================= */
  if (cartItems.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 px-4 transition-colors duration-300">
        <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl shadow-xl text-center max-w-lg w-full transition-colors">
          <div className="w-24 h-24 bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Your cart is empty</h2>
          <p className="text-gray-500 dark:text-slate-400 mb-8 text-lg">
            Looks like you haven't added any plants yet.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-all hover:shadow-lg hover:-translate-y-1"
          >
            Start Shopping <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 px-4 py-8 md:py-12 transition-colors duration-300">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <Link
            to="/"
            className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md transition-shadow text-gray-500 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400"
          >
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white flex items-center flex-wrap">
            Shopping Cart
            <span className="text-gray-400 dark:text-slate-500 text-lg sm:text-xl font-normal ml-2 break-keep">
              ({cartItems.length} {cartItems.length === 1 ? "item" : "items"})
            </span>
          </h1>
        </div>

        {/* Items List */}
        <div className="space-y-3 mb-8">
          {cartItems.map((item) => (
            <CartItem key={item._id || item.id} item={item} />
          ))}
        </div>

        {/* Proceed Button */}
        <button
          onClick={() => navigate("/checkout")}
          className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-green-700 hover:shadow-green-200 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
        >
          Proceed to Checkout <ArrowRight size={22} />
        </button>

        <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
          🔒 Secure checkout — delivery options selected at next step
        </p>

      </div>
    </div>
  );
}

export default CartPage;
