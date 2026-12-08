const crypto = require("crypto");

/**
 * Generate a cryptographically secure 4-digit OTP
 * @returns {string} 4-digit OTP
 */
const generateOtp = () => {
  return crypto.randomInt(1000, 9999).toString();
};

module.exports = { generateOtp };
