import { useState, useEffect } from "react";
import sellerService from "../../services/sellerService";
import orderService from "../../services/orderService";
import {
  ShoppingBag,
  Eye,
  Calendar,
  User,
  X,
  Truck,
  CheckCircle,
  Clock,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  CreditCard
} from "lucide-react";
import toast from "react-hot-toast";

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await sellerService.getSellerOrders();
      setOrders(data || []);
    } catch (error) {
      console.error("Failed to fetch seller orders", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await orderService.updateOrderStatus(id, newStatus);
      toast.success(`Order marked as ${newStatus}`);
      if (selectedOrder && selectedOrder._id === id) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
      fetchOrders(); // Refresh list
    } catch (error) {
      console.error("Failed to update status", error);
      toast.error("Failed to update status");
    }
  };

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
      case "delivered": return <CheckCircle size={16} />;
      case "shipped": return <Truck size={16} />;
      case "processing": return <Clock size={16} />;
      case "cancelled": return <AlertTriangle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading orders...</div>;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">My Sales Orders</h1>
        <button
          onClick={fetchOrders}
          className="text-sm text-green-600 hover:text-green-700 font-medium"
        >
          Refresh List
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold text-right">Amount</th>
                <th className="px-6 py-4 font-semibold text-center">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <ShoppingBag size={14} className="text-gray-400" />
                        <span className="text-sm font-medium text-gray-900 font-mono">#{order._id.slice(-6).toUpperCase()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar size={14} />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <User size={14} />
                        {order.shippingAddress?.name || order.user?.fullName || "Guest"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-800">
                      ₹{order.totalAmount || order.totalPrice}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowModal(true);
                        }}
                        className="text-green-600 hover:text-green-700 hover:bg-green-50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 ml-auto transition"
                      >
                        <Eye size={16} /> Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                    <ShoppingBag size={48} className="mx-auto mb-4 opacity-20" />
                    No orders found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-slideUp">
            {/* Modal Header */}
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  Order Details <span className="text-gray-400 text-sm font-mono font-normal">#{selectedOrder._id.toUpperCase()}</span>
                </h2>
                <div className="flex items-center gap-4 mt-1">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={12} /> {new Date(selectedOrder.createdAt).toLocaleString()}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold border ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Side: Items & Summary */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Ordered Items</h3>
                    <div className="space-y-4">
                      {(selectedOrder.items || selectedOrder.orderItems || []).map((item, idx) => (
                        <div key={idx} className="flex gap-4 p-3 rounded-xl border border-gray-100 bg-gray-50/50">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border">
                            <img
                              src={item.product?.imageUrl || item.image || "/placeholder.png"}
                              alt={item.product?.name || item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-800">{item.product?.name || item.name}</h4>
                            <p className="text-xs text-gray-500">Quantity: {item.quantity || item.qty}</p>
                            <p className="text-sm font-bold text-green-700 mt-1">₹{item.price}</p>
                          </div>
                          <div className="text-right flex flex-col justify-end">
                            <p className="text-sm font-bold text-gray-800">₹{(item.price * (item.quantity || item.qty))}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-green-50 p-4 rounded-xl space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">₹{selectedOrder.itemsPrice || (selectedOrder.totalAmount - (selectedOrder.shippingPrice || 0))}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span className="font-medium">₹{selectedOrder.shippingPrice || 0}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-gray-800 pt-2 border-t border-green-200/50">
                      <span>Total Amount</span>
                      <span className="text-green-700">₹{selectedOrder.totalAmount || selectedOrder.totalPrice}</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Customer & Shipping */}
                <div className="space-y-6">
                  <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 space-y-4">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Customer Info</h3>
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-gray-400 shrink-0">
                          <User size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{selectedOrder.user?.fullName || selectedOrder.user?.username || "Guest"}</p>
                          <p className="text-xs text-gray-500">{selectedOrder.user?.email || selectedOrder.email || "No email provided"}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 items-center">
                        <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-gray-400 shrink-0">
                          <Phone size={16} />
                        </div>
                        <p className="text-sm text-gray-600">{selectedOrder.phone || "No phone provided"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 space-y-4">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Shipping Address</h3>
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-gray-400 shrink-0">
                        <MapPin size={16} />
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p className="font-semibold text-gray-800">{selectedOrder.shippingAddress?.street}</p>
                        <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}</p>
                        <p>{selectedOrder.shippingAddress?.zipCode}, {selectedOrder.shippingAddress?.country}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-orange-50 p-5 rounded-xl border border-orange-100 space-y-4">
                    <h3 className="text-sm font-bold text-orange-400 uppercase tracking-wider">Payment</h3>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-orange-400 shrink-0">
                        <CreditCard size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800 uppercase">{selectedOrder.paymentMethod}</p>
                        <p className={`text-xs font-bold ${selectedOrder.paymentStatus === 'completed' ? 'text-green-600' : 'text-orange-600'}`}>
                          {selectedOrder.paymentStatus?.toUpperCase() || "PENDING"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer: Actions */}
            <div className="p-6 border-t bg-gray-50 flex flex-wrap gap-3 justify-end">
              <span className="w-full text-xs font-bold text-gray-400 uppercase mb-2">Change Order Status</span>
              {[
                { status: "processing", icon: Clock, label: "Processing", color: "hover:bg-yellow-600 bg-yellow-500" },
                { status: "shipped", icon: Truck, label: "Mark Shipped", color: "hover:bg-blue-600 bg-blue-500" },
                { status: "delivered", icon: CheckCircle, label: "Mark Delivered", color: "hover:bg-green-600 bg-green-500" },
                { status: "cancelled", icon: AlertTriangle, label: "Cancel Order", color: "hover:bg-red-600 bg-red-500" },
              ].map((btn) => (
                <button
                  key={btn.status}
                  disabled={selectedOrder.status === btn.status}
                  onClick={() => handleStatusUpdate(selectedOrder._id, btn.status)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold transition shadow-sm disabled:opacity-30 disabled:cursor-not-allowed ${btn.color}`}
                >
                  <btn.icon size={18} /> {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerOrders;
