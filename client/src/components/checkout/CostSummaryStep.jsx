import { ChevronRight, ChevronLeft, MapPin, Truck, Package, Tag } from "lucide-react";

const CostSummaryStep = ({
  cartItems,
  formData,
  subtotal,
  deliveryCharge,
  deliveryDistanceKm,   // NEW — km distance from pincode to seller
  total,
  deliveryType,
  handleNextStep,
  handleBackStep,
}) => {
  return (
    <div className="p-4 md:p-6 animate-fadeIn space-y-5">

      {/* Shipping To — recap card */}
      {deliveryType === "home" && formData.name && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-4 flex items-start gap-3 transition-colors">
          <MapPin size={18} className="text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-bold text-green-700 dark:text-green-400 uppercase mb-1">Shipping To</p>
            <p className="font-semibold text-gray-800 dark:text-white transition-colors">{formData.name}</p>
            <p className="text-sm text-gray-600 dark:text-slate-300 transition-colors">
              {formData.address}{formData.city ? `, ${formData.city}` : ""}
              {formData.state ? ` — ${formData.state}` : ""}
              {formData.pincode ? ` ${formData.pincode}` : ""}
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">{formData.phone}</p>
          </div>
        </div>
      )}

      {deliveryType === "pickup" && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4 flex items-start gap-3 transition-colors">
          <Package size={18} className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase mb-1">Pickup Order</p>
            <p className="text-sm text-gray-600 dark:text-slate-300 transition-colors">You'll pick up this order from the seller's location.</p>
          </div>
        </div>
      )}

      {/* Items Breakdown */}
      <div>
        <h3 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase flex items-center gap-2 mb-3 transition-colors">
          <Tag size={15} /> Order Items ({cartItems.length})
        </h3>
        <div className="space-y-2">
          {cartItems.map((item) => {
            const discount = item.discountPercentage || 0;
            const currentPrice = discount > 0 ? Math.round(item.price * (1 - discount / 100)) : item.price;
            
            return (
              <div
                key={item._id || item.id}
                className="flex items-center gap-3 py-2 border-b border-dashed border-gray-100 dark:border-slate-700 last:border-0 transition-colors"
              >
                <img
                  src={item.imageUrl || item.image}
                  alt={item.name}
                  className="w-10 h-10 rounded-lg object-contain border border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 transition-colors"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 dark:text-white text-sm truncate transition-colors">{item.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 transition-colors">
                    ₹{currentPrice} × {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-gray-800 dark:text-white text-sm transition-colors">₹{currentPrice * item.quantity}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cost Breakdown Card */}
      <div className="bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100 dark:border-slate-700 transition-colors">
          <span className="text-gray-600 dark:text-slate-300 text-sm">Items Subtotal</span>
          <span className="font-semibold text-gray-800 dark:text-white">₹{subtotal}</span>
        </div>

        <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100 dark:border-slate-700 transition-colors">
          <span className="text-gray-600 dark:text-slate-300 text-sm flex items-center gap-1.5">
            <Truck size={14} className="text-gray-500 dark:text-slate-400" />
            Delivery Charge
            {deliveryType === "home" && deliveryDistanceKm && (
              <span className="text-xs text-gray-400 dark:text-slate-500">
                (~{deliveryDistanceKm} km)
              </span>
            )}
          </span>
          <span className={`font-semibold ${deliveryCharge === 0 ? "text-green-600 dark:text-green-400" : "text-gray-800 dark:text-white"}`}>
            {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
          </span>
        </div>

        <div className="flex justify-between items-center px-4 py-4 bg-green-600">
          <span className="text-white font-bold text-lg">Grand Total</span>
          <span className="text-white font-extrabold text-2xl">₹{total}</span>
        </div>
      </div>

      {/* Savings note if any */}
      {deliveryType === "pickup" && deliveryCharge === 0 && (
        <p className="text-center text-sm text-green-600 font-semibold">
          🎉 You saved on delivery by choosing store pickup!
        </p>
      )}

      {/* Navigation */}
      <div className="flex gap-3 pt-1">
        <button
          onClick={handleBackStep}
          className="w-1/3 py-3 rounded-xl font-bold text-gray-500 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1"
        >
          <ChevronLeft size={18} /> Back
        </button>
        <button
          onClick={handleNextStep}
          className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2 shadow-md hover:shadow-green-200"
        >
          Continue to Payment <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default CostSummaryStep;
