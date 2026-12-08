const SuperAdmin = require("../models/SuperAdmin");
const OtpVerification = require("../models/OtpVerification");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateLoginOtpToken,
  verifyLoginOtpToken,
} = require("../utils/jwtUtils");
const { generateOtp } = require("../utils/otpUtils");
const { sendOtpSms } = require("./smsService");

const isEmailFormat = (value) => /^\S+@\S+\.\S+$/.test(value || "");

const maskPhone = (phone) => `${"*".repeat(6)}${String(phone).slice(-4)}`;

const findSuperAdminByIdentifier = (identifier) => {
  const query = isEmailFormat(identifier)
    ? { email: identifier.toLowerCase().trim() }
    : { phone: String(identifier).trim() };
  return SuperAdmin.findOne(query);
};

// Login identifies the account by username (falls back to email/phone too,
// so existing integrations that still send an email keep working).
const findSuperAdminByLoginIdentifier = (identifier) => {
  const raw = String(identifier || "").trim();
  if (isEmailFormat(raw)) return SuperAdmin.findOne({ email: raw.toLowerCase() });
  if (PHONE_FORMAT.test(raw)) return SuperAdmin.findOne({ phone: raw });
  return SuperAdmin.findOne({ username: raw.toLowerCase() });
};

const PHONE_FORMAT = /^[6-9]\d{9}$/;

const publicSuperAdmin = (superAdmin) => ({
  id: superAdmin._id,
  name: superAdmin.name,
  username: superAdmin.username,
  email: superAdmin.email,
  phone: superAdmin.phone,
  role: superAdmin.role,
});

/**
 * STEP 1 of registration — collect name/email/phone/password, generate an
 * OTP, and text it to the phone number. No SuperAdmin account is created
 * yet — the pending signup details are held on the OTP record itself
 * (5 minute TTL) until the OTP is verified in step 2.
 */
const initiateRegistration = async ({ name, username, email, phone, password }) => {
  const cleanUsername = String(username || "").toLowerCase().trim();
  const existing = await SuperAdmin.findOne({
    $or: [{ email: String(email).toLowerCase().trim() }, { phone }, { username: cleanUsername }],
  });
  if (existing) {
    throw { status: 409, message: "A Super Admin with this email, username, or mobile number already exists" };
  }

  // Clear any previous pending registration for this phone number
  await OtpVerification.deleteMany({ phone, purpose: "register" });

  const otp = generateOtp();
  await OtpVerification.create({
    phone,
    email: String(email).toLowerCase().trim(),
    purpose: "register",
    otp,
    payload: { name, username: cleanUsername, email, phone, password },
  });

  const sent = await sendOtpSms(phone, otp, name);
  if (!sent) {
    throw { status: 500, message: "Failed to send OTP. Please check the mobile number and try again." };
  }

  return { message: `OTP sent to +91 ${maskPhone(phone)}`, phone };
};

/**
 * STEP 2 of registration — verify the OTP texted to the phone, then
 * actually create the SuperAdmin account from the pending payload.
 */
const verifyRegistrationOtp = async ({ phone, otp }) => {
  const record = await OtpVerification.findOne({ phone, purpose: "register" });
  if (!record) {
    throw { status: 400, message: "OTP expired or not found. Please register again." };
  }

  if (record.attempts >= 5) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw { status: 429, message: "Too many failed attempts. Please register again." };
  }

  if (record.otp !== otp) {
    record.attempts += 1;
    await record.save();
    throw { status: 400, message: `Invalid OTP. ${5 - record.attempts} attempt(s) remaining.` };
  }

  const { name, username, email, password } = record.payload || {};
  if (!name || !username || !email || !password) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw { status: 400, message: "Registration session expired. Please register again." };
  }

  // Password hashing handled by the pre-save hook on the model
  const superAdmin = new SuperAdmin({ name, username, email, phone, password });
  await superAdmin.save();
  await OtpVerification.deleteOne({ _id: record._id });

  return { message: "Registered successfully. Please log in.", superAdmin: publicSuperAdmin(superAdmin) };
};

/**
 * Login — verify username (or email/phone) + password and, on success,
 * issue access + refresh tokens directly. No OTP step; the Super Admin
 * lands straight in the dashboard after entering correct credentials.
 */
const loginSuperAdmin = async ({ username, password }) => {
  const superAdmin = await findSuperAdminByLoginIdentifier(username);
  if (!superAdmin || !superAdmin.isActive) {
    throw { status: 401, message: "Invalid username or password" };
  }

  const isPasswordValid = await superAdmin.comparePassword(password);
  if (!isPasswordValid) {
    throw { status: 401, message: "Invalid username or password" };
  }

  const accessToken = generateAccessToken(superAdmin);
  const refreshToken = generateRefreshToken(superAdmin);

  superAdmin.refreshToken = refreshToken;
  await superAdmin.save({ validateBeforeSave: false });

  return {
    message: "Login successful",
    accessToken,
    refreshToken,
    superAdmin: publicSuperAdmin(superAdmin),
  };
};

/**
 * Login STEP 2 — verify the 4-digit OTP texted after the password check,
 * then issue access + refresh tokens so the Super Admin lands in the
 * dashboard.
 */
