import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { getCloudinary } from "../config/cloudinary.js";

const allowedTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const maxBytes = 5 * 1024 * 1024;
const signatures = {
  "image/jpeg": (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  "image/jpg": (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  "image/png": (buffer) => buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (buffer) => buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP"
};
const extensions = { "image/jpeg": ".jpg", "image/jpg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

export class ImageUploadError extends Error {
  constructor(message = "Only valid JPG, PNG and WEBP images up to 5 MB are allowed") {
    super(message);
    this.name = "ImageUploadError";
    this.status = 400;
    this.publicMessage = this.message;
  }
}

export class ImageStorageError extends Error {
  constructor(message = "Image storage is temporarily unavailable", status = 502) {
    super(message);
    this.name = "ImageStorageError";
    this.status = status;
    this.publicMessage = this.message;
  }
}

export function validateImageFile(file) {
  if (!file || !allowedTypes.has(file.mimetype) || !Buffer.isBuffer(file.buffer)
      || file.buffer.length === 0 || file.buffer.length > maxBytes
      || (Number.isFinite(file.size) && file.size !== file.buffer.length)
      || !signatures[file.mimetype](file.buffer)) {
    throw new ImageUploadError();
  }
}

function uploadToCloudinary(file) {
  const cloudinary = getCloudinary();
  const publicId = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: "arzovia-agriculture/products",
      public_id: publicId,
      unique_filename: false,
      overwrite: false,
      resource_type: "image"
    }, (error, result) => {
      if (error || !result?.secure_url?.startsWith("https://") || !result.public_id) {
        reject(new ImageStorageError());
        return;
      }
      resolve({ url: result.secure_url, publicId: result.public_id });
    });
    Readable.from([file.buffer]).pipe(stream).on("error", () => reject(new ImageStorageError()));
  });
}

async function uploadToSpaces(file, folder, ext) {
  const { PutObjectCommand } = await import("@aws-sdk/client-s3");
  const { S3Client } = await import("@aws-sdk/client-s3");
  const { DO_SPACES_KEY, DO_SPACES_SECRET, DO_SPACES_REGION, DO_SPACES_ENDPOINT, DO_SPACES_BUCKET } = process.env;
  if (!DO_SPACES_KEY || !DO_SPACES_SECRET || !DO_SPACES_REGION || !DO_SPACES_ENDPOINT || !DO_SPACES_BUCKET) {
    throw new ImageStorageError("DigitalOcean Spaces is not configured on the server", 503);
  }
  const client = new S3Client({
    region: DO_SPACES_REGION,
    endpoint: DO_SPACES_ENDPOINT,
    forcePathStyle: false,
    credentials: { accessKeyId: DO_SPACES_KEY, secretAccessKey: DO_SPACES_SECRET }
  });
  const key = `${(process.env.BRAND_KEY || "arzovia-agriculture").toLowerCase()}/${folder}/${crypto.randomUUID()}${ext}`;
  await client.send(new PutObjectCommand({
    Bucket: DO_SPACES_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentLength: file.size,
    ContentType: file.mimetype,
    ACL: "public-read",
    CacheControl: "public, max-age=31536000, immutable"
  }));
  const base = (process.env.DO_SPACES_CDN_URL || `${DO_SPACES_ENDPOINT}/${DO_SPACES_BUCKET}`).replace(/\/$/, "");
  return { url: `${base}/${key.split("/").map(encodeURIComponent).join("/")}` };
}

export async function saveUploadedImage(file, folder = "products") {
  if (!file) return undefined;
  validateImageFile(file);

  const provider = (process.env.IMAGE_STORAGE_PROVIDER || process.env.STORAGE_DRIVER || "local").toLowerCase();
  if (provider === "cloudinary") return uploadToCloudinary(file);
  if (provider === "spaces") {
    return uploadToSpaces(file, folder, extensions[file.mimetype]);
  }
  if (provider !== "local") throw new ImageStorageError("Image storage provider is not supported", 503);

  const dir = path.resolve(process.env.UPLOAD_DIR || "uploads");
  await fs.promises.mkdir(dir, { recursive: true });
  const filename = `${crypto.randomUUID()}${extensions[file.mimetype]}`;
  await fs.promises.writeFile(path.join(dir, filename), file.buffer);
  return { url: `/uploads/${filename}` };
}

export async function deleteCloudinaryImage(publicId) {
  if (!publicId) return;
  let result;
  try {
    result = await getCloudinary().uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    throw new ImageStorageError();
  }
  if (!["ok", "not found"].includes(result?.result)) throw new ImageStorageError();
}
