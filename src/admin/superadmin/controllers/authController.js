const authService = require("../services/superAdminAuthService");
const { successResponse, errorResponse } = require("../utils/responseHelper");

/**
 * POST /superadmin/auth/register
 * STEP 1 — collect name/email/phone/password, send an OTP to the phone.
 * No account is created yet.
 */
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const data = await authService.initiateRegistration({ name, email, phone, password });
    return successResponse(res, "OTP sent to your mobile number", data, 200);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/register/verify-otp
 * STEP 2 — verify the OTP texted to the phone, then create the account.
 */
exports.verifyRegisterOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const data = await authService.verifyRegistrationOtp({ phone, otp });
    return successResponse(res, data.message, { superAdmin: data.superAdmin }, 201);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/login
 * Verify username + password, then return access + refresh tokens
 * immediately (no OTP step) so the Super Admin lands in the dashboard.
 */
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const data = await authService.loginSuperAdmin({ username, password });
    return successResponse(res, data.message, data, 200);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/login/verify-otp
 * STEP 2 — verify the 4-digit OTP, then return access + refresh tokens.
 * Only after this call succeeds can the Super Admin reach the dashboard.
 */
exports.verifyLoginOtp = async (req, res) => {
  try {
    const { loginOtpToken, otp } = req.body;
    const data = await authService.verifyLoginOtp({ loginOtpToken, otp });
    return successResponse(res, "Login successful", data);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/refresh-token
 * Rotate access token using a valid refresh token
 */
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const data = await authService.refreshAccessToken(refreshToken);
    return successResponse(res, "Token refreshed successfully", data);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/forgot-password
 * STEP 1 — accepts { identifier } (email or 10-digit mobile number),
 * sends an OTP to the account's registered mobile number.
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { identifier } = req.body;
    const data = await authService.forgotPasswordByIdentifier(identifier);
    return successResponse(res, data.message);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/reset-password
 * STEP 2 — accepts { identifier, otp, newPassword, confirmPassword },
 * verifies the OTP, resets the password, and auto-logs the Super Admin
 * in (returns access + refresh tokens) so they land straight back in the
 * dashboard.
 */
exports.resetPassword = async (req, res) => {
  try {
    const { identifier, otp, newPassword } = req.body;
    const data = await authService.resetPasswordWithOtp({ identifier, otp, newPassword });
    return successResponse(res, data.message, {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      superAdmin: data.superAdmin,
    });
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * POST /superadmin/auth/logout
 * Invalidate refresh token (requires authentication)
 */
exports.logout = async (req, res) => {
  try {
    const data = await authService.logoutSuperAdmin(req.superAdmin._id);
    return successResponse(res, data.message);
  } catch (err) {
    return errorResponse(res, err.message, err.status || 500);
  }
};

/**
 * GET /superadmin/auth/me
 * Get current logged-in super admin profile
 */
exports.getProfile = async (req, res) => {
  return successResponse(res, "Profile fetched successfully", {
    id: req.superAdmin._id,
    name: req.superAdmin.name,
    username: req.superAdmin.username,
    email: req.superAdmin.email,
    phone: req.superAdmin.phone,
    role: req.superAdmin.role,
    createdAt: req.superAdmin.createdAt,
  });
};
