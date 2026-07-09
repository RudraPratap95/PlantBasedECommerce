import { Loader } from "lucide-react";

const ReviewOrder = ({
  cartItems,
  formData,
  total,
  loading,
  handlePlaceOrder,
  handleBackStep
}) => {
  return (
    <div className="p-4 md:p-6 animate-fadeIn">
      <div className="bg-green-50 rounded-xl p-4 mb-6 border border-green-100">
        <h3 className="font-bold text-green-900 mb-2">Shipping To:</h3>
        <p className="text-green-800">{formData.name}</p>
        <p className="text-green-700 text-sm">{formData.address}, {formData.city} - {formData.pincode}</p>
        <p className="text-green-700 text-sm">{formData.phone}</p>
      </div>

      <div className="space-y-4 mb-6">
        {cartItems.map(item => (
          <div key={item._id || item.id} className="flex items-center gap-4 border-b border-dashed pb-4">
            <img src={item.imageUrl || item.image} alt={item.name} className="w-12 h-12 rounded object-cover" />
            <div className="flex-1">
              <p className="font-semibold text-gray-800">{item.name}</p>
              <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
            </div>
            <p className="font-bold text-gray-800">₹{item.price * item.quantity}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <button onClick={handleBackStep} disabled={loading} className="w-1/3 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition disabled:opacity-50">Back</button>
        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-lg hover:shadow-green-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? <Loader className="animate-spin" /> : "Place Order"} (₹{total})
        </button>
      </div>
    </div>
  );
};

export default ReviewOrder;
