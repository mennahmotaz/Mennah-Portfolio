import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import Admin from "../models/admin.js";
import { env } from "../config/env.js";
import { setAuthCookie, clearAuthCookie } from "../utils/authCookie.js";

const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .transform((v) => v.toLowerCase()),
    password: z.string().min(1).max(128),
  })
  .strict();

export const login = async (req, res) => {
  res.set("Cache-Control", "no-store");

  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid login data",
      errors: validation.error.issues,
    });
  }

  const { email, password } = validation.data;

  const admin = await Admin.findOne({ email }).select("+passwordHash");

  if (!admin || !admin.isActive) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const passwordMatches = await bcrypt.compare(password, admin.passwordHash);

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  issueSession(res, admin);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    admin: {
      id: admin._id,
      email: admin.email,
    },
  });
};

export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const getCurrentAdmin = (req, res) => {
  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    admin: req.admin,
  });
};

function issueSession(res, admin) {
  const token = jwt.sign({ role: "admin", sv: admin.sessionVersion ?? 0 }, env.JWT_SECRET, {
    subject: admin._id.toString(),
    expiresIn: env.JWT_EXPIRES_IN,
    issuer: "mennah-portfolio",
    audience: "mennah-portfolio-admin",
    algorithm: "HS256",
  });

  setAuthCookie(res, token);
}

export async function changePassword(req, res) {
  const parsed = z.object({
    currentPassword:z.string().min(1).max(128),
    newPassword:z.string().min(12).refine(value=>Buffer.byteLength(value)<=72,"Maximum 72 UTF-8 bytes"),
  }).strict().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({message:"Use at least 12 characters and at most 72 UTF-8 bytes."});
  const {currentPassword,newPassword}=parsed.data;
  const admin=await Admin.findById(req.admin.id).select("+passwordHash");
  if (!admin?.isActive || !await bcrypt.compare(currentPassword,admin.passwordHash))
    return res.status(403).json({message:"Current password is incorrect."});
  if (await bcrypt.compare(newPassword,admin.passwordHash)) return res.status(400).json({message:"Choose a different new password."});
  const updated=await Admin.findOneAndUpdate({_id:admin.id,isActive:true,passwordHash:admin.passwordHash},
    {$set:{passwordHash:await bcrypt.hash(newPassword,12)},$inc:{sessionVersion:1}},{new:true});
  if (!updated) return res.status(409).json({message:"Account changed. Sign in again."});
  issueSession(res,updated);
  return res.set("Cache-Control","no-store").json({success:true});
}
