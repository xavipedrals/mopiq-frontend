/**
 * Canonical brand, entity, and structured-data definitions for Mopiq GEO/SEO.
 * Shared across runtime SEO (src/seo.js), unit tests, and build-time prerendering.
 *
 * TODO(FSRS): Once FSRS review scheduling ships across iOS/Android/Web, add FSRS
 * to FEATURE_LIST, SUMMARY_SENTENCE, comparison pages, and store listings.
 */

import { HOME_FAQ_ITEMS, PRICING_FAQ_ITEMS, faqEntryToPlainText } from './homeFaqData.js';

export const SITE_URL = 'https://mopiq.app';
export const BRAND_NAME = 'Mopiq';
export const PRODUCT_NAME = 'Mopiq Flashcards';
export const PLAN_NAME = 'Mopiq Pro';
export const APP_STORE_URL = 'https://apps.apple.com/app/anki-flashcards-study-decks/id6443485322';
export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.mopiq.app';

export const OG_IMAGE = `${SITE_URL}/marketing/hero-sync.png`;
export const LOGO_URL = `${SITE_URL}/logo-small.svg`;

export const APP_RATING = {
  value: '4.7',
  count: '1407',
};

export const SUMMARY_SENTENCE =
  'Mopiq is an AI flashcard and spaced repetition app for iPhone, iPad, Mac, Android, and the web that turns PDFs (up to 300 pages), slides, Word documents, lecture audio, YouTube videos, photos, notes, spreadsheets, and Anki (.apkg) decks into flashcards, quizzes, and image occlusion cards.';

export const SAME_AS_URLS = [
  APP_STORE_URL,
  GOOGLE_PLAY_URL,
];

export const FEATURE_LIST = [
  'AI flashcard generation from PDFs (up to 300 pages), PowerPoint slides, Word documents, lecture audio (up to 4 hours on Pro), YouTube videos, textbook/note photos (OCR), pasted notes, and spreadsheets',
  'Anki (.apkg) deck import up to 500 MB with images, cloze deletions, and image occlusion preserved',
  'Adaptive spaced repetition (Again, Hard, Good, Easy intervals with AI-optimised scheduling on Mopiq Pro)',
  'Auto-detected image occlusion masks for anatomy, diagrams, and maps',
  'AI multiple-choice quizzes and mock exams built from your own study materials',
  'Ask AI tutor explanations directly on any flashcard',
  'Built-in study timer, daily goals, streaks, and streak freezes',
  'Cloud sync across iPhone, iPad, Mac, Android, and web browsers',
];

export const SCREENSHOT_URLS = [
  `${SITE_URL}/marketing/hero-sync.png`,
  `${SITE_URL}/marketing/hero-study.png`,
  `${SITE_URL}/marketing/hero-quiz.png`,
  `${SITE_URL}/marketing/hero-decks.png`,
  `${SITE_URL}/marketing/hero-results.png`,
];

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    url: `${SITE_URL}/`,
    logo: LOGO_URL,
    sameAs: SAME_AS_URLS,
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: PRODUCT_NAME,
    url: `${SITE_URL}/`,
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

export function buildSoftwareApplicationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#app`,
    name: PRODUCT_NAME,
    alternateName: BRAND_NAME,
    description: SUMMARY_SENTENCE,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'iOS, iPadOS, macOS, Android, Web',
    url: `${SITE_URL}/`,
    downloadUrl: [APP_STORE_URL, GOOGLE_PLAY_URL],
    sameAs: SAME_AS_URLS,
    screenshot: SCREENSHOT_URLS,
    featureList: FEATURE_LIST,
    publisher: { '@id': `${SITE_URL}/#organization` },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: APP_RATING.value,
      bestRating: '5',
      worstRating: '1',
      ratingCount: APP_RATING.count,
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: 'Free forever plan (30 cards/day, cross-device sync, PDF & .apkg import); optional Mopiq Pro monthly or yearly subscription for unlimited daily reviews and AI quizzes.',
    },
  };
}

export function buildHomeFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faqEntryToPlainText(item),
      },
    })),
  };
}

export function buildPricingFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PRICING_FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

/**
 * @param {Array<{ q: string, a: string }>} faqs
 */
export function buildQaFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildAllFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      ...HOME_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faqEntryToPlainText(item),
        },
      })),
      ...PRICING_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    ],
  };
}

/**
 * @param {Array<{ name: string, path: string }>} crumbs
 */
export function buildBreadcrumbJsonLd(crumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path === '/' ? '/' : crumb.path}`,
    })),
  };
}
