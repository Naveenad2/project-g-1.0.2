/**
 * Single source of truth for every internal URL on the site.
 * Components import from here rather than hard-coding paths.
 */
/** The live site's address, for links that leave the page (sitemap, social previews). */
export const SITE_URL = 'https://gieom.cloud';

export const routes = {
  home: '/',

  productPolicy: '/products/policy-management',
  productRegisters: '/products/risk-control-registers',
  productRegulatory: '/products/regulatory-change',
  productWorkflow: '/products/workflow-automation',
  productReporting: '/products/reporting-dashboards',

  solCompliance: '/solutions/compliance-officers',
  solConsultants: '/solutions/consultants',
  solFinancial: '/solutions/financial-services',
  solInsurance: '/solutions/insurance',
  solHealthcare: '/solutions/healthcare',
  solPublic: '/solutions/public-sector',

  trust: '/trust',
  pricing: '/pricing',
  contact: '/contact',
  demo: '/demo',
  trial: '/trial',

  about: '/about',
  partners: '/partners',
  careers: '/careers',

  privacy: '/privacy',
  terms: '/terms',
  dpa: '/dpa',
} as const;

export type RouteKey = keyof typeof routes;
