import { Router } from "express";
import { Enquiry, Product, User } from "../models.js";
import { protect, adminOnly, customerOnly } from "../middleware.js";
const r = Router();

r.post("/", protect, customerOnly, async (req, res, next) => {
 try {
  const { items, message, deliveryLocation, gstNumber, address } = req.body;
  const buyer = await User.findById(req.user.id);
  if (!buyer) return res.status(401).json({ message: "Customer account not found. Please login again." });
  const cleanEmail = buyer.email;
  const phone = buyer.phoneNormalized || buyer.phone;
  if (!Array.isArray(items) || !items.length || items.length > 30)
   return res.status(400).json({ message: "Add between 1 and 30 product items." });
  const populated = [];
  for (const item of items) {
   const qty = Number(item.quantity), product = await Product.findById(item.product);
   if (!product || !product.active || !Number.isInteger(qty) || qty < 1) return res.status(400).json({ message: "Invalid product or quantity" });
   if (qty < product.moq) return res.status(400).json({ message: `${product.name} minimum order quantity is ${product.moq} ${product.unit}` });
   populated.push({ product: product._id, productName: product.name, quantity: qty, unit: product.unit, moq: product.moq, notes: String(item.notes || "").slice(0, 500) });
  }
  if (!address?.city || !address?.state || !address?.postalCode)
   return res.status(400).json({ message: "City, state and PIN code are required" });
  const safeAddress = {
   addressLine1: String(address?.addressLine1 || "").slice(0, 200), addressLine2: String(address?.addressLine2 || "").slice(0, 200),
   city: String(address?.city || "").slice(0, 100), state: String(address?.state || "").slice(0, 100),
   postalCode: String(address?.postalCode || "").slice(0, 20), country: String(address?.country || "India").slice(0, 80)
  };
  const enquiry = await Enquiry.create({
   enquiryNo: "ARZ-" + Date.now(), buyer: buyer?._id,
   buyerName: buyer.name, email: cleanEmail, phone,
   company: String(buyer.companyName || "").slice(0, 150), gstNumber: String(gstNumber || "").slice(0, 30),
   address: safeAddress, deliveryLocation: String(deliveryLocation || "").slice(0, 200),
   enquiryType: populated.length > 1 ? "bulk" : "single", items: populated, message: String(message || "").slice(0, 3000)
  });
  res.status(201).json({ message: "Enquiry submitted successfully", enquiryNo: enquiry.enquiryNo, itemCount: populated.length,
   accountMessage: "Your enquiry is linked to your customer account." });
 } catch (e) { next(e); }
});
r.get("/mine", protect, customerOnly, async (req, res, next) => {
 try { res.json(await Enquiry.find({ buyer: req.user.id }).select("-adminNotes").sort({ createdAt: -1 })); }
 catch (e) { next(e); }
});
r.get("/", protect, adminOnly, async (_req, res, next) => {
 try { res.json(await Enquiry.find().populate("buyer", "name email").populate({ path: "items.product", populate: { path: "supplier", select: "businessName businessType phone whatsapp email city district state" } }).sort({ createdAt: -1 })); }
 catch (e) { next(e); }
});
r.patch("/:id", protect, adminOnly, async (req, res, next) => {
 try {
  const allowed = ["New", "Contacted", "Quotation Sent", "Negotiation", "Approved", "Rejected", "Closed"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
  const e = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status, adminNotes: String(req.body.adminNotes || "").slice(0, 2000) }, { new: true });
  if (!e) return res.status(404).json({ message: "Enquiry not found" });
  res.json(e);
 } catch (e) { next(e); }
});
export default r;
