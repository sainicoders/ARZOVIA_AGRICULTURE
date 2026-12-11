/** Central brand identity. Values are read at runtime after dotenv is initialized. */
export function getBrandConfig() {
  return Object.freeze({
    key: process.env.BRAND_KEY || 'arzovia-agriculture',
    name: process.env.BRAND_NAME || 'ARZOVIA AGRICULTURE',
    legalName: process.env.BRAND_LEGAL_NAME || 'Arzovia Agriculture',
    tagline: process.env.BRAND_TAGLINE || 'B2B Agriculture Marketplace · Seeds, Fertilizers & Farming Products',
    website: process.env.BRAND_WEBSITE || 'https://arzovia-company.vercel.app/',
    supportEmail: process.env.BRAND_SUPPORT_EMAIL || 'hello.arzovia@gmail.com',
    phone: process.env.BRAND_PHONE || '9369812127',
    areaManagerPhone: process.env.BRAND_AREA_MANAGER_PHONE || '6392838853',
    areaManagerName: process.env.BRAND_AREA_MANAGER_NAME || 'Kuldeep Saini',
    founderName: process.env.BRAND_FOUNDER_NAME || 'Ishvari Prasad Saini',
    founderTitle: process.env.BRAND_FOUNDER_TITLE || 'Founder - Software Developer',
    founderLocation: process.env.BRAND_FOUNDER_LOCATION || 'Lucknow, Uttar Pradesh, India',
    founderEmail: process.env.BRAND_FOUNDER_EMAIL || 'sainicoders2.0@gmail.com',
    address: process.env.BRAND_ADDRESS || ''
  });
}
