require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const http = require('http');
const { initializeSocket } = require('./src/config/socket');

const PORT = process.env.PORT || 8080;

// Connect to MongoDB
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
initializeSocket(server);

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔌 Socket.io initialized`);
});