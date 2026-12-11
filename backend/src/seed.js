import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { User, Category } from "./models.js";

dotenv.config();

if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD to seed the initial administrator securely");
}
if (String(process.env.ADMIN_PASSWORD).length < 8) {
  throw new Error("ADMIN_PASSWORD must be at least 14 characters long");
}

await mongoose.connect(process.env.MONGO_URI);

const email = String(process.env.ADMIN_EMAIL).trim().toLowerCase();
const existingAdmin = await User.findOne({ email });
if (!existingAdmin) {
  await User.create({
    name: process.env.ADMIN_NAME || "Arzovia Administrator",
    email,
    password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
    role: "admin",
    mustChangePassword: false
  });
  console.log(`Initial administrator created: ${email}`);
} else if (existingAdmin.role !== "admin") {
  throw new Error(`The configured ADMIN_EMAIL belongs to a non-admin account: ${email}. Choose a dedicated administrator email.`);
} else {
  console.log(`Administrator already exists; credentials were not changed: ${email}`);
}

const categories = [
  "Seeds", "Fertilizers", "Pesticides", "Herbicides", "Fungicides", "Insecticides",
  "Agricultural Machinery", "Tractors & Equipment", "Irrigation Systems", "Drip Irrigation",
  "Sprayers", "Farming Tools", "Animal Feed", "Organic Farming", "Greenhouse Equipment",
  "Packaging & Storage", "Other Agriculture Products"
];
for (const name of categories) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  await Category.updateOne({ slug }, { $setOnInsert: { name, slug } }, { upsert: true });
}

console.log("Seed completed. Existing administrator credentials were preserved.");
await mongoose.disconnect();
