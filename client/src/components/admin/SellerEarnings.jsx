import { useState, useEffect } from "react";
import { DollarSign, TrendingUp, BarChart, CreditCard, Loader, Clock } from "lucide-react";
import sellerService from "../../services/sellerService";
import toast from "react-hot-toast";

function SellerEarnings() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await sellerService.getSellerStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch earnings stats", error);
      toast.error("Failed to load earnings data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader className="animate-spin text-green-600 mb-4" size={32} />
        <p className="text-gray-500">Calculating your earnings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <h1 className="text-2xl font-bold text-gray-800">Earnings & Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-bold text-gray-800">₹{stats?.totalRevenue || 0}</h3>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-4">Total value of all non-cancelled orders</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Confirmed Earnings</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-bold text-gray-800">₹{stats?.totalEarnings || 0}</h3>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="text-xs text-green-500 mt-4">Payments received and verified</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Pending Clearance</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-bold text-gray-800">₹{stats?.pendingEarnings || 0}</h3>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-xs text-orange-400 mt-4">COD and pending payment orders</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">Payout History</h2>
        </div>
        <div className="p-12 text-center text-gray-400">
          <CreditCard size={48} className="mx-auto mb-4 opacity-20" />
          <p>No payout history available yet. Payouts are processed every Friday.</p>
        </div>
      </div>
    </div>
  );
}

export default SellerEarnings;
