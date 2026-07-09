const BulkOrder = require('../models/BulkOrder');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendBulkOrderEmail } = require('../utils/emailService');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Submit a new bulk order request
// @route   POST /api/bulk-orders
// @access  Public
const createBulkOrderRequest = asyncHandler(async (req, res) => {
  const { name, email, phone, organization, requirements, expectedDeliveryDate } = req.body;

  if (!name || !email || !phone || !requirements) {
    throw new ApiError(400, "Name, email, phone, and requirements are mandatory");
  }

  const bulkOrder = await BulkOrder.create({
    name,
    email,
    phone,
    organization,
    requirements,
    expectedDeliveryDate
  });

  // Notify Admins
  const admins = await User.find({ role: 'admin' });

  for (const admin of admins) {
    // Save in-app notification
    await Notification.create({
      user: admin._id,
      type: 'bulk_order',
      title: 'New Bulk Order Request',
      message: `A new bulk order request was received from ${name}.`,
      link: '/admin/bulk-orders',
      metadata: { bulkOrderId: bulkOrder._id }
    });

    // Send email
    if (admin.email) {
      await sendBulkOrderEmail(admin, bulkOrder).catch(err => console.error('Failed to send bulk order admin email', err));
    }
  }

  return res.status(201).json(
    new ApiResponse(201, bulkOrder, "Bulk order request submitted successfully")
  );
});

// @desc    Get all bulk order requests (Admin only)
// @route   GET /api/bulk-orders
// @access  Private/Admin
const getBulkOrders = asyncHandler(async (req, res) => {
  const bulkOrders = await BulkOrder.find({}).sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, bulkOrders, "Bulk orders retrieved successfully")
  );
});

// @desc    Update a bulk order status (Admin only)
// @route   PATCH /api/bulk-orders/:id/status
// @access  Private/Admin
const updateBulkOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  if (!['pending', 'contacted', 'resolved'].includes(status)) {
    throw new ApiError(400, "Invalid status value");
  }

  const bulkOrder = await BulkOrder.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );

  if (!bulkOrder) {
    throw new ApiError(404, "Bulk order request not found");
  }

  return res.status(200).json(
    new ApiResponse(200, bulkOrder, "Bulk order status updated successfully")
  );
});

module.exports = {
  createBulkOrderRequest,
  getBulkOrders,
  updateBulkOrderStatus
};
