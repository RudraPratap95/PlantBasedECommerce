import { useContext } from "react";
import { ShoppingCart, Plus, Minus, Trash2, ChevronRight, Package } from "lucide-react";
import CartContext from "../../context/CartContext";

const QuantityStep = ({ cartItems, subtotal, handleNextStep }) => {
  const { addToCart, decreaseQty, removeFromCart } = useContext(CartContext);

  if (cartItems.length === 0) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center gap-4 animate-fadeIn">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
          <ShoppingCart size={36} className="text-gray-400" />
        </div>
        <h3 className="text-xl font-bold text-gray-700">Your cart is empty</h3>
        <p className="text-gray-500 text-sm">Add some plants to your cart first!</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 animate-fadeIn">
      <div className="flex items-center gap-2 mb-5">
        <Package size={20} className="text-green-600" />
        <h2 className="font-bold text-gray-800 text-lg">Review Your Items</h2>
      </div>

      {/* Items List */}
      <div className="space-y-3 mb-6">
        {cartItems.map((item) => (
          <div
            key={item._id || item.id}
            className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100 hover:border-green-100 hover:bg-green-50/30 transition-all"
          >
            <div className="w-16 h-16 flex-shrink-0 bg-white rounded-lg overflow-hidden border border-gray-100 shadow-sm">
              <img
                src={item.imageUrl || item.image}
                alt={item.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 text-sm truncate">{item.name}</h3>
              <p className="text-green-600 font-bold text-sm">₹{item.price} each</p>
            </div>
            <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
              <button
                onClick={() => decreaseQty(item._id || item.id)}
                disabled={item.quantity <= 1}
                className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-100 transition disabled:opacity-40 text-gray-600"
              >
                <Minus size={14} />
              </button>
              <span className="font-bold text-gray-800 w-5 text-center text-sm">{item.quantity}</span>
              <button
                onClick={() => addToCart(item)}
                className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-100 transition text-gray-600"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="font-bold text-gray-800 w-16 text-right text-sm">
              ₹{item.price * item.quantity}
            </div>
            <button
              onClick={() => removeFromCart(item._id || item.id)}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Remove"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Subtotal */}
      <div className="flex items-center justify-between bg-green-50 rounded-xl p-4 border border-green-100 mb-4">
        <span className="text-green-800 font-semibold">Items Subtotal</span>
        <span className="text-green-900 font-extrabold text-xl">₹{subtotal}</span>
      </div>

      <button
        onClick={handleNextStep}
        disabled={cartItems.length === 0}
        className="w-full bg-green-600 text-white py-3.5 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2 shadow-md hover:shadow-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Continue to Address <ChevronRight size={20} />
      </button>
    </div>
  );
};

export default QuantityStep;
