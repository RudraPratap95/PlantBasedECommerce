const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Apply to become a seller
 * @route   POST /api/sellers/apply
 * @access  Private
 */
const { sendSellerStatusEmail } = require('../utils/emailService');

/**
 * @desc    Apply to become a seller
 * @route   POST /api/sellers/apply
 * @access  Private
 */
const applyBecomeSeller = asyncHandler(async (req, res) => {
  const { businessName, description, address, city, state, pincode, location, gstNumber, panCard, document } = req.body;

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!gstNumber && !panCard) {
    throw new ApiError(400, "Either GST Number or PAN Card is required.");
  }

  if (!document) {
    throw new ApiError(400, "Verification document is required.");
  }

  if (user.role === 'seller' || user.role === 'admin') {
    throw new ApiError(400, "User is already a seller or admin");
  }

  // Prevent re-application if already pending
  if (user.businessDetails && user.businessDetails.verificationStatus === 'pending') {
    throw new ApiError(400, "Your previous application is still under review.");
  }

  let locationData = user.businessDetails?.location || { type: 'Point', coordinates: [0, 0] };
  if (location && location.lat && location.lng) {
    const lat = parseFloat(location.lat);
    const lng = parseFloat(location.lng);
    if (!isNaN(lat) && !isNaN(lng)) {
      locationData = { type: 'Point', coordinates: [lng, lat] };
    }
  }

  const currentDetails = user.businessDetails ? user.businessDetails.toObject() : {};

  user.businessDetails = {
    ...currentDetails,
    businessName,
    description,
    address,
    city,
    state,
    pincode,
    gstNumber,
    panCard,
    document,
    location: locationData,
    verificationStatus: 'pending' // Admin must verify now
  };

  await user.save();

  return res.status(200).json(
    new ApiResponse(200, user, "Successfully applied to become a seller")
  );
});

/**
 * @desc    Get seller dashboard stats
 * @route   GET /api/sellers/stats
 * @access  Private/Seller
 */
const getSellerStats = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;

  // Fetch products owned by this seller
  const productsCount = await Product.countDocuments({ seller: sellerId });

  // Fetch orders containing products from this seller
  // This is more complex since orders contain items from multiple potential sellers.
  // For now, we'll fetch all orders and filter in memory or do a more complex query if needed.
  // Simplifying: Fetch all orders where at least one item's product belongs to this seller.

  // First, get all product IDs for this seller
  const sellerProducts = await Product.find({ seller: sellerId }).select('_id');
  const productIds = sellerProducts.map(p => p._id);

  const orders = await Order.find({
    $or: [
      { 'items.product': { $in: productIds } },
      { 'orderItems.product': { $in: productIds } }
    ]
  }).sort({ createdAt: -1 });

  // Calculate statistics from these orders
  let totalEarnings = 0; // Confirmed (Paid)
  let pendingEarnings = 0; // Pending (Unpaid)
  let totalSalesCount = 0;

  const sellerProductIdsStrings = productIds.map(id => id.toString());

  orders.forEach(order => {
    if (order.status === 'cancelled') return;

    // Support both 'items' and 'orderItems' field names
    const items = order.items || order.orderItems || [];

    items.forEach(item => {
      const itemProductId = (item.product && item.product._id) ? item.product._id.toString() :
        (item.product) ? item.product.toString() : null;

      if (itemProductId && sellerProductIdsStrings.includes(itemProductId)) {
        const itemAmount = (item.price * item.quantity);

        if (order.paymentStatus === 'completed') {
          totalEarnings += itemAmount;
        } else {
          pendingEarnings += itemAmount;
        }

        totalSalesCount += Number(item.quantity || 0);
      }
    });
  });

  return res.status(200).json(
    new ApiResponse(200, {
      productsCount,
      ordersCount: orders.length,
      totalEarnings,
      pendingEarnings,
      totalRevenue: totalEarnings + pendingEarnings,
      totalSalesCount,
      recentOrders: orders.slice(0, 5),
      debug: { sellerId, productIds: sellerProductIdsStrings }
    }, "Seller stats fetched successfully")
  );
});

/**
 * @desc    Get all orders for this seller
 * @route   GET /api/sellers/orders
 * @access  Private/Seller
 */
const getSellerOrders = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;

  // Get all product IDs for this seller
  const sellerProducts = await Product.find({ seller: sellerId }).select('_id');
  const productIds = sellerProducts.map(p => p._id);
  const sellerProductIdsStrings = productIds.map(id => id.toString());

  // Find orders containing any of these products
  const orders = await Order.find({
    $or: [
      { 'items.product': { $in: productIds } },
      { 'orderItems.product': { $in: productIds } }
    ]
  })
    .populate('user', 'username fullName email')
    .populate('items.product', 'name imageUrl price')
    .sort({ createdAt: -1 });

  // Filter orders to only include items relevant to THIS seller if needed by frontend
  // But usually frontend wants the whole order if they are a participant. 
  // Let's provide the orders as is, but we could filter the items array too.

  return res.status(200).json(
    new ApiResponse(200, orders, "Seller orders fetched successfully")
  );
});

/**
 * @desc    Update seller profile/business details
 * @route   PATCH /api/sellers/profile
 * @access  Private (Seller/Admin)
 */
const updateSellerProfile = asyncHandler(async (req, res) => {
  const { businessName, description, address, city, state, pincode, location } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Ensure user is a seller or admin
  if (user.role !== 'seller' && user.role !== 'admin') {
    throw new ApiError(403, "Only sellers can update business details");
  }

  const updatedLocation = (location && location.lat && location.lng) ? {
    type: 'Point',
    coordinates: [parseFloat(location.lng), parseFloat(location.lat)]
  } : user.businessDetails?.location;

  user.businessDetails = {
    ...user.businessDetails,
    businessName: businessName || user.businessDetails?.businessName,
    description: description || user.businessDetails?.description,
    address: address || user.businessDetails?.address,
    city: city || user.businessDetails?.city,
    state: state || user.businessDetails?.state,
    pincode: pincode || user.businessDetails?.pincode,
    location: updatedLocation
  };

  await user.save();

  // Synchronize all seller's products with the new location for correct proximity filtering
  if (location && location.lat && location.lng) {
    await Product.updateMany(
      { seller: user._id },
      { $set: { location: updatedLocation } }
    );
  }

  return res.status(200).json(
    new ApiResponse(200, {
      user: {
        _id: user._id,
        username: user.username,
        role: user.role,
        businessDetails: user.businessDetails
      }
    }, "Seller profile updated successfully")
  );
});

module.exports = {
  applyBecomeSeller,
  getSellerStats,
  getSellerOrders,
  updateSellerProfile
};
