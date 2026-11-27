import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDatabase } from "../config/database.js";
import Admin from "../models/admin.js";

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }

  if (password.length < 12 || password.length > 128) {
    throw new Error("Admin password must be between 12 and 128 characters");
  }

  await connectDatabase();

  const existingAdmin = await Admin.exists({});

  if (existingAdmin) {
    throw new Error("An admin already exists. No account was created.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await Admin.create({
    email,
    passwordHash,
  });

  console.log("Admin account created successfully.");
  console.log(`Admin email: ${admin.email}`);
};

seedAdmin()
  .catch((error) => {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
