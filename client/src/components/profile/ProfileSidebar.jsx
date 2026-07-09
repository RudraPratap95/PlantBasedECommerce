import { Link, useLocation, useNavigate } from "react-router-dom";
import { User, Package, Leaf, LogOut, MapPin, Heart, Bell, Shield, HelpCircle } from "lucide-react";
import { useContext } from "react";
import AuthContext from "../../context/AuthContext";

function ProfileSidebar() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const menuItems = [
    {
      label: "My Profile",
      icon: User,
      path: "/profile",
    },
    {
      label: "My Orders",
      icon: Package,
      path: "/profile/orders",
    },
    {
      label: "My Garden",
      icon: Leaf,
      path: "/profile/garden",
    },
    {
      label: "My Addresses",
      icon: MapPin,
      path: "/profile/addresses",
    },
    {
      label: "My Wishlist",
      icon: Heart,
      path: "/profile/wishlist",
    },
    {
      label: "Notifications",
      icon: Bell,
      path: "/profile/notifications",
    },
    {
      label: "Security",
      icon: Shield,
      path: "/profile/security",
    },
    {
      label: "Help & Support",
      icon: HelpCircle,
      path: "/profile/help",
    },
  ];

  // Add Seller Dashboard for sellers
  const { user } = useContext(AuthContext);
  if (user?.role === 'seller' || user?.role === 'admin') {
    menuItems.push({
      label: "Seller Dashboard",
      icon: Leaf, // Or Store if available, but Leaf is already imported as Store in some places or similar. Let's use Store if I import it.
      path: "/seller-dashboard",
    });
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 h-fit sticky top-24 border border-transparent dark:border-slate-700 transition-colors">
      <div className="flex flex-col gap-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive(item.path)
              ? "bg-green-50 text-green-700 font-semibold shadow-sm dark:bg-green-900/20 dark:text-green-400"
              : "text-gray-600 hover:bg-gray-50 hover:text-green-600 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-green-400"
              }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        ))}

        <hr className="my-2 border-gray-100 dark:border-slate-700 transition-colors" />

        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 w-full text-left"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default ProfileSidebar;
