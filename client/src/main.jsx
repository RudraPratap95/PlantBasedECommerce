import React from "react";
import ReactDOM from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import { SearchProvider } from "./context/SearchContext";
import { CartProvider } from "./context/CartContext";
import { OrderProvider } from "./context/OrderContext";
import { AuthProvider } from "./context/AuthContext";
import ErrorBoundary from "./components/common/ErrorBoundary";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <GoogleOAuthProvider clientId="28959954377-mfc48g9l83kpkgfl20mugi4l5refk3r0.apps.googleusercontent.com">
        <BrowserRouter>
          <SearchProvider>
            <AuthProvider>
              <CartProvider>
                <OrderProvider>
                  <App />
                </OrderProvider>
              </CartProvider>
            </AuthProvider>
          </SearchProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

// ── PWA Service Worker Registration ──────────────────────────────────────────
// vite-plugin-pwa generates 'virtual:pwa-register' at build time.
// It auto-updates when a new version of the service worker is available.
if ('serviceWorker' in navigator) {
  import('virtual:pwa-register')
    .then(({ registerSW }) => {
      registerSW({
        onNeedRefresh() {
          console.log('[PWA] New content available — refresh to update.');
        },
        onOfflineReady() {
          console.log('[PWA] App is ready to work offline ✅');
        },
        onRegistered(registration) {
          console.log('[PWA] Service Worker registered:', registration);
        },
        onRegisterError(error) {
          console.error('[PWA] Service Worker registration failed:', error);
        },
      });
    })
    .catch(() => {
      // In development mode (when devOptions.enabled is false), skip silently
      console.log('[PWA] Service Worker not available in dev mode.');
    });
}

