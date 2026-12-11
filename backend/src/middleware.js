
import jwt from "jsonwebtoken";
import { CustomerSession } from "./models.js";
import { ADMIN_SESSION_COOKIE, CUSTOMER_SESSION_COOKIE } from "./authSession.js";

function cookieValue(req, name) {
  const cookies = String(req.headers.cookie || "").split(";");
  const entry = cookies.find((part) => part.trim().startsWith(`${name}=`));
  if (!entry) return null;
  try { return decodeURIComponent(entry.trim().slice(name.length + 1)); } catch { return null; }
}

export function extractToken(req) {
  const authHeader = String(req.headers.authorization || "");
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (match) return match[1].trim();
  return cookieValue(req, ADMIN_SESSION_COOKIE) || cookieValue(req, CUSTOMER_SESSION_COOKIE);
}

async function authenticate(req, res, next, allowPasswordChange = false) {
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "JWT_SECRET is not configured"
    });
  }

  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      message: "Login required"
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }

  if (req.user.role === "buyer") {
    if (!req.user.sid) {
      return res.status(401).json({ message: "Invalid or expired customer session" });
    }
    const session = await CustomerSession.findOne({
      tokenId: req.user.sid,
      user: req.user.id,
      expiresAt: { $gt: new Date() }
    });
    if (!session) return res.status(401).json({ message: "Invalid or expired customer session" });
  }

  if (req.user.mustChangePassword && !allowPasswordChange) {
    return res.status(403).json({
      message: "Please change your temporary password before continuing"
    });
  }

  return next();
}

export function protect(req, res, next) {
  return authenticate(req, res, next, false).catch(next);
}

export function protectAllowPasswordChange(req, res, next) {
  return authenticate(req, res, next, true).catch(next);
}

export function customerOnly(req, res, next) {
  if (req.user?.role !== "buyer") {
    return res.status(403).json({ message: "Customer access required" });
  }
  next();
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required"
    });
  }

  next();
}

export function csrfProtection(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const origin = req.get("origin");
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",").map((value) => value.trim()).filter(Boolean);
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Request origin is not allowed" });
  }

  if (origin || req.headers.cookie) {
    const cookieToken = cookieValue(req, "arzovia_csrf");
    const headerToken = String(req.get("x-csrf-token") || "");
    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      return res.status(403).json({ message: "CSRF token missing or invalid" });
    }
  }

  return next();
}
