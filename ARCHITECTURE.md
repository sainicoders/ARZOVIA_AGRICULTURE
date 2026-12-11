# Arzovia Platform Architecture

## Current structure

```text
arzovia-agriculture/
├── frontend/
│   ├── public/                 # Static assets, team photos, fonts, robots.txt
│   └── src/
│       ├── components/about/   # Company-led About page
│       ├── config/             # Public brand configuration
│       ├── data/               # Public company profile/content
│       ├── utils/              # PDF and shared utilities
│       ├── App.jsx             # Existing route composition and legacy screens
│       ├── i18n.jsx            # Language provider and dictionaries
│       └── style.css           # Global and page styles
├── backend/
│   └── src/
│       ├── config/             # Server-side brand configuration
│       ├── controllers/        # HTTP controllers
│       ├── routes/             # Express route modules
│       ├── services/           # Business logic
│       ├── models.js           # Existing Mongoose model registry
│       ├── middleware.js       # Authentication and authorization
│       ├── upload.js           # Validated local/Spaces image storage
│       └── server.js           # API bootstrap and middleware
├── ARCHITECTURE.md
└── PRODUCTION-DEPLOYMENT.md
```

The About page content is maintained separately from the route shell. The main `App.jsx` still contains older product/admin screens for compatibility; these should be extracted feature-by-feature with regression coverage rather than moved in one risky rewrite. See `PRODUCTION-DEPLOYMENT.md` for deployment prerequisites and launch checks.

## Current structure

The quotation module now follows a layered MVC pattern:

- `backend/src/models/` (existing shared `models.js` remains the model registry for compatibility)
- `backend/src/controllers/quotationController.js` — HTTP request/response handling
- `backend/src/services/quotationService.js` — quotation business rules and calculations
- `backend/src/routes/quotations.js` — route definitions and middleware only
- `frontend/src/config/brand.js` — centralized browser-visible brand identity
- `backend/src/config/brand.js` — centralized server-side brand identity configuration

Existing product, supplier, category, enquiry and authentication routes are intentionally left in place in this targeted repair to avoid destabilizing working features. New modules should follow the same controller/service/model separation; existing modules can be migrated one at a time with regression tests.

## Preparing for multiple brands

Brand identity values are centralized and can be configured per deployment using the `VITE_BRAND_*` and `BRAND_*` environment variables. This supports separate branded deployments without copying hard-coded branding throughout the UI and quotation PDF.

This is **brand-configuration readiness, not yet multi-tenant data isolation**. Before multiple brands share one database/admin instance, implement and test:

1. A `Brand` model with immutable brand key and configuration.
2. A required `brandId` reference on every tenant-owned record (products, categories, suppliers, enquiries, quotations, buyer accounts and uploads).
3. Tenant-scoped repository/service queries on every read, update, delete, search, export and file access.
4. Brand-scoped unique indexes (for example `{ brandId, slug }`, `{ brandId, enquiryNo }`, `{ brandId, quotationNo }`, `{ brandId, enquiry }`).
5. Brand-aware admin roles, buyer access rules, email/PDF templates and storage paths.
6. A safe migration assigning existing Arzovia records to the Arzovia brand before enabling tenant filtering.
7. Automated cross-brand access tests proving one brand cannot read or mutate another brand's data.

Do not enable shared-database multi-tenancy by only adding a `brandId` field; every query and unique index must be tenant-scoped first.

## Brand and language layer
- Shared visible brand defaults are centralized in frontend and backend config modules.
- English/Hindi UI selection is persisted in browser local storage and provided through `LanguageProvider`.
- User-supplied founder and area-manager images are stored under `frontend/public/` and rendered in the footer.
- This is still a single-brand deployment configuration; cross-brand data isolation remains a separate future architecture task.
