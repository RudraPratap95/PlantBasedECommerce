const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const smsService = require('../services/smsService');
const notificationService = require('../services/notificationService');
const stockService = require('../services/stockService');
const { sendOrderConfirmationEmail, sendStatusUpdateEmail } = require('../utils/emailService');

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        phone,
        email
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        throw new ApiError(400, 'No order items');
    } else {
        // Stock validation check
        for (const item of orderItems) {
            const product = await Product.findById(item.product || item._id);
            if (!product) {
                throw new ApiError(404, `Product not found: ${item.name || item.product}`);
            }
            if (product.stock < item.quantity) {
                throw new ApiError(400, `Insufficient stock for ${product.name}. Available: ${product.stock}`);
            }
        }

        const mongoose = require('mongoose');
        const order = new Order({
            items: orderItems.map(item => ({
                product: new mongoose.Types.ObjectId(item.product || item._id),
                quantity: item.quantity || item.qty,
                price: item.price,
                name: item.name, // Snapshot
                image: item.imageUrl || item.image // Snapshot
            })),
            user: req.user._id,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalAmount: totalPrice,
            phone,
            email
        });

        const createdOrder = await order.save();

        // Send email confirmation
        try {
            // Fetch user details for email if not in request (though request user is available)
            // But we can pass req.user directly if available, or fetch full user object
            // Here we have email in body, but let's use the user object for name
            await sendOrderConfirmationEmail(createdOrder, req.user);
        } catch (emailError) {
            console.error('Email confirmation failed:', emailError);
        }

        // Send SMS confirmation (don't fail order if SMS fails)
        try {
            await smsService.sendOrderConfirmation(phone, createdOrder._id, totalPrice);
        } catch (smsError) {
            console.error('SMS notification failed:', smsError.message);
        }

        // Send real-time notification to admins
        try {
            await notificationService.notifyNewOrder(createdOrder);
        } catch (notifError) {
            console.error('Real-time notification failed:', notifError.message);
        }

        // Deduct stock for all orders
        try {
            for (const item of orderItems) {
                const productId = String(item.product || item._id);
                const qty = Number(item.quantity || item.qty || 0);

                if (productId && productId !== 'undefined' && qty > 0) {
                    await Product.findByIdAndUpdate(
                        productId,
                        { $inc: { stock: -qty } }
                    );

                    // Check if product is now low on stock
                    try {
                        await stockService.checkLowStock(productId);
                    } catch (stockCheckError) {
                        console.error('Low stock check failed:', stockCheckError.message);
                    }
                }
            }
        } catch (stockError) {
            console.error("Stock deduction failed:", stockError);
        }

        return res.status(201).json(
            new ApiResponse(201, createdOrder, "Order created successfully")
        );
    }
});

/**
 * @desc    Get logged in user orders
 * @route   GET /api/orders/myorders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id })
        .populate('items.product', 'name imageUrl price')
        .sort({ createdAt: -1 });
    return res.status(200).json(
        new ApiResponse(200, orders, "Orders fetched successfully")
    );
});

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
        .populate('user', 'username fullName email')
        .populate('items.product', 'name imageUrl price');

    if (order) {
        return res.status(200).json(
            new ApiResponse(200, order, "Order fetched successfully")
        );
    } else {
        throw new ApiError(404, 'Order not found');
    }
});

/**
 * @desc    Get all orders
 * @route   GET /api/orders/admin/all
 * @access  Private/Admin
 * @access  Private/Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({})
        .populate('user', 'id username fullName email')
        .populate('items.product', 'name imageUrl price')
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, orders, "All orders fetched successfully")
    );
});

/**
 * @desc    Update order status
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'email name fullName');

    if (order) {
        // Authorization check for sellers
        if (req.user.role === 'seller') {
            const sellerProducts = await Product.find({ seller: req.user._id }).select('_id');
            const sellerProductIds = sellerProducts.map(p => p._id.toString());
            const hasSellerProduct = order.items.some(item => sellerProductIds.includes(item.product.toString()));

            if (!hasSellerProduct) {
                throw new ApiError(403, "Not authorized to update this order. No products from your nursery found.");
            }
        }

        const oldStatus = order.status;
        order.status = req.body.status || order.status;

        if (req.body.status === 'delivered') {
            order.deliveredAt = Date.now();
        }

        // Restore stock if cancelled (and wasn't already cancelled)
        if (req.body.status === 'cancelled' && oldStatus !== 'cancelled') {
            const wasStockDeducted = (order.paymentMethod === 'cod') || (order.paymentStatus === 'completed');

            if (wasStockDeducted) {
                const items = order.items || order.orderItems || [];
                for (const item of items) {
                    await Product.findByIdAndUpdate(
                        item.product,
                        { $inc: { stock: item.quantity } }
                    );
                }
            }
        }

        const updatedOrder = await order.save();

        // Send Email for status update
        try {
            if (order.user) {
                await sendStatusUpdateEmail(updatedOrder, order.user);
            }
        } catch (emailError) {
            console.error('Status update email failed:', emailError);
        }

        // Send SMS for status update (don't fail if SMS fails)
        try {
            await smsService.sendOrderStatusUpdate(order.phone, order._id, req.body.status);
        } catch (smsError) {
            console.error('SMS notification failed:', smsError.message);
        }

        // Send real-time notification to user
        try {
            await notificationService.notifyOrderStatus(order, req.body.status);
        } catch (notifError) {
            console.error('Real-time notification failed:', notifError.message);
        }

        return res.status(200).json(
            new ApiResponse(200, updatedOrder, "Order status updated successfully")
        );
    } else {
        throw new ApiError(404, 'Order not found');
    }
});

/**
 * @desc    Delete order
 * @route   DELETE /api/orders/:id
 * @access  Private/Admin
 */
const deleteOrder = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        await Order.deleteOne({ _id: order._id });
        return res.status(200).json(
            new ApiResponse(200, {}, "Order removed successfully")
        );
    } else {
        throw new ApiError(404, 'Order not found');
    }
});

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    deleteOrder
};
