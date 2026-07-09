import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";

// Eager load critical components
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import ChatWidget from "./components/common/ChatWidget";
import InstallPWA from "./components/common/InstallPWA";
import ScrollToTop from "./components/common/ScrollToTop";
import { WishlistProvider } from "./context/WishlistContext";
import { SocketProvider } from "./context/SocketContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/common/ProtectedRoute";

// Lazy load pages for better performance
const HomePage = lazy(() => import("./pages/HomePage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const OrderConfirmationPage = lazy(() => import("./pages/OrderConfirmationPage"));
const OrderDetailPage = lazy(() => import("./pages/OrderDetailPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const VerifyEmailPage = lazy(() => import("./pages/VerifyEmailPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const SuperAdminDashboard = lazy(() => import("./pages/SuperAdminDashboard"));
const SellerDashboard = lazy(() => import("./pages/SellerDashboard"));
const BecomeSellerPage = lazy(() => import("./pages/BecomeSellerPage"));
const BulkOrderPage = lazy(() => import("./pages/BulkOrderPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy"));
const ShippingPolicy = lazy(() => import("./pages/ShippingPolicy"));
const SupportEmailPage = lazy(() => import("./pages/SupportEmailPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const OffersPage = lazy(() => import("./pages/OffersPage"));

// Lazy load profile components
const ProfileInfo = lazy(() => import("./components/profile/ProfileInfo"));
const OrderHistory = lazy(() => import("./components/profile/OrderHistory"));
const MyGardenPreview = lazy(() => import("./components/profile/MyGardenPreview"));
const AddressBook = lazy(() => import("./components/profile/AddressBook"));
const Wishlist = lazy(() => import("./components/profile/Wishlist"));
const NotificationSettings = lazy(() => import("./components/profile/NotificationSettings"));
const SecuritySettings = lazy(() => import("./components/profile/SecuritySettings"));
const HelpSupport = lazy(() => import("./components/profile/HelpSupport"));

// Lazy load seller components
const SellerProducts = lazy(() => import("./components/admin/SellerProducts"));
const SellerOrders = lazy(() => import("./components/admin/SellerOrders"));
const SellerEarnings = lazy(() => import("./components/admin/SellerEarnings"));
const SellerSettings = lazy(() => import("./components/admin/SellerSettings"));

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <SocketProvider>
      <WishlistProvider>
        <Toaster position="top-right" />
        <Navbar />
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="/orders" element={<Navigate to="/profile/orders" replace />} />
            <Route path="/order-history" element={<Navigate to="/profile/orders" replace />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/:tab" element={<AdminDashboard />} />
            <Route path="/admin/:tab/:id" element={<AdminDashboard />} />
            <Route path="/super-admin" element={<ProtectedRoute><SuperAdminDashboard /></ProtectedRoute>} />
            <Route path="/support-email" element={<SupportEmailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/shipping" element={<ShippingPolicy />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/refund" element={<RefundPolicy />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/bulk-orders" element={<BulkOrderPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/become-seller" element={<BecomeSellerPage />} />
            <Route path="/seller-dashboard" element={<SellerDashboard />}>
              <Route index element={<div className="p-8 text-center text-gray-500">Welcome to your dashboard</div>} />
              <Route path="products" element={<SellerProducts />} />
              <Route path="products/:id" element={<SellerProducts />} />
              <Route path="orders" element={<SellerOrders />} />
              <Route path="earnings" element={<SellerEarnings />} />
              <Route path="settings" element={<SellerSettings />} />
            </Route>
            {/* Profile Routes */}
            <Route path="/profile" element={<ProfilePage />}>
              <Route index element={<ProfileInfo />} />
              <Route path="orders" element={<OrderHistory />} />
              <Route path="garden" element={<MyGardenPreview />} />
              <Route path="addresses" element={<AddressBook />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="notifications" element={<NotificationSettings />} />
              <Route path="security" element={<SecuritySettings />} />
              <Route path="help" element={<HelpSupport />} />
            </Route>
          </Routes>
        </Suspense>
        <Footer />
        <ChatWidget />
        <InstallPWA />
      </WishlistProvider>
    </SocketProvider>
    </ThemeProvider>
  );
}

export default App;
