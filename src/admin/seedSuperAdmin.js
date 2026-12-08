/**
 * ONE-TIME SCRIPT — creates or fixes a Super Admin account.
 *
 * Why you need this:
 * The SuperAdmin model now requires a `username` field. If your account
 * was created before that change, it has no username saved — so logging
 * in with a username can never find it, and the dashboard never opens.
 * This script sets/repairs the username + password on your account (or
 * creates a brand new one if none exists yet), using the model's own
 * password-hashing logic — never inserts a plaintext password.
 *
 * HOW TO RUN (from the Backend/ folder):
 *   node seedSuperAdmin.js
 *
 * Edit the values below first if you want different details.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./db");
const SuperAdmin = require("./superadmin/models/SuperAdmin");

// ── Edit these if needed ──────────────────────────────────────────
const TARGET = {
  name: "Venkata Vasanth Kumar",
  username: "venkatavasanthkumarp",
  password: "Vasanth@123",
  // Only used if NO Super Admin account exists yet (a brand new account
  // needs a unique email + 10-digit mobile number). Change these if
  // they clash with anything already in your database.
  email: "venkatavasanthkumarp@gmail.com",
  phone: "9999999999",
};
// ────────────────────────────────────────────────────────────────

const run = async () => {
  await connectDB();

  // Prefer fixing an existing account (there's usually just one) so we
  // don't end up with duplicate Super Admins floating around.
  let superAdmin = await SuperAdmin.findOne({ username: TARGET.username });

  if (!superAdmin) {
    // Fall back to any existing Super Admin account (e.g. the old
    // superadmin@gmail.com one created before `username` existed).
    superAdmin = await SuperAdmin.findOne({});
  }

  if (superAdmin) {
    console.log(`Found existing Super Admin: ${superAdmin.email} — updating username & password...`);
    superAdmin.username = TARGET.username;
    superAdmin.password = TARGET.password; // pre-save hook hashes this
    superAdmin.isActive = true;
    await superAdmin.save();
    console.log("✅ Updated. You can now log in with:");
  } else {
    console.log("No Super Admin account found — creating a new one...");
    superAdmin = new SuperAdmin(TARGET);
    await superAdmin.save();
    console.log("✅ Created. You can now log in with:");
  }

  console.log(`   Username: ${superAdmin.username}`);
  console.log(`   Password: ${TARGET.password}`);
  console.log(`   Email:    ${superAdmin.email}`);
  console.log(`   Phone:    ${superAdmin.phone}  (the OTP after login goes here)`);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Seed script failed:", err.message);
  process.exit(1);
});
