const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { verifyJWT, isSuperAdmin } = require("../middleware/authMiddleware");
const { loginRateLimiter, forgotPasswordRateLimiter } = require("../middleware/rateLimiter");
const {
  validateRegisterInit,
  validateRegisterOtp,
  validateLogin,
  validateLoginOtp,
  validateIdentifier,
  validateResetPasswordWithOtp,
} = require("../middleware/validate");

// ─── Public Routes ────────────────────────────────────────────────────────────

/**
 * @route   POST /superadmin/auth/register
 * @desc    STEP 1 — collect name/email/phone/password, send OTP to phone
 * @access  Public (should be protected in production by a secret header or IP whitelist)
 */
router.post("/register", forgotPasswordRateLimiter, validateRegisterInit, authController.register);

/**
 * @route   POST /superadmin/auth/register/verify-otp
 * @desc    STEP 2 — verify OTP texted to phone, create the account
 * @access  Public
 */
router.post("/register/verify-otp", validateRegisterOtp, authController.verifyRegisterOtp);

/**
 * @route   POST /superadmin/auth/login
 * @desc    Verify username + password, receive access + refresh tokens and
 *          dashboard access directly (no OTP step)
 * @access  Public
 */
router.post("/login", loginRateLimiter, validateLogin, authController.login);

/**
 * @route   POST /superadmin/auth/login/verify-otp
 * @desc    Deprecated — login no longer requires OTP verification. Kept
 *          only so old clients don't hard-crash; not used by the UI.
 * @access  Public
 */
router.post("/login/verify-otp", loginRateLimiter, validateLoginOtp, authController.verifyLoginOtp);

/**
 * @route   POST /superadmin/auth/refresh-token
 * @desc    Get new access token using refresh token
 * @access  Public
 */
router.post("/refresh-token", authController.refreshToken);

/**
 * @route   POST /superadmin/auth/forgot-password
 * @desc    STEP 1 — accepts { identifier } (email or mobile number), sends
 *          an OTP to the account's registered mobile number
 * @access  Public
 */
router.post("/forgot-password", forgotPasswordRateLimiter, validateIdentifier, authController.forgotPassword);

/**
 * @route   POST /superadmin/auth/reset-password
 * @desc    STEP 2 — verify OTP + set new password + auto-login in one call
 * @access  Public
 */
router.post("/reset-password", validateResetPasswordWithOtp, authController.resetPassword);

// ─── Protected Routes (JWT required) ─────────────────────────────────────────

/**
 * @route   POST /superadmin/auth/logout
 * @desc    Logout Super Admin (invalidate refresh token)
 * @access  Private
 */
router.post("/logout", verifyJWT, isSuperAdmin, authController.logout);

/**
 * @route   GET /superadmin/auth/me
 * @desc    Get current Super Admin profile
 * @access  Private
 */
router.get("/me", verifyJWT, isSuperAdmin, authController.getProfile);

module.exports = router;
