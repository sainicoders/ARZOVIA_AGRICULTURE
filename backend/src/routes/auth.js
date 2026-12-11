import { Router } from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { User, CustomerSession } from "../models.js";
import { protect, protectAllowPasswordChange, customerOnly, adminOnly } from "../middleware.js";
import {
  clearSessionCookies, CSRF_COOKIE, getCsrfCookieOptions,
  SESSION_DURATION_MS, SESSION_DURATION_SECONDS, setSessionCookie
} from "../authSession.js";
import { isMailConfigured, sendMail } from "../mailer.js";
import { isValidEmail, normalizeMobile } from "../services/customerAuth.js";
import { authenticateLogin, INVALID_LOGIN_MESSAGE } from "../services/loginService.js";

const r = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again later." }
});
const customerAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again later." }
});

function tokenFor(user, sessionId) {
  return jwt.sign({
    id: user.id,
    role: user.role,
    mustChangePassword: Boolean(user.mustChangePassword),
    ...(sessionId ? { sid: sessionId } : {})
  }, process.env.JWT_SECRET, { expiresIn: SESSION_DURATION_SECONDS });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    companyName: user.companyName || "",
    address: user.address || "",
    role: user.role,
    mustChangePassword: Boolean(user.mustChangePassword)
  };
}

function passwordHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

function readCookie(req, name) {
  const entry = String(req.headers.cookie || "").split(";")
    .map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!entry) return "";
  try { return decodeURIComponent(entry.slice(name.length + 1)); } catch { return ""; }
}

async function issueCustomerSession(user, res) {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await CustomerSession.create({ user: user._id, tokenId: sessionId, expiresAt });
  clearSessionCookies(res);
  setSessionCookie(res, user, tokenFor(user, sessionId));
}

async function registerCustomer(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = normalizeMobile(req.body.phone);
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword || "");
    const companyName = String(req.body.companyName || "").trim();
    const address = String(req.body.address || "").trim();

    if (name.length < 2 || name.length > 120 || !isValidEmail(email) || !phone
      || password.length < 8 || password.length > 128 || password !== confirmPassword) {
      return res.status(400).json({
        message: "Enter a valid full name, email and mobile number; use a password of 8–128 characters and confirm it."
      });
    }
    if (companyName.length > 150 || address.length > 300) {
      return res.status(400).json({ message: "Company name or address exceeds the allowed length." });
    }
    if (await User.findOne({ $or: [{ email }, { phoneNormalized: phone }] })) {
      return res.status(409).json({ message: "Email or mobile number is already registered. Please login." });
    }

    const user = await User.create({
      name, email, phone, phoneNormalized: phone, companyName, address,
      password: await bcrypt.hash(password, 12),
      role: "buyer"
    });
    await issueCustomerSession(user, res);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email or mobile number is already registered. Please login." });
    return next(error);
  }
}

r.get("/csrf", (req, res) => {
  const token = readCookie(req, CSRF_COOKIE) || randomBytes(32).toString("hex");
  if (!readCookie(req, CSRF_COOKIE)) res.cookie(CSRF_COOKIE, token, getCsrfCookieOptions());
  res.json({ csrfToken: token });
});

r.post("/register", customerAuthLimiter, registerCustomer);
r.post("/customer/register", customerAuthLimiter, registerCustomer);

r.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const identifier = req.body.identifier || req.body.email || "";
    const user = await authenticateLogin(identifier, req.body.password);
    if (!user) return res.status(401).json({ message: INVALID_LOGIN_MESSAGE });

    if (user.role === "buyer") {
      await issueCustomerSession(user, res);
    } else {
      clearSessionCookies(res);
      setSessionCookie(res, user, tokenFor(user));
    }
    return res.json({ user: publicUser(user) });
  } catch (error) { return next(error); }
});

