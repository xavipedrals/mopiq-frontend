import {
  DEFAULT_GEO_LOCALE,
  GEO_LOCALES,
  buildLocalizedGeoPath,
  parseLocalizedGeoPath,
} from './seo/geoLocales.js';
import { ALL_MARKETING_PAGES, MARKETING_PAGE_BY_PATH } from './seo/pages/index.js';
import {
  SUPPORT_LOCALES,
  buildSupportPath,
  getSupportPageCopy,
  parseSupportPath,
} from './seo/supportData.js';

const CORE_PUBLIC_ROUTES = [
  {
    path: '/',
    basePath: '/',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    titleKey: 'seo.homeTitle',
    descriptionKey: 'seo.homeDescription',
    changefreq: 'weekly',
    priority: '1.0',
    breadcrumbName: 'Home',
    llmsSummary: 'Mopiq AI Flashcards & Spaced Repetition overview for iPhone, iPad, Mac, Android, and web.',
  },
  {
    path: '/pricing',
    basePath: '/pricing',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    title: 'Mopiq Pricing — Free & Mopiq Pro Plans',
    description:
      'Start studying free on iPhone, iPad, Mac, Android, and web (30 cards/day, PDFs up to 300 pages, 60-min audio, Anki .apkg import). Upgrade to Mopiq Pro for unlimited reviews and AI quizzes.',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'Pricing',
    llmsSummary: 'Free vs. Mopiq Pro plans, daily limits, audio/PDF/.apkg allowances, and billing FAQ.',
  },
  {
    path: '/privacy',
    basePath: '/privacy',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    titleKey: 'seo.privacyTitle',
    descriptionKey: 'seo.privacyDescription',
    changefreq: 'yearly',
    priority: '0.3',
    breadcrumbName: 'Privacy Policy',
    llmsSummary: 'Privacy policy explaining how Mopiq handles user data and study materials.',
  },
  {
    path: '/terms',
    basePath: '/terms',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    titleKey: 'seo.termsTitle',
    descriptionKey: 'seo.termsDescription',
    changefreq: 'yearly',
    priority: '0.3',
    breadcrumbName: 'Terms of Service',
    llmsSummary: 'Terms of service governing Mopiq Flashcards apps and website.',
  },
  {
    path: '/refund',
    basePath: '/refund',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    titleKey: 'seo.refundTitle',
    descriptionKey: 'seo.refundDescription',
    changefreq: 'yearly',
    priority: '0.3',
    breadcrumbName: 'Refund Policy',
    llmsSummary: 'Subscription cancellation and refund policy across App Store, Google Play, and Paddle.',
  },
  {
    path: '/delete-account',
    basePath: '/delete-account',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    title: 'Delete your account — Mopiq Flashcards',
    description: 'How to delete your Mopiq Flashcards account and associated data from the web or by email.',
    changefreq: 'yearly',
    priority: '0.2',
    breadcrumbName: 'Delete account',
    inSitemap: false,
  },
  {
    path: '/delete-data',
    basePath: '/delete-data',
    locale: DEFAULT_GEO_LOCALE,
    hasHreflang: false,
    title: 'Delete selected data — Mopiq Flashcards',
    description: 'How to request deletion of specific Mopiq Flashcards data while keeping your account.',
    changefreq: 'yearly',
    priority: '0.2',
    breadcrumbName: 'Delete data',
    inSitemap: false,
  },
];

const MARKETING_PUBLIC_ROUTES = GEO_LOCALES.flatMap((loc) =>
  ALL_MARKETING_PAGES.map((page) => {
    const localizedPath = buildLocalizedGeoPath(page.path, loc.code);
    return {
      path: localizedPath,
      basePath: page.path,
      locale: loc.code,
      hasHreflang: true,
      title: page.title,
      description: page.description,
      changefreq: 'monthly',
      priority: page.kind === 'comparison' || page.kind === 'roundup' ? '0.85' : '0.8',
      categoryLabel: page.categoryLabel,
      breadcrumbName: page.breadcrumbName,
      llmsSummary: loc.code === DEFAULT_GEO_LOCALE ? page.llmsSummary : undefined,
    };
  }),
);

const SUPPORT_PUBLIC_ROUTES = SUPPORT_LOCALES.map((loc) => {
  const copy = getSupportPageCopy(loc.code);
  return {
    path: buildSupportPath(loc.code),
    basePath: '/support',
    locale: loc.code,
    hasHreflang: true,
    hreflangGroup: 'support',
    title: copy.title,
    description: copy.description,
    changefreq: 'monthly',
    priority: '0.7',
    breadcrumbName: copy.breadcrumbName,
    llmsSummary:
      loc.code === DEFAULT_GEO_LOCALE
        ? 'Official Mopiq Help Center (localized in 14 languages) with setup guides, login help, billing/refund instructions, and support@mopiq.app.'
        : undefined,
  };
});

export const PUBLIC_ROUTE_MANIFEST = [
  ...CORE_PUBLIC_ROUTES,
  ...SUPPORT_PUBLIC_ROUTES,
  ...MARKETING_PUBLIC_ROUTES,
];

const PUBLIC_ROUTE_MAP = new Map(PUBLIC_ROUTE_MANIFEST.map((entry) => [entry.path, entry]));

export function seoForPath(path) {
  const clean = String(path || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const match = PUBLIC_ROUTE_MAP.get(clean);
  if (match) {
    return {
      title: match.title,
      titleKey: match.titleKey,
      description: match.description,
      descriptionKey: match.descriptionKey,
      categoryLabel: match.categoryLabel,
      breadcrumbName: match.breadcrumbName,
      locale: match.locale,
      basePath: match.basePath,
      hasHreflang: Boolean(match.hasHreflang),
      hreflangGroup: match.hreflangGroup || (match.hasHreflang ? 'geo' : null),
      indexable: true,
      canonicalPath: match.path,
    };
  }
  const supportParsed = parseSupportPath(clean);
  if (supportParsed.isSupport) {
    const copy = getSupportPageCopy(supportParsed.locale);
    return {
      title: copy.title,
      description: copy.description,
      breadcrumbName: copy.breadcrumbName,
      locale: supportParsed.locale,
      basePath: '/support',
      hasHreflang: true,
      hreflangGroup: 'support',
      indexable: true,
      canonicalPath: buildSupportPath(supportParsed.locale),
    };
  }
  const parsed = parseLocalizedGeoPath(clean);
  if (parsed.locale !== DEFAULT_GEO_LOCALE && MARKETING_PAGE_BY_PATH.has(parsed.basePath)) {
    const base = MARKETING_PAGE_BY_PATH.get(parsed.basePath);
    return {
      title: base.title,
      description: base.description,
      categoryLabel: base.categoryLabel,
      breadcrumbName: base.breadcrumbName,
      locale: parsed.locale,
      basePath: parsed.basePath,
      hasHreflang: true,
      hreflangGroup: 'geo',
      indexable: true,
      canonicalPath: buildLocalizedGeoPath(parsed.basePath, parsed.locale),
    };
  }
  if (clean === '/auth/action') {
    return {
      title: 'Verify your email — Mopiq',
      description: 'Confirm your email address for Mopiq.',
      indexable: false,
      canonicalPath: null,
      hasHreflang: false,
    };
  }
  return {
    titleKey: 'seo.appTitle',
    descriptionKey: 'seo.homeDescription',
    indexable: false,
    canonicalPath: null,
    hasHreflang: false,
  };
}