const verifyLoginOtp = async ({ loginOtpToken, otp }) => {
  let decoded;
  try {
    decoded = verifyLoginOtpToken(loginOtpToken);
  } catch {
    throw { status: 401, message: "Login session expired. Please log in again." };
  }

  const superAdmin = await SuperAdmin.findById(decoded.id);
  if (!superAdmin || !superAdmin.isActive) {
    throw { status: 401, message: "Login session expired. Please log in again." };
  }

  const record = await OtpVerification.findOne({ phone: superAdmin.phone, purpose: "login" });
  if (!record) {
    throw { status: 400, message: "OTP expired or not found. Please log in again." };
  }

  if (record.attempts >= 5) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw { status: 429, message: "Too many failed attempts. Please log in again." };
  }

  if (record.otp !== otp) {
    record.attempts += 1;
    await record.save();
    throw { status: 400, message: `Invalid OTP. ${5 - record.attempts} attempt(s) remaining.` };
  }

  await OtpVerification.deleteOne({ _id: record._id });

  const accessToken = generateAccessToken(superAdmin);
  const refreshToken = generateRefreshToken(superAdmin);

  superAdmin.refreshToken = refreshToken;
  await superAdmin.save({ validateBeforeSave: false });

  return { accessToken, refreshToken, superAdmin: publicSuperAdmin(superAdmin) };
};

/**
 * Refresh access token using a valid refresh token
 */
const refreshAccessToken = async (token) => {
  if (!token) throw { status: 401, message: "Refresh token is required" };

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw { status: 403, message: "Invalid or expired refresh token" };
  }

  const superAdmin = await SuperAdmin.findById(decoded.id);
  if (!superAdmin || superAdmin.refreshToken !== token) {
    throw { status: 403, message: "Refresh token mismatch or revoked" };
  }

  const newAccessToken = generateAccessToken(superAdmin);
  const newRefreshToken = generateRefreshToken(superAdmin);

  superAdmin.refreshToken = newRefreshToken;
  await superAdmin.save({ validateBeforeSave: false });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Forgot password STEP 1 — accepts an email OR a mobile number, finds the
 * matching Super Admin, and always texts the OTP to their *registered*
 * phone (so even if they typed their email, the OTP still goes to SMS).
 */
const forgotPasswordByIdentifier = async (identifier) => {
  const superAdmin = await findSuperAdminByIdentifier(identifier);
  if (!superAdmin) {
    throw { status: 404, message: "No Super Admin account found with that email or mobile number" };
  }

  await OtpVerification.deleteMany({ phone: superAdmin.phone, purpose: "reset" });

  const otp = generateOtp();
  await OtpVerification.create({
    phone: superAdmin.phone,
    email: superAdmin.email,
    purpose: "reset",
    otp,
  });

  const sent = await sendOtpSms(superAdmin.phone, otp, superAdmin.name);
  if (!sent) {
    throw { status: 500, message: "Failed to send OTP. Please try again." };
  }

  return { message: `OTP sent to your registered mobile number ending in ${superAdmin.phone.slice(-4)}` };
};

/**
 * Forgot password STEP 2 — verify the OTP and set a new password in one
 * call, then immediately log the Super Admin in (return fresh tokens) so
 * they land straight back in the dashboard instead of a second login form.
 */
const resetPasswordWithOtp = async ({ identifier, otp, newPassword }) => {
  const superAdmin = await findSuperAdminByIdentifier(identifier);
  if (!superAdmin) {
    throw { status: 404, message: "No Super Admin account found with that email or mobile number" };
  }

  const record = await OtpVerification.findOne({ phone: superAdmin.phone, purpose: "reset" });
  if (!record) {
    throw { status: 400, message: "OTP expired or not found. Please request a new one." };
  }

  if (record.attempts >= 5) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw { status: 429, message: "Too many failed attempts. Please request a new OTP." };
  }

  if (record.otp !== otp) {
    record.attempts += 1;
    await record.save();
    throw { status: 400, message: `Invalid OTP. ${5 - record.attempts} attempt(s) remaining.` };
  }

  superAdmin.password = newPassword; // pre-save hook hashes it
  const accessToken = generateAccessToken(superAdmin);
  const refreshToken = generateRefreshToken(superAdmin);
  superAdmin.refreshToken = refreshToken;
  await superAdmin.save();

  await OtpVerification.deleteOne({ _id: record._id });

  return {
    message: "Password reset successful. You're now logged in.",
    accessToken,
    refreshToken,
    superAdmin: publicSuperAdmin(superAdmin),
  };
};

/**
 * Logout — invalidate refresh token
 */
const logoutSuperAdmin = async (superAdminId) => {
  await SuperAdmin.findByIdAndUpdate(superAdminId, { refreshToken: null });
  return { message: "Logged out successfully" };
};

module.exports = {
  initiateRegistration,
  verifyRegistrationOtp,
  loginSuperAdmin,
  verifyLoginOtp,
  refreshAccessToken,
  forgotPasswordByIdentifier,
  resetPasswordWithOtp,
  logoutSuperAdmin,
  publicSuperAdmin,
};
