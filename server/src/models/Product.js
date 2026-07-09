const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be positive']
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%']
  },
  stock: {
    type: Number,
    required: [true, 'Stock is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10, // Alert when stock falls below this number
    min: [0, 'Threshold cannot be negative']
  },
  lowStockNotified: {
    type: Boolean,
    default: false // Track if seller has been notified about low stock
  },
  averageRating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: [0, 'Number of reviews cannot be negative']
  },
  ratingDistribution: {
    1: { type: Number, default: 0 },
    2: { type: Number, default: 0 },
    3: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    5: { type: Number, default: 0 }
  },
  imageUrl: {
    type: String,
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  careInstructions: {
    type: String,
    trim: true
  },
  sunlight: {
    type: String,
    trim: true
  },
  watering: {
    type: String,
    trim: true
  },
  benefits: [{
    type: String,
    trim: true
  }],
  categories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'At least one category is required']
  }],
  subCategories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubCategory'
  }],
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0]
    }
  }
}, {
  timestamps: true
});

// Indexes for performance optimization
productSchema.index({ name: 'text', description: 'text' }); // Text search
productSchema.index({ categories: 1 }); // Filter by category
productSchema.index({ seller: 1 }); // Filter by seller
productSchema.index({ location: '2dsphere' }); // Geospatial queries
productSchema.index({ price: 1 }); // Sort by price
productSchema.index({ stock: 1 }); // Low stock queries
productSchema.index({ createdAt: -1 }); // Sort by newest
productSchema.index({ averageRating: -1 }); // Sort by rating
productSchema.index({ categories: 1, price: 1 }); // Compound index for category + price filtering

module.exports = mongoose.model('Product', productSchema);
