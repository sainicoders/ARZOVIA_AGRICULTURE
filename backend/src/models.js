import mongoose from "mongoose";
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: String,
  phoneNormalized: { type: String, index: { unique: true, sparse: true } },
  companyName: { type: String, trim: true, maxlength: 150 },
  address: { type: String, trim: true, maxlength: 300 },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "buyer"], default: "buyer" },
  mustChangePassword: { type: Boolean, default: false },
  resetTokenHash: String,
  resetTokenExpiresAt: Date
}, { timestamps: true });

const customerSessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenId: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

const supplierSchema = new Schema({
  businessName: { type: String, required: true, trim: true },
  businessType: { type: String, enum: ["Manufacturer", "Company", "Distributor", "Dealer", "Wholesaler", "Retailer", "Other"], default: "Distributor" },
  contactName: { type: String, trim: true },
  phone: { type: String, required: true, trim: true },
  whatsapp: { type: String, trim: true },
  email: { type: String, lowercase: true, trim: true },
  address: String,
  city: String,
  district: String,
  state: String,
  pinCode: String,
  notes: String,
  active: { type: Boolean, default: true }
}, { timestamps: true });

const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  sku: String,
  category: { type: Schema.Types.ObjectId, ref: "Category" },
  supplier: { type: Schema.Types.ObjectId, ref: "Supplier" },
  shortDescription: String, description: String, material: String, size: String,
  moq: { type: Number, default: 1, min: 1 },
  minPrice: { type: Number, required: true, min: 0 },
  maxPrice: { type: Number, required: true, min: 0 },
  unit: { type: String, default: "Piece" },
  imageUrl: { type: String, default: "https://placehold.co/800x600?text=Arzovia+Agriculture" },
  cloudinaryPublicId: { type: String },
  active: { type: Boolean, default: true }, featured: { type: Boolean, default: false }
}, { timestamps: true });

const categorySchema = new Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: String
}, { timestamps: true });

const addressSchema = new Schema({
  addressLine1: String, addressLine2: String, city: String, state: String,
  postalCode: String, country: { type: String, default: "India" }
}, { _id: false });

const enquirySchema = new Schema({
  enquiryNo: { type: String, unique: true },
  buyer: { type: Schema.Types.ObjectId, ref: "User" },
  buyerName: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  company: String, gstNumber: String, address: addressSchema,
  deliveryLocation: String,
  enquiryType: { type: String, enum: ["single", "bulk"], default: "single" },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    productName: String, quantity: { type: Number, required: true },
    unit: String, moq: Number, notes: String
  }],
  message: String,
  status: { type: String, enum: ["New", "Contacted", "Quotation Sent", "Negotiation", "Approved", "Rejected", "Closed"], default: "New" },
  adminNotes: String
}, { timestamps: true });

const quotationSchema = new Schema({
  quotationNo: { type: String, unique: true },
  enquiry: { type: Schema.Types.ObjectId, ref: "Enquiry", required: true, unique: true },
  buyerName: String, email: String, phone: String, company: String, gstNumber: String,
  address: addressSchema,
  items: [{ productName: String, quantity: Number, unit: String, unitPrice: Number, total: Number }],
  subtotal: Number, taxableAmount: Number, gstPercent: Number, gstAmount: Number,
  shipping: Number, discount: Number, grandTotal: Number,
  validUntil: Date, terms: String,
  status: { type: String, enum: ["Draft", "Ready to Share", "Sent", "Accepted", "Rejected", "Expired"], default: "Draft" },
  sentAt: Date, buyerResponseAt: Date, buyerResponseNote: String
}, { timestamps: true });

export const User = model("User", userSchema);
export const CustomerSession = model("CustomerSession", customerSessionSchema);
export const Supplier = model("Supplier", supplierSchema);
export const Product = model("Product", productSchema);
export const Category = model("Category", categorySchema);
export const Enquiry = model("Enquiry", enquirySchema);
export const Quotation = model("Quotation", quotationSchema);
