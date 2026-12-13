import bcrypt from "bcrypt";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

async function seedAdmin() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env");
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot seed admin: MongoDB connection failed.");
    process.exit(1);
  }

  const email = env.ADMIN_EMAIL.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = "ADMIN";
    existing.accountStatus = "ACTIVE";
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`[Seed] Updated existing ADMIN account: ${email}`);
  } else {
    await User.create({
      name: "Throwback Admin",
      email,
      passwordHash,
      role: "ADMIN",
      accountStatus: "ACTIVE",
    });
    console.log(`[Seed] Created ADMIN account: ${email}`);
  }

  process.exit(0);
}

seedAdmin();
