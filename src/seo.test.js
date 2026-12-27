import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PUBLIC_ROUTE_MANIFEST, seoForPath } from './seoPaths.js';
import { HOME_FAQ_ITEMS } from './seo/homeFaqData.js';
import {
  GEO_LOCALES,
  buildLocalizedGeoPath,
  parseLocalizedGeoPath,
} from './seo/geoLocales.js';
import { ALL_MARKETING_PAGES } from './seo/pages/index.js';
import { SUPPORT_LOCALES, buildSupportPath, parseSupportPath } from './seo/supportData.js';
import {
  buildAllFaqJsonLd,
  buildHomeFaqJsonLd,
  buildOrganizationJsonLd,
  buildPricingFaqJsonLd,
  buildSoftwareApplicationJsonLd,
} from './seo/siteData.js';

describe('seoForPath', () => {
  it('indexes all public marketing, localized GEO, comparison, feature, use-case, platform, and info pages', () => {
    assert.equal(seoForPath('/').indexable, true);
    assert.equal(seoForPath('/').titleKey, 'seo.homeTitle');
    assert.equal(seoForPath('/pricing').indexable, true);
    assert.equal(seoForPath('/pricing').canonicalPath, '/pricing');
    assert.equal(seoForPath('/pricing/').canonicalPath, '/pricing');
    assert.equal(seoForPath('/about').indexable, true);
    assert.equal(seoForPath('/about').canonicalPath, '/about');
    assert.equal(seoForPath('/faq').indexable, true);
    assert.equal(seoForPath('/faq').canonicalPath, '/faq');
    assert.equal(seoForPath('/support').indexable, true);
    assert.equal(seoForPath('/support').canonicalPath, '/support');
    assert.equal(seoForPath('/support').hasHreflang, true);
    assert.equal(seoForPath('/support').hreflangGroup, 'support');
    for (const loc of SUPPORT_LOCALES) {
      const sp = buildSupportPath(loc.code);
      const spec = seoForPath(sp);
      assert.equal(spec.indexable, true, `${sp} should be indexable`);
      assert.equal(spec.canonicalPath, sp);
      assert.equal(spec.locale, loc.code);
      assert.equal(spec.hreflangGroup, 'support');
    }
    assert.equal(seoForPath('/he/support').canonicalPath, '/he/support');
    assert.equal(seoForPath('/zh-Hans/support').canonicalPath, '/zh-Hans/support');
    assert.equal(seoForPath('/compare/mopiq-vs-anki').indexable, true);
    assert.equal(seoForPath('/compare/mopiq-vs-anki').hasHreflang, true);
    assert.equal(seoForPath('/es/compare/mopiq-vs-anki').indexable, true);
    assert.equal(seoForPath('/es/compare/mopiq-vs-anki').locale, 'es');
    assert.equal(seoForPath('/es/compare/mopiq-vs-anki').canonicalPath, '/es/compare/mopiq-vs-anki');
    assert.equal(seoForPath('/ja/pdf-to-flashcards').locale, 'ja');
    assert.equal(seoForPath('/de/about').canonicalPath, '/de/about');
    assert.equal(seoForPath('/fr/faq').canonicalPath, '/fr/faq');
    assert.equal(seoForPath('/pt/use-cases/medical-school').locale, 'pt');
    assert.equal(seoForPath('/privacy').canonicalPath, '/privacy');
    assert.equal(seoForPath('/terms').titleKey, 'seo.termsTitle');
    assert.equal(seoForPath('/refund').canonicalPath, '/refund');
    assert.equal(seoForPath('/refund').titleKey, 'seo.refundTitle');
    assert.equal(
      PUBLIC_ROUTE_MANIFEST.length,
      7 + SUPPORT_LOCALES.length + ALL_MARKETING_PAGES.length * GEO_LOCALES.length,
    );
  });

  it('parses and builds localized GEO and Support paths cleanly', () => {
    assert.deepEqual(parseLocalizedGeoPath('/es/compare/mopiq-vs-anki'), {
      locale: 'es',
      basePath: '/compare/mopiq-vs-anki',
    });
    assert.deepEqual(parseLocalizedGeoPath('/compare/mopiq-vs-anki'), {
      locale: 'en',
      basePath: '/compare/mopiq-vs-anki',
    });
    assert.equal(buildLocalizedGeoPath('/compare/mopiq-vs-anki', 'en'), '/compare/mopiq-vs-anki');
    assert.equal(buildLocalizedGeoPath('/compare/mopiq-vs-anki', 'de'), '/de/compare/mopiq-vs-anki');
    assert.deepEqual(parseSupportPath('/support'), { isSupport: true, locale: 'en' });
    assert.deepEqual(parseSupportPath('/he/support'), { isSupport: true, locale: 'he' });
    assert.deepEqual(parseSupportPath('/zh-Hans/support'), { isSupport: true, locale: 'zh-Hans' });
    assert.deepEqual(parseSupportPath('/about'), { isSupport: false, locale: null });
    assert.equal(buildSupportPath('en'), '/support');
    assert.equal(buildSupportPath('zh-Hans'), '/zh-Hans/support');
  });

  it('keeps app and stub pages out of search results', () => {
    assert.equal(seoForPath('/decks').indexable, false);
    assert.equal(seoForPath('/decks/abc/study').indexable, false);
    assert.equal(seoForPath('/profile').indexable, false);
    assert.equal(seoForPath('/contact').indexable, false);
    assert.equal(seoForPath('/missing').canonicalPath, null);
  });

  it('keeps FAQPage, SoftwareApplication, and marketing copy synced with Mopiq Pro naming', () => {
    const faq = buildHomeFaqJsonLd();
    assert.equal(faq.mainEntity.length, HOME_FAQ_ITEMS.length);
    const faqText = JSON.stringify(faq);
    assert.match(faqText, /Mopiq Pro/);
    assert.doesNotMatch(faqText, /Mopiq Plus/);
    assert.doesNotMatch(faqText, /PDF, YouTube, audio, and premade decks stay in the iOS app/);

    const pricingFaq = buildPricingFaqJsonLd();
    assert.equal(pricingFaq.mainEntity.length, 4);
    assert.match(JSON.stringify(pricingFaq), /Mopiq Pro/);

    const allFaq = buildAllFaqJsonLd();
    assert.equal(allFaq.mainEntity.length, HOME_FAQ_ITEMS.length + 4);

    const allPagesJson = JSON.stringify(ALL_MARKETING_PAGES);
    assert.doesNotMatch(allPagesJson, /Mopiq Plus/);

    const app = buildSoftwareApplicationJsonLd();
    assert.equal(app.aggregateRating.ratingCount, '1407');
    assert.ok(Array.isArray(app.sameAs) && app.sameAs.length >= 2);
    assert.ok(Array.isArray(app.featureList) && app.featureList.length >= 6);

    const org = buildOrganizationJsonLd();
    assert.equal(org['@type'], 'Organization');
    assert.equal(org.url, 'https://mopiq.app/');
  });
});
