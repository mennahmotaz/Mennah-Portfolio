import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  CLIENT_URL: z.string().url().default("http://localhost:5173"),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(64),

  JWT_EXPIRES_IN: z.string().default("1d"),

  COOKIE_NAME: z.string().default("menna_admin_session"),

  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Environment validation failed:");
  console.error(result.error.issues);
  process.exit(1);
}

export const env = result.data;
