const twilio = require("twilio");

const hasTwilioConfig = () =>
  !!(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  );

let client = null;
if (hasTwilioConfig()) {
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

/**
 * Send an OTP SMS to a 10-digit Indian mobile number (no country code).
 *
 * If Twilio isn't configured (no TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN /
 * TWILIO_PHONE_NUMBER in .env), the OTP is logged to the server console
 * instead so the registration/forgot-password flow stays testable without
 * a live SMS provider. In that case this still returns true so the flow
 * isn't blocked during local development.
 *
 * If Twilio IS configured but the send genuinely fails (bad number,
 * account issue, etc.), this returns false so the caller can surface a
 * real error instead of silently pretending the OTP went out.
 */
const sendOtpSms = async (phone, otp, name = "Super Admin") => {
  const message = `Hi ${name}, your Kanchira Super Admin verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`;

  if (!client) {
    console.log(
      `[SMS DEV FALLBACK — Twilio not configured] To: +91${phone} | ${message}`,
    );
    return true;
  }

  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${phone}`,
    });
    return true;
  } catch (error) {
    console.error("[smsService] Failed to send OTP SMS:", error.message);
    return false;
  }
};

module.exports = { sendOtpSms };
