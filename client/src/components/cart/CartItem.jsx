import { useContext } from "react";
import CartContext from "../../context/CartContext";
import { Trash2, Plus, Minus } from "lucide-react";

function CartItem({ item }) {
  const { addToCart, decreaseQty, removeFromCart } = useContext(CartContext);

  const discount = item.discountPercentage || 0;
  const currentPrice = discount > 0 ? Math.round(item.price * (1 - discount / 100)) : item.price;

  return (
    <div className="flex items-center gap-3 sm:gap-4 bg-white dark:bg-slate-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md dark:hover:shadow-green-900/20 transition-all mb-4">
      {/* Image */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-gray-50 dark:bg-slate-700 rounded-lg overflow-hidden border border-gray-100 dark:border-slate-600">
        <img
          src={item.imageUrl || item.image}
          alt={item.name}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Details & Controls wrapper */}
      <div className="flex-1 min-w-0 flex flex-col justify-between h-auto sm:h-24 py-0.5 sm:py-1">
        
        {/* Top: Name & Remove */}
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-lg mb-0.5 truncate">{item.name}</h3>
            <p className="text-emerald-600 dark:text-green-500 font-bold text-base sm:text-xl leading-none">₹{currentPrice}</p>
          </div>
          <button
            onClick={() => removeFromCart(item._id)}
            className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors flex-shrink-0 -mr-1 -mt-1"
            title="Remove Item"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Bottom: Quantity & Total */}
        <div className="flex items-center justify-between mt-2 sm:mt-auto">
          {/* Quantity */}
          <div className="flex items-center bg-gray-50 dark:bg-slate-700 rounded-lg p-0.5 border border-gray-200 dark:border-slate-600">
            <button
              onClick={() => decreaseQty(item._id)}
              className="p-1 sm:p-1.5 hover:bg-white dark:hover:bg-slate-600 hover:shadow-sm rounded transition-all disabled:opacity-50 text-gray-600 dark:text-slate-300"
              disabled={item.quantity <= 1}
            >
              <Minus size={14} />
            </button>
            <span className="font-bold w-6 sm:w-8 text-center text-xs sm:text-sm text-gray-700 dark:text-slate-200">{item.quantity}</span>
            <button
              onClick={() => addToCart(item)}
              className="p-1 sm:p-1.5 hover:bg-white dark:hover:bg-slate-600 hover:shadow-sm rounded transition-all text-gray-600 dark:text-slate-300"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Total Price for this item */}
          <div className="font-bold text-gray-700 dark:text-slate-300 text-sm sm:text-base hidden sm:block">
            ₹{currentPrice * item.quantity}
          </div>
        </div>

      </div>
    </div>
  );
}

export default CartItem;
