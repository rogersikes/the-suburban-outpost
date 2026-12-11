// Router & Canonical URL manager for The Suburban Outpost

export type PolicySlug = 'about' | 'editorial' | 'affiliate' | 'privacy' | 'contact' | 'terms';

export const POLICY_META: Record<PolicySlug, { title: string; description: string }> = {
  about: {
    title: 'About The Suburban Outpost | Engineering Residential Autonomy',
    description: 'The Suburban Outpost publishes field-tested engineering blueprints, low-noise battery storage guides, and rainwater harvesting designs for suburban lots.'
  },
  editorial: {
    title: 'Editorial Policy & Field Testing Standards | The Suburban Outpost',
    description: 'Our rigorous editorial methodology: hands-on hardware load testing, decibel level verification, zero pay-for-play guarantee, and corrections transparency.'
  },
  affiliate: {
    title: 'Affiliate Disclosure & Monetization Transparency | The Suburban Outpost',
    description: 'Full FTC compliance disclosure regarding our participation in the Amazon Services LLC Associates Program and Google AdSense network.'
  },
  privacy: {
    title: 'Privacy Policy & Cookie Disclosures | The Suburban Outpost',
    description: 'Comprehensive privacy policy, including Google AdSense advertising cookies, DART cookie opt-outs, GDPR, and CCPA consumer rights disclosures.'
  },
  contact: {
    title: 'Contact Our Field Engineering & Editorial Team | The Suburban Outpost',
    description: 'Get in touch with The Suburban Outpost editorial staff for technical inquiries, schematics corrections, and compliance requests.'
  },
  terms: {
    title: 'Terms of Service & Engineering Disclaimers | The Suburban Outpost',
    description: 'Critical safety disclaimers regarding high-voltage electrical circuits, combustible wood heat, plumbing codes, and educational terms of use.'
  }
};

export interface RouteState {
  view: 'reader' | 'calculators' | 'console';
  articleSlug: string | null;
  category: string;
  modal: PolicySlug | null;
}

export const CATEGORY_MAP: { [slug: string]: string } = {
  'all': 'All Dispatches',
  'urban-and-fringe': 'Urban & Fringe',
  'urban-fringe': 'Urban & Fringe',
  'solar-and-power': 'Solar & Power',
  'solar-power': 'Solar & Power',
  'water-systems': 'Water Systems',
  'heating-and-stoves': 'Heating & Stoves',
  'heating-stoves': 'Heating & Stoves',
  'sanitation': 'Sanitation',
  'legal-and-codes': 'Legal & Codes',
  'legal-codes': 'Legal & Codes'
};

export const REVERSE_CATEGORY_MAP: { [name: string]: string } = {
  'All Dispatches': '/',
  'Urban & Fringe': '/category/urban-and-fringe',
  'Solar & Power': '/category/solar-and-power',
  'Water Systems': '/category/water-systems',
  'Heating & Stoves': '/category/heating-and-stoves',
  'Sanitation': '/category/sanitation',
  'Legal & Codes': '/category/legal-and-codes'
};

export function parsePath(pathname: string): RouteState {
  const clean = pathname.replace(/\/+$/, '') || '/';

  // Admin route
  if (clean === '/admin' || clean === '/console') {
    return { view: 'console', articleSlug: null, category: 'All Dispatches', modal: null };
  }

  // Interactive Calculators hub
  if (clean === '/calculators') {
    return { view: 'calculators', articleSlug: null, category: 'All Dispatches', modal: null };
  }

  // Modals / Info pages
  if (clean === '/about') {
    return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: 'about' };
  }
  if (clean === '/editorial' || clean === '/editorial-standards') {
    return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: 'editorial' };
  }
  if (clean === '/affiliate' || clean === '/affiliate-disclosure') {
    return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: 'affiliate' };
  }
  if (clean === '/privacy' || clean === '/privacy-policy') {
    return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: 'privacy' };
  }
  if (clean === '/contact' || clean === '/contact-us') {
    return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: 'contact' };
  }
  if (clean === '/terms' || clean === '/terms-of-service' || clean === '/disclaimer') {
    return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: 'terms' };
  }

  // Article route: /articles/:slug or /article/:slug
  const articleMatch = clean.match(/^\/articles?\/([a-zA-Z0-9_-]+)/);
  if (articleMatch) {
    return { view: 'reader', articleSlug: articleMatch[1], category: 'All Dispatches', modal: null };
  }

  // Category route: /category/:slug
  const catMatch = clean.match(/^\/category\/([a-zA-Z0-9_-]+)/);
  if (catMatch) {
    const matchedCategory = CATEGORY_MAP[catMatch[1].toLowerCase()] || 'All Dispatches';
    return { view: 'reader', articleSlug: null, category: matchedCategory, modal: null };
  }

  // Default Home
  return { view: 'reader', articleSlug: null, category: 'All Dispatches', modal: null };
}

export function updatePageMeta(params: {
  title: string;
  description: string;
  urlPath: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}) {
  const fullUrl = `https://thesuburbanoutpost.com${params.urlPath}`;
  document.title = params.title;

  // Robots indexing directive (noindex, nofollow for admin / backend views)
  let robotsMeta = document.querySelector('meta[name="robots"]');
  if (params.noindex) {
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow, noarchive');
  } else if (robotsMeta) {
    robotsMeta.setAttribute('content', 'index, follow');
  }

  // Meta Description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.setAttribute('name', 'description');
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute('content', params.description);

  // Canonical Link
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', fullUrl);

  // OpenGraph Tags
  const resolvedImage = params.image || 'https://thesuburbanoutpost.com/og-default.png';
  setMetaTag('property', 'og:title', params.title);
  setMetaTag('property', 'og:description', params.description);
  setMetaTag('property', 'og:url', fullUrl);
  setMetaTag('property', 'og:type', params.type || 'website');
  setMetaTag('property', 'og:image', resolvedImage);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', params.title);
  setMetaTag('name', 'twitter:description', params.description);
  setMetaTag('name', 'twitter:image', resolvedImage);
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}
