import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Search } from "lucide-react";
import api from "../api";
import brandConfig from "../config/brand";
import { loadCategoriesWithCounts } from "../utils/categoryCatalogue";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCategoriesWithCounts()
      .then(setCategories)
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load categories."));
  }, []);

  return <main className="wrap section">
    <span className="eyebrow">PRODUCT CATALOGUE</span>
    <h1>Browse Categories</h1>
    {error && <div className="notice error" role="alert">{error}</div>}
    <div className="cards">{categories.map((category) => <article className="product categoryCard" key={category._id}>
      {category.imageUrl && <img src={category.imageUrl.startsWith("http") ? category.imageUrl : `${API_ORIGIN}${category.imageUrl}`} alt="" loading="lazy"/>}
      <div className="productBody">
        <h2>{category.name}</h2>
        {category.description && <p>{category.description}</p>}
        <small>{category.activeProductCount || 0} active product{category.activeProductCount === 1 ? "" : "s"}</small>
      </div>
      <Link className="textLink" to={`/categories/${encodeURIComponent(category._id)}`}>View Products <span aria-hidden="true">→</span></Link>
    </article>)}</div>
    {!error && categories.length === 0 && <p>Product categories will appear here once they are added.</p>}
  </main>;
}

export function CategoryProductsPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      Promise.all([
        api.get("/categories"),
        api.get("/products", { params: { category: id, q: query } })
      ])
        .then(([categoriesResponse, productsResponse]) => {
          if (!active) return;
          setCategory(categoriesResponse.data.find((item) => item._id === id) || null);
          setProducts(productsResponse.data);
          setError("");
        })
        .catch((requestError) => {
          if (active) setError(requestError.response?.data?.message || "Could not load category products.");
        });
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id, query]);

  return <main className="wrap section">
    <span className="eyebrow">PRODUCT CATEGORY</span>
    <h1>{category?.name || "Category products"}</h1>
    {category?.description && <p>{category.description}</p>}
    {category && <p className="muted">{category.activeProductCount ?? products.length} active product{(category.activeProductCount ?? products.length) === 1 ? "" : "s"}</p>}
    <label className="search" aria-label="Search products in this category">
      <Search size={18} aria-hidden="true"/>
      <input placeholder="Search this category…" value={query} onChange={(event) => setQuery(event.target.value)}/>
    </label>
    {error && <div className="notice error" role="alert">{error}</div>}
    <div className="cards">{products.map((product) => <article className="product" key={product._id}>
      <Link to={`/products/${product._id}`}><img loading="lazy" src={product.imageUrl?.startsWith("http") ? product.imageUrl : `${API_ORIGIN}${product.imageUrl || ""}`} alt={product.name}/><div className="productBody"><h2>{product.name}</h2><p>{product.shortDescription}</p><strong>{product.minPrice || product.maxPrice ? `₹${product.minPrice} – ₹${product.maxPrice}` : "Request price"}</strong></div></Link>
      <Link className="textLink" to={`/enquiry?product=${product._id}`}>Send enquiry</Link>
    </article>)}</div>
    {!error && products.length === 0 && <p>No products are currently listed in this category.</p>}
  </main>;
}

export function ContactPage() {
  return <main className="wrap section narrow">
    <span className="eyebrow">GET IN TOUCH</span>
    <h1>Contact Us</h1>
    <p>Contact Arzovia Agriculture for product discovery, customer support or general business enquiries.</p>
    <section className="form">
      <p><b>Customer Support</b><br/><a href={`mailto:${brandConfig.supportEmail}`}>{brandConfig.supportEmail}</a></p>
      <p><b>Technical Support</b><br/><a href={`tel:${brandConfig.phone}`}>{brandConfig.phone}</a></p>
      {brandConfig.address && <p><b>Address</b><br/>{brandConfig.address}</p>}
      <Link className="btn" to="/enquiry">Send a Product Enquiry</Link>
    </section>
  </main>;
}
