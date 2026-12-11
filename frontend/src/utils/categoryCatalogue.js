import api from "../api";

function categoryId(value) {
  const id = value && typeof value === "object" ? value._id || value.id : value;
  return id === undefined || id === null ? "" : String(id);
}

export function attachActiveProductCounts(categories, products) {
  const counts = new Map();
  for (const product of products) {
    const id = categoryId(product.category);
    if (id) counts.set(id, (counts.get(id) || 0) + 1);
  }

  return categories.map((category) => ({
    ...category,
    activeProductCount: counts.get(categoryId(category._id)) || 0
  }));
}

export async function loadCategoriesWithCounts() {
  const categoryResponse = await api.get("/categories");
  if (!Array.isArray(categoryResponse.data)) {
    throw new Error("Category API returned an invalid response.");
  }

  if (categoryResponse.data.every((category) => Number.isFinite(category.activeProductCount))) {
    return categoryResponse.data;
  }

  const productResponse = await api.get("/products");
  if (!Array.isArray(productResponse.data)) {
    throw new Error("Product API returned an invalid response.");
  }

  return attachActiveProductCounts(categoryResponse.data, productResponse.data);
}
