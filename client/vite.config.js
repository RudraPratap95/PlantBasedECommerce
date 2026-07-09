import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import fs from 'fs'
import path from 'path'

// Plugin to copy dot-folders (like .well-known) that Vite skips by default
function copyDotFolders() {
  return {
    name: 'copy-well-known',
    closeBundle() {
      const src = path.resolve(__dirname, 'public/.well-known');
      const dest = path.resolve(__dirname, 'dist/.well-known');
      if (fs.existsSync(src)) {
        fs.mkdirSync(dest, { recursive: true });
        fs.readdirSync(src).forEach(file => {
          fs.copyFileSync(path.join(src, file), path.join(dest, file));
          console.log(`Copied .well-known/${file} to dist`);
        });
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    copyDotFolders(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        id: 'in.onlinenursery.app',
        name: 'Online Nursery - Buy Plants Online',
        short_name: 'Online Nursery',
        description: 'Buy quality plants, seeds, pots, and gardening supplies online. Fresh plants delivered to your door.',
        theme_color: '#22c55e',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        orientation: 'portrait',
        dir: 'ltr',
        lang: 'en-IN',
        display_override: ['standalone', 'minimal-ui'],
        iarc_rating_id: 'e84b072d-71b3-4d3e-86ae-31a8ce4e53b7',
        prefer_related_applications: false,
        categories: ['shopping', 'lifestyle'],
        icons: [
          {
            src: 'icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        screenshots: [
          {
            src: 'screenshot-mobile.png',
            sizes: '540x960',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'Online Nursery - Shop Plants',
          },
          {
            src: 'screenshot-desktop.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Online Nursery - Desktop View',
          },
        ],
      },
      workbox: {
        // Cache name versioning
        cacheId: 'nursery-v1',
        // Cache First strategy for static assets
        runtimeCaching: [
          {
            // Cache images
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'nursery-images-v1',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
          {
            // Cache Google Fonts
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'nursery-google-fonts-v1',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
            },
          },
          {
            // Network First for API calls — always try fresh data
            urlPattern: /^https:\/\/api\.onlinenursery\.in\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'nursery-api-v1',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 5, // 5 minutes
              },
              networkTimeoutSeconds: 10,
            },
          },
          {
            // Cache JS/CSS assets
            urlPattern: /\.(?:js|css)$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'nursery-static-v1',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
              },
            },
          },
        ],
        // Offline fallback
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/],
        skipWaiting: true,
        clientsClaim: true,
      },
      devOptions: {
        // Enable PWA in dev mode for testing
        enabled: false,
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // Core React — tiny but needed immediately everywhere
          if (id.includes('/react-dom/') || id.includes('/react/') || id.includes('/scheduler/')) {
            return 'react-vendor';
          }
          // Router — needed early, but separate from React core
          if (id.includes('/react-router') || id.includes('/react-router-dom/')) {
            return 'router-vendor';
          }
          // Socket.io is the heaviest dep (~200 KB) and only used after login
          if (id.includes('/socket.io-client/') || id.includes('/engine.io-client/')) {
            return 'socket-vendor';
          }
          // Everything else in node_modules goes into a shared vendor chunk
          return 'vendor';
        },
      },
    },
    chunkSizeWarningLimit: 500,
  },
})
