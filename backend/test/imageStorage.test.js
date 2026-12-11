import assert from "node:assert/strict";
import test from "node:test";
import { Writable } from "node:stream";
import { CloudinaryConfigurationError, getCloudinary } from "../src/config/cloudinary.js";
import { ImageUploadError, saveUploadedImage, validateImageFile } from "../src/services/imageStorage.js";

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const webp = Buffer.from("RIFF\x00\x00\x00\x00WEBP");

test("validates the supported image signatures", () => {
  for (const [mimetype, buffer] of [["image/jpeg", jpeg], ["image/png", png], ["image/webp", webp]]) {
    assert.doesNotThrow(() => validateImageFile({ mimetype, buffer, size: buffer.length }));
  }
});

test("rejects a MIME type that does not match the image content", () => {
  assert.throws(
    () => validateImageFile({ mimetype: "image/png", buffer: jpeg, size: jpeg.length }),
    ImageUploadError
  );
});

test("rejects unsupported, empty, and oversized file content", () => {
  assert.throws(() => validateImageFile({ mimetype: "image/gif", buffer: jpeg, size: jpeg.length }), ImageUploadError);
  assert.throws(() => validateImageFile({ mimetype: "image/jpeg", buffer: Buffer.alloc(0), size: 0 }), ImageUploadError);
  const tooLarge = Buffer.alloc(5 * 1024 * 1024 + 1);
  tooLarge.set(jpeg);
  assert.throws(() => validateImageFile({ mimetype: "image/jpeg", buffer: tooLarge, size: tooLarge.length }), ImageUploadError);
});

test("Cloudinary configuration fails safely when required environment values are missing", (t) => {
  const names = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
  const previous = Object.fromEntries(names.map((name) => [name, process.env[name]]));
  t.after(() => {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  });
  for (const name of names) delete process.env[name];

  assert.throws(() => getCloudinary(), (error) => {
    assert.ok(error instanceof CloudinaryConfigurationError);
    assert.equal(error.status, 503);
    assert.match(error.message, /not configured on the server/);
    return true;
  });
});

test("Cloudinary provider streams image bytes and returns only its secure URL and public ID", async (t) => {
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
  const uploads = [];
  sdk.uploader.upload_stream = (options, callback) => {
    let receivedBytes = Buffer.alloc(0);
    return new Writable({
      write(chunk, _encoding, done) {
        receivedBytes = Buffer.concat([receivedBytes, chunk]);
        done();
      },
      final(done) {
        uploads.push({ options, receivedBytes });
        callback(null, {
          secure_url: "https://res.cloudinary.com/test-cloud/image/upload/test.jpg",
          public_id: `arzovia-agriculture/products/${options.public_id}`
        });
        done();
      }
    });
  };
  t.after(() => {
    sdk.uploader.upload_stream = originalUploadStream;
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  });

  const results = [];
  for (const [mimetype, buffer] of [["image/jpeg", jpeg], ["image/png", png], ["image/webp", webp]]) {
    results.push(await saveUploadedImage({ mimetype, buffer, size: buffer.length }, "products"));
  }

  assert.deepEqual(uploads.map((upload) => upload.receivedBytes), [jpeg, png, webp]);
  assert.ok(uploads.every(({ options }) => options.folder === "arzovia-agriculture/products"));
  assert.ok(uploads.every(({ options }) => options.overwrite === false));
  assert.ok(uploads.every(({ options }) => /^[0-9a-f-]{36}$/.test(options.public_id)));
  assert.equal(new Set(uploads.map(({ options }) => options.public_id)).size, 3);
  assert.ok(results.every((result) => /^https:\/\//.test(result.url)));
  assert.ok(results.every((result) => result.publicId.startsWith("arzovia-agriculture/products/")));
  assert.ok(results.every((result) => !JSON.stringify(result).includes("test-secret")));
});
