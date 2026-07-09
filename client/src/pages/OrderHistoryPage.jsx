import { useContext, useEffect } from "react";
import OrderContext from "../context/OrderContext";
import { Link } from "react-router-dom";
import { Package, Calendar, ChevronRight } from "lucide-react";

function OrderHistoryPage() {
  const { orders, loading } = useContext(OrderContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="text-xl text-green-800 animate-pulse">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 md:py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
          <Package className="text-green-600" /> My Orders
        </h1>

        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg mb-4">No orders found yet</p>
            <Link to="/" className="text-green-600 font-bold hover:underline">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id || order.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition"
              >
                <div className="p-6 border-b bg-gray-50/50 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                      Order ID
                    </p>
                    <p className="font-mono text-gray-800 font-semibold">
                      #{order._id ? order._id.slice(-6).toUpperCase() : order.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                      Date
                    </p>
                    <div className="flex items-center gap-1 text-gray-700">
                      <Calendar size={14} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                      Total
                    </p>
                    <p className="font-bold text-green-700">₹{order.totalAmount || order.totalPrice}</p>
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                      }`}>
                      {order.status || 'Processing'}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-3">
                    {order.items && order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                          {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.qty || item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium text-gray-600">₹{item.price}</p>
                      </div>
                    ))}
                    {order.orderItems && order.orderItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                          {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.qty || item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium text-gray-600">₹{item.price}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderHistoryPage;
