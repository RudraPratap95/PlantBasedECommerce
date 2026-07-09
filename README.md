# 🌿 NURसरी — Online Nursery E-Commerce Platform

A full-stack e-commerce platform for buying and selling plants, flowers, and nursery supplies — built with **React 19**, **Express 5**, **MongoDB**, and **Tailwind CSS v4**.

> Multi-role marketplace connecting nursery sellers with plant lovers, featuring real-time notifications, distance-based delivery pricing, Razorpay payments, and a 4-step checkout flow.

---

## ✨ Key Features

### 🛒 Customer Experience
- **Smart 4-Step Checkout** — Cart → Address → Cost Summary → Payment
- **Distance-Based Delivery Fees** — Geocodes user pincode via Nominatim, calculates Haversine distance to seller, applies tiered pricing (₹0–₹150)
- **Auto-Save Addresses** — Checkout address is automatically saved to the user's profile
- **Razorpay Payments** — Online card/UPI payments with order verification + COD support
- **Product Reviews & Ratings** — Verified purchase badges, helpful votes, rating distribution
- **Wishlist** — Save favourite products for later
- **Order Tracking** — Visual delivery progress tracker on confirmation page
- **Geolocation Search** — Find nurseries near you using OpenStreetMap/Nominatim

### 🏪 Seller Portal
- **Seller Dashboard** — Manage products, view orders, track inventory
- **Seller Application Flow** — Apply with business details & verification documents
- **Low Stock Alerts** — Automated notifications when stock is running low
- **Bulk Order Management** — Handle wholesale/bulk purchase requests
- **Cloudinary Image Uploads** — Product images hosted on Cloudinary CDN

### 🔐 Security & Auth
- **Multi-Role System** — User, Seller, Admin, Super Admin
- **JWT Auth** — Access + Refresh tokens with httpOnly cookies
- **Google OAuth** — One-click sign-in with Google
- **Two-Factor Authentication (2FA)** — TOTP via Google Authenticator + backup codes
- **Email Verification** — SendGrid-powered email verification on registration

### 📊 Admin & Analytics
- **Admin Dashboard** — User management, seller approvals, category management
- **Super Admin** — Role management and system-level controls
- **Analytics Dashboard** — Revenue charts, order trends, top products (Recharts)
- **Swagger API Docs** — Interactive API documentation at `/api-docs`

### ⚡ Real-Time Features
- **Socket.io Notifications** — Live order updates, messages, and alerts
- **In-App Notification Center** — Bell icon with unread badges
- **Real-Time Chat** — Buyer–seller messaging

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 7, Tailwind CSS v4, React Router v7 |
| **Backend** | Express 5, Node.js |
| **Database** | MongoDB (Mongoose 9) |
| **Auth** | JWT, Google OAuth, Speakeasy (2FA) |
| **Payments** | Razorpay |
| **Real-Time** | Socket.io |
| **Email** | SendGrid, Nodemailer |
| **SMS** | Twilio |
| **File Uploads** | Cloudinary + Multer |
| **Maps/Location** | Leaflet, React-Leaflet, Nominatim (OpenStreetMap) |
| **Charts** | Recharts |
| **API Docs** | Swagger (swagger-jsdoc + swagger-ui-express) |
| **Icons** | Lucide React, Heroicons |

---

## 📁 Project Structure

```
project1/
├── client/                    # React Frontend (Vite)
│   └── src/
│       ├── components/
│       │   ├── admin/         # Admin dashboard components
│       │   ├── auth/          # Login, Register, Google OAuth
│       │   ├── cart/          # Cart items & summary
│       │   ├── checkout/      # 4-step checkout flow
│       │   ├── common/        # Navbar, Footer, Sidebar, etc.
│       │   ├── product/       # Product cards, detail views
│       │   ├── products/      # Product listing & filters
│       │   └── profile/       # User profile, addresses, orders
│       ├── context/           # Auth, Cart, Order, Socket, Wishlist, Search
│       ├── pages/             # 26 pages (Home, Cart, Checkout, Seller, Admin…)
│       ├── services/          # 16 API service modules
│       ├── hooks/             # Custom React hooks
│       └── utils/             # Helpers and utilities
│
└── server/                    # Express Backend
    └── src/
        ├── controllers/       # 17 controllers
        ├── models/            # 9 Mongoose models
        │   ├── User.js        # Multi-role user with addresses & 2FA
        │   ├── Product.js     # Products with geolocation & ratings
        │   ├── Order.js       # Order with status tracking
        │   ├── Cart.js        # Server-side cart
        │   ├── Review.js      # Product reviews & ratings
        │   ├── Category.js    # Product categories
        │   ├── SubCategory.js # Subcategories
        │   ├── Notification.js# In-app notifications
        │   └── BulkOrder.js   # Bulk/wholesale orders
        ├── routes/            # 18 route files
        ├── middleware/        # Auth (JWT), error handler
        ├── services/          # Email, SMS, payment services
        ├── config/            # DB, Cloudinary, Swagger config
        └── utils/             # ApiError, ApiResponse, asyncHandler
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** (local or Atlas cloud)
- **Razorpay** account (for payments)
- **Cloudinary** account (for image uploads)

### 1. Clone the Repository
```bash
git clone https://github.com/NIKETANTYAGI/project1.git
cd project1
```

### 2. Setup Backend
```bash
cd server
npm install
```

Create a `.env` file in `/server`:
```env
# Server
PORT=8080
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/nursery

