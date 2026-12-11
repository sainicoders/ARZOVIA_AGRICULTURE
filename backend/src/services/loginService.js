import bcrypt from "bcryptjs";
import { User } from "../models.js";
import { isValidEmail, normalizeMobile } from "./customerAuth.js";

export const INVALID_LOGIN_MESSAGE = "Invalid email/mobile number or password.";

export async function authenticateLogin(identifier, password) {
  const value = String(identifier || "").trim();
  const email = value.toLowerCase();
  let user = null;

  if (isValidEmail(email)) {
    user = await User.findOne({ email });
  } else {
    const mobile = normalizeMobile(value);
    if (!mobile) return null;

    user = await User.findOne({ phoneNormalized: mobile });
    if (!user) {
      const adminPhones = await User.find({
        role: "admin",
        phone: { $type: "string", $ne: "" }
      }).select("_id phone").lean();
      const matchingAdmin = adminPhones.find((candidate) => normalizeMobile(candidate.phone) === mobile);
      if (matchingAdmin) user = await User.findById(matchingAdmin._id);
    }
  }

  if (!user || !["admin", "buyer"].includes(user.role)) return null;
  return await bcrypt.compare(String(password || ""), user.password) ? user : null;
}
