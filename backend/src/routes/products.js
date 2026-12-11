import { Router } from "express";
import { Product, Supplier } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
import { imageUpload } from "../upload.js";
import { deleteCloudinaryImage, saveUploadedImage } from "../services/imageStorage.js";

const r = Router();

function protectAdminAll(req, res, next) {
  if (req.query.all !== "true") return next();
  return protect(req, res, () => adminOnly(req, res, next));
}

function productBody(input, creating = false) {
  const body = { ...input };
  delete body.cloudinaryPublicId;
  if (creating) {
    body.minPrice = Number(input.minPrice);
    body.maxPrice = Number(input.maxPrice);
    body.moq = Number(input.moq);
    body.active = input.active !== "false";
    body.featured = input.featured === "true";
  } else {
    for (const key of ["minPrice", "maxPrice", "moq"]) {
      if (body[key] !== undefined) body[key] = Number(body[key]);
    }
    for (const key of ["active", "featured"]) {
      if (body[key] !== undefined) body[key] = body[key] === "true";
    }
  }
  return body;
}

function validPriceRange(body, creating = false) {
  const minInvalid = body.minPrice !== undefined && (!Number.isFinite(body.minPrice) || body.minPrice < 0);
  const maxInvalid = body.maxPrice !== undefined && (!Number.isFinite(body.maxPrice) || body.maxPrice < 0);
  const rangeInvalid = body.minPrice !== undefined && body.maxPrice !== undefined && body.maxPrice < body.minPrice;
  return !(minInvalid || maxInvalid || rangeInvalid || (creating && (body.minPrice === undefined || body.maxPrice === undefined)));
}

function validMoq(body, creating = false) {
  return !(creating && body.moq === undefined)
    && (body.moq === undefined || (Number.isInteger(body.moq) && body.moq >= 1));
}

async function selectedSupplierExists(body) {
  return !body.supplier || Boolean(await Supplier.findById(body.supplier));
}

async function removeCloudinaryImageIfUnused(publicId) {
  if (!publicId || await Product.exists({ cloudinaryPublicId: publicId })) return;
  await deleteCloudinaryImage(publicId);
}

async function cleanFailedUpload(uploaded) {
  if (!uploaded?.publicId) return;
  try {
    await deleteCloudinaryImage(uploaded.publicId);
  } catch {
    console.warn("Cloudinary cleanup failed after an unsuccessful product save");
  }
}

r.get("/", protectAdminAll, async (req, res, next) => {
  try {
    const { q, category, all } = req.query;
    const filter = {};
    if (all !== "true") filter.active = true;
    if (q) filter.$or = [{ name: { $regex: q, $options: "i" } }, { shortDescription: { $regex: q, $options: "i" } }];
    if (category) filter.category = category;
    const products = await Product.find(filter).populate("category", "name").populate("supplier", "businessName businessType city district state active").sort({ featured: -1, createdAt: -1 });
    if (all === "true") return res.json(products);
    res.json(products.filter((product) => !product.supplier || product.supplier.active).map((product) => {
      const result = product.toObject();
      if (result.supplier) delete result.supplier.active;
      return result;
    }));
  } catch (error) {
    next(error);
  }
});

r.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name").populate("supplier", "businessName businessType city district state active");
    if (!product || !product.active || (product.supplier && !product.supplier.active)) return res.status(404).json({ message: "Product not found" });
    const result = product.toObject();
    if (result.supplier) delete result.supplier.active;
    res.json(result);
  } catch (error) {
    next(error);
  }
});

r.post("/", protect, adminOnly, imageUpload.single("image"), async (req, res, next) => {
  const body = productBody(req.body, true);
  if (!validPriceRange(body, true)) return res.status(400).json({ message: "Enter a valid price range" });
  if (!validMoq(body, true)) return res.status(400).json({ message: "MOQ must be a positive whole number" });
  try {
    if (!await selectedSupplierExists(body)) return res.status(400).json({ message: "Selected supplier not found" });
    let uploaded;
    try {
      if (req.file) {
        uploaded = await saveUploadedImage(req.file, "products");
        body.imageUrl = uploaded.url;
        if (uploaded.publicId) body.cloudinaryPublicId = uploaded.publicId;
      }
      return res.status(201).json(await Product.create(body));
    } catch (error) {
      await cleanFailedUpload(uploaded);
      return next(error);
    }
  } catch (error) {
    next(error);
  }
});

r.put("/:id", protect, adminOnly, imageUpload.single("image"), async (req, res, next) => {
  const body = productBody(req.body);
  if (!validPriceRange(body)) return res.status(400).json({ message: "Invalid price range" });
  if (!validMoq(body)) return res.status(400).json({ message: "MOQ must be a positive whole number" });
  let uploaded;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (!await selectedSupplierExists(body)) return res.status(400).json({ message: "Selected supplier not found" });

    const previousPublicId = product.cloudinaryPublicId;
    if (req.file) {
      uploaded = await saveUploadedImage(req.file, "products");
      body.imageUrl = uploaded.url;
      product.cloudinaryPublicId = uploaded.publicId;
    }
    Object.assign(product, body);
    await product.save();

    if (req.file && previousPublicId && previousPublicId !== uploaded.publicId) {
      try {
        await removeCloudinaryImageIfUnused(previousPublicId);
      } catch {
        return res.status(202).json({ product, warning: "Product updated, but the previous image could not be removed." });
      }
    }
    return res.json(product);
  } catch (error) {
    await cleanFailedUpload(uploaded);
    next(error);
  }
});

r.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    try {
      await removeCloudinaryImageIfUnused(product.cloudinaryPublicId);
    } catch {
      return res.status(202).json({ message: "Product deleted, but its image could not be removed." });
    }
    res.json({ message: "Product deleted" });
  } catch (error) {
    next(error);
  }
});

export default r;
