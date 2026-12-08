const couponService = require("../services/specialCouponService");
const { successResponse, errorResponse } = require("../utils/responseHelper");

/**
 * POST /superadmin/coupons
 * Create a new special coupon — Super Admin only
 */
exports.createCoupon = async (req, res) => {
  try {
    const coupon = await couponService.createCoupon(req.body, req.superAdmin._id);
    return successResponse(res, "Special coupon created successfully", { coupon }, 201);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * GET /superadmin/coupons
 * Get all special coupons with pagination & filters — Super Admin only
 * Query params: page, limit, isActive, search
 */
exports.getCoupons = async (req, res) => {
  try {
    const result = await couponService.getCoupons(req.query);
    return successResponse(res, "Special coupons fetched successfully", result);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * GET /superadmin/coupons/:id
 * Get a single special coupon by ID — Super Admin only
 */
exports.getCouponById = async (req, res) => {
  try {
    const coupon = await couponService.getCouponById(req.params.id);
    return successResponse(res, "Coupon fetched successfully", { coupon });
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * PUT /superadmin/coupons/:id
 * Update a special coupon — Super Admin only
 */
exports.updateCoupon = async (req, res) => {
  try {
    const coupon = await couponService.updateCoupon(req.params.id, req.body, req.superAdmin._id);
    return successResponse(res, "Special coupon updated successfully", { coupon });
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * DELETE /superadmin/coupons/:id
 * Delete a special coupon — Super Admin only
 */
exports.deleteCoupon = async (req, res) => {
  try {
    const result = await couponService.deleteCoupon(req.params.id);
    return successResponse(res, result.message);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};
