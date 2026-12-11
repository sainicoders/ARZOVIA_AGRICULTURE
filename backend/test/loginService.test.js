import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import { User } from "../src/models.js";
import { authenticateLogin, INVALID_LOGIN_MESSAGE } from "../src/services/loginService.js";

test("common login resolves admin accounts by email without trusting a client role", async (t) => {
  const originalFindOne = User.findOne;
  const password = "administrator-password";
  const admin = {
    role: "admin",
    password: await bcrypt.hash(password, 4)
  };
  let query;
  User.findOne = async (value) => {
    query = value;
    return admin;
  };
  t.after(() => { User.findOne = originalFindOne; });

  const result = await authenticateLogin("ADMIN@EXAMPLE.TEST", password);

  assert.equal(result, admin);
  assert.deepEqual(query, { email: "admin@example.test" });
});

test("common login resolves customer accounts by normalized mobile number", async (t) => {
  const originalFindOne = User.findOne;
  const password = "customer-password";
  const buyer = {
    role: "buyer",
    password: await bcrypt.hash(password, 4)
  };
  let query;
  User.findOne = async (value) => {
    query = value;
    return buyer;
  };
  t.after(() => { User.findOne = originalFindOne; });

  const result = await authenticateLogin("+91 (98765) 43210", password);

  assert.equal(result, buyer);
  assert.deepEqual(query, { phoneNormalized: "9876543210" });
});

test("common login matches legacy administrator mobile numbers by normalization", async (t) => {
  const originals = {
    findOne: User.findOne,
    find: User.find,
    findById: User.findById
  };
  const password = "administrator-password";
  const admin = {
    _id: "admin-id",
    role: "admin",
    password: await bcrypt.hash(password, 4)
  };
  User.findOne = async () => null;
  User.find = () => ({
    select() { return this; },
    lean: async () => [{ _id: admin._id, phone: "+91 (98765) 43210" }]
  });
  User.findById = async () => admin;
  t.after(() => {
    User.findOne = originals.findOne;
    User.find = originals.find;
    User.findById = originals.findById;
  });

  assert.equal(await authenticateLogin("9876543210", password), admin);
});

test("common login rejects invalid credentials with one generic error message", async (t) => {
  const originalFindOne = User.findOne;
  User.findOne = async () => null;
  t.after(() => { User.findOne = originalFindOne; });

  assert.equal(await authenticateLogin("missing@example.test", "wrong-password"), null);
  assert.equal(INVALID_LOGIN_MESSAGE, "Invalid email/mobile number or password.");
});
