const express = require("express");
const router = express.Router();

const couponController = require("../controllers/specialCouponController");
const { verifyJWT, isSuperAdmin } = require("../middleware/authMiddleware");
const { validateCoupon } = require("../middleware/validate");

// All coupon routes require JWT + Super Admin role
// Normal admins will receive 403 Forbidden on all routes below
router.use(verifyJWT, isSuperAdmin);

/**
 * @route   POST /superadmin/coupons
 * @desc    Create a new special coupon
 * @access  Super Admin only
 */
router.post("/", validateCoupon, couponController.createCoupon);

/**
 * @route   GET /superadmin/coupons
 * @desc    Get all special coupons (paginated)
 * @query   page, limit, isActive (true/false), search
 * @access  Super Admin only
 */
router.get("/", couponController.getCoupons);

/**
 * @route   GET /superadmin/coupons/:id
 * @desc    Get single special coupon
 * @access  Super Admin only
 */
router.get("/:id", couponController.getCouponById);

/**
 * @route   PUT /superadmin/coupons/:id
 * @desc    Update a special coupon
 * @access  Super Admin only
 */
router.put("/:id", couponController.updateCoupon);

/**
 * @route   DELETE /superadmin/coupons/:id
 * @desc    Delete a special coupon
 * @access  Super Admin only
 */
router.delete("/:id", couponController.deleteCoupon);

module.exports = router;
