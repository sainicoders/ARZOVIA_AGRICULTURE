import assert from "node:assert/strict";
import test from "node:test";
import { Category, Product, Supplier } from "../src/models.js";
import { listCategoriesWithProductCounts, listFeaturedCategories } from "../src/services/catalogueService.js";

const categoryRows = [
  { _id: "category-a", name: "Seeds", slug: "seeds", description: "Seed products" },
  { _id: "category-b", name: "Tools", slug: "tools", description: "" }
];
const productGroups = [
  {
    _id: "category-a",
    name: "Seeds",
    slug: "seeds",
    description: "Seed products",
    activeProductCount: 2,
    representativeProductId: "product-a"
  }
];

function mockCatalogueModels(t) {
  const originals = {
    categoryFind: Category.find,
    productAggregate: Product.aggregate,
    productFind: Product.find
  };
  let pipeline;
  let representativeFilter;

  Category.find = () => ({
    select() { return this; },
    sort() { return this; },
    lean: async () => categoryRows
  });
  Product.aggregate = async (value) => {
    pipeline = value;
    return productGroups;
  };
  Product.find = (filter) => {
    representativeFilter = filter;
    return {
      select() { return this; },
      populate() { return this; },
      lean: async () => [{
        _id: "product-a",
        name: "Seed pack",
        category: { _id: "category-a", name: "Seeds" }
      }]
    };
  };

  t.after(() => {
    Category.find = originals.categoryFind;
    Product.aggregate = originals.productAggregate;
    Product.find = originals.productFind;
  });

  return {
    getPipeline: () => pipeline,
    getRepresentativeFilter: () => representativeFilter
  };
}

test("category catalogue includes active counts and keeps empty categories", async (t) => {
  const mocks = mockCatalogueModels(t);

  const categories = await listCategoriesWithProductCounts();

  assert.deepEqual(categories.map(({ name, activeProductCount }) => ({ name, activeProductCount })), [
    { name: "Seeds", activeProductCount: 2 },
    { name: "Tools", activeProductCount: 0 }
  ]);
  assert.equal(mocks.getPipeline()[0].$match.active, true);
  assert.deepEqual(mocks.getPipeline()[0].$match.category, { $type: "objectId" });
  assert.equal(mocks.getPipeline().some((stage) => stage.$lookup?.from === Supplier.collection.name), true);
});

test("featured catalogue returns one representative per non-empty category", async (t) => {
  const mocks = mockCatalogueModels(t);

  const categories = await listFeaturedCategories();

  assert.deepEqual(categories.map(({ name, activeProductCount }) => ({ name, activeProductCount })), [
    { name: "Seeds", activeProductCount: 2 }
  ]);
  assert.equal(categories[0].representativeProduct.name, "Seed pack");
  assert.equal(String(categories[0].representativeProduct.category._id), String(categories[0]._id));
  assert.deepEqual(mocks.getRepresentativeFilter(), {
    active: true,
    _id: { $in: ["product-a"] }
  });
});
