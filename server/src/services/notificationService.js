const Notification = require('../models/Notification');
const { emitToUser, emitToAdmins, emitToSellers } = require('../config/socket');

/**
 * Create and emit a notification
 */
const createNotification = async ({ userId, type, title, message, link, metadata }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
      metadata
    });

    // Emit real-time notification to user
    emitToUser(userId, 'notification', notification);

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
};

/**
 * Create notification for new order (sent to admins/sellers)
 */
const notifyNewOrder = async (order) => {
  try {
    // Notify all admins
    const admins = await require('../models/User').find({ role: 'admin' });
    for (const admin of admins) {
      await createNotification({
        userId: admin._id,
        type: 'order',
        title: 'New Order Received',
        message: `Order #${order._id.toString().slice(-6)} placed by ${order.email}`,
        link: `/admin/orders/${order._id}`,
        metadata: { orderId: order._id, totalAmount: order.totalAmount }
      });
    }

    // Emit to admins room
    emitToAdmins('new_order', {
      orderId: order._id,
      totalAmount: order.totalAmount,
      customerEmail: order.email
    });
  } catch (error) {
    console.error('Failed to notify new order:', error);
  }
};

/**
 * Notify user about order status update
 */
const notifyOrderStatus = async (order, newStatus) => {
  try {
    const statusMessages = {
      processing: 'Your order is being processed',
      shipped: 'Your order has been shipped',
      delivered: 'Your order has been delivered',
      cancelled: 'Your order has been cancelled'
    };

    await createNotification({
      userId: order.user,
      type: 'order_status',
      title: 'Order Status Updated',
      message: statusMessages[newStatus] || `Order status: ${newStatus}`,
      link: `/orders/${order._id}`,
      metadata: { orderId: order._id, status: newStatus }
    });
  } catch (error) {
    console.error('Failed to notify order status:', error);
  }
};

/**
 * Notify seller about low stock
 */
const notifyLowStock = async (product, sellerId) => {
  try {
    await createNotification({
      userId: sellerId,
      type: 'stock',
      title: 'Low Stock Alert',
      message: `${product.name} is running low (${product.stock} left)`,
      link: `/seller-dashboard/products/${product._id}`,
      metadata: { productId: product._id, stock: product.stock }
    });
  } catch (error) {
    console.error('Failed to notify low stock:', error);
  }
};

/**
 * Get user's notifications
 */
const getUserNotifications = async (userId, limit = 20) => {
  try {
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit);
    return notifications;
  } catch (error) {
    console.error('Failed to get notifications:', error);
    return [];
  }
};

/**
 * Mark notification as read
 */
const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { read: true },
      { new: true }
    );
    return notification;
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    return null;
  }
};

/**
 * Mark all notifications as read
 */
const markAllAsRead = async (userId) => {
  try {
    await Notification.updateMany(
      { user: userId, read: false },
      { read: true }
    );
    return true;
  } catch (error) {
    console.error('Failed to mark all as read:', error);
    return false;
  }
};

/**
 * Get unread count
 */
const getUnreadCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({ user: userId, read: false });
    return count;
  } catch (error) {
    console.error('Failed to get unread count:', error);
    return 0;
  }
};

/**
 * Delete a notification
 */
const deleteNotification = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      user: userId
    });
    return notification;
  } catch (error) {
    console.error('Failed to delete notification:', error);
    return null;
  }
};

module.exports = {
  createNotification,
  notifyNewOrder,
  notifyOrderStatus,
  notifyLowStock,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  deleteNotification
};
