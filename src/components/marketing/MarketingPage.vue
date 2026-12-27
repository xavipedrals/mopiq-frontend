<template>
  <MarketingShell v-slot="{ openLogin, locale, basePath, ui, localePack, geoReady }">
    <article
      v-if="resolvePage(basePath, localePack)"
      class="mp-article"
      :data-geo-ready="geoReady ? 'true' : 'false'"
    >
      <template v-for="page in [resolvePage(basePath, localePack)]" :key="`${locale}:${page.path}`">
        <!-- Breadcrumb & Hero -->
        <header class="mp-hero">
          <nav class="mp-crumb" aria-label="Breadcrumb">
            <router-link to="/">{{ ui.crumbHome }}</router-link>
            <span aria-hidden="true">/</span>
            <span>{{ page.categoryLabel }}</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ page.breadcrumbName }}</span>
          </nav>

          <span class="mp-pill">{{ page.pill }}</span>

          <h1 class="mp-h1">
            <template v-if="page.h1Before">{{ locale === 'ja' ? page.h1Before : `${page.h1Before} ` }}</template>
            <span class="mp-hl">{{ page.h1Highlight }}</span>
            <template v-if="page.h1After">{{ locale === 'ja' ? page.h1After : ` ${page.h1After}` }}</template>
          </h1>

          <section class="mp-verdict" :aria-label="ui.quickAnswer">
            <span class="mp-verdict-label">{{ ui.quickAnswer }}</span>
            <p>{{ page.quickAnswer }}</p>
          </section>

          <div class="mp-hero-actions">
            <button type="button" class="mp-cta primary" @click="openLogin">
              <svg class="mp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z" />
              </svg>
              {{ ui.ctaWeb }}
            </button>
            <a class="mp-cta" :href="appStoreUrl" target="_blank" rel="noopener">
              <svg class="mp-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M16.52 12.63c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.59-2.98-1.61-1.26-.13-2.47.74-3.11.74-.64 0-1.63-.72-2.69-.7-1.38.02-2.66.8-3.37 2.04-1.44 2.5-.37 6.2 1.03 8.23.69.99 1.5 2.11 2.58 2.07 1.03-.04 1.43-.67 2.68-.67 1.25 0 1.61.67 2.7.65 1.11-.02 1.82-1.01 2.5-2.01.79-1.15 1.11-2.27 1.13-2.33-.02-.01-2.21-.85-2.23-3.31ZM14.48 6.53c.57-.69.95-1.65.85-2.61-.82.03-1.82.55-2.41 1.24-.52.6-.98 1.58-.86 2.52.92.07 1.85-.47 2.42-1.15Z" />
              </svg>
              {{ ui.ctaIos }}
            </a>
            <a class="mp-cta" :href="googlePlayUrl" target="_blank" rel="noopener">
              <svg class="mp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 17.5V15a7 7 0 0 1 14 0v2.5z" />
                <path d="M8.4 9.3 6.8 6.7M15.6 9.3l1.6-2.6" />
                <circle cx="9.4" cy="13.8" r=".8" fill="currentColor" stroke="none" />
                <circle cx="14.6" cy="13.8" r=".8" fill="currentColor" stroke="none" />
              </svg>
              {{ ui.ctaAndroid }}
            </a>
          </div>
        </header>

        <!-- Side-by-side Table (Comparison & Roundup pages) -->
        <section v-if="page.tableRows && page.tableRows.length" class="mp-section">
          <h2 class="mp-h2">
            {{ page.kind === 'roundup' ? ui.tableRoundup : ui.tableVs(page.competitorName) }}
          </h2>
          <div class="mp-tactile-card mp-table-card">
            <div class="mp-table-scroll">
              <table class="mp-table">
                <thead>
                  <tr>
                    <th
                      v-for="(col, idx) in page.tableColumns"
                      :key="col"
                      scope="col"
                      :class="{ hi: page.kind === 'comparison' && idx === 1 }"
                    >
                      {{ col }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in page.tableRows" :key="row[0]" :class="{ 'row-mopiq': page.kind === 'roundup' && row[0] === 'Mopiq' }">
                    <td
                      v-for="(cell, cIdx) in row"
                      :key="cIdx"
                      :class="{
                        hi: page.kind === 'comparison' && cIdx === 1,
                        'first-col': cIdx === 0,
                      }"
                    >
                      {{ cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Pastel Bento Highlights (Comparison & Feature pages) -->
        <section v-if="page.highlights && page.highlights.length" class="mp-section">
          <h2 class="mp-h2">{{ ui.whyMopiq }}</h2>
          <div class="mp-bento-grid">
            <article
              v-for="card in page.highlights"
              :key="card.heading"
              class="mp-tactile-card mp-bento"
              :class="`tone-${card.tone || 'sky'}`"
            >
              <span class="mp-mini-pill">{{ card.pill }}</span>
              <h3>{{ card.heading }}</h3>
              <p>{{ card.body }}</p>
            </article>
          </div>
        </section>

        <!-- Honest When-to-Pick comparison boxes -->
        <section v-if="page.pickMopiq && page.pickCompetitor" class="mp-section">
          <h2 class="mp-h2">{{ ui.whichChoose }}</h2>
          <div class="mp-two-col">
            <div class="mp-tactile-card mp-pick tone-mint">
              <h3>{{ ui.pickMopiq }}</h3>
              <ul>
                <li v-for="item in page.pickMopiq" :key="item">{{ item }}</li>
              </ul>
            </div>
            <div class="mp-tactile-card mp-pick tone-peach">
              <h3>{{ ui.pickComp(page.competitorName) }}</h3>
              <ul>
                <li v-for="item in page.pickCompetitor" :key="item">{{ item }}</li>
              </ul>
            </div>
          </div>
        </section>

        <!-- Roundup App Breakdown Cards -->
        <section v-if="page.apps && page.apps.length" class="mp-section">
          <h2 class="mp-h2">{{ ui.detailedBreakdown }}</h2>
          <div class="mp-stack">
            <article
              v-for="app in page.apps"
              :key="app.name"
              class="mp-tactile-card mp-app-card"
              :class="`tone-${app.tone || 'sky'}`"
            >
              <h3>{{ app.name }}</h3>
              <p class="mp-app-summary">{{ app.summary }}</p>
              <div class="mp-app-meta">
                <p><strong>{{ ui.bestFor }}</strong> {{ app.bestFor }}</p>
                <p><strong>{{ ui.honestTradeoff }}</strong> {{ app.tradeoff }}</p>
              </div>
            </article>
          </div>
        </section>

        <!-- 3-Step Workflow (Feature / Use-Case / Platform / Migration pages) -->
        <section v-if="page.steps && page.steps.length" class="mp-section">
          <h2 class="mp-h2">
            {{ page.kind === 'comparison' ? ui.stepsSwitch(page.competitorName) : ui.stepsFeature }}
          </h2>
          <div class="mp-steps">
            <div v-for="step in page.steps" :key="step.n" class="mp-tactile-card mp-step">
              <span class="mp-step-num">{{ step.n }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.body }}</p>
            </div>
          </div>
        </section>

        <!-- Real 5-Star App Store Review Quote -->
        <section v-if="reviewQuoteFor(basePath)" class="mp-section">
          <blockquote class="mp-tactile-card mp-quote">
            <div class="mp-quote-stars" aria-label="5 out of 5 stars">★★★★★</div>
            <p class="mp-quote-text">“{{ reviewQuoteFor(basePath).quote }}”</p>
            <footer class="mp-quote-author">
              <span class="mp-quote-avatar" aria-hidden="true">{{ reviewQuoteFor(basePath).initials }}</span>
              <div>
                <strong>{{ reviewQuoteFor(basePath).name }}</strong>
                <span>{{ reviewQuoteFor(basePath).role }} · {{ ui.verifiedReview }}</span>
              </div>
            </footer>
          </blockquote>
        </section>

        <!-- Free vs Mopiq Pro limits summary (Feature / Use-Case / Platform pages) -->
        <section v-if="page.limitsSummary" class="mp-section">
          <h2 class="mp-h2">{{ ui.limitsHeading }}</h2>
          <div class="mp-two-col">
            <div class="mp-tactile-card mp-pick tone-s1">
              <h3>{{ ui.freeForever }}</h3>
              <p>{{ page.limitsSummary.free }}</p>
            </div>
            <div class="mp-tactile-card mp-pick tone-lilac">
              <h3>{{ ui.mopiqPro }}</h3>
              <p>{{ page.limitsSummary.pro }}</p>
              <router-link class="mp-inline-link" to="/pricing">{{ ui.seePricing }}</router-link>
            </div>
          </div>
        </section>

        <!-- FAQ Accordion (1:1 with FAQPage JSON-LD) -->
        <section v-if="page.faqs && page.faqs.length" class="mp-section">
          <h2 class="mp-h2">{{ ui.faqHeading }}</h2>
          <div class="mp-faq-list">
            <details
              v-for="(item, idx) in page.faqs"
              :key="item.q"
              class="mp-tactile-card mp-faq"
              :open="idx === 0"
            >
              <summary>{{ item.q }}</summary>
              <p>{{ item.a }}</p>
            </details>
          </div>
        </section>

        <!-- Related Guides & Comparisons -->
        <section v-if="relatedPagesFor(page, locale, localePack, ui).length" class="mp-section">
          <h2 class="mp-h2">{{ ui.exploreMore }}</h2>
          <div class="mp-related">
            <router-link
              v-for="rel in relatedPagesFor(page, locale, localePack, ui)"
              :key="rel.to"
              :to="rel.to"
              class="mp-tactile-card mp-related-link"
            >
              <span class="mp-related-cat">{{ rel.categoryLabel }}</span>
              <strong>{{ rel.breadcrumbName }}</strong>
            </router-link>
          </div>
        </section>

        <!-- Final Download / Try Free Band -->
        <section class="mp-tactile-card mp-final-cta tone-sky">
          <div>
            <h2>{{ ui.finalHeading }}</h2>
            <p>{{ ui.finalSub }}</p>
          </div>
          <div class="mp-final-stores">
            <a
              class="mp-store-badge"
              :href="appStoreUrl"
              target="_blank"
              rel="noopener"
              aria-label="Download on the App Store"
            >
              <img src="/marketing/landing/badge-app-store.svg" width="144" height="48" alt="Download on the App Store">
            </a>
            <a
              class="mp-store-badge"
              :href="googlePlayUrl"
              target="_blank"
              rel="noopener"
              aria-label="Get it on Google Play"
            >
              <img src="/marketing/landing/badge-google-play.svg" width="162" height="48" alt="Get it on Google Play">
            </a>
            <button type="button" class="mp-cta primary" @click="openLogin">
              <svg class="mp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z" />
              </svg>
              {{ ui.ctaWebShort }}
            </button>
          </div>
        </section>
      </template>
    </article>
  </MarketingShell>
</template>

<script>
import { APP_STORE_URL, GOOGLE_PLAY_URL } from '../../constants';
import { buildLocalizedGeoPath } from '../../seo/geoLocales.js';
import { MARKETING_PAGE_BY_PATH } from '../../seo/pages/index.js';
import MarketingShell from './MarketingShell.vue';

const REVIEWS = {
  lucy: {
    initials: 'L',
    name: 'Lucy',
    role: 'Medical student',
    quote: 'I use it regularly for medical school. Much nicer than classic Anki — and it actually makes studying fun.',
  },
  anakolll: {
    initials: 'A',
    name: 'Anakolll',
    role: 'Student',
    quote: 'No ads, free, and a smart system that helps you learn faster. What more could you ask for?',
  },
  valihovk: {
    initials: 'V',
    name: 'Valihovk',
    role: 'Daily study',
    quote: 'AI-generated flashcards save a lot of time and help me focus on what actually matters. Clean interface, easy to use, and it really improves retention.',
  },
  joy: {
    initials: 'J',
    name: 'Joy',
    role: 'Nursing school',
    quote: 'This app really helped me memorize content for nursing school. Take a picture of whatever you want to study and it automatically makes the cards.',
  },
  sam: {
    initials: 'S',
    name: 'Sam',
    role: 'Spanish vocabulary',
    quote: 'I’ve used it to learn over 1,000 Spanish words in a few months. Really efficient.',
  },
  rolando: {
    initials: 'R',
    name: 'Rolando',
    role: 'MCAT prep',
    quote: 'I’m using this app for the MCAT. The AI feature is robust — much appreciated!',
  },
};

export default {
  name: 'MarketingPage',
  components: { MarketingShell },
  data() {
    return {
      appStoreUrl: APP_STORE_URL,
      googlePlayUrl: GOOGLE_PLAY_URL,
    };
  },
  methods: {
    resolvePage(basePath, localePack) {
      return localePack?.PAGES_BY_BASE_PATH?.[basePath] || MARKETING_PAGE_BY_PATH.get(basePath) || null;
    },
    reviewQuoteFor(basePath) {
      const p = basePath || '';
      if (p.includes('anki') || p.includes('medical') || p.includes('anatomy') || p.includes('noji')) return REVIEWS.lucy;
      if (p.includes('quizlet') || p.includes('knowt') || p.includes('gizmo')) return REVIEWS.anakolll;
      if (p.includes('nursing')) return REVIEWS.joy;
      if (p.includes('language')) return REVIEWS.sam;
      if (p.includes('pdf') || p.includes('quiz') || p.includes('law')) return REVIEWS.rolando;
      return REVIEWS.valihovk;
    },
    relatedPagesFor(page, locale, localePack, ui) {
      if (!page?.relatedPaths) return [];
      return page.relatedPaths
        .map((p) => {
          if (p === '/pricing') {
            return { to: '/pricing', categoryLabel: ui.plansLabel, breadcrumbName: ui.pricingLinkLabel };
          }
          const target = localePack?.PAGES_BY_BASE_PATH?.[p] || MARKETING_PAGE_BY_PATH.get(p);
          if (!target) return null;
          return {
            to: buildLocalizedGeoPath(p, locale),
            categoryLabel: target.categoryLabel,
            breadcrumbName: target.breadcrumbName,
          };
        })
        .filter(Boolean);
    },
  },
};
</script>

<style scoped>
.mp-article {
  max-width: 1040px;
  margin: 0 auto;
  padding: 40px 24px 20px;
}
.mp-crumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 14px;
}
.mp-crumb a {
  color: var(--muted);
  text-decoration: none;
}
.mp-crumb a:hover { color: var(--blue); }

