const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const { verifyJWT, isSuperAdmin } = require("../middleware/authMiddleware");

// Every route below requires a valid Super Admin session.
router.use(verifyJWT, isSuperAdmin);

/**
 * @route   GET /superadmin/dashboard/users
 * @desc    All registered users with their account details
 * @access  Super Admin only
 */
router.get("/users", dashboardController.getAllUsers);

/**
 * @route   GET /superadmin/dashboard/orders
 * @desc    All orders — products, prices, discounts, payment, address, status
 * @query   status, paymentMethod, search
 * @access  Super Admin only
 */
router.get("/orders", dashboardController.getAllOrders);

/**
 * @route   PUT /superadmin/dashboard/orders/:id/status
 * @desc    Advance/update an order's delivery status
 * @access  Super Admin only
 */
router.put("/orders/:id/status", dashboardController.updateOrderStatus);

/**
 * @route   GET /superadmin/dashboard/coupons/usage
 * @desc    Usage report for every coupon: when used, discount given, products
 * @access  Super Admin only
 */
router.get("/coupons/usage", dashboardController.getCouponUsageReport);

module.exports = router;
