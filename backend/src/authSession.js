export const CUSTOMER_SESSION_COOKIE = "arzovia_customer_session";
export const ADMIN_SESSION_COOKIE = "arzovia_admin_session";
export const CSRF_COOKIE = "arzovia_csrf";
export const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
export const SESSION_DURATION_MS = SESSION_DURATION_SECONDS * 1000;

export function getCookieOptions(maxAge) {
  const sameSite = String(process.env.COOKIE_SAME_SITE
    || (process.env.NODE_ENV === "production" ? "none" : "lax")).toLowerCase();
  const secure = process.env.NODE_ENV === "production"
    || String(process.env.COOKIE_SECURE || "").toLowerCase() === "true"
    || sameSite === "none";
  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/api",
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
    ...(maxAge === undefined ? {} : { maxAge })
  };
}

export function getCsrfCookieOptions() {
  return { ...getCookieOptions(), httpOnly: true };
}

export function setSessionCookie(res, user, token) {
  const name = user.role === "admin" ? ADMIN_SESSION_COOKIE : CUSTOMER_SESSION_COOKIE;
  res.cookie(name, token, getCookieOptions(SESSION_DURATION_MS));
}

export function clearSessionCookies(res) {
  for (const name of [ADMIN_SESSION_COOKIE, CUSTOMER_SESSION_COOKIE]) {
    const { maxAge: _maxAge, ...options } = getCookieOptions();
    res.clearCookie(name, options);
  }
}
