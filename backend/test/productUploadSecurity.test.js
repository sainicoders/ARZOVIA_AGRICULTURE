import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import { Writable } from "node:stream";
import test from "node:test";
import { getCloudinary } from "../src/config/cloudinary.js";
import { Product } from "../src/models.js";
import productRoutes from "../src/routes/products.js";

function setAdminSecret(t) {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-jwt-secret-with-at-least-32-characters";
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  return jwt.sign({ role: "admin", id: "admin-test" }, process.env.JWT_SECRET, { algorithm: "HS256" });
}

function startServer(t) {
  const app = express();
  app.use("/api/products", productRoutes);
  app.use((error, _req, res, _next) => {
    res.status(error.status || 500).json({ message: error.publicMessage || "Internal server error" });
  });
  const server = app.listen(0);
  const started = new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });
  return started.then(() => `http://127.0.0.1:${server.address().port}/api/products`);
}

function configureCloudinary(t) {
  const names = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET", "IMAGE_STORAGE_PROVIDER"];
  const previous = Object.fromEntries(names.map((name) => [name, process.env[name]]));
  for (const [name, value] of Object.entries({
    CLOUDINARY_CLOUD_NAME: "test-cloud",
    CLOUDINARY_API_KEY: "test-key",
    CLOUDINARY_API_SECRET: "test-secret",
    IMAGE_STORAGE_PROVIDER: "cloudinary"
  })) process.env[name] = value;
  const sdk = getCloudinary();
  const originalUploadStream = sdk.uploader.upload_stream;
  const originalDestroy = sdk.uploader.destroy;
  t.after(() => {
    sdk.uploader.upload_stream = originalUploadStream;
    sdk.uploader.destroy = originalDestroy;
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  });
  return sdk;
}

function mockProduct(t, product) {
  const originalFindById = Product.findById;
  const originalDelete = Product.findByIdAndDelete;
  const originalExists = Product.exists;
  Product.findById = async () => product;
  t.after(() => {
    Product.findById = originalFindById;
    Product.findByIdAndDelete = originalDelete;
    Product.exists = originalExists;
  });
}

function imageForm() {
  const form = new FormData();
  form.append("image", new Blob([Buffer.from([0xff, 0xd8, 0xff])], { type: "image/jpeg" }), "product.jpg");
  return form;
}

test("unauthenticated product image upload is rejected before upload middleware runs", async (t) => {
  setAdminSecret(t);
  const url = await startServer(t);

  const response = await fetch(url, {
    method: "POST",
    body: imageForm()
  });

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: "Login required" });
});

test("failed replacement upload leaves the product unchanged", async (t) => {
  const token = setAdminSecret(t);
  const sdk = configureCloudinary(t);
  const state = { name: "Original", imageUrl: "https://images.example/original.jpg", cloudinaryPublicId: "old-public-id", saves: 0 };
  const product = {
    _id: "product-test",
    ...state,
    async save() { this.saves += 1; }
  };
  mockProduct(t, product);
  sdk.uploader.upload_stream = (_options, callback) => new Writable({
    write(_chunk, _encoding, done) { done(); },
    final(done) {
      callback(new Error("provider details must not reach the client"));
      done();
    }
  });
  const url = await startServer(t);

  const response = await fetch(`${url}/product-test`, {
    method: "PUT",
    headers: { authorization: `Bearer ${token}` },
    body: imageForm()
  });

  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { message: "Image storage is temporarily unavailable" });
  assert.equal(product.saves, 0);
  assert.equal(product.imageUrl, state.imageUrl);
  assert.equal(product.cloudinaryPublicId, state.cloudinaryPublicId);
});

test("replacement saves the new image before deleting the unused old image", async (t) => {
  const token = setAdminSecret(t);
  const sdk = configureCloudinary(t);
  const events = [];
  const product = {
    _id: "product-test",
    name: "Original",
    imageUrl: "https://images.example/original.jpg",
    cloudinaryPublicId: "old-public-id",
    async save() { events.push("save"); }
  };
  mockProduct(t, product);
  Product.exists = async (filter) => {
    assert.deepEqual(filter, { cloudinaryPublicId: "old-public-id" });
    return null;
  };
  sdk.uploader.upload_stream = (options, callback) => new Writable({
    write(_chunk, _encoding, done) { done(); },
    final(done) {
      callback(null, {
        secure_url: "https://res.cloudinary.com/test-cloud/image/upload/product.jpg",
        public_id: `arzovia-agriculture/products/${options.public_id}`
      });
      done();
    }
  });
  sdk.uploader.destroy = async (publicId) => {
    events.push(`delete:${publicId}`);
    return { result: "ok" };
  };
  const url = await startServer(t);

  const response = await fetch(`${url}/product-test`, {
    method: "PUT",
    headers: { authorization: `Bearer ${token}` },
    body: imageForm()
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(events, ["save", "delete:old-public-id"]);
  assert.equal(result.imageUrl, "https://res.cloudinary.com/test-cloud/image/upload/product.jpg");
  assert.ok(result.cloudinaryPublicId.startsWith("arzovia-agriculture/products/"));
  assert.equal(JSON.stringify(result).includes("test-secret"), false);
});

test("product deletion keeps a Cloudinary image referenced by another product", async (t) => {
  const token = setAdminSecret(t);
  const product = { _id: "product-test", cloudinaryPublicId: "shared-public-id" };
  mockProduct(t, product);
  Product.findByIdAndDelete = async () => product;
  Product.exists = async (filter) => {
    assert.deepEqual(filter, { cloudinaryPublicId: "shared-public-id" });
    return { _id: "another-product" };
  };
  const url = await startServer(t);

  const response = await fetch(`${url}/product-test`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${token}` }
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { message: "Product deleted" });
});
