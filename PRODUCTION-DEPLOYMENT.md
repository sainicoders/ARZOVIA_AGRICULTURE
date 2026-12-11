# Arzovia Agriculture — Production Deployment Runbook

This repository is prepared for deployment, but it is **not live yet**. A production release requires access to the owner's hosting, database and DigitalOcean accounts, verified environment variables, domain/DNS configuration and a post-deployment smoke test. Do not put secrets in Git or in frontend `VITE_` variables.

## 1. Architecture

- `frontend/`: React + Vite public website and admin interface.
- `backend/`: Express API, MongoDB models, authentication, catalogue, enquiries, suppliers and quotations.
- `backend/src/controllers/` and `backend/src/services/`: quotation HTTP/business layers.
- `backend/src/config/` and `frontend/src/config/`: deployment-specific brand configuration.
- `frontend/src/components/about/`: company-led About page.
- `frontend/src/data/`: editable public company content.
- `frontend/src/utils/`: quotation PDF and shared browser utilities.

The existing product, enquiry and admin workflows remain in their established modules to reduce regression risk. New feature work should use feature folders with `components/`, `pages/`, `services/` and backend `routes/`, `controllers/`, `services/`, `models/` rather than expanding the main application entry file indefinitely.

## 2. Required production services

1. MongoDB Atlas (production database and restricted network access).
2. Node.js hosting for `backend/` (Render, Railway, DigitalOcean App Platform or equivalent).
3. Static hosting for `frontend/` (Vercel, Netlify or equivalent).
4. DigitalOcean Spaces if remote product-image storage is required.
5. A domain with HTTPS and DNS configured for the frontend and API.

## 3. Frontend deployment

Build command: `npm ci && npm run build`
Output directory: `dist`

Set these environment variables in the frontend host before building:

- `VITE_API_URL=https://YOUR_API_DOMAIN/api`
- `VITE_BRAND_KEY=arzovia-agriculture`
- `VITE_BRAND_NAME=ARZOVIA AGRICULTURE`
- `VITE_BRAND_SUPPORT_EMAIL=hello.arzovia@gmail.com`
- `VITE_BRAND_PHONE=9369812127`
- `VITE_BRAND_AREA_MANAGER_NAME=Kuldeep Saini`
- `VITE_BRAND_AREA_MANAGER_PHONE=6393838853`
- `VITE_BRAND_FOUNDER_NAME=Ishvari Prasad Saini`

Configure SPA rewrite/fallback so application routes such as `/about`, `/products` and `/admin` serve `index.html`.

## 4. Backend deployment

Working directory: `backend/`
Install command: `npm install` (generate and commit a lockfile from a trusted development environment, then use `npm ci` in CI)
Start command: `npm start`

Required environment variables:

- `NODE_ENV=production`
- `PORT` (provided by host)
- `MONGO_URI` (production MongoDB connection string)
- `JWT_SECRET` (random secret, minimum 32 characters; use a secret manager)
- `CLIENT_ORIGIN=https://YOUR_FRONTEND_DOMAIN` (comma-separated exact origins only if multiple are required)
- `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` when the frontend and API are on different sites; production cookies are HTTP-only and default to `SameSite=None; Secure`.
- `COOKIE_DOMAIN` only when intentionally sharing cookies across trusted subdomains; leave unset for separate frontend/API hosts.
- `BRAND_KEY=arzovia-agriculture`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` only for the one-time initial seed operation
- `STORAGE_DRIVER=spaces` when Spaces is configured, otherwise `local`
- `DO_SPACES_REGION`, `DO_SPACES_ENDPOINT`, `DO_SPACES_BUCKET`, `DO_SPACES_KEY`, `DO_SPACES_SECRET`, and optional `DO_SPACES_CDN_URL` for Spaces

Set `TRUST_PROXY=true` only when the API is behind a trusted reverse proxy that sets forwarding headers correctly. Keep database and Spaces credentials only in the backend host's secret settings.
Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` to enable customer password-reset email. Password reset returns an explicit unavailable error when SMTP is not configured.

## 5. Initial administrator

The seed script now creates the configured admin only if that email does not already exist. It does not reset an existing admin password. Configure `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 14 characters in the backend environment, then run `npm run seed` once. Remove the seed-only password variable from the deployment environment after initialization if your host supports one-off jobs. Never use demo credentials in production.

## 6. DigitalOcean Spaces

Create a private access key scoped to the required Space where possible. Configure public-read access for product images using the Space's supported access policy/CDN configuration. Verify a test image upload and public CDN retrieval before switching production traffic. Keep legacy `/uploads` static serving enabled during migration so existing MongoDB image paths continue to resolve. Existing local images are not automatically copied to Spaces.

If the Space rejects object ACLs, update `backend/src/upload.js` to omit the `ACL` property and configure public read through the Space's access policy instead. Do not make the entire bucket public unless that is the intended access model.

## 7. Pre-launch checklist

- [ ] Production MongoDB created, backups enabled and network access restricted.
- [ ] Production secrets set in host secret manager; no `.env` committed.
- [ ] Admin seeded once with a unique password; login and password change tested.
- [ ] Exact frontend origin configured in API CORS.
- [ ] HTTPS and custom domain verified.
- [ ] Frontend production build succeeds in CI.
- [ ] API `/api/health` responds successfully.
- [ ] Public catalogue, product details, categories, public supplier directory, customer registration/login, seven-day customer session, customer logout, password reset and authenticated enquiry workflows tested end-to-end.
- [ ] Customer session cookie, CSRF protection and cross-site frontend/API cookie configuration verified over HTTPS.
- [ ] Admin login/logout, product create/update, image upload, quotation PDF and email workflows tested end-to-end.
- [ ] Mobile navigation, About, product catalogue, enquiry form and admin screens checked at phone/tablet/desktop widths.
- [ ] Existing local image URLs verified after enabling Spaces.
- [ ] SMTP delivery tested if email is enabled.
- [ ] Error logging, database backup and restore process reviewed.
- [ ] Privacy policy, terms, supplier verification and product/regulatory disclaimers reviewed before public launch.

## 8. Release status

Source changes and static syntax checks are not the same as a production release. No hosting credentials, production database, DNS or Spaces credentials were supplied with this project handoff, so deployment and live transaction testing must be completed by the account owner. Frontend dependency installation/build could not be verified in the offline build environment; run the documented CI build before publishing.
