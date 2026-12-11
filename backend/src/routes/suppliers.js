import { Router } from "express";
import { Supplier, Product } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const r = Router();
const clean = (b) => ({
  businessName: String(b.businessName || "").trim().slice(0, 160),
  businessType: b.businessType || "Distributor",
  contactName: String(b.contactName || "").trim().slice(0, 120),
  phone: String(b.phone || "").trim().slice(0, 25),
  whatsapp: String(b.whatsapp || "").trim().slice(0, 25),
  email: String(b.email || "").trim().toLowerCase().slice(0, 160),
  address: String(b.address || "").slice(0, 300), city: String(b.city || "").slice(0, 100),
  district: String(b.district || "").slice(0, 100), state: String(b.state || "").slice(0, 100),
  pinCode: String(b.pinCode || "").slice(0, 12), notes: String(b.notes || "").slice(0, 1000),
  active: b.active !== false && b.active !== "false"
});
r.get("/", protect, adminOnly, async (_req, res, next) => { try { res.json(await Supplier.find().sort({ businessName: 1 })); } catch (e) { next(e); } });
r.get("/public", async (_req, res, next) => { try { res.json(await Supplier.find({ active: true }).select("businessName businessType city district state" ).sort({ businessName: 1 })); } catch (e) { next(e); } });
r.post("/", protect, adminOnly, async (req, res, next) => { try { const body = clean(req.body); if (!body.businessName || !body.phone) return res.status(400).json({ message: "Business name and phone are required" }); res.status(201).json(await Supplier.create(body)); } catch (e) { next(e); } });
r.put("/:id", protect, adminOnly, async (req, res, next) => { try { const body = clean(req.body); if (!body.businessName || !body.phone) return res.status(400).json({ message: "Business name and phone are required" }); const s = await Supplier.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true }); if (!s) return res.status(404).json({ message: "Supplier not found" }); res.json(s); } catch (e) { next(e); } });
r.delete("/:id", protect, adminOnly, async (req, res, next) => { try { const linked = await Product.countDocuments({ supplier: req.params.id }); if (linked) return res.status(409).json({ message: "This supplier is linked to products. Deactivate it instead." }); const s = await Supplier.findByIdAndDelete(req.params.id); if (!s) return res.status(404).json({ message: "Supplier not found" }); res.json({ message: "Supplier deleted" }); } catch (e) { next(e); } });
export default r;
