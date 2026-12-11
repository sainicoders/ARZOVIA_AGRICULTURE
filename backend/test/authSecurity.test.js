import assert from "node:assert/strict";
import test from "node:test";
import { adminOnly, csrfProtection, customerOnly } from "../src/middleware.js";
import { normalizeMobile, isValidEmail } from "../src/services/customerAuth.js";
import { getCookieOptions, SESSION_DURATION_MS, SESSION_DURATION_SECONDS } from "../src/authSession.js";

function csrfRequest({ origin, cookie, token }) {
  const headers = {
    ...(origin ? { origin } : {}),
    ...(cookie ? { cookie } : {}),
    ...(token ? { "x-csrf-token": token } : {})
  };
  return {
    method: "POST",
    headers,
    get(name) { return headers[name.toLowerCase()]; }
  };
}

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

test("customer mobile numbers normalize common Indian formats consistently", () => {
  assert.equal(normalizeMobile("+91 (98765) 43210"), "9876543210");
  assert.equal(normalizeMobile("098765-43210"), "9876543210");
  assert.equal(normalizeMobile("9876543210"), "9876543210");
  assert.equal(normalizeMobile("not a phone"), "");
  assert.equal(normalizeMobile("123456789"), "");
});

test("customer email validation rejects malformed and overlong addresses", () => {
  assert.equal(isValidEmail("buyer@example.test"), true);
  assert.equal(isValidEmail("buyer@invalid"), false);
  assert.equal(isValidEmail(`${"a".repeat(250)}@example.test`), false);
});

test("session cookie and JWT expiration constants are exactly seven days", () => {
  assert.equal(SESSION_DURATION_SECONDS, 7 * 24 * 60 * 60);
  assert.equal(getCookieOptions(SESSION_DURATION_MS).maxAge, 7 * 24 * 60 * 60 * 1000);
});

test("CSRF middleware rejects untrusted origins and missing double-submit tokens", (t) => {
  const originalOrigin = process.env.CLIENT_ORIGIN;
  process.env.CLIENT_ORIGIN = "https://shop.example.test";
  t.after(() => {
    if (originalOrigin === undefined) delete process.env.CLIENT_ORIGIN;
    else process.env.CLIENT_ORIGIN = originalOrigin;
  });

  const rejectedOrigin = response();
  csrfProtection(csrfRequest({ origin: "https://attacker.example", cookie: "arzovia_csrf=abc", token: "abc" }), rejectedOrigin, () => assert.fail());
  assert.equal(rejectedOrigin.statusCode, 403);

  const missingToken = response();
  csrfProtection(csrfRequest({ origin: "https://shop.example.test", cookie: "arzovia_csrf=abc" }), missingToken, () => assert.fail());
  assert.equal(missingToken.statusCode, 403);

  const accepted = response();
  let continued = false;
  csrfProtection(csrfRequest({ origin: "https://shop.example.test", cookie: "arzovia_csrf=abc", token: "abc" }), accepted, () => { continued = true; });
  assert.equal(continued, true);
});

test("admin and customer authorization middleware keeps roles separate", () => {
  const adminResponse = response();
  adminOnly({ user: { role: "buyer" } }, adminResponse, () => assert.fail());
  assert.equal(adminResponse.statusCode, 403);

  const customerResponse = response();
  customerOnly({ user: { role: "admin" } }, customerResponse, () => assert.fail());
  assert.equal(customerResponse.statusCode, 403);
});
