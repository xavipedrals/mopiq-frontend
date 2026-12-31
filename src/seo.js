import { SITE_URL } from './constants';
import { getLocale, t, localeTag } from './i18n';
import { seoForPath } from './seoPaths';
import {
  DEFAULT_GEO_LOCALE,
  GEO_LOCALES,
  buildLocalizedGeoPath,
  getCachedGeoLocalePack,
  loadGeoLocalePack,
} from './seo/geoLocales.js';
import { MARKETING_PAGE_BY_PATH } from './seo/pages/index.js';
import {
  SUPPORT_LOCALES,
  buildSupportPath,
  getSupportLocaleInfo,
  getSupportPageCopy,
} from './seo/supportData.js';
import {
  OG_IMAGE,
  buildAllFaqJsonLd,
  buildBreadcrumbJsonLd,
  buildHomeFaqJsonLd,
  buildOrganizationJsonLd,
  buildPricingFaqJsonLd,
  buildQaFaqJsonLd,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
} from './seo/siteData.js';

let seoApplyToken = 0;

function upsertMeta(attr, key, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function syncHreflangLinks(basePath, hreflangGroup) {
  if (typeof document === 'undefined') return;
  document.head.querySelectorAll('link[data-mopiq-hreflang="1"]').forEach((el) => el.remove());
  if (!basePath) return;

  const entries = hreflangGroup === 'support'
    ? [
        ...SUPPORT_LOCALES.map((loc) => ({
          hreflang: loc.hreflang,
          href: `${SITE_URL}${buildSupportPath(loc.code)}`,
        })),
        {
          hreflang: 'x-default',
          href: `${SITE_URL}/support`,
        },
      ]
    : [
        ...GEO_LOCALES.map((loc) => ({
          hreflang: loc.hreflang,
          href: `${SITE_URL}${buildLocalizedGeoPath(basePath, loc.code)}`,
        })),
        {
          hreflang: 'x-default',
          href: `${SITE_URL}${buildLocalizedGeoPath(basePath, DEFAULT_GEO_LOCALE)}`,
        },
      ];

  for (const item of entries) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', item.hreflang);
    link.setAttribute('href', item.href);
    link.setAttribute('data-mopiq-hreflang', '1');
    document.head.appendChild(link);
  }
}

function upsertJsonLd(id, data) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById(id);
  if (!data) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.id = id;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function writeSeoToDom(spec, cleanPath, localePack) {
  const locale = spec.locale || DEFAULT_GEO_LOCALE;
  const basePath = spec.basePath || spec.canonicalPath;
  let title = spec.title ?? t(spec.titleKey);
  let description = spec.description ?? t(spec.descriptionKey);
  let breadcrumbName = spec.breadcrumbName;
  let faqJsonLd = null;

  if (spec.canonicalPath === '/') {
    faqJsonLd = buildHomeFaqJsonLd();
  } else if (spec.canonicalPath === '/pricing') {
    faqJsonLd = buildPricingFaqJsonLd();
  } else if (basePath === '/support') {
    const supportCopy = getSupportPageCopy(locale);
    title = supportCopy.title;
    description = supportCopy.description;
    breadcrumbName = supportCopy.breadcrumbName;
    faqJsonLd = buildQaFaqJsonLd(
      supportCopy.articles.map((item) => ({
        q: item.q.replace(/^[^\p{L}\p{N}]+/u, '').trim(),
        a: item.paragraphs.join('\n\n'),
      })),
    );
  } else if (basePath === '/faq') {
    if (localePack?.FAQ_PAGE) {
      title = localePack.FAQ_PAGE.title;
      description = localePack.FAQ_PAGE.description;
      breadcrumbName = localePack.FAQ_PAGE.breadcrumbName;
      faqJsonLd = buildQaFaqJsonLd([
        ...(localePack.FAQ_PAGE.homeFaqs || []),
        ...(localePack.FAQ_PAGE.pricingFaqs || []),
      ]);
    } else {
      faqJsonLd = buildAllFaqJsonLd();
    }
  } else if (basePath === '/about') {
    if (localePack?.ABOUT_PAGE) {
      title = localePack.ABOUT_PAGE.title;
      description = localePack.ABOUT_PAGE.description;
      breadcrumbName = localePack.ABOUT_PAGE.breadcrumbName;
    }
  } else if (basePath && MARKETING_PAGE_BY_PATH.has(basePath)) {
    const localized = localePack?.PAGES_BY_BASE_PATH?.[basePath] || MARKETING_PAGE_BY_PATH.get(basePath);
    if (localized) {
      title = localized.title;
      description = localized.description;
      breadcrumbName = localized.breadcrumbName;
      faqJsonLd = localized.faqs?.length ? buildQaFaqJsonLd(localized.faqs) : null;
    }
  }

  const canonical = spec.canonicalPath == null
    ? null
    : `${SITE_URL}${spec.canonicalPath === '/' ? '/' : spec.canonicalPath}`;

  const activeLocale = spec.hasHreflang ? locale : getLocale();
  document.documentElement.lang = activeLocale;
  document.documentElement.dir = basePath === '/support'
    ? getSupportLocaleInfo(locale).dir
    : (activeLocale === 'he' ? 'rtl' : 'ltr');

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', spec.indexable ? 'index,follow' : 'noindex,nofollow');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonical || `${SITE_URL}/`);
  upsertMeta('property', 'og:image', OG_IMAGE);
  upsertMeta('property', 'og:locale', spec.hasHreflang ? locale : localeTag());
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', OG_IMAGE);
  upsertLink('canonical', canonical);
  syncHreflangLinks(spec.hasHreflang ? basePath : null, spec.hreflangGroup);

  upsertJsonLd('mopiq-org-jsonld', buildOrganizationJsonLd());
  upsertJsonLd('mopiq-app-jsonld', buildSoftwareApplicationJsonLd());
  upsertJsonLd('mopiq-website-jsonld', spec.canonicalPath === '/' ? buildWebSiteJsonLd() : null);
  upsertJsonLd('mopiq-faq-jsonld', faqJsonLd);

  if (spec.canonicalPath && spec.canonicalPath !== '/' && breadcrumbName) {
    upsertJsonLd(
      'mopiq-breadcrumb-jsonld',
      buildBreadcrumbJsonLd([
        { name: 'Mopiq', path: '/' },
        { name: breadcrumbName, path: spec.canonicalPath },
      ]),
    );
  } else {
    upsertJsonLd('mopiq-breadcrumb-jsonld', null);
  }

  if (typeof window !== 'undefined') {
    window.__MOPIQ_SEO_READY__ = cleanPath;
  }
}

export function applySeo(route) {
  if (typeof document === 'undefined') return;
  const rawPath = route?.path || '/';
  const cleanPath = String(rawPath).split('?')[0].replace(/\/+$/, '') || '/';
  const spec = seoForPath(cleanPath);
  const token = ++seoApplyToken;

  if (
    spec.locale
    && spec.locale !== DEFAULT_GEO_LOCALE
    && spec.hasHreflang
    && spec.hreflangGroup !== 'support'
  ) {
    const cached = getCachedGeoLocalePack(spec.locale);
    if (cached) {
      writeSeoToDom(spec, cleanPath, cached);
      return;
    }
    if (typeof window !== 'undefined') {
      window.__MOPIQ_SEO_READY__ = null;
    }
    void loadGeoLocalePack(spec.locale).then((pack) => {
      if (token !== seoApplyToken) return;
      writeSeoToDom(spec, cleanPath, pack);
    });
    return;
  }

  writeSeoToDom(spec, cleanPath, null);
}
