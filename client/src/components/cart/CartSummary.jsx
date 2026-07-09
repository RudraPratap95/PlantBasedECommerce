import { Link } from "react-router-dom";

function CartSummary({ items, deliveryType }) {
  const itemTotal = items.reduce((sum, i) => {
    const discount = i.discountPercentage || 0;
    const currentPrice = discount > 0 ? Math.round(i.price * (1 - discount / 100)) : i.price;
    return sum + currentPrice * i.quantity;
  }, 0);

  const deliveryCharge = deliveryType === "home" ? 80 : 0;
  const total = itemTotal + deliveryCharge;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-4 md:p-6 border border-gray-100 dark:border-slate-700 h-fit sticky top-6 transition-colors">
      <h3 className="font-bold text-xl mb-6 text-gray-800 dark:text-white border-b dark:border-slate-700 pb-4 transition-colors">Order Summary</h3>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-gray-600 dark:text-slate-300 transition-colors">
          <span>Items ({items.length})</span>
          <span className="font-semibold">₹{itemTotal}</span>
        </div>

        <div className="flex justify-between text-gray-600 dark:text-slate-300 transition-colors">
          <span>Delivery</span>
          <span className={deliveryCharge === 0 ? "text-green-600 font-medium" : "font-semibold"}>
            {deliveryCharge === 0 ? "Free" : `₹${deliveryCharge}`}
          </span>
        </div>


      </div>

      <div className="border-t dark:border-slate-700 pt-4 border-dashed mb-6 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <span className="font-bold text-lg text-gray-800 dark:text-white transition-colors">Total Amount</span>
          <span className="font-bold text-2xl text-emerald-600 dark:text-emerald-400 transition-colors">₹{total}</span>
        </div>
      </div>

      {deliveryType ? (
        <Link to="/checkout" className="block w-full">
          <button className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 hover:shadow-xl transition-all active:scale-[0.98]">
            Proceed to Checkout
          </button>
        </Link>
      ) : (
        <button
          disabled
          className="w-full bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-slate-500 py-4 rounded-xl font-bold text-lg cursor-not-allowed transition-colors"
        >
          Select Delivery Option
        </button>
      )}

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
        🔒 Secure Checkout
      </div>
    </div>
  );
}

export default CartSummary;
