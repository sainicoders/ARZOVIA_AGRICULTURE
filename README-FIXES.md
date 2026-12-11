# Arzovia Agriculture – Quotation, Brand and Language update

## Included
- Existing quotation preview, edit, download, print and WhatsApp/email actions are connected in the frontend.
- Bulk enquiry product rows stay together in one quotation.
- Buyer quotation access is restricted to the buyer's own records.
- Quotation business logic is separated into route/controller/service files.
- Brand settings are centralized for frontend and backend.
- Founder profile details from the supplied resume are included in the footer: role, summary, skills, experience, education, GitHub and LinkedIn.
- Company support phone/email, Area Manager contact and company website are included.
- Founder and Area Manager images are included.
- Language selector includes English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Urdu.
- Language selection persists in browser storage; Urdu sets RTL document direction.
- Quotation PDF generation uses bundled Noto script fonts and canvas rendering to avoid the previous Helvetica/Devanagari corruption.

## Important language limitations
This is an extensible 11-language starter, not automatic translation for every language worldwide. New locale dictionaries must be added for additional languages. Some admin labels and dynamically entered product/supplier content may remain in English or in their original entered language unless a translation is added. No machine translation service/API is configured.

## PDF limitation
Quotation PDFs are rasterized from browser canvas so complex scripts render visually. Text inside the PDF is not selectable/searchable. Test each selected language in the target browser before sending a quotation to customers.

## Setup
1. Extract the project.
2. Copy `backend/.env.example` to `backend/.env`; configure MongoDB, JWT secret, CORS and SMTP if email sending is needed.
3. Copy `frontend/.env.example` to `frontend/.env`; configure `VITE_API_URL`.
4. Run `npm install` and `npm run dev` in each folder.
5. Run `npm run build` in both folders before deployment.

No production credentials are included. If previously exposed credentials were used, rotate them.

## Multi-brand roadmap
Brand configuration is centralized and the quotation module follows routes/controllers/services separation. Shared-database multi-tenant isolation is not included. Before several brands share one database, all records, indexes, storage, APIs and authorization must be scoped by `brandId`.
