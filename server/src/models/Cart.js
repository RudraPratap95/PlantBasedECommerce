const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
        default: 1
      }
    }
  ]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field for total price (Note: requires population of product)
cartSchema.virtual('totalPrice').get(function () {
  if (!this.items) return 0;
  return this.items.reduce((total, item) => {
    if (!item.product) return total;
    const discount = item.product.discountPercentage || 0;
    const finalPrice = discount > 0 ? Math.round(item.product.price * (1 - discount / 100)) : item.product.price;
    return total + (finalPrice * item.quantity);
  }, 0);
});

module.exports = mongoose.model('Cart', cartSchema);
