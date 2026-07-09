import { ChevronLeft, Check, Loader } from "lucide-react";

const PaymentOptions = ({
  paymentMethod,
  setPaymentMethod,
  total,
  loading,
  handlePlaceOrder,
  handleBackStep,
}) => {
  return (
    <div className="p-4 md:p-6 space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 gap-3">
        {/* Online Payment */}
        <div
          onClick={() => setPaymentMethod("card")}
          className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-4 transition-all ${paymentMethod === "card"
            ? "border-green-600 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
            : "border-gray-100 dark:border-slate-700 hover:border-green-200 dark:hover:border-green-800"
            }`}
        >
          <span className="text-2xl">💳</span>
          <div>
            <p className="font-bold text-gray-800 dark:text-white transition-colors">Online Payment</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">Credit/Debit Card, UPI, Netbanking (via Razorpay)</p>
          </div>
          {paymentMethod === "card" && <Check size={18} className="ml-auto text-green-600" />}
        </div>

        {/* COD */}
        <div
          onClick={() => setPaymentMethod("cod")}
          className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-4 transition-all ${paymentMethod === "cod"
            ? "border-green-600 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
            : "border-gray-100 dark:border-slate-700 hover:border-green-200 dark:hover:border-green-800"
            }`}
        >
          <span className="text-2xl">💵</span>
          <div>
            <p className="font-bold text-gray-800 dark:text-white transition-colors">Cash on Delivery</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">Pay when you receive the order</p>
          </div>
          {paymentMethod === "cod" && <Check size={18} className="ml-auto text-green-600" />}
        </div>

      </div>

      {/* Total reminder */}
      <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl px-4 py-3 transition-colors">
        <span className="text-green-700 dark:text-green-400 font-semibold text-sm">Amount to Pay</span>
        <span className="text-green-900 dark:text-green-300 font-extrabold text-xl">₹{total}</span>
      </div>

      {/* Navigation */}
      <div className="flex flex-col-reverse sm:flex-row gap-3">
        <button
          onClick={handleBackStep}
          disabled={loading}
          className="w-full sm:w-1/3 py-3 rounded-xl font-bold text-gray-500 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1 disabled:opacity-50"
        >
          <ChevronLeft size={18} /> Back
        </button>
        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          className="w-full sm:flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-lg hover:shadow-green-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader className="animate-spin" size={20} />
          ) : (
            `Place Order — ₹${total}`
          )}
        </button>
      </div>
    </div>
  );
};

export default PaymentOptions;
