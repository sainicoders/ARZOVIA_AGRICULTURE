import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import bcrypt from "bcryptjs";
import authRoutes from "../src/routes/auth.js";
import { User, CustomerSession } from "../src/models.js";
import { INVALID_LOGIN_MESSAGE } from "../src/services/loginService.js";
import { SESSION_DURATION_MS } from "../src/authSession.js";

test("common auth endpoint selects role from stored users and preserves separate sessions", async (t) => {
  const originals = {
    findOne: User.findOne,
    find: User.find,
    findById: User.findById,
    create: User.create,
    createSession: CustomerSession.create,
    jwtSecret: process.env.JWT_SECRET
  };
  process.env.JWT_SECRET = "test-jwt-secret-that-is-long-enough-for-the-auth-route";

  const [adminPassword, buyerPassword] = await Promise.all([
    bcrypt.hash("admin-password", 4),
    bcrypt.hash("buyer-password", 4)
  ]);
  const admin = {
    _id: "admin-id", id: "admin-id", name: "Admin", email: "admin@example.test",
    password: adminPassword, role: "admin", mustChangePassword: false
  };
  const buyer = {
    _id: "buyer-id", id: "buyer-id", name: "Buyer", email: "buyer@example.test",
    phone: "9876543210", phoneNormalized: "9876543210",
    password: buyerPassword, role: "buyer", mustChangePassword: false
  };
  const sessions = [];
  let createdCustomer;
  User.findOne = async (query) => {
    if (query.email === admin.email && query.role === "buyer") return null;
    if (query.email === admin.email) return admin;
    if (query.email === buyer.email) return buyer;
    if (query.phoneNormalized === buyer.phoneNormalized) return buyer;
    return null;
  };
  User.find = () => ({ select() { return this; }, lean: async () => [] });
  User.findById = async () => null;
  User.create = async (value) => {
    createdCustomer = { ...value, _id: "new-buyer-id", id: "new-buyer-id" };
    return createdCustomer;
  };
  CustomerSession.create = async (session) => {
    sessions.push(session);
    return session;
  };

  const app = express();
  app.use(express.json());
  app.use("/auth", authRoutes);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    User.findOne = originals.findOne;
    User.find = originals.find;
    User.findById = originals.findById;
    User.create = originals.create;
    CustomerSession.create = originals.createSession;
    if (originals.jwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originals.jwtSecret;
  });

  const post = (path, body) => fetch(`http://127.0.0.1:${server.address().port}/auth${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });

  const adminResponse = await post("/login", {
    identifier: admin.email,
    password: "admin-password",
    role: "buyer"
  });
  assert.equal(adminResponse.status, 200);
  assert.equal((await adminResponse.json()).user.role, "admin");
  assert.match(adminResponse.headers.get("set-cookie"), /arzovia_admin_session=[^;]+; Max-Age=604800;/);

  const buyerResponse = await post("/login", {
    identifier: "+91 (98765) 43210",
    password: "buyer-password",
    role: "admin"
  });
  assert.equal(buyerResponse.status, 200);
  assert.equal((await buyerResponse.json()).user.role, "buyer");
  assert.match(buyerResponse.headers.get("set-cookie"), /arzovia_customer_session=[^;]+; Max-Age=604800;/);
  assert.ok(Math.abs(sessions[0].expiresAt.getTime() - Date.now() - SESSION_DURATION_MS) < 1000);

  const wrongPassword = await post("/login", {
    identifier: admin.email,
    password: "wrong-password"
  });
  assert.equal(wrongPassword.status, 401);
  assert.equal((await wrongPassword.json()).message, INVALID_LOGIN_MESSAGE);

  const adminOnCustomerEndpoint = await post("/customer/login", {
    identifier: admin.email,
    password: "admin-password"
  });
  assert.equal(adminOnCustomerEndpoint.status, 401);

  const registration = await post("/customer/register", {
    name: "New Buyer",
    email: "new-buyer@example.test",
    phone: "9876543211",
    password: "new-password",
    confirmPassword: "new-password",
    role: "admin"
  });
  assert.equal(registration.status, 201);
  assert.equal(createdCustomer.role, "buyer");
});
