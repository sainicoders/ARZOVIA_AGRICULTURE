import multer from "multer";
import { ImageUploadError } from "./services/imageStorage.js";

const configuredLimit = Number(process.env.MAX_FILE_SIZE_MB || 5);
const maxBytes = Math.min(Number.isFinite(configuredLimit) && configuredLimit > 0 ? configuredLimit : 5, 5) * 1024 * 1024;

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes },
  fileFilter: (_req, file, cb) => ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.mimetype)
    ? cb(null, true)
    : cb(new ImageUploadError())
});
export { saveUploadedImage } from "./services/imageStorage.js";
