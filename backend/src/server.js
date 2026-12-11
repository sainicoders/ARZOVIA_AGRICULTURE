import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import categoryRoutes from "./routes/categories.js";
import enquiryRoutes from "./routes/enquiries.js";
import quotationRoutes from "./routes/quotations.js";
import supplierRoutes from "./routes/suppliers.js";
import { getBrandConfig } from './config/brand.js';
import { csrfProtection } from "./middleware.js";
dotenv.config();
if (!process.env.MONGO_URI) throw new Error("MONGO_URI must be configured");
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters");
}
if (process.env.NODE_ENV === "production" && !process.env.CLIENT_ORIGIN) {
  throw new Error("CLIENT_ORIGIN must be configured in production");
}
const cookieSameSite = String(process.env.COOKIE_SAME_SITE
  || (process.env.NODE_ENV === "production" ? "none" : "lax")).toLowerCase();
if (!["lax", "strict", "none"].includes(cookieSameSite)) {
  throw new Error("COOKIE_SAME_SITE must be Lax, Strict or None");
}
if (cookieSameSite === "none" && String(process.env.COOKIE_SECURE || "").toLowerCase() === "false") {
  throw new Error("COOKIE_SECURE must not be false when COOKIE_SAME_SITE=none");
}
const app=express();
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);
const uploadDir=path.resolve(process.env.UPLOAD_DIR||"uploads");
// Keep legacy local product images available after switching new uploads to Spaces.
fs.mkdirSync(uploadDir,{recursive:true});
app.disable("x-powered-by");
app.use(helmet({crossOriginResourcePolicy:{policy:"cross-origin"}}));
const clientOrigins = new Set((process.env.CLIENT_ORIGIN
  || (process.env.NODE_ENV === "production" ? "" : "http://localhost:5173"))
  .split(",").map(origin => origin.trim()).filter(Boolean));
if (process.env.NODE_ENV !== "production") {
  clientOrigins.add("http://localhost:5173");
  clientOrigins.add("http://127.0.0.1:5173");
}
app.use(cors({origin:[...clientOrigins],credentials:true}));
app.use("/api", csrfProtection);
app.use(express.json({limit:"15mb"}));
app.use(express.urlencoded({extended:true,limit:"1mb"}));
if(process.env.NODE_ENV!=="test")app.use(morgan("combined"));
app.use("/api",rateLimit({windowMs:15*60*1000,max:250,standardHeaders:true,legacyHeaders:false}));
app.use("/uploads",express.static(uploadDir,{dotfiles:"deny",index:false,maxAge:"7d"}));
app.get("/api/health",(_req,res)=>res.json({ok:true,service:getBrandConfig().name,brandKey:getBrandConfig().key}));
app.use("/api/auth",authRoutes);app.use("/api/products",productRoutes);app.use("/api/categories",categoryRoutes);app.use("/api/enquiries",enquiryRoutes);app.use("/api/quotations",quotationRoutes);app.use("/api/suppliers",supplierRoutes);
app.use((err,_req,res,_next)=>{
  const status=err.code==="LIMIT_FILE_SIZE"?400:(err.status||500);
  if(status>=500)console.error("API request failed",{name:err.name,code:err.code});
  const message=err.code==="LIMIT_FILE_SIZE"?"Image exceeds upload size limit":err.publicMessage||(status<500?err.message:"Internal server error");
  res.status(status).json({message});
});
const port=process.env.PORT||5000;
mongoose.connect(process.env.MONGO_URI).then(()=>app.listen(port,()=>console.log(`API running on ${port}`))).catch(e=>{console.error("MongoDB connection failed",e);process.exit(1);});
