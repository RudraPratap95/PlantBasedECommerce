import { useState, useEffect, useContext } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Clock
} from "lucide-react";
import AuthContext from "../context/AuthContext";
import sellerService from "../services/sellerService";
import toast from "react-hot-toast";
import LowStockAlert from "../components/LowStockAlert";

function SellerDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  // Auto-close sidebar on mobile when route changes
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await sellerService.getSellerStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch seller stats", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/seller-dashboard" },
    { icon: Package, label: "Products", path: "/seller-dashboard/products" },
    { icon: ShoppingBag, label: "Orders", path: "/seller-dashboard/orders" },
    { icon: DollarSign, label: "Earnings", path: "/seller-dashboard/earnings" },
    { icon: Settings, label: "Settings", path: "/seller-dashboard/settings" },
  ];

  if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <X size={48} className="text-red-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
        <p className="text-gray-600 mb-6">You need a seller account to access this dashboard.</p>
        <Link to="/become-seller" className="bg-green-700 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-800 transition">
          Become a Seller
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-900 flex transition-colors duration-300">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 bg-white dark:bg-slate-800 shadow-xl z-50 w-64 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:relative lg:translate-x-0 transition-colors`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold text-green-700 flex items-center gap-2">
              <span className="bg-green-100 p-1 rounded">🌿</span> NURसरी
            </Link>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-700">
              <X size={24} />
            </button>
          </div>

          {/* User Info */}
          <div className="p-6 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
              {user?.fullName?.charAt(0) || user?.username?.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-gray-800">{user?.fullName || user?.username}</p>
              <p className="text-xs text-gray-500">{user?.businessDetails?.businessName || "Seller"}</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${location.pathname === item.path
                  ? "bg-green-50 text-green-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
              >
                <item.icon size={20} />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar Backdrop for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[45] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Backdrop for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[45] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-800 shadow-sm h-16 flex items-center justify-between px-6 lg:px-8 border-b dark:border-slate-700 transition-colors">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700">
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            <NotificationBell theme="dark" />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {location.pathname === "/seller-dashboard" || location.pathname === "/seller-dashboard/" ? (
            <SellerHome stats={stats} loading={loading} />
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}

// Seller Dashboard Home Component
function SellerHome({ stats, loading }) {
  if (loading) return <div className="p-8 text-center text-gray-500">Loading overview...</div>;

  return (
    <div className="space-y-6 animate-fadeIn">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">Dashboard Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Revenue", value: `₹${stats?.totalRevenue || 0}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-100" },
          { label: "Confirmed Earnings", value: `₹${stats?.totalEarnings || 0}`, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-100" },
          { label: "Inventory Products", value: stats?.productsCount || 0, icon: Package, color: "text-purple-600", bg: "bg-purple-100" },
          { label: "Units Sold", value: stats?.totalSalesCount || 0, icon: Bell, color: "text-orange-600", bg: "bg-orange-100" },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
            <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-slate-400">{stat.label}</p>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      <LowStockAlert />

      {/* Recent Orders Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
          <h2 className="font-bold text-gray-800 dark:text-white">Recent Activity</h2>
          <Link to="/seller-dashboard/orders" className="text-sm text-green-600 hover:text-green-700 font-medium">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Order ID</th>
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Customer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats?.recentOrders?.length > 0 ? (
                stats.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">#{order._id.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{order.shippingAddress?.name || "Guest"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-400">No recent activity found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SellerDashboard;
