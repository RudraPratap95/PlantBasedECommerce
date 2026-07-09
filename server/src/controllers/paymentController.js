const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ========== 1. CREATE RAZORPAY ORDER ==========
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;

    // Get order from database
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this order'
      });
    }

    // Check if already paid
    if (order.paymentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Order already paid'
      });
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(order.totalAmount * 100), // amount in smallest currency unit
      currency: "INR",
      receipt: `receipt_order_${order._id}`,
      payment_capture: 1 // Auto capture
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Save Razorpay order ID to our order
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    // Send response
    res.status(200).json({
      success: true,
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency
      },
      key: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ========== 2. VERIFY PAYMENT ==========
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId
    } = req.body;

    // Create signature to verify
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    const isValid = razorpay_signature === expectedSign;

    // Verify signature
    if (isValid) {
      // Signature is valid - Payment successful

      // Find and update order
      const order = await Order.findById(orderId).populate('items.product');

      if (!order) {
        return res.status(404).json({
          success: false,
          error: 'Order not found'
        });
      }

      // Update order with payment details
      order.paymentStatus = 'completed';
      order.razorpayPaymentId = razorpay_payment_id;
      order.razorpaySignature = razorpay_signature;
      order.paidAt = new Date();
      order.status = 'processing';  // Move to processing after payment
      await order.save();

      // Clear user's cart
      await Cart.findOneAndUpdate(
        { user: order.user },
        { items: [] }
      );

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        order
      });

    } else {
      // Invalid signature - Payment failed

      const order = await Order.findById(orderId);
      if (order) {
        order.paymentStatus = 'failed';
        await order.save();
      }

      res.status(400).json({
        success: false,
        error: 'Payment verification failed'
      });
    }

  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ========== 3. GET PAYMENT STATUS ==========
exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check authorization
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    res.status(200).json({
      success: true,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      paidAt: order.paidAt,
      razorpayPaymentId: order.razorpayPaymentId
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ========== 4. HANDLE PAYMENT FAILURE ==========
exports.handlePaymentFailure = async (req, res) => {
  try {
    const { orderId, error } = req.body;

    const order = await Order.findById(orderId);

    if (order) {
      order.paymentStatus = 'failed';
      await order.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment failure recorded'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ========== 5. WEBHOOK HANDLER ==========
exports.razorpayWebhook = async (req, res) => {
  try {
    const webhookSignature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.warn('Razorpay Webhook Secret not configured');
      return res.status(500).send('Webhook secret not configured');
    }

    // With express.raw(), req.body is a Buffer. Convert it to string for crypto.
    const rawBody = req.body.toString();

    // Verify the webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== webhookSignature) {
      console.error('Invalid Webhook Signature');
      return res.status(400).send('Invalid signature');
    }

    // Process the event
    const payload = JSON.parse(rawBody);
    const event = payload.event;

    if (event === 'payment.captured' || event === 'payment.authorized') {
      const paymentEntity = payload.payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;
      const razorpayPaymentId = paymentEntity.id;

      // Find the order by Razorpay Order ID
      const order = await Order.findOne({ razorpayOrderId }).populate('items.product');

      if (order && order.paymentStatus !== 'completed') {
        order.paymentStatus = 'completed';
        order.razorpayPaymentId = razorpayPaymentId;
        order.paidAt = new Date();
        order.status = 'processing';
        await order.save();

        // Optional: clear user cart if we can identify the user
        await Cart.findOneAndUpdate(
          { user: order.user },
          { items: [] }
        );
        console.log(`Order ${order._id} marked as paid via Webhook.`);
      }
    } else if (event === 'payment.failed') {
      const paymentEntity = payload.payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;

      const order = await Order.findOne({ razorpayOrderId });
      if (order && order.paymentStatus !== 'failed') {
        order.paymentStatus = 'failed';
        await order.save();
        console.log(`Order ${order._id} marked as failed via Webhook.`);
      }
    }

    // Return 200 OK to acknowledge receipt
    res.status(200).send('Webhook received successfully');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Webhook unhandled error');
  }
};