const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get admin dashboard stats
// @route   GET /api/analytics/stats
// @access  Private/Admin
const getAdminStats = asyncHandler(async (req, res) => {
  // 1. Total Revenue (sum of totalAmount of all non-cancelled orders)
  const revenueAgg = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
  ]);
  const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

  // 2. Total Orders
  const totalOrders = await Order.countDocuments();

  // 3. Total Products
  const totalProducts = await Product.countDocuments();

  // 4. Total Users
  const totalUsers = await User.countDocuments({ role: 'user' });

  // 5. Recent Orders (last 5)
  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'username email');

  res.json({
    totalRevenue,
    totalOrders,
    totalProducts,
    totalUsers,
    recentOrders
  });
});

// @desc    Get sales data for charts
// @route   GET /api/analytics/sales-chart
// @access  Private/Admin
const getSalesChartData = asyncHandler(async (req, res) => {
  const { period = 7 } = req.query; // default last 7 days

  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - parseInt(period));

  // Group orders by date (YYYY-MM-DD)
  const salesData = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: dateFrom },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Fill in missing dates with 0
  const finalData = [];
  for (let i = 0; i < parseInt(period); i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const found = salesData.find(item => item._id === dateStr);
    finalData.unshift({
      date: dateStr,
      revenue: found ? found.revenue : 0,
      orders: found ? found.orders : 0
    });
  }

  res.json(finalData);
});

module.exports = {
  getAdminStats,
  getSalesChartData
};
