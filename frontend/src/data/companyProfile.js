import brandConfig from '../config/brand';

/** Public company copy. Keep operational claims aligned with features actually deployed. */
export const companyProfile = {
  name: brandConfig.name,
  positioning: 'A digital B2B discovery and enquiry platform for the agriculture supply ecosystem.',
  overview: 'Arzovia Agriculture brings product discovery and business enquiries into one accessible digital experience. Buyers can explore agriculture-related products, share their requirements and connect with relevant suppliers. Suppliers can present their offerings to prospective business customers through a structured catalogue and enquiry workflow.',
  mission: 'Make agriculture product discovery and supplier connections simpler, clearer and more accessible for buyers and businesses.',
  vision: 'Build a dependable digital bridge across the agriculture supply ecosystem, supporting informed discovery, meaningful business conversations and long-term relationships.',
  principles: [
    { title: 'Clarity first', description: 'Present product information and enquiry details in a way that helps buyers communicate what they need.' },
    { title: 'Useful connections', description: 'Focus on connecting a buyer’s requirement with relevant supplier conversations.' },
    { title: 'Responsible growth', description: 'Build trust through transparent communication and improve the platform as the ecosystem grows.' },
    { title: 'Technology with purpose', description: 'Use practical digital tools to make everyday business interactions easier.' }
  ],
  categories: [
    { title: 'Seeds', description: 'Discover seed offerings and share crop or variety requirements.' },
    { title: 'Fertilizers & plant nutrition', description: 'Explore nutrient and soil-support product enquiries.' },
    { title: 'Crop protection', description: 'Find product information and connect about crop-care requirements.' },
    { title: 'Irrigation & equipment', description: 'Enquire about irrigation solutions, tools and agricultural equipment.' },
    { title: 'Other agriculture supplies', description: 'Raise requirements for related products used across agricultural operations.' }
  ],
  buyerSteps: [
    { title: 'Explore', description: 'Browse the catalogue and review available product information.' },
    { title: 'Describe your requirement', description: 'Share products, quantities and delivery location through the enquiry form.' },
    { title: 'Connect', description: 'The platform team can coordinate the enquiry with a relevant supplier.' }
  ],
  roadmap: [
    { title: 'Richer product discovery', description: 'Improve catalogue search, product details and category navigation.' },
    { title: 'Stronger supplier experience', description: 'Make supplier information and enquiry coordination more structured.' },
    { title: 'Regional accessibility', description: 'Continue improving language and mobile experiences for users across regions.' },
    { title: 'Operational transparency', description: 'Gradually add clearer enquiry updates and communication workflows.' }
  ]
};
