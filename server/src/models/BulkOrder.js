const mongoose = require('mongoose');

const bulkOrderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, 'is invalid']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },
    organization: {
      type: String,
      trim: true
    },
    requirements: {
      type: String,
      required: [true, 'Requirements are required'],
      trim: true
    },
    expectedDeliveryDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ['pending', 'contacted', 'resolved'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('BulkOrder', bulkOrderSchema);
