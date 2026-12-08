const jwt = require("jsonwebtoken");

const ACCESS_TOKEN_EXPIRY = "1d";
const REFRESH_TOKEN_EXPIRY = "7d";
const LOGIN_OTP_TOKEN_EXPIRY = "10m";

/**
 * Generate a short-lived access token for a SuperAdmin
 * @param {Object} superAdmin - SuperAdmin document
 * @returns {string} signed JWT
 */
const generateAccessToken = (superAdmin) => {
  return jwt.sign(
    {
      id: superAdmin._id,
      email: superAdmin.email,
      role: superAdmin.role, // 'superadmin'
    },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
};

/**
 * Generate a long-lived refresh token
 * @param {Object} superAdmin - SuperAdmin document
 * @returns {string} signed JWT
 */
const generateRefreshToken = (superAdmin) => {
  return jwt.sign(
    { id: superAdmin._id, role: superAdmin.role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );
};

/**
 * Verify an access token
 * @param {string} token
 * @returns {Object} decoded payload
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Verify a refresh token
 * @param {string} token
 * @returns {Object} decoded payload
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

/**
 * Short-lived token issued right after username/password are verified.
 * It proves "this caller already passed the password check" so the
 * OTP-verification step doesn't need the password again — but it does
 * NOT grant dashboard access on its own.
 * @param {Object} superAdmin - SuperAdmin document
 * @returns {string} signed JWT (10 minute expiry)
 */
const generateLoginOtpToken = (superAdmin) => {
  return jwt.sign(
    { id: superAdmin._id, phone: superAdmin.phone, purpose: "login-otp" },
    process.env.JWT_SECRET,
    { expiresIn: LOGIN_OTP_TOKEN_EXPIRY }
  );
};

/**
 * Verify a pending-login token
 * @param {string} token
 * @returns {Object} decoded payload
 */
const verifyLoginOtpToken = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.purpose !== "login-otp") {
    throw new Error("Invalid token purpose");
  }
  return decoded;
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateLoginOtpToken,
  verifyLoginOtpToken,
};
