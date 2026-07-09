const express = require("express");
const {
  createBulkOrderRequest,
  getBulkOrders,
  updateBulkOrderStatus
} = require("../controllers/bulkOrderController");
const { verifyJWT, verifyAdmin } = require("../middleware/auth");

const router = express.Router();

// Public route to submit a bulk order
router.route("/").post(createBulkOrderRequest);

// Admin routes to manage bulk orders
router.route("/").get(verifyJWT, verifyAdmin, getBulkOrders);
router.route("/:id/status").patch(verifyJWT, verifyAdmin, updateBulkOrderStatus);

module.exports = router;
