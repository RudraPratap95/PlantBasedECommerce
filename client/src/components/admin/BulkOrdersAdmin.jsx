import { useState, useEffect } from "react";
import { Check, Mail, Phone, Calendar, Search, Filter } from "lucide-react";
import { toast } from "react-hot-toast";
import request from "../../services/api";

function BulkOrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchBulkOrders();
  }, []);

  const fetchBulkOrders = async () => {
    try {
      setLoading(true);
      const res = await request("/bulk-orders");
      setOrders(res.data || []);
    } catch (error) {
      console.error("Failed to fetch bulk orders", error);
      toast.error("Failed to fetch bulk orders");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      const res = await request(`/bulk-orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      toast.success("Status updated successfully");
      setOrders(orders.map(o => o._id === id ? res.data : o));
    } catch (error) {
      toast.error(error.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter(o => filter === "all" || o.status === filter);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Bulk Orders & Inquiries</h2>
          <p className="text-sm text-gray-500 mt-1">Manage corporate requests and large volume orders</p>
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border-gray-200 rounded-lg text-sm focus:ring-green-500 focus:border-green-500"
          >
            <option value="all">All Inquiries</option>
            <option value="pending">Pending</option>
            <option value="contacted">Contacted</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="p-6 bg-gray-50/50">
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-white">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">No inquiries found</h3>
            <p className="text-gray-500 max-w-sm">
              We couldn't find any bulk order requests matching your current filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                <div className="p-5 border-b border-gray-100 flex-1">
                  <div className="flex justify-between items-start mb-4 gap-4">
                    <div>
                      <h3 className="font-bold text-gray-900 line-clamp-1" title={order.name}>{order.name}</h3>
                      {order.organization && (
                        <p className="text-sm font-medium text-gray-500 line-clamp-1" title={order.organization}>
                          {order.organization}
                        </p>
                      )}
                    </div>
                    <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold capitalize ${order.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        order.status === 'contacted' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          'bg-green-100 text-green-800 border border-green-200'
                      }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <a href={`mailto:${order.email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-green-600 transition-colors bg-gray-50 px-3 py-2 rounded-lg">
                      <Mail size={14} className="text-gray-400" />
                      <span className="truncate">{order.email}</span>
                    </a>
                    <a href={`tel:${order.phone}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-green-600 transition-colors bg-gray-50 px-3 py-2 rounded-lg">
                      <Phone size={14} className="text-gray-400" />
                      {order.phone}
                    </a>
                    {order.expectedDeliveryDate && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                        <Calendar size={14} className="text-gray-400" />
                        Due: {new Date(order.expectedDeliveryDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Requirements</h4>
                    <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 h-24 overflow-y-auto whitespace-pre-wrap">
                      {order.requirements}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Update Status</h4>
                  <div className="flex gap-2">
                    {order.status !== 'pending' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'pending')}
                        disabled={updatingId === order._id}
                        className="flex-1 py-2 px-3 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 transition-colors disabled:opacity-50"
                      >
                        Pending
                      </button>
                    )}
                    {order.status !== 'contacted' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'contacted')}
                        disabled={updatingId === order._id}
                        className="flex-1 py-2 px-3 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors disabled:opacity-50"
                      >
                        Contacted
                      </button>
                    )}
                    {order.status !== 'resolved' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'resolved')}
                        disabled={updatingId === order._id}
                        className="flex-1 py-2 px-3 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-colors disabled:opacity-50"
                      >
                        Resolved
                      </button>
                    )}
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

export default BulkOrdersAdmin;
