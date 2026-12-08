const User = require("../../models/user");
const Order = require("../../models/order");
const Coupon = require("../../models/couponcode");
const SpecialCoupon = require("../models/SpecialCoupon");
const { successResponse, errorResponse } = require("../utils/responseHelper");

// Statuses an order can move through. "Confirmed" happens automatically the
// moment an order is placed (see orderController), the rest are set by an
// admin as the parcel physically moves.
const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

/**
 * GET /superadmin/dashboard/users
 * All registered customers with their basic account details.
 */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -OTP -OTPExpires -token").sort({ createdAt: -1 });
    return successResponse(res, "Users fetched successfully", { users, count: users.length });
  } catch (error) {
    console.error("[SuperAdmin Dashboard] getAllUsers error:", error);
    return errorResponse(res, "Failed to fetch users", 500);
  }
};

/**
 * GET /superadmin/dashboard/orders
 * Every order with full detail: products ordered, quantities & prices,
 * coupon/discount applied, payment method & status, delivery address +
 * pincode, and current delivery status. This is the same Order document
 * used everywhere else in the app — nothing is duplicated or re-modeled.
 */
exports.getAllOrders = async (req, res) => {
  try {
    const { status, paymentMethod, search } = req.query;

    const query = {};
    if (status && status !== "All") query.status = status;
    if (paymentMethod && paymentMethod !== "All") query.paymentMethod = paymentMethod;

    let orders = await Order.find(query).sort({ createdAt: -1 });

    if (search) {
      const s = search.toLowerCase();
      orders = orders.filter(
        (o) =>
          o._id.toString().toLowerCase().includes(s) ||
          o.address?.fullName?.toLowerCase().includes(s) ||
          o.address?.phone?.includes(s) ||
          o.address?.pincode?.includes(s) ||
          o.couponCode?.toLowerCase().includes(s),
      );
    }

    // Attach the human-friendly order number (short, stable, based on _id)
    // and a computed net discount so the admin UI doesn't need to.
    const enriched = orders.map((o) => {
      const obj = o.toObject();
      return {
        ...obj,
        orderNumber: `KAN-${obj._id.toString().slice(-8).toUpperCase()}`,
        totalDiscount: obj.couponDiscount || 0,
      };
    });

    return successResponse(res, "Orders fetched successfully", {
      orders: enriched,
      count: enriched.length,
      statuses: ORDER_STATUSES,
    });
  } catch (error) {
    console.error("[SuperAdmin Dashboard] getAllOrders error:", error);
    return errorResponse(res, "Failed to fetch orders", 500);
  }
};

/**
 * PUT /superadmin/dashboard/orders/:id/status
 * Move an order forward: Pending -> Confirmed -> Shipped -> Out for
 * Delivery -> Delivered (or Cancelled at any point before Delivered).
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !ORDER_STATUSES.includes(status)) {
      return errorResponse(res, `Status must be one of: ${ORDER_STATUSES.join(", ")}`, 400);
    }

    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }

    return successResponse(res, "Order status updated successfully", { order });
  } catch (error) {
    console.error("[SuperAdmin Dashboard] updateOrderStatus error:", error);
    return errorResponse(res, "Failed to update order status", 500);
  }
};

/**
 * GET /superadmin/dashboard/coupons/usage
 * For every coupon (regular admin coupons + super-admin special coupons),
 * show every order it was used on: when it was used, the discount it gave,
 * and the products in that order — so the super admin can see exactly how
 * much a coupon code has cost across all orders.
 */
exports.getCouponUsageReport = async (req, res) => {
  try {
    const [adminCoupons, specialCoupons, ordersWithCoupons] = await Promise.all([
      Coupon.find(),
      SpecialCoupon.find(),
      Order.find({ couponCode: { $exists: true, $nin: [null, ""] } }).sort({ createdAt: -1 }),
    ]);

    const metaByCode = {};
    adminCoupons.forEach((c) => {
      metaByCode[c.code.toUpperCase()] = {
        source: "admin",
        type: c.type,
        value: c.value,
        expiryDate: c.expiryDate,
        active: c.active,
      };
    });
    specialCoupons.forEach((c) => {
      metaByCode[c.code.toUpperCase()] = {
        source: "superadmin",
        type: c.discountType,
        value: c.discountValue,
        expiryDate: c.expiryDate,
        active: c.isActive,
        usageLimit: c.usageLimit,
        usedCount: c.usedCount,
      };
    });

    // Group usage instances by coupon code.
    const grouped = {};
    for (const o of ordersWithCoupons) {
      const code = (o.couponCode || "").toUpperCase();
      if (!code) continue;
      if (!grouped[code]) {
        grouped[code] = {
          code,
          meta: metaByCode[code] || { source: "unknown" },
          timesUsed: 0,
          totalDiscountGiven: 0,
          usage: [],
        };
      }
      grouped[code].timesUsed += 1;
      grouped[code].totalDiscountGiven += o.couponDiscount || 0;
      grouped[code].usage.push({
        orderId: o._id,
        orderNumber: `KAN-${o._id.toString().slice(-8).toUpperCase()}`,
        usedAt: o.createdAt,
        discountGiven: o.couponDiscount || 0,
        orderTotal: o.totalAmount,
        customer: o.address?.fullName || o.userId,
        products: (o.items || []).map((it) => ({
          name: it.name,
          quantity: it.quantity,
          price: it.price,
          finalPrice: it.finalPrice,
        })),
      });
    }

    return successResponse(res, "Coupon usage report fetched successfully", {
      coupons: Object.values(grouped).sort((a, b) => b.timesUsed - a.timesUsed),
    });
  } catch (error) {
    console.error("[SuperAdmin Dashboard] getCouponUsageReport error:", error);
    return errorResponse(res, "Failed to fetch coupon usage report", 500);
  }
};
