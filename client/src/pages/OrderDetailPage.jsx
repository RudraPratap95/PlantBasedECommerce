import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import orderService from "../services/orderService";
import {
  Package, Truck, CheckCircle, Clock, AlertTriangle,
  MapPin, Calendar, CreditCard, ChevronLeft, ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";

function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const data = await orderService.getOrderById(id);
        setOrder(data);
      } catch (error) {
        console.error("Failed to fetch order", error);
        toast.error("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered": return "bg-green-100 text-green-700 border-green-200";
      case "shipped": return "bg-blue-100 text-blue-700 border-blue-200";
      case "processing": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "cancelled": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered": return <CheckCircle size={20} />;
      case "shipped": return <Truck size={20} />;
      case "processing": return <Clock size={20} />;
      case "cancelled": return <AlertTriangle size={20} />;
      default: return <Clock size={20} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Package size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Not Found</h2>
        <p className="text-gray-500 mb-6">The order you are looking for does not exist.</p>
        <Link to="/" className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link to="/profile/orders" className="flex items-center gap-1 text-gray-500 hover:text-green-700 mb-4 transition w-fit">
            <ChevronLeft size={18} /> Back to My Orders
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
                Order #{order._id.slice(-6).toUpperCase()}
                <span className={`text-sm px-3 py-1 rounded-full border flex items-center gap-1.5 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  <span className="capitalize font-bold">{order.status}</span>
                </span>
              </h1>
              <p className="text-gray-500 mt-1 flex items-center gap-2">
                <Calendar size={16} />
                Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>
            {/* Action Buttons for later - maybe Invoice download? */}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Main Content - Items */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-gray-700">
                Items in Order
              </div>
              <div className="divide-y divide-gray-50">
                {order.items.map((item) => (
                  <div key={item._id} className="p-4 flex gap-4">
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.image || item.product?.imageUrl || "/placeholder-plant.png"}
                        alt={item.name || item.product?.name || "Product"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{item.name || item.product?.name || "Unknown Product"}</h3>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      <p className="font-bold text-green-700 mt-1">₹{item.price}</p>
                    </div>
                    {/* Review Button for later implementation */}
                    {order.status === 'delivered' && (
                      <Link to={`/product/${item.product?._id}`} className="self-center text-sm text-green-600 hover:underline">
                        Write Review
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - Summary & Shipping */}
          <div className="space-y-6">

            {/* Order Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-gray-700">
                Order Summary
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{order.totalAmount}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-between font-bold text-lg text-gray-800">
                  <span>Total</span>
                  <span>₹{order.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Shipping Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-gray-700 flex items-center gap-2">
                <MapPin size={18} /> Shipping Address
              </div>
              <div className="p-4 text-sm text-gray-600 space-y-1">
                <p className="font-bold text-gray-800">{order.user?.fullName || order.shippingAddress?.fullName || "Valued Customer"}</p>
                <p>{order.shippingAddress?.address}</p>
                <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}</p>
                <p>{order.shippingAddress?.phone}</p>
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-gray-700 flex items-center gap-2">
                <CreditCard size={18} /> Payment Info
              </div>
              <div className="p-4 text-sm text-gray-600">
                <p className="uppercase font-bold text-gray-800 flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-600" />
                  {order.paymentMethod}
                </p>
                <p className="mt-1 text-xs text-gray-400">Transaction ID: {order.paymentResult?.id || "N/A"}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;