.mp-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--lilac);
  color: var(--ink);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 14px;
}
.mp-h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(32px, 5vw, 50px);
  line-height: 1.08;
  letter-spacing: -0.025em;
  font-weight: 800;
  margin: 0 0 20px;
}
.mp-hl {
  background: var(--sun);
  color: #18213a;
  padding: 0 10px;
  border-radius: 12px;
  display: inline-block;
}
.mp-h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(24px, 3.2vw, 32px);
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-weight: 800;
  margin: 0 0 18px;
}

.mp-tactile-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
}
.tone-sky { background: var(--sky); }
.tone-mint { background: var(--mint); }
.tone-lilac { background: var(--lilac); }
.tone-peach { background: var(--peach); }
.tone-rose { background: var(--rose); }
.tone-s1 { background: var(--s1); }

.mp-verdict {
  background: var(--sky);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
  padding: 20px 24px;
  margin-bottom: 22px;
}
.mp-verdict-label {
  display: block;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--blue);
  margin-bottom: 6px;
}
.mp-verdict p {
  margin: 0;
  font-size: 16.5px;
  line-height: 1.6;
}

.mp-hero-actions,
.mp-final-stores {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.mp-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--s1);
  color: var(--ink);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.12s ease;
}
.mp-cta:hover { transform: translateY(-1px); }
.mp-cta.primary {
  background: var(--blue);
  color: #ffffff;
}
.mp-ic {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.mp-store-badge {
  display: inline-flex;
  line-height: 0;
  border-radius: 8px;
  transition: opacity 0.14s ease, transform 0.14s ease;
}
.mp-store-badge:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}
.mp-store-badge img {
  display: block;
  height: 48px;
  width: auto;
}

