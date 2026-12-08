const { errorResponse } = require("../utils/responseHelper");

const PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * Validate Super Admin registration — step 1 (name, email, phone, password)
 */
const USERNAME_REGEX = /^[a-zA-Z0-9_.]{3,}$/;

const validateRegisterInit = (req, res, next) => {
  const { name, username, email, phone, password } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2)
    errors.push("Name must be at least 2 characters");
  if (!username || !USERNAME_REGEX.test(username))
    errors.push("Username must be at least 3 characters (letters, numbers, dots, underscores only)");
  if (!email || !EMAIL_REGEX.test(email))
    errors.push("Valid email is required");
  if (!phone || !PHONE_REGEX.test(phone))
    errors.push("Valid 10-digit mobile number is required");
  if (!password || password.length < 6)
    errors.push("Password must be at least 6 characters");

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

/**
 * Validate Super Admin registration — step 2 (phone + OTP)
 */
const validateRegisterOtp = (req, res, next) => {
  const { phone, otp } = req.body;
  const errors = [];

  if (!phone || !PHONE_REGEX.test(phone))
    errors.push("Valid 10-digit mobile number is required");
  if (!otp || !/^\d{4}$/.test(otp)) errors.push("OTP must be exactly 4 digits");

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

/**
 * Validate login fields — step 1 (username + password)
 */
const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  const errors = [];

  if (!username || !username.trim()) errors.push("Username is required");
  if (!password) errors.push("Password is required");

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

/**
 * Validate login — step 2 (loginOtpToken + OTP)
 */
const validateLoginOtp = (req, res, next) => {
  const { loginOtpToken, otp } = req.body;
  const errors = [];

  if (!loginOtpToken) errors.push("Login session token is required");
  if (!otp || !/^\d{4}$/.test(otp)) errors.push("OTP must be exactly 4 digits");

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

/**
 * Validate forgot-password request — identifier can be an email OR a
 * 10-digit mobile number.
 */
const validateIdentifier = (req, res, next) => {
  const { identifier } = req.body;
  const errors = [];

  if (!identifier || !(EMAIL_REGEX.test(identifier) || PHONE_REGEX.test(identifier))) {
    errors.push("A valid email or 10-digit mobile number is required");
  }

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

/**
 * Validate reset-password-with-OTP request
 */
const validateResetPasswordWithOtp = (req, res, next) => {
  const { identifier, otp, newPassword, confirmPassword } = req.body;
  const errors = [];

  if (!identifier || !(EMAIL_REGEX.test(identifier) || PHONE_REGEX.test(identifier))) {
    errors.push("A valid email or 10-digit mobile number is required");
  }
  if (!otp || !/^\d{4}$/.test(otp)) errors.push("OTP must be exactly 4 digits");
  if (!newPassword || newPassword.length < 6)
    errors.push("New password must be at least 6 characters");
  if (newPassword !== confirmPassword) errors.push("Passwords do not match");

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

/**
 * Validate special coupon creation/update
 */
const validateCoupon = (req, res, next) => {
  const { code, description, discountType, discountValue, expiryDate } = req.body;
  const errors = [];

  if (!code || code.trim().length < 3) errors.push("Coupon code must be at least 3 characters");
  if (!description) errors.push("Description is required");
  if (!["percentage", "flat"].includes(discountType))
    errors.push("Discount type must be 'percentage' or 'flat'");
  if (discountValue === undefined || discountValue < 0)
    errors.push("Discount value must be 0 or greater");
  if (discountType === "percentage" && discountValue > 100)
    errors.push("Percentage discount cannot exceed 100%");
  if (!expiryDate) errors.push("Expiry date is required");

  if (errors.length) return errorResponse(res, "Validation failed", 422, errors);
  next();
};

module.exports = {
  validateRegisterInit,
  validateRegisterOtp,
  validateLogin,
  validateLoginOtp,
  validateIdentifier,
  validateResetPasswordWithOtp,
  validateCoupon,
};
