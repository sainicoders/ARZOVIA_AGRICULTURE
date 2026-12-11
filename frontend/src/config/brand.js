/** Central brand identity for a separately deployable brand instance. */
const brandConfig = Object.freeze({
  key: import.meta.env.VITE_BRAND_KEY || 'arzovia-agriculture',
  name: import.meta.env.VITE_BRAND_NAME || 'ARZOVIA AGRICULTURE',
  legalName: import.meta.env.VITE_BRAND_LEGAL_NAME || 'Arzovia Agriculture',
  tagline: import.meta.env.VITE_BRAND_TAGLINE || 'B2B Agriculture Marketplace · Seeds, Fertilizers & Farming Products',
  website: import.meta.env.VITE_BRAND_WEBSITE || 'https://arzovia-company.vercel.app/',
  supportEmail: import.meta.env.VITE_BRAND_SUPPORT_EMAIL || 'hello.arzovia@gmail.com',
  phone: import.meta.env.VITE_BRAND_PHONE || '9369812127',
  areaManagerPhone: import.meta.env.VITE_BRAND_AREA_MANAGER_PHONE || '6392838853',
  areaManagerName: import.meta.env.VITE_BRAND_AREA_MANAGER_NAME || 'Kuldeep Saini',
  founderName: import.meta.env.VITE_BRAND_FOUNDER_NAME || 'Ishvari Prasad Saini',
  founderTitle: import.meta.env.VITE_BRAND_FOUNDER_TITLE || 'Founder · Software Developer',
  founderLocation: import.meta.env.VITE_BRAND_FOUNDER_LOCATION || 'Lucknow, Uttar Pradesh, India',
  founderPhoto: '/ishvari-prasad-saini-founder.webp',
  areaManagerPhoto: '/arzovia-area-manager.jpeg',
  areaManagerTitle: import.meta.env.VITE_BRAND_AREA_MANAGER_TITLE || 'Area Manager',
  address: import.meta.env.VITE_BRAND_ADDRESS || ''
});
export default brandConfig;
