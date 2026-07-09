const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NURसरी E-Commerce API',
      version: '1.0.0',
      description: 'Complete API documentation for the NURसरी plant e-commerce platform',
      contact: {
        name: 'API Support',
        email: 'support@nursery.com'
      }
    },
    servers: [
      {
        url: '/api',
        description: 'Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            statusCode: { type: 'integer' },
            message: { type: 'string' },
            success: { type: 'boolean' }
          }
        },
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            stock: { type: 'integer' },
            lowStockThreshold: { type: 'integer' },
            imageUrl: { type: 'string' },
            category: { type: 'string' },
            seller: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            user: { type: 'string' },
            items: { type: 'array' },
            totalAmount: { type: 'number' },
            status: { type: 'string', enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] },
            shippingAddress: { type: 'object' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            username: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['user', 'seller', 'admin'] },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Products', description: 'Product management' },
      { name: 'Orders', description: 'Order management' },
      { name: 'Cart', description: 'Shopping cart operations' },
      { name: 'Users', description: 'User management' },
      { name: 'Categories', description: 'Category management' },
      { name: 'Payment', description: 'Payment processing' },
      { name: 'Analytics', description: 'Analytics and statistics' },
      { name: 'Notifications', description: 'Real-time notifications' },
      { name: 'Stock', description: 'Inventory management' },
      { name: 'Sellers', description: 'Seller operations' },
      { name: 'Chat', description: 'Customer support chat' }
    ]
  },
  apis: ['./src/routes/*.js'] // Path to API route files
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
