import jwt from "jsonwebtoken";

import Admin from "../models/admin.js";
import { env } from "../config/env.js";
import { clearAuthCookie } from "../utils/authCookie.js";

export const requireAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.[env.COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "mennah-portfolio",
      audience: "mennah-portfolio-admin",
    });

    if (decoded.role !== "admin" || !decoded.sub) {
      clearAuthCookie(res);

      return res.status(401).json({
        success: false,
        message: "Invalid session",
      });
    }

    const admin = await Admin.findById(decoded.sub).select(
      "_id email isActive sessionVersion",
    );

    if (!admin || !admin.isActive) {
      clearAuthCookie(res);

      return res.status(401).json({
        success: false,
        message: "Admin account is inactive",
      });
    }

    if ((decoded.sv ?? 0) !== (admin.sessionVersion ?? 0)) {
      clearAuthCookie(res);
      return res.status(401).json({success:false,message:"Session expired"});
    }
    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
    };

    next();
  } catch (error) {
    clearAuthCookie(res);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
};
