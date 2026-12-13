import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().trim().optional().default(""),
  CLIENT_URL: z.string().trim().default("http://localhost:5173"),
  JWT_SECRET: z.string().trim().default("dev-only-change-jwt-secret-in-production"),
  JWT_EXPIRES_IN: z.string().trim().default("7d"),
  GOOGLE_CLIENT_ID: z.string().trim().optional().default(""),
  SMTP_HOST: z.string().trim().optional().default(""),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().trim().optional().default(""),
  SMTP_PASS: z.string().trim().optional().default(""),
  EMAIL_FROM: z.string().trim().optional().default("noreply@throwbackfitness.local"),
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional().default(""),
  CLOUDINARY_API_KEY: z.string().trim().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().trim().optional().default(""),
  ADMIN_EMAIL: z.string().trim().optional().default(""),
  ADMIN_PASSWORD: z.string().trim().optional().default(""),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === "production",
};
