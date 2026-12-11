import { v2 as cloudinary } from "cloudinary";

export class CloudinaryConfigurationError extends Error {
  constructor() {
    super("Cloudinary image storage is not configured on the server");
    this.name = "CloudinaryConfigurationError";
    this.status = 503;
    this.publicMessage = this.message;
  }
}

export function getCloudinary() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud_name || !api_key || !api_secret) throw new CloudinaryConfigurationError();

  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  return cloudinary;
}
