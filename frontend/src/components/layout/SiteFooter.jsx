import { ArrowRight, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import brandConfig from "../../config/brand";
import { useLanguage } from "../../i18n";

export default function SiteFooter() {
  const { t } = useLanguage();
  const whatsappNumber = brandConfig.phone.replace(/\D/g, "");

  return <footer className="siteFooter">
    <div className="wrap foot">
      <div className="footBrand">
        <div className="brand light"><Sprout/> {brandConfig.name}</div>
        <p>{t("Agriculture product discovery and B2B enquiry platform.")}<br/>{t("Connecting buyers with suppliers across India.")}</p>
        <Link className="footerAboutLink" to="/about">{t("About Arzovia")} <ArrowRight size={15}/></Link>
      </div>
      <div className="footContact">
        <b>{t("Official Technical Support")}</b>
        <a className="footerPhone" href={`tel:${brandConfig.phone}`}>{brandConfig.phone}</a>
        <b>{t("Area Manager")} · {brandConfig.areaManagerName}</b>
        <a className="footerPhone" href={`tel:${brandConfig.areaManagerPhone}`}>{brandConfig.areaManagerPhone}</a>
        <b>Official Email</b>
        <a href={`mailto:${brandConfig.supportEmail}`}>{brandConfig.supportEmail}</a>
        <a className="footerWhatsApp" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">WhatsApp Support</a>
      </div>
      <div className="footContact">
        <b>{t("Explore")}</b>
        <p><Link to="/products">{t("Product Catalogue")}</Link></p>
        <p><Link to="/categories">{t("Categories")}</Link></p>
        <p><Link to="/about">{t("About Arzovia")}</Link></p>
        <p><Link to="/contact">{t("Contact Us")}</Link></p>
      </div>
    </div>
    <div className="copyright">© {new Date().getFullYear()} {brandConfig.legalName}. {t("All rights reserved.")} · <a href={brandConfig.website} target="_blank" rel="noreferrer">{brandConfig.website}</a></div>
  </footer>;
}