r.post("/customer/login", loginLimiter, async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || "").trim();
    const user = isValidEmail(identifier.toLowerCase())
      ? await User.findOne({ email: identifier.toLowerCase(), role: "buyer" })
      : await User.findOne({ phoneNormalized: normalizeMobile(identifier), role: "buyer" });
    if (!user || !await bcrypt.compare(String(req.body.password || ""), user.password)) {
      return res.status(401).json({ message: "Invalid email/mobile number or password" });
    }
    await issueCustomerSession(user, res);
    return res.json({ user: publicUser(user) });
  } catch (error) { return next(error); }
});

r.post("/customer/forgot-password", customerAuthLimiter, async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!isValidEmail(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (!isMailConfigured()) {
      return res.status(503).json({ message: "Password reset is temporarily unavailable because email delivery is not configured." });
    }

    const user = await User.findOne({ email, role: "buyer" });
    if (user) {
      const resetToken = randomBytes(32).toString("hex");
      user.resetTokenHash = passwordHash(resetToken);
      user.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
        .split(",").map((value) => value.trim()).filter(Boolean);
      const requestOrigin = req.get("origin");
      const clientOrigin = allowedOrigins.includes(requestOrigin) ? requestOrigin : allowedOrigins[0];
      const resetUrl = `${clientOrigin}/customer/reset-password?token=${encodeURIComponent(resetToken)}`;
      try {
        await sendMail({
          to: user.email,
          subject: "Reset your Arzovia Agriculture customer password",
          text: `Hello ${user.name},\n\nUse this link within one hour to reset your password:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`
        });
      } catch (error) {
        user.resetTokenHash = undefined;
        user.resetTokenExpiresAt = undefined;
        await user.save();
        console.error("[auth:password-reset-email] delivery failed", { name: error.name, code: error.code });
        return res.status(503).json({ message: "Password reset email could not be sent. Please try again later." });
      }
    }
    return res.json({ message: "If an account exists for that email, password reset instructions have been sent." });
  } catch (error) { return next(error); }
});

r.post("/customer/reset-password", customerAuthLimiter, async (req, res, next) => {
  try {
    const token = String(req.body.token || "");
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword || "");
    if (!/^[a-f0-9]{64}$/i.test(token) || password.length < 8 || password.length > 128 || password !== confirmPassword) {
      return res.status(400).json({ message: "Enter a valid reset link and matching password of 8–128 characters." });
    }

    const user = await User.findOne({
      role: "buyer",
      resetTokenHash: passwordHash(token),
      resetTokenExpiresAt: { $gt: new Date() }
    });
    if (!user) return res.status(400).json({ message: "This password reset link is invalid or has expired." });

    user.password = await bcrypt.hash(password, 12);
    user.resetTokenHash = undefined;
    user.resetTokenExpiresAt = undefined;
    await user.save();
    await CustomerSession.deleteMany({ user: user._id });
    clearSessionCookies(res);
    return res.json({ message: "Password reset successfully. Please login with your new password." });
  } catch (error) { return next(error); }
});

r.post("/logout", protect, async (req, res, next) => {
  try {
    if (req.user.role === "buyer" && req.user.sid) {
      await CustomerSession.deleteOne({ tokenId: req.user.sid, user: req.user.id });
    }
    clearSessionCookies(res);
    return res.json({ message: "Logged out successfully." });
  } catch (error) { return next(error); }
});

r.post("/change-password", protectAllowPasswordChange, adminOnly, async (req, res, next) => {
  try {
    const password = String(req.body.password || "");
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "New password must be 8–128 characters." });
    }
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.password = await bcrypt.hash(password, 12);
    user.mustChangePassword = false;
    await user.save();
    setSessionCookie(res, user, tokenFor(user));
    return res.json({ message: "Password updated successfully", user: publicUser(user) });
  } catch (error) { return next(error); }
});

r.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(publicUser(user));
  } catch (error) { return next(error); }
});

r.get("/customer/me", protect, customerOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Customer account not found" });
    return res.json(publicUser(user));
  } catch (error) { return next(error); }
});

export default r;