.mp-section {
  margin-top: 48px;
}

/* Comparison table */
.mp-table-card { overflow: hidden; }
.mp-table-scroll { overflow-x: auto; }
.mp-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 560px;
  font-size: 15px;
}
.mp-table th,
.mp-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
}
.mp-table tr:last-child td { border-bottom: none; }
.mp-table th {
  font-size: 13.5px;
  font-weight: 800;
  color: var(--muted);
  background: var(--s2);
}
.mp-table th.hi,
.mp-table td.hi {
  background: color-mix(in srgb, var(--sky) 55%, var(--s1));
  font-weight: 600;
}
.mp-table tr.row-mopiq td {
  background: color-mix(in srgb, var(--sky) 55%, var(--s1));
  font-weight: 600;
}
.mp-table td.first-col {
  font-weight: 700;
}

/* Bento highlights */
.mp-bento-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
@media (max-width: 820px) {
  .mp-bento-grid { grid-template-columns: 1fr; }
}
.mp-bento {
  padding: 22px;
}
.mp-mini-pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1.5px solid var(--ink);
  background: var(--s1);
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 10px;
}
.mp-bento h3,
.mp-pick h3,
.mp-step h3,
.mp-app-card h3 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 20px;
  line-height: 1.2;
  font-weight: 800;
  margin: 0 0 10px;
}
.mp-bento p,
.mp-pick p,
.mp-step p {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.55;
}

