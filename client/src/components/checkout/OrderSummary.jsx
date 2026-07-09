import { ShoppingBag, AlertCircle } from "lucide-react";

function OrderSummary({ cartItems, subtotal, deliveryCharge, total }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 sticky top-6 transition-colors">
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2"><ShoppingBag size={20} /> Order Summary</h3>
      <div className="space-y-3 text-sm text-gray-600 dark:text-slate-300 mb-4 transition-colors">
        <div className="flex justify-between">
          <span>Items ({cartItems.length})</span>
          <span>₹{subtotal}</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery</span>
          <span className={deliveryCharge === 0 ? "text-green-600" : ""}>{deliveryCharge === 0 ? "Free" : `₹${deliveryCharge}`}</span>
        </div>
        <div className="flex justify-between">
          <span>Total</span>
          <span className="text-lg font-bold text-green-600">₹{total}</span>
        </div>
      </div>
      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex gap-2 items-start transition-colors">
        <AlertCircle className="text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" size={16} />
        <p className="text-xs text-blue-700 dark:text-blue-300">Complete all steps to place your order. Safe and secure payment.</p>
      </div>
    </div>
  );
}

export default OrderSummary;
