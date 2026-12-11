import { Category, Product, Supplier } from "../models.js";

async function publicCategoryGroups() {
  return Product.aggregate([
    { $match: { active: true, category: { $type: "objectId" } } },
    {
      $lookup: {
        from: Supplier.collection.name,
        localField: "supplier",
        foreignField: "_id",
        as: "supplierDetails"
      }
    },
    {
      $match: {
        $expr: {
          $or: [
            { $eq: ["$supplier", null] },
            { $eq: [{ $size: "$supplierDetails" }, 0] },
            { $eq: [{ $arrayElemAt: ["$supplierDetails.active", 0] }, true] }
          ]
        }
      }
    },
    { $sort: { featured: -1, createdAt: -1, _id: 1 } },
    {
      $group: {
        _id: "$category",
        activeProductCount: { $sum: 1 },
        representativeProductId: { $first: "$_id" }
      }
    },
    {
      $lookup: {
        from: Category.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "category"
      }
    },
    { $unwind: "$category" },
    {
      $project: {
        _id: "$category._id",
        name: "$category.name",
        slug: "$category.slug",
        description: "$category.description",
        activeProductCount: 1,
        representativeProductId: 1
      }
    },
    { $sort: { name: 1 } }
  ]);
}

export async function listCategoriesWithProductCounts() {
  const [categories, groups] = await Promise.all([
    Category.find().select("name slug description").sort({ name: 1 }).lean(),
    publicCategoryGroups()
  ]);
  const counts = new Map(groups.map((group) => [String(group._id), group.activeProductCount]));
  return categories.map((category) => ({
    ...category,
    activeProductCount: counts.get(String(category._id)) || 0
  }));
}

export async function listFeaturedCategories() {
  const groups = await publicCategoryGroups();
  if (!groups.length) return [];

  const representatives = await Product.find({
    active: true,
    _id: { $in: groups.map((group) => group.representativeProductId) }
  })
    .select("name slug shortDescription minPrice maxPrice unit moq imageUrl category supplier")
    .populate("category", "name")
    .populate("supplier", "businessName businessType city district state")
    .lean();
  const productsById = new Map(representatives.map((product) => [String(product._id), product]));

  return groups.map((group) => ({
    _id: group._id,
    name: group.name,
    slug: group.slug,
    description: group.description,
    activeProductCount: group.activeProductCount,
    representativeProduct: productsById.get(String(group.representativeProductId))
  })).filter((category) => category.representativeProduct);
}
