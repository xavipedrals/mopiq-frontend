<template>
  <MarketingShell v-slot="{ openLogin, locale, ui, localePack, geoReady }">
    <article class="fq-wrap" :data-geo-ready="geoReady ? 'true' : 'false'">
      <template v-for="copy in [faqCopy(localePack)]" :key="`${locale}:${copy.breadcrumbName}`">
        <nav class="fq-crumb" aria-label="Breadcrumb">
          <router-link to="/">{{ ui.crumbHome }}</router-link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{{ copy.breadcrumbName }}</span>
        </nav>

        <span class="fq-pill">{{ copy.pill }}</span>
        <h1 class="fq-h1">
          {{ copy.h1Before }} <span class="fq-hl">{{ copy.h1Highlight }}</span>
        </h1>

        <section class="fq-card fq-sky fq-summary">
          <p>{{ copy.summaryText }}</p>
        </section>

        <section class="fq-section">
          <h2 class="fq-h2">{{ copy.productHeading }}</h2>
          <div class="fq-list">
            <details
              v-for="(item, idx) in copy.homeFaqs"
              :key="item.q"
              class="fq-card fq-item"
              :open="idx < 2"
            >
              <summary>{{ item.q }}</summary>
              <div class="fq-body">
                <p>{{ item.a }}</p>
              </div>
            </details>
          </div>
        </section>

        <section class="fq-section">
          <h2 class="fq-h2">{{ copy.billingHeading }}</h2>
          <div class="fq-list">
            <details v-for="item in copy.pricingFaqs" :key="item.q" class="fq-card fq-item">
              <summary>{{ item.q }}</summary>
              <div class="fq-body">
                <p>{{ item.a }}</p>
              </div>
            </details>
          </div>
        </section>

        <section class="fq-card fq-mint fq-help">
          <div>
            <h2>{{ copy.helpHeading }}</h2>
            <p>
              {{ copy.helpBefore }}
              <router-link :to="supportPath(locale)">{{ copy.helpCenterLabel }}</router-link>{{ copy.helpMid }}
              <router-link to="/refund">{{ copy.refundLabel }}</router-link>{{ copy.helpAfter }}
            </p>
          </div>
          <button type="button" class="fq-cta" @click="openLogin">
            <svg class="fq-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z" />
            </svg>
            {{ copy.openWebCta }}
          </button>
        </section>
      </template>
    </article>
  </MarketingShell>
</template>

<script>
import { HOME_FAQ_ITEMS, PRICING_FAQ_ITEMS, faqEntryToPlainText } from '../seo/homeFaqData.js';
import { buildSupportPath } from '../seo/supportData.js';
import MarketingShell from './marketing/MarketingShell.vue';

const EN_FAQ = {
  breadcrumbName: 'FAQ & Help',
  pill: '❓ Mopiq FAQ · Updated 2026',
  h1Before: 'Questions about Mopiq?',
  h1Highlight: 'Straight answers.',
  summaryText:
    'Mopiq is free to start on iPhone, iPad, Mac, Android, and web—including 30 spaced repetition cards/day, PDFs up to 300 pages, 60-minute lecture audio transcription, Anki (.apkg) deck import, and 1 streak freeze. Mopiq Pro unlocks unlimited daily reviews, unlimited AI quizzes & Ask AI explanations, AI-optimised scheduling, 4-hour audio transcription, duplicate cleanup, and 2 streak freezes.',
  productHeading: '📚 Product, AI & Study Questions',
  billingHeading: '💎 Billing & Mopiq Pro Questions',
  helpHeading: '💬 Still need a hand?',
  helpBefore: 'Visit our',
  helpCenterLabel: 'Help Center',
  helpMid: ', review our',
  refundLabel: 'Refund Policy',
  helpAfter: ', or jump straight into your decks.',
  openWebCta: 'Open Mopiq Web',
  homeFaqs: HOME_FAQ_ITEMS.map((item) => ({ q: item.q, a: faqEntryToPlainText(item) })),
  pricingFaqs: PRICING_FAQ_ITEMS,
};

export default {
  name: 'FaqPage',
  components: { MarketingShell },
  methods: {
    faqCopy(localePack) {
      return localePack?.FAQ_PAGE || EN_FAQ;
    },
    supportPath(locale) {
      return buildSupportPath(locale);
    },
  },
};
</script>

<style scoped>
.fq-wrap {
  max-width: 980px;
  margin: 0 auto;
  padding: 40px 24px 20px;
}
.fq-crumb {
  display: flex;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 14px;
}
.fq-crumb a { color: inherit; text-decoration: none; }
.fq-pill {
  display: inline-flex;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--lilac);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 14px;
}
.fq-h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(32px, 5vw, 48px);
  line-height: 1.08;
  font-weight: 800;
  margin: 0 0 20px;
}
.fq-hl {
  background: var(--sun);
  color: #18213a;
  padding: 0 10px;
  border-radius: 12px;
  display: inline-block;
}
.fq-h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 26px;
  font-weight: 800;
  margin: 0 0 16px;
}
.fq-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
}
.fq-sky { background: var(--sky); }
.fq-mint { background: var(--mint); }
.fq-summary { padding: 22px 24px; }
.fq-summary p { margin: 0; font-size: 16.5px; line-height: 1.6; }
.fq-section { margin-top: 40px; }
.fq-list { display: grid; gap: 12px; }
.fq-item { padding: 18px 22px; }
.fq-item summary {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  list-style: none;
}
.fq-item summary::-webkit-details-marker { display: none; }
.fq-body {
  margin-top: 10px;
  display: grid;
  gap: 10px;
  color: var(--muted);
  font-size: 15.5px;
  white-space: pre-line;
}
.fq-body p { margin: 0; }
.fq-body a { color: var(--blue); font-weight: 700; text-decoration: none; }
.fq-help {
  margin-top: 44px;
  padding: 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}
.fq-help h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 24px;
  font-weight: 800;
  margin: 0 0 6px;
}
.fq-help p { margin: 0; font-size: 15.5px; }
.fq-help a { color: var(--blue); font-weight: 700; text-decoration: none; }
.fq-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--blue);
  color: #ffffff;
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
}
.fq-ic { width: 18px; height: 18px; flex-shrink: 0; }
</style>