/* Two-column honest picks */
.mp-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
@media (max-width: 720px) {
  .mp-two-col { grid-template-columns: 1fr; }
}
.mp-pick {
  padding: 24px;
}
.mp-pick ul {
  margin: 0;
  padding-left: 20px;
  display: grid;
  gap: 10px;
  font-size: 15.5px;
}
.mp-inline-link {
  display: inline-block;
  margin-top: 12px;
  font-weight: 800;
  color: var(--blue);
  text-decoration: none;
}

/* Roundup stack */
.mp-stack {
  display: grid;
  gap: 16px;
}
.mp-app-card {
  padding: 24px;
}
.mp-app-summary {
  margin: 0 0 12px;
  font-size: 16px;
}
.mp-app-meta {
  display: grid;
  gap: 6px;
  font-size: 14.5px;
}
.mp-app-meta p { margin: 0; }

/* 3 Steps */
.mp-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
@media (max-width: 820px) {
  .mp-steps { grid-template-columns: 1fr; }
}
.mp-step {
  padding: 22px;
}
.mp-step-num {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid var(--ink);
  background: var(--sun);
  color: #18213a;
  font-weight: 900;
  font-size: 16px;
  margin-bottom: 12px;
}

/* Verified App Store Quote */
.mp-quote {
  margin: 0;
  padding: 24px 26px;
  background: var(--s1);
}
.mp-quote-stars {
  color: #f59e0b;
  font-size: 18px;
  letter-spacing: 2px;
  margin-bottom: 8px;
}
.mp-quote-text {
  margin: 0 0 14px;
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 20px;
  line-height: 1.4;
  font-weight: 700;
}
.mp-quote-author {
  display: flex;
  align-items: center;
  gap: 12px;
}
.mp-quote-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid var(--ink);
  background: var(--sun);
  color: #18213a;
  display: inline-grid;
  place-items: center;
  font-weight: 800;
  font-size: 15px;
  flex-shrink: 0;
}
.mp-quote-author strong {
  display: block;
  font-size: 14.5px;
}
.mp-quote-author span {
  display: block;
  font-size: 13px;
  color: var(--muted);
}

/* FAQ */
.mp-faq-list {
  display: grid;
  gap: 12px;
}
.mp-faq {
  padding: 18px 22px;
}
.mp-faq summary {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  list-style: none;
}
.mp-faq summary::-webkit-details-marker { display: none; }
.mp-faq p {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 15.5px;
}

/* Related */
.mp-related {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 820px) {
  .mp-related { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.mp-related-link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 18px;
  text-decoration: none;
  color: var(--ink);
  transition: transform 0.12s ease;
}
.mp-related-link:hover { transform: translateY(-2px); }
.mp-related-cat {
  font-size: 11.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--blue);
}
.mp-related-link strong {
  font-size: 15px;
  font-weight: 800;
}

/* Final CTA */
.mp-final-cta {
  margin-top: 52px;
  padding: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
}
.mp-final-cta h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 6px;
}
.mp-final-cta p {
  margin: 0;
  font-size: 16px;
}
</style>
