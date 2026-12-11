import {Router} from "express";import {Category} from "../models.js";import {protect,adminOnly} from "../middleware.js";
import {listCategoriesWithProductCounts,listFeaturedCategories} from "../services/catalogueService.js";
const r=Router();
r.get("/featured",async(_req,res,next)=>{try{res.json(await listFeaturedCategories())}catch(e){next(e)}});
r.get("/",async(_req,res,next)=>{try{res.json(await listCategoriesWithProductCounts())}catch(e){next(e)}});
r.post("/",protect,adminOnly,async(req,res,next)=>{try{const name=String(req.body.name||"").trim();if(!name)return res.status(400).json({message:"Category name required"});const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");res.status(201).json(await Category.create({name,slug,description:req.body.description||""}))}catch(e){next(e)}});
r.put("/:id",protect,adminOnly,async(req,res,next)=>{try{const name=String(req.body.name||"").trim();const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");res.json(await Category.findByIdAndUpdate(req.params.id,{name,slug,description:req.body.description||""},{new:true,runValidators:true}))}catch(e){next(e)}});
r.delete("/:id",protect,adminOnly,async(req,res,next)=>{try{const p=await Category.findByIdAndDelete(req.params.id);if(!p)return res.status(404).json({message:"Category not found"});res.json({message:"Category deleted"})}catch(e){next(e)}});
export default r;