# Auth
ACCESS_TOKEN_SECRET=your_access_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRY=10d

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# Cloudinary
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx

# SendGrid (Email)
SENDGRID_API_KEY=xxx
SENDER_EMAIL=your@email.com

# Google OAuth
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com

# Twilio (SMS - optional)
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=+1xxx
```

Start the server:
```bash
npm run dev     # Development (nodemon)
npm start       # Production
```

### 3. Setup Frontend
```bash
cd client
npm install
```

Create a `.env` file in `/client`:
```env
VITE_SERVER_URL=http://localhost:8080
VITE_RAZORPAY_KEY_ID=rzp_test_xxx
VITE_GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
```

Start the frontend:
```bash
npm run dev
```

### 4. Seed Data (Optional)
```bash
cd server
npm run seed
```

---

## 🔌 API Endpoints

| Module | Prefix | Description |
|--------|--------|-------------|
| Auth | `/api/auth` | Register, Login, Google OAuth, Email Verify |
| Users | `/api/users` | Profile, Addresses, Admin user management |
| Products | `/api/products` | CRUD, Search, Filter, Geospatial queries |
| Categories | `/api/categories` | Category & subcategory management |
| Cart | `/api/cart` | Add, Update, Remove cart items |
| Orders | `/api/orders` | Place, Track, Update order status |
| Payments | `/api/payment` | Razorpay order creation & verification |
| Reviews | `/api/reviews` | Create, Read, Helpful votes |
| Sellers | `/api/sellers` | Seller application & management |
| Location | `/api/location` | Geocoding, Delivery fee calculation |
| Notifications | `/api/notifications` | In-app notifications CRUD |
| Analytics | `/api/analytics` | Revenue, Order trends, Top products |
| Upload | `/api/upload` | Cloudinary image uploads |
| 2FA | `/api/2fa` | Enable/Disable/Verify two-factor auth |
| Stock | `/api/stock` | Low stock alerts & management |
| Bulk Orders | `/api/bulk-orders` | Wholesale order requests |
| Chat | `/api/chat` | Real-time messaging |
| Super Admin | `/api/super-admin` | System-level role management |

> 📝 Full interactive docs at **`http://localhost:8080/api-docs`** (Swagger UI)

---

## 💰 Delivery Fee Logic

Delivery fees are calculated dynamically based on the **Haversine distance** between the user's pincode and the seller's GPS coordinates:

| Distance | Fee |
|----------|-----|
| ≤ 3 km | ₹0 (Free) |
| ≤ 10 km | ₹30 |
| ≤ 30 km | ₹50 |
| ≤ 100 km | ₹80 |
| ≤ 300 km | ₹120 |
| > 300 km | ₹150 |
| Store Pickup | ₹0 (Always Free) |

> Falls back to ₹80 flat fee if geocoding fails.

---

## 🔒 Role Hierarchy

```
Super Admin
    └── Admin
        └── Seller
            └── User (Customer)
```

| Role | Capabilities |
|------|-------------|
| **User** | Browse, Cart, Checkout, Orders, Reviews, Wishlist |
| **Seller** | Everything above + Product management, Order fulfillment, Dashboard |
| **Admin** | Everything above + User management, Seller approvals, Analytics |
| **Super Admin** | Everything above + Role management, System controls |

---

## 📱 Pages Overview

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Featured products, categories, hero section |
| Product Detail | `/product/:id` | Full product info, reviews, recommended items |
| Cart | `/cart` | Cart items with quantity controls |
| Checkout | `/checkout` | 4-step: Cart → Address → Summary → Payment |
| Order Confirmation | `/order-confirmation/:id` | Success page with tracking |
| Order History | `/orders` | Past orders list |
| Order Detail | `/orders/:id` | Full order details with status tracking |
| Seller Dashboard | `/seller/dashboard` | Seller analytics & management |
| Admin Dashboard | `/admin` | Admin controls & user management |
| Analytics | `/analytics` | Charts & business insights |
| Become a Seller | `/become-seller` | Seller application form |
| Profile | `/profile` | User details, addresses, security settings |
| Login / Register | `/login`, `/register` | Auth pages with Google OAuth |

---

## 🛠️ Development

```bash
# Run both client & server concurrently
# Terminal 1:
cd server && npm run dev

# Terminal 2:
cd client && npm run dev
```

| Command | Directory | Description |
|---------|-----------|-------------|
| `npm run dev` | `/server` | Start backend with nodemon |
| `npm start` | `/server` | Start backend (production) |
| `npm run seed` | `/server` | Seed database with sample data |
| `npm run dev` | `/client` | Start Vite dev server |
| `npm run build` | `/client` | Build for production |
| `npm run lint` | `/client` | Run ESLint |

---

## 📄 License

ISC

---

<p align="center">
  Built with 💚 for plant lovers everywhere 🌱
</p>
