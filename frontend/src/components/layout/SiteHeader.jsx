import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, Menu, Sprout, X } from "lucide-react";
import brandConfig from "../../config/brand";
import { useLanguage } from "../../i18n";
import { loadCategoriesWithCounts } from "../../utils/categoryCatalogue";

function ProductsDropdown({ onNavigate }) {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    loadCategoriesWithCounts()
      .then((result) => setCategories(result.filter((category) => category.activeProductCount > 0)))
      .catch((requestError) => setError(requestError.response?.data?.message || "Categories could not be loaded."));
  }, []);

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function onMenuKeyDown(event) {
    if (!open || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const links = [...(rootRef.current?.querySelectorAll(".productsMenuPanel a") || [])];
    if (!links.length) return;
    event.preventDefault();
    const currentIndex = links.indexOf(document.activeElement);
    if (event.key === "Home") links[0].focus();
    else if (event.key === "End") links[links.length - 1].focus();
    else {
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = currentIndex < 0
        ? (direction > 0 ? 0 : links.length - 1)
        : (currentIndex + direction + links.length) % links.length;
      links[nextIndex].focus();
    }
  }

  function followLink() {
    setOpen(false);
    onNavigate?.();
  }

  return <div className="productsMenu" ref={rootRef} onKeyDown={onMenuKeyDown}>
    <button
      ref={triggerRef}
      className="navLink productsMenuTrigger"
      type="button"
      aria-haspopup="true"
      aria-expanded={open}
      aria-controls="primary-products-menu"
      onKeyDown={(event) => {
        if (["ArrowDown", "ArrowUp"].includes(event.key) && !open) {
          event.preventDefault();
          event.stopPropagation();
          const focusLast = event.key === "ArrowUp";
          setOpen(true);
          requestAnimationFrame(() => {
            const links = rootRef.current?.querySelectorAll(".productsMenuPanel a");
            const target = focusLast ? links?.[links.length - 1] : links?.[0];
            target?.focus();
          });
        }
      }}
      onClick={() => setOpen((value) => !value)}
    >
      {t("Products")} <ChevronDown size={16} aria-hidden="true"/>
    </button>
    <div className="productsMenuPanel" id="primary-products-menu" role="menu" hidden={!open}>
      <Link role="menuitem" to="/products" onClick={followLink}>{t("All Products")}</Link>
      {error && <span className="productsMenuMessage" role="status">{error}</span>}
      {!error && categories.length === 0 && <span className="productsMenuMessage">No product categories available.</span>}
      {categories.map((category) => <Link role="menuitem" key={category._id} to={`/categories/${category._id}`} onClick={followLink}>{category.name}</Link>)}
    </div>
  </div>;
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef(null);
  const { language, setLanguage, t, languages } = useLanguage();

  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return <header className="siteHeader">
    <div className="siteHeaderInner wrap">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brandIcon"><Sprout/></span>
        <span>{brandConfig.name}<small>{brandConfig.tagline}</small></span>
      </Link>
      <button
        ref={menuButtonRef}
        type="button"
        className="mobileMenuBtn"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((value) => !value)}
      >
        {menuOpen ? <X size={23}/> : <Menu size={23}/>}
      </button>
      <div
        id="primary-navigation"
        className={`primaryNavigation${menuOpen ? " isOpen" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && menuOpen) {
            setMenuOpen(false);
            menuButtonRef.current?.focus();
          }
        }}
      >
        <nav className="primaryNavLinks" aria-label="Main navigation">
          <Link className="navLink" to="/" onClick={closeMenu}>{t("Home")}</Link>
          <ProductsDropdown onNavigate={closeMenu}/>
          <Link className="navLink" to="/categories" onClick={closeMenu}>{t("Categories")}</Link>
          <Link className="navLink" to="/about" onClick={closeMenu}>{t("About")}</Link>
          <Link className="navLink" to="/contact" onClick={closeMenu}>{t("Contact Us")}</Link>
          <Link className="navLink" to="/login" onClick={closeMenu}>{t("Login")}</Link>
        </nav>
        <div className="headerActions">
          <label className="languageSelectLabel" aria-label="Choose language">
            <span className="srOnly">Language</span>
            <select className="languageSelect" value={language} onChange={(event) => setLanguage(event.target.value)}>
              {languages.map((lang) => <option key={lang.code} value={lang.code}>{lang.native}</option>)}
            </select>
          </label>
          <Link className="btn small desktopCta" to="/enquiry" onClick={closeMenu}>{t("Send Enquiry")} <ArrowRight size={16}/></Link>
        </div>
      </div>
    </div>
  </header>;
}
