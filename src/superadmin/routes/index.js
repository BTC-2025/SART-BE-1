const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes");
const specialCouponRoutes = require("./specialCouponRoutes");
const dashboardRoutes = require("./dashboardRoutes");

// Mount sub-routes
router.use("/auth", authRoutes);
router.use("/coupons", specialCouponRoutes);
router.use("/dashboard", dashboardRoutes);

module.exports = router;
