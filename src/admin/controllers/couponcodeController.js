const Coupon = require("../models/couponcode");
const SpecialCoupon = require("../superadmin/models/SpecialCoupon");
const generateCouponCode = require("../middleware/couponGenerator");

// Normalize a SpecialCoupon document into the same shape the regular
// Coupon model uses ({ code, type, value, active, expiryDate }) plus a
// `source` flag, so the frontend can treat both kinds identically.
const normalizeSpecialCoupon = (sc) => ({
  _id: sc._id,
  code: sc.code,
  type: sc.discountType, // 'percentage' | 'flat'
  value: sc.discountValue,
  active: sc.isActive,
  expiryDate: sc.expiryDate,
  minOrderAmount: sc.minOrderAmount || 0,
  maxDiscountAmount: sc.maxDiscountAmount,
  usageLimit: sc.usageLimit,
  usedCount: sc.usedCount,
  source: "superadmin",
});

// ✅ Create Coupon (auto-generate code if not provided)
exports.createCoupon = async (req, res) => {
  try {
    let { code, type, value, expiryDate } = req.body;

    // If user didn’t send a code, generate automatically
    if (!code) {
      code = generateCouponCode(8); // 8-char random code
    }

    const coupon = new Coupon({
      code,
      type,
      value,
      expiryDate,
    });

    await coupon.save();
    res.status(201).json({ message: "Coupon created successfully", coupon });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating coupon", error });
  }
};

// ✅ Get all coupons
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find();
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: "Error fetching coupons", error });
  }
};

// ✅ Get coupon by code — checks regular admin coupons first, then falls
// back to Super Admin special coupons, so one input box on the storefront
// works for either kind.
exports.getCouponByCode = async (req, res) => {
  try {
    const { code } = req.params;
    const upperCode = String(code || "").toUpperCase();

    const coupon = await Coupon.findOne({ code, active: true });
    if (coupon) {
      if (new Date() > coupon.expiryDate) {
        return res.status(400).json({ message: "Coupon expired" });
      }
      return res.json({ ...coupon.toObject(), source: "admin" });
    }

    const special = await SpecialCoupon.findOne({ code: upperCode, isActive: true });
    if (!special) {
      return res.status(404).json({ message: "Coupon not found or inactive" });
    }
    if (new Date() > special.expiryDate) {
      return res.status(400).json({ message: "Coupon expired" });
    }
    if (special.usageLimit != null && special.usedCount >= special.usageLimit) {
      return res.status(400).json({ message: "Coupon usage limit reached" });
    }

    return res.json(normalizeSpecialCoupon(special));
  } catch (error) {
    res.status(500).json({ message: "Error fetching coupon", error });
  }
};

// ✅ Apply coupon — same fallback logic as getCouponByCode, additionally
// enforcing minOrderAmount / maxDiscountAmount for special coupons. This
// is a preview/validation call (used while the cart is open); usedCount
// is only incremented once an order is actually placed (see
// orderController.createPayment), so re-checking a coupon doesn't
// double-count it.
exports.applyCoupon = async (req, res) => {
  try {
    const { code, totalAmount, amount } = req.body;
    const orderAmount = Number(totalAmount ?? amount) || 0;
    const upperCode = String(code || "").toUpperCase();

    const coupon = await Coupon.findOne({ code, active: true });
    if (coupon) {
      if (new Date() > coupon.expiryDate) {
        return res.status(400).json({ message: "Coupon expired" });
      }
      let discount = coupon.type === "percentage" ? (orderAmount * coupon.value) / 100 : coupon.value;
      return res.json({
        message: "Coupon applied successfully",
        discount,
        finalAmount: orderAmount - discount,
        source: "admin",
      });
    }

    const special = await SpecialCoupon.findOne({ code: upperCode, isActive: true });
    if (!special) {
      return res.status(404).json({ message: "Coupon not found or inactive" });
    }
    if (new Date() > special.expiryDate) {
      return res.status(400).json({ message: "Coupon expired" });
    }
    if (special.usageLimit != null && special.usedCount >= special.usageLimit) {
      return res.status(400).json({ message: "Coupon usage limit reached" });
    }
    if (orderAmount < (special.minOrderAmount || 0)) {
      return res.status(400).json({
        message: `Minimum order amount of ₹${special.minOrderAmount} required for this coupon`,
      });
    }

    let discount =
      special.discountType === "percentage" ? (orderAmount * special.discountValue) / 100 : special.discountValue;
    if (special.maxDiscountAmount != null) {
      discount = Math.min(discount, special.maxDiscountAmount);
    }

    return res.json({
      message: "Special coupon applied successfully",
      discount,
      finalAmount: orderAmount - discount,
      source: "superadmin",
    });
  } catch (error) {
    res.status(500).json({ message: "Error applying coupon", error });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    await Coupon.findByIdAndDelete(id);
    res.json({ message: "Coupon deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting coupon", error });
  }
};
