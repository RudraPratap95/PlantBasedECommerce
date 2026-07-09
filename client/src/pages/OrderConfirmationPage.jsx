import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Check, ShoppingBag, ArrowRight, Package } from "lucide-react";

function OrderConfirmationPage() {
  const [showConfetti, setShowConfetti] = useState(true);
  const location = useLocation();
  const deliveryType = location.state?.deliveryType || "home";
  const orderId = location.state?.orderId;

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4 overflow-hidden relative">

      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob" />
        <div className="absolute top-10 right-10 w-32 h-32 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-32 h-32 bg-lime-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000" />
      </div>

      <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 md:p-12 max-w-lg w-full text-center relative z-10 border border-white/50">

        {/* SUCCESS ICON */}
        <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center rounded-full bg-green-100 text-green-600 animate-bounce-slow shadow-lg shadow-green-100">
          <Check size={48} strokeWidth={3} />
        </div>

        {/* TITLE */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-green-900 mb-3 tracking-tight">
          Order Placed! 🎉
        </h1>

        <p className="text-gray-600 mb-2 text-lg">
          Thank you for choosing <strong>NURसरी</strong>.
          <br />Your green friends are on their way! 🌿
        </p>

        {/* Order ID Badge */}
        {orderId && (
          <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full mb-6">
            <Package size={13} />
            Order ID: <span className="font-mono">{orderId.slice(-8).toUpperCase()}</span>
          </div>
        )}

        {/* INFO CARD */}
        <div className="bg-white rounded-2xl p-5 mb-6 shadow-sm border border-gray-100 flex flex-col gap-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">
              {deliveryType === "pickup" ? "Ready for Pickup" : "Estimated Delivery"}
            </span>
            <span className="font-bold text-gray-800">
              {deliveryType === "pickup" ? "Tomorrow" : "2–5 Working Days"}
            </span>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div className="bg-green-500 h-full w-1/5 animate-pulse rounded-full" />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>✅ Order Confirmed</span>
            <span>📦 Packing</span>
            <span className="text-gray-300">🚚 Shipped</span>
            <span className="text-gray-300">🏠 Delivered</span>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex flex-col gap-3">
          {orderId && (
            <Link to={`/orders/${orderId}`}>
              <button className="w-full py-4 rounded-xl bg-green-600 text-white font-bold text-lg shadow-lg shadow-green-200 hover:bg-green-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2">
                <Package size={20} /> Track My Order
              </button>
            </Link>
          )}

          <Link to="/">
            <button className="w-full py-3.5 rounded-xl border-2 border-green-100 text-green-700 font-bold hover:bg-green-50 hover:border-green-200 transition-all duration-300 flex items-center justify-center gap-2">
              Continue Shopping <ArrowRight size={18} />
            </button>
          </Link>

          <Link to="/orders">
            <button className="w-full py-3.5 rounded-xl border-2 border-gray-100 text-gray-600 font-bold hover:bg-gray-50 hover:border-gray-200 transition-all duration-300 flex items-center justify-center gap-2">
              <ShoppingBag size={18} /> View All Orders
            </button>
          </Link>
        </div>

      </div>

      {/* Confetti */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none flex justify-center overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute text-2xl animate-fall"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                animationDuration: `${Math.random() * 3 + 2}s`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            >
              {["🎉", "🌿", "✨", "🍃"][Math.floor(Math.random() * 4)]}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrderConfirmationPage;
