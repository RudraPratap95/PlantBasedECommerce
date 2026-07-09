const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');
const categoryRoutes = require('./routes/categoryRoutes');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create a write stream for access logs
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, 'access.log'),
  { flags: 'a' }
);

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

// Request logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Colored console output
} else {
  app.use(morgan('combined', { stream: accessLogStream })); // File logging
}

// Compression middleware - compress all responses
app.use(compression());

// Secure HTTP response headers
app.use(helmet());

// API Rate Limiting to prevent brute-force and DDoS
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes' }
});

// Apply rate limiting to all /api routes
app.use('/api', apiLimiter);

// Global JSON parser, but SKIP it for the webhook route so `express.raw` can parse it as a Buffer
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payment/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});
app.use(cookieParser());

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'NURसरी API Docs'
}));

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Nursery API is running' });
});

// Digital Asset Links - Required for Android TWA (Play Store app)
// Must be served at https://onlinenursery.in/.well-known/assetlinks.json
app.get('/.well-known/assetlinks.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.json([{
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "in.onlinenursery.www.twa",
      "sha256_cert_fingerprints": [
        "23:36:03:30:6F:46:45:74:BB:EF:7A:E1:60:86:78:AF:33:8C:40:EA:01:FD:6E:E4:DD:71:59:21:F5:5F:FD:23"
      ]
    }
  }]);
});


const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const chatRoutes = require('./routes/chatRoutes');
const authRoutes = require('./routes/authRoutes');
const sellerRoutes = require('./routes/sellerRoutes');
const bulkOrderRoutes = require('./routes/bulkOrderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const stockRoutes = require('./routes/stockRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const twoFactorRoutes = require('./routes/twoFactorRoutes');
const locationRoutes = require('./routes/locationRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/sellers', sellerRoutes);
app.use('/api/bulk-orders', bulkOrderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/2fa', twoFactorRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/super-admin', superAdminRoutes);
// Error handler (must be last)
app.use(errorHandler);

module.exports = app;