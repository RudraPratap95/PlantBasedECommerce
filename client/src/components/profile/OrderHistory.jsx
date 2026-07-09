import { useContext, useEffect } from "react";
import OrderContext from "../../context/OrderContext";
import { Package, Truck, CheckCircle, Clock } from "lucide-react";
import { Link } from "react-router-dom";

function OrderHistory() {
  const { orders } = useContext(OrderContext);

  const getStatusIcon = (status) => {
    switch (status) {
      case "delivered":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "shipped":
        return <Truck className="w-5 h-5 text-blue-500" />;
      case "processing":
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "processing":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-10 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-gray-300 dark:border-slate-600 transition-colors">
        <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-600 dark:text-slate-300 transition-colors">No orders placed yet</h3>
        <p className="text-gray-400 dark:text-slate-500 text-sm mb-4 transition-colors">Start shopping to fill your garden!</p>
        <Link to="/" className="text-green-600 font-bold hover:underline">
          Browse Plants
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 transition-colors">Order History</h2>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id || order.id}
            className="border border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:shadow-md transition-shadow transition-colors"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 pb-4 border-b border-gray-100 dark:border-slate-800 gap-4 transition-colors">
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Order ID</p>
                <p className="font-semibold text-gray-800 dark:text-white transition-colors">#{order._id ? order._id.slice(-6).toUpperCase() : order.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Date</p>
                <p className="font-medium text-gray-800 dark:text-white transition-colors">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Total Amount</p>
                <p className="font-bold text-green-700">₹{order.totalAmount || order.totalPrice}</p>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                  order.status?.toLowerCase()
                )}`}
              >
                {getStatusIcon(order.status?.toLowerCase())}
                {order.status || "Processing"}
              </div>
            </div>

            <div className="space-y-2">
              {/* Handle both items (from checkout) and orderItems (from backend) */}
              {(order.items || order.orderItems || []).map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 dark:text-slate-300 transition-colors">
                    {item.name || item.product?.name || "Product"} <span className="text-gray-400 dark:text-slate-500 transition-colors">x{item.qty || item.quantity}</span>
                  </span>
                  <span className="font-medium text-gray-800 dark:text-white transition-colors">₹{item.price * (item.qty || item.quantity)}</span>
                </div>
              ))}
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-slate-800 flex justify-between items-center transition-colors">
                <span className="text-sm text-gray-500 dark:text-slate-400 transition-colors">
                  {order.items?.length || order.orderItems?.length} items
                </span>
                <Link
                  to={`/orders/${order._id || order.id}`}
                  className="text-green-600 font-medium hover:text-green-700 hover:underline flex items-center gap-1"
                >
                  View Details <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderHistory;
