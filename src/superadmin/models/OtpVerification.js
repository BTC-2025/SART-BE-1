const mongoose = require("mongoose");

/**
 * OtpVerification Schema
 * Stores OTPs for two Super Admin flows, distinguished by `purpose`:
 *   - "register": OTP sent to the phone number during sign-up. `payload`
 *      holds the pending account details (name, username, email, phone,
 *      password) until the OTP is verified — no SuperAdmin document is
 *      created before that point.
 *   - "reset": OTP sent to the phone number during forgot-password.
 *   - "login": OTP sent to the phone number after username/password are
 *      verified. The dashboard is only reachable once this OTP is
 *      confirmed correct.
 *
 * OTPs auto-expire via a TTL index (5 minutes).
 */
const otpVerificationSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: null,
  },
  purpose: {
    type: String,
    enum: ["register", "reset", "login"],
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  // Only used for purpose="register" — the account isn't created until
  // the OTP is verified, so we hold the pending signup data here.
  payload: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  attempts: {
    type: Number,
    default: 0,
    max: [5, "Maximum OTP attempts exceeded"],
  },
  // createdAt is used by the TTL index — document auto-deletes after 5 minutes
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300, // 300 seconds = 5 minutes (MongoDB TTL)
  },
});

// One active OTP per phone number per purpose
otpVerificationSchema.index({ phone: 1, purpose: 1 });

const OtpVerification = mongoose.model("OtpVerification", otpVerificationSchema);
module.exports = OtpVerification;
