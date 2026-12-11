# Arzovia Agriculture – Brand, Founder Profile and Languages

## Company identity
- Company: ARZOVIA AGRICULTURE
- Company website: https://arzovia-company.vercel.app/
- Technical support: 9369812127
- Support email: hello.arzovia@gmail.com
- Area Manager contact: 6393838853

## Founder profile (from the supplied resume)
- Ishvari Prasad Saini — Founder · Software Developer
- Location: Lucknow, Uttar Pradesh, India
- Professional email: sainicoders2.0@gmail.com
- GitHub: https://github.com/sainicoders
- LinkedIn: https://www.linkedin.com/in/sainicoders
- Summary: MERN Stack Developer experienced in full-stack applications, secure REST APIs, JWT authentication, RBAC, admin dashboards and exam-management systems.
- Skills: MongoDB, MySQL, PostgreSQL, Express.js, React.js, Next.js, Node.js, REST APIs, JWT, RBAC, MVC, AWS and Git.
- Experience: Walrus Solutions Private Limited (Mar 2026–Present); Achyuta Software Private Limited (Sep 2024–Feb 2026); Digicoders Private Limited (Feb 2024–Jul 2024).
- Education: PG Diploma in Computer Applications; B.A., Bundelkhand University; High School and Intermediate, UP Board.

Founder portrait: `frontend/public/ishvari-prasad-saini-founder.webp`.
Area Manager photo: `frontend/public/arzovia-area-manager.jpeg`; displayed as a cropped portrait.

## Language selector
Built-in UI language choices: English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Urdu. The selected language persists in local storage. Urdu sets document direction to RTL.

The i18n module is dictionary-based and can be extended with additional locales. This is not automatic translation for every language in the world: new language dictionaries and translations must be supplied. Product names, supplier-entered descriptions and other user-generated content remain as entered and are not machine-translated.

## Quotation PDFs
Quotation PDF pages are rendered through browser canvas using bundled Noto fonts for the listed scripts, then packaged as a PDF. This supports shaped script rendering in the browser for the bundled language fonts, including Devanagari conjuncts, and avoids the previous jsPDF Helvetica glyph problem. The PDF is image-based (text is not selectable/searchable). Verify all language PDFs on the actual deployment browser before customer distribution.

## Configuration
Frontend defaults are in `frontend/src/config/brand.js`; public deployment overrides are documented in `frontend/.env.example`.
Backend defaults are in `backend/src/config/brand.js`; server overrides are documented in `backend/.env.example`.
Never place SMTP credentials in frontend VITE_ variables. Configure SMTP only on the backend.

## Multi-brand architecture
This release keeps brand configuration centralized and quotation code separated into routes, controllers and services. It is a foundation for separate brand deployments, not shared-database multi-tenant isolation. Before multiple brands share one database/admin panel, implement brand-scoped records, indexes, storage paths and authorization checks for every tenant-owned module. See `ARCHITECTURE.md`.
