import { env } from "../config/env.js";

export const authCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production" || env.COOKIE_SAME_SITE === "none",
  sameSite: env.COOKIE_SAME_SITE,
  path: "/",
};

export const setAuthCookie = (res, token) => {
  const decoded = JSON.parse(
    Buffer.from(token.split(".")[1], "base64url").toString(),
  );

  const maxAge = Math.max(0, decoded.exp * 1000 - Date.now());

  res.cookie(env.COOKIE_NAME, token, {
    ...authCookieOptions,
    maxAge,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.COOKIE_NAME, authCookieOptions);
};
