import bcrypt from "bcrypt";
import { Router } from "express";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { env } from "../config/env.js";
import { sendEmail } from "../config/mailer.js";
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAuthToken,
} from "../middleware/auth.middleware.js";
import { authRateLimiter, otpRateLimiter } from "../middleware/rateLimit.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { PasswordOtp } from "../models/PasswordOtp.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateNumericOtp, generateRandomToken, hashSecret } from "../utils/otpUtils.js";

const router = Router();
const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

const registerSchema = {
  body: z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  }),
};

const loginSchema = {
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1),
  }),
};

const googleSchema = {
  body: z.object({
    idToken: z.string().min(10),
  }),
};

const forgotSchema = {
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
  }),
};

const verifyOtpSchema = {
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    otp: z.string().trim().regex(/^\d{6}$/),
  }),
};

const resetPasswordSchema = {
  body: z.object({
    resetToken: z.string().min(20),
    password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  }),
};

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
    addresses: user.addresses,
    role: user.role,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
  };
}

router.post(
  "/register",
  authRateLimiter,
  validateRequest(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists", [], "EMAIL_EXISTS");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    // Security: Always assign USER role on public registration
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "USER",
      accountStatus: "ACTIVE",
    });

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.status(201).json(new ApiResponse(201, "Account registered successfully", sanitizeUser(user)));
  }),
);

router.post(
  "/login",
  authRateLimiter,
  validateRequest(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.passwordHash) {
      throw new ApiError(401, "Invalid email or password", [], "INVALID_CREDENTIALS");
    }

    if (user.accountStatus === "SUSPENDED") {
      throw new ApiError(403, "Account is suspended", [], "ACCOUNT_SUSPENDED");
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new ApiError(401, "Invalid email or password", [], "INVALID_CREDENTIALS");
    }

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.status(200).json(new ApiResponse(200, "Logged in successfully", sanitizeUser(user)));
  }),
);

router.post(
  "/google",
  authRateLimiter,
  validateRequest(googleSchema),
  asyncHandler(async (req, res) => {
    if (!googleClient || !env.GOOGLE_CLIENT_ID) {
      throw new ApiError(503, "Google OAuth is not configured on the server", [], "OAUTH_UNCONFIGURED");
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: req.body.idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
      throw new ApiError(401, "Google account email is not verified", [], "OAUTH_UNVERIFIED");
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        googleId: payload.sub,
        profileImage: payload.picture ? { url: payload.picture, publicId: "" } : undefined,
        role: "USER",
        accountStatus: "ACTIVE",
      });
    } else {
      if (user.accountStatus === "SUSPENDED") {
        throw new ApiError(403, "Account is suspended", [], "ACCOUNT_SUSPENDED");
      }
      if (!user.googleId) {
        user.googleId = payload.sub;
        await user.save();
      }
    }

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.status(200).json(new ApiResponse(200, "Authenticated with Google", sanitizeUser(user)));
  }),
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    clearAuthCookie(res);
    res.status(200).json(new ApiResponse(200, "Logged out successfully", null));
  }),
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.status(200).json(new ApiResponse(200, "Current user fetched", sanitizeUser(req.user)));
  }),
);

router.post(
  "/forgot-password",
  otpRateLimiter,
  validateRequest(forgotSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (user && user.accountStatus === "ACTIVE") {
      const otp = generateNumericOtp(6);
      const otpHash = hashSecret(otp);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await PasswordOtp.deleteMany({ userId: user._id, purpose: "PASSWORD_RESET" });
      await PasswordOtp.create({
        userId: user._id,
        purpose: "PASSWORD_RESET",
        otpHash,
        expiresAt,
      });

      await sendEmail({
        to: user.email,
        subject: "Throwback Fitness — Password Reset OTP",
        text: `Your password reset verification code is: ${otp}. It expires in 10 minutes.`,
      });
    }

    // Never reveal whether email exists
    res.status(200).json(
      new ApiResponse(200, "If an account exists for this email, an OTP has been sent.", null),
    );
  }),
);

router.post(
  "/verify-otp",
  otpRateLimiter,
  validateRequest(verifyOtpSchema),
  asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      throw new ApiError(400, "Invalid or expired OTP", [], "INVALID_OTP");
    }

    const record = await PasswordOtp.findOne({
      userId: user._id,
      purpose: "PASSWORD_RESET",
      usedAt: null,
    }).sort({ createdAt: -1 });

    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(400, "Invalid or expired OTP", [], "INVALID_OTP");
    }
    if (record.attempts >= 5) {
      throw new ApiError(429, "Maximum OTP attempts exceeded. Request a new code.", [], "OTP_LOCKED");
    }

    if (hashSecret(otp) !== record.otpHash) {
      record.attempts += 1;
      await record.save();
      throw new ApiError(400, "Invalid or expired OTP", [], "INVALID_OTP");
    }

    const resetToken = generateRandomToken();
    record.verifiedAt = new Date();
    record.resetTokenHash = hashSecret(resetToken);
    await record.save();

    res.status(200).json(new ApiResponse(200, "OTP verified", { resetToken }));
  }),
);

router.post(
  "/reset-password",
  authRateLimiter,
  validateRequest(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const { resetToken, password } = req.body;
    const resetTokenHash = hashSecret(resetToken);

    const record = await PasswordOtp.findOne({
      resetTokenHash,
      purpose: "PASSWORD_RESET",
      usedAt: null,
    });

    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(400, "Reset token is invalid or expired", [], "INVALID_RESET_TOKEN");
    }

    const user = await User.findById(record.userId);
    if (!user) {
      throw new ApiError(404, "User not found", [], "NOT_FOUND");
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();

    record.usedAt = new Date();
    await record.save();

    res.status(200).json(new ApiResponse(200, "Password updated successfully", null));
  }),
);

export default router;
