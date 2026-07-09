const { sendEmail } = require('../config/emailConfig');
const User = require('../models/User'); // To check preferences if needed (though we usually have the user object)

// Templates
const templates = {
  welcome: (name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Welcome to Nursery, ${name}!</h1>
      <p>Thank you for joining our community. We're thrilled to have you on board.</p>
      <p>Start exploring our collection of plants and gardening supplies today.</p>
      <a href="${process.env.CLIENT_URL || '#'}" style="background-color: #27ae60; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Shop Now</a>
      <p style="margin-top: 20px; font-size: 12px; color: #7f8c8d;">If you did not create this account, please ignore this email.</p>
    </div>
  `,
  orderConfirmation: (order, name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Order Confirmation</h1>
      <p>Hi ${name},</p>
      <p>Thank you for your order! We've received it and are getting it ready.</p>
      
      <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h3>Order #${order._id}</h3>
        <p><strong>Total:</strong> $${order.totalAmount || order.totalPrice}</p>
        <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
      </div>

      <h3>Items:</h3>
      <ul>
        ${(order.items || order.orderItems || []).map(item => `
          <li>
            <strong>${item.name || item.product.name || 'Product'}</strong> 
            x ${item.quantity} - $${item.price}
          </li>
        `).join('')}
      </ul>

      <p>We'll notify you when your order ships.</p>
    </div>
  `,
  statusUpdate: (order, status, name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Order Update</h1>
      <p>Hi ${name},</p>
      <p>The status of your order #${order._id} has been updated to:</p>
      <h2 style="color: #27ae60; text-transform: capitalize;">${status}</h2>
      <p>Track your order on our website for more details.</p>
    </div>
  `,
  sellerStatus: (status, name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Seller Application Update</h1>
      <p>Hi ${name},</p>
      <p>Your application to become a seller on Nursery has been:</p>
      <h2 style="color: ${status === 'approved' || status === 'verified' ? '#27ae60' : '#e74c3c'}; text-transform: capitalize;">
        ${status === 'verified' ? 'Approved' : status}
      </h2>
      ${status === 'verified' ?
      '<p>Congratulations! You can now start listing your products and managing your nursery.</p>' :
      '<p>Please contact support for more information regarding your application status.</p>'
    }
    </div>
  `,
  bulkOrder: (bulkOrder, name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">New Bulk Order Inquiry!</h1>
      <p>Hi ${name},</p>
      <p>A new bulk order request has been submitted by <strong>${bulkOrder.name}</strong>.</p>
      
      <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Email:</strong> ${bulkOrder.email}</p>
        <p><strong>Phone:</strong> ${bulkOrder.phone}</p>
        <p><strong>Organization:</strong> ${bulkOrder.organization || 'N/A'}</p>
        <p><strong>Expected Delivery:</strong> ${bulkOrder.expectedDeliveryDate ? new Date(bulkOrder.expectedDeliveryDate).toLocaleDateString() : 'Not specified'}</p>
      </div>

      <h3>Requirements:</h3>
      <p style="white-space: pre-wrap;">${bulkOrder.requirements}</p>

      <a href="${process.env.CLIENT_URL}/admin/bulk-orders" style="display: block; width: max-content; margin-top: 20px; background-color: #27ae60; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View in Admin Dashboard</a>
    </div>
  `,
  verification: (link, name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #2c3e50;">Verify Your Email</h1>
      <p>Hi ${name},</p>
      <p>Please click the button below to verify your email address and complete your registration.</p>
      <a href="${link}" style="display: inline-block; background-color: #27ae60; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0;">Verify Email</a>
      <p>Or paste this link in your browser:</p>
      <p><a href="${link}">${link}</a></p>
      <p style="color: #7f8c8d; font-size: 12px;">This link will expire in 24 hours.</p>
    </div>
  `
};

// Helper to check preferences
const shouldSendEmail = (user, type) => {
  if (!user || !user.notificationPreferences) return true; // Default to true if no prefs
  return user.notificationPreferences[type] !== false;
};

// Service Functions
const sendRegistrationEmail = async (user) => {
  // Always welcome new users
  const html = templates.welcome(user.fullName || user.username);
  await sendEmail(user.email, 'Welcome to Nursery!', html);
};

const sendOrderConfirmationEmail = async (order, user) => {
  if (!shouldSendEmail(user, 'emailOrderUpdates')) return;

  const html = templates.orderConfirmation(order, user.fullName || user.username);
  await sendEmail(user.email, `Order Confirmation #${order._id}`, html);
};

const sendStatusUpdateEmail = async (order, user) => {
  if (!shouldSendEmail(user, 'emailOrderUpdates')) return;

  const html = templates.statusUpdate(order, order.status, user.fullName || user.username);
  await sendEmail(user.email, `Order Status Update #${order._id}`, html);
};

const sendSellerStatusEmail = async (user, status) => {
  // Always notify about account status changes
  const html = templates.sellerStatus(status, user.fullName || user.username);
  await sendEmail(user.email, `Seller Application ${status === 'verified' ? 'Approved' : 'Update'}`, html);
};

const sendVerificationEmail = async (user, token) => {
  const link = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  const html = templates.verification(link, user.fullName || user.username);
  await sendEmail(user.email, 'Verify your email address', html);
};

const sendBulkOrderEmail = async (user, bulkOrder) => {
  // We send this to the admin(s)
  const html = templates.bulkOrder(bulkOrder, user.fullName || user.username);
  await sendEmail(user.email, 'New Bulk Order Inquiry Received', html);
};

module.exports = {
  sendRegistrationEmail,
  sendOrderConfirmationEmail,
  sendStatusUpdateEmail,
  sendSellerStatusEmail,
  sendVerificationEmail,
  sendBulkOrderEmail
};
