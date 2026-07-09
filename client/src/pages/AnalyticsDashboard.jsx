import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  Loader,
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingBag,
  DollarSign,
  Package,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Download
} from "lucide-react";
import analyticsService from "../services/analyticsService";
import toast from "react-hot-toast";

const AnalyticsDashboard = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState(7);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const statsData = await analyticsService.getStats();
      const chartData = await analyticsService.getSalesChartData(period);
      setStats(statsData);
      setChartData(chartData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to fetch analytics", error);
      toast.error("Failed to load analytics data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const calculateAverageOrderValue = () => {
    if (!stats?.totalOrders || stats.totalOrders === 0) return 0;
    return (stats.totalRevenue / stats.totalOrders).toFixed(2);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const COLORS = ['#16a34a', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin text-green-600 mx-auto mb-4" size={48} />
          <p className="text-gray-600 dark:text-slate-300 transition-colors">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white transition-colors">Analytics Dashboard</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 transition-colors">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:bg-slate-800/50 transition disabled:opacity-50 text-sm transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 transition-colors"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-800/80 dark:to-slate-800/80 p-6 rounded-xl shadow-sm border border-green-100 dark:border-slate-700 hover:shadow-md transition-all transition-colors">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-green-500 text-white rounded-lg shadow-lg">
              <DollarSign size={24} />
            </div>
            <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
              <ArrowUp size={16} />
              <span>12%</span>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-slate-400 mb-1 transition-colors">Total Revenue</p>
            <h3 className="text-3xl font-bold text-gray-800 dark:text-white transition-colors">
              {formatCurrency(stats?.totalRevenue || 0)}
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 transition-colors">vs previous period</p>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800/80 dark:to-slate-800/80 p-6 rounded-xl shadow-sm border border-blue-100 dark:border-slate-700 hover:shadow-md transition-all transition-colors">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-500 text-white rounded-lg shadow-lg">
              <ShoppingBag size={24} />
            </div>
            <div className="flex items-center gap-1 text-blue-600 text-sm font-semibold">
              <ArrowUp size={16} />
              <span>8%</span>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-slate-400 mb-1 transition-colors">Total Orders</p>
            <h3 className="text-3xl font-bold text-gray-800 dark:text-white transition-colors">{stats?.totalOrders || 0}</h3>
            <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 transition-colors">vs previous period</p>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-slate-800/80 dark:to-slate-800/80 p-6 rounded-xl shadow-sm border border-purple-100 dark:border-slate-700 hover:shadow-md transition-all transition-colors">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-purple-500 text-white rounded-lg shadow-lg">
              <TrendingUp size={24} />
            </div>
            <div className="flex items-center gap-1 text-purple-600 text-sm font-semibold">
              <ArrowUp size={16} />
              <span>5%</span>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-slate-400 mb-1 transition-colors">Avg Order Value</p>
            <h3 className="text-3xl font-bold text-gray-800 dark:text-white transition-colors">
              {formatCurrency(calculateAverageOrderValue())}
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 transition-colors">per order</p>
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-slate-800/80 dark:to-slate-800/80 p-6 rounded-xl shadow-sm border border-orange-100 dark:border-slate-700 hover:shadow-md transition-all transition-colors">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-orange-500 text-white rounded-lg shadow-lg">
              <Users size={24} />
            </div>
            <div className="flex items-center gap-1 text-orange-600 text-sm font-semibold">
              <ArrowUp size={16} />
              <span>15%</span>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-slate-400 mb-1 transition-colors">Total Users</p>
            <h3 className="text-3xl font-bold text-gray-800 dark:text-white transition-colors">{stats?.totalUsers || 0}</h3>
            <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 transition-colors">registered users</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white transition-colors">Revenue Overview</h3>
            <span className="text-sm text-gray-500 dark:text-slate-400 transition-colors">{period} days</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#e5e7eb"
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#e5e7eb"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)"
                  }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#16a34a"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 transition-colors">Orders Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#e5e7eb"
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#e5e7eb"
                />
                <Tooltip
                  cursor={{ fill: '#f0fdf4' }}
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)"
                  }}
                />
                <Bar
                  dataKey="orders"
                  fill="#3b82f6"
                  radius={[8, 8, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center transition-colors">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white transition-colors">Recent Orders</h3>
          <span className="text-sm text-gray-500 dark:text-slate-400 transition-colors">
            {stats?.recentOrders?.length || 0} orders
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/50 text-gray-600 dark:text-slate-300 text-xs uppercase tracking-wider transition-colors">
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700 transition-colors">
              {stats?.recentOrders?.length > 0 ? (
                stats.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="p-4 text-sm font-mono text-gray-600 dark:text-slate-300 transition-colors">
                      #{order._id.slice(-6)}
                    </td>
                    <td className="p-4 text-sm text-gray-800 dark:text-white font-medium transition-colors">
                      {order.user?.username || order.email || 'Guest'}
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-slate-300 transition-colors">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-sm font-bold text-gray-800 dark:text-white transition-colors">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                        }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500 dark:text-slate-400 transition-colors">
                    No recent orders
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
