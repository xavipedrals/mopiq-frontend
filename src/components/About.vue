<template>
  <MarketingShell v-slot="{ openLogin, locale, ui, localePack, geoReady }">
    <article class="ab-wrap" :data-geo-ready="geoReady ? 'true' : 'false'">
      <template v-for="copy in [aboutCopy(localePack)]" :key="`${locale}:${copy.breadcrumbName}`">
        <nav class="ab-crumb" aria-label="Breadcrumb">
          <router-link to="/">{{ ui.crumbHome }}</router-link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{{ copy.breadcrumbName }}</span>
        </nav>

        <span class="ab-pill">{{ copy.pill }}</span>
        <h1 class="ab-h1">
          {{ copy.h1Before }} <span class="ab-hl">{{ copy.h1Highlight }}</span>
        </h1>

        <section class="ab-card ab-sky ab-lead">
          <p>{{ copy.leadText }}</p>
        </section>

        <section class="ab-grid">
          <div class="ab-card ab-lilac">
            <h2>{{ copy.whyHeading }}</h2>
            <p>{{ copy.whyBody }}</p>
          </div>

          <div class="ab-card ab-mint">
            <h2>{{ copy.privacyHeading }}</h2>
            <p>
              {{ copy.privacyBodyBefore }}
              <router-link to="/delete-account">{{ copy.privacyLinkLabel }}</router-link>{{ copy.privacyBodyAfter }}
            </p>
          </div>
        </section>

        <section class="ab-stats">
          <div v-for="stat in copy.stats" :key="stat.strong" class="ab-card ab-stat">
            <strong>{{ stat.strong }}</strong>
            <span>{{ stat.span }}</span>
          </div>
        </section>

        <section class="ab-card ab-peach ab-contact">
          <div>
            <h2>{{ copy.contactHeading }}</h2>
            <p>
              {{ copy.contactBodyBefore }}
              <router-link :to="faqPath(locale)">{{ copy.faqLinkLabel }}</router-link>{{ copy.contactBodyMid }}
              <router-link to="/pricing">{{ copy.pricingLinkLabel }}</router-link>{{ copy.contactBodyMid2 }}
              <router-link :to="supportPath(locale)">{{ copy.helpLinkLabel }}</router-link>{{ copy.contactBodyAfter }}
            </p>
          </div>
          <div class="ab-actions">
            <button type="button" class="ab-cta primary" @click="openLogin">
              <svg class="ab-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z" />
              </svg>
              {{ ui.ctaWebShort }}
            </button>
            <a class="ab-cta" :href="appStoreUrl" target="_blank" rel="noopener">
              <svg class="ab-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M16.52 12.63c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.59-2.98-1.61-1.26-.13-2.47.74-3.11.74-.64 0-1.63-.72-2.69-.7-1.38.02-2.66.8-3.37 2.04-1.44 2.5-.37 6.2 1.03 8.23.69.99 1.5 2.11 2.58 2.07 1.03-.04 1.43-.67 2.68-.67 1.25 0 1.61.67 2.7.65 1.11-.02 1.82-1.01 2.5-2.01.79-1.15 1.11-2.27 1.13-2.33-.02-.01-2.21-.85-2.23-3.31ZM14.48 6.53c.57-.69.95-1.65.85-2.61-.82.03-1.82.55-2.41 1.24-.52.6-.98 1.58-.86 2.52.92.07 1.85-.47 2.42-1.15Z" />
              </svg>
              App Store
            </a>
            <a class="ab-cta" :href="googlePlayUrl" target="_blank" rel="noopener">
              <svg class="ab-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 17.5V15a7 7 0 0 1 14 0v2.5z" />
                <path d="M8.4 9.3 6.8 6.7M15.6 9.3l1.6-2.6" />
                <circle cx="9.4" cy="13.8" r=".8" fill="currentColor" stroke="none" />
                <circle cx="14.6" cy="13.8" r=".8" fill="currentColor" stroke="none" />
              </svg>
              Google Play
            </a>
          </div>
        </section>

        <section class="ab-badges" aria-label="Featured on">
          <a
            class="ab-badge-link"
            href="https://toolradar.com/tools/mopiq"
            target="_blank"
            rel="noopener"
          >
            <img
              src="https://toolradar.com/api/badge/mopiq?type=review&style=light&v=5"
              alt="Mopiq on Toolradar"
              width="280"
              height="80"
              loading="lazy"
            />
          </a>
        </section>
      </template>
    </article>
  </MarketingShell>
</template>

<script>
import { APP_STORE_URL, GOOGLE_PLAY_URL } from '../constants';
import { buildLocalizedGeoPath } from '../seo/geoLocales.js';
import { buildSupportPath } from '../seo/supportData.js';
import MarketingShell from './marketing/MarketingShell.vue';

const EN_ABOUT = {
  breadcrumbName: 'About Mopiq',
  pill: '🧠 About Mopiq · Independent Study App',
  h1Before: 'Built so what you study',
  h1Highlight: 'actually sticks',
  leadText:
    'Mopiq is an AI flashcard and spaced repetition app available on iPhone, iPad, Mac, Android, and the web (mopiq.app). Rated 4.7★ across 1,407+ US App Store ratings, Mopiq helps students turn their own PDFs, PowerPoint slides, Word documents, lecture audio, YouTube videos, textbook photos, notes, spreadsheets, and Anki (.apkg) decks into flashcards, auto-detected image occlusion cards, and AI quizzes.',
  whyHeading: '💡 Why we built Mopiq',
  whyBody:
    'Spaced repetition is one of the highest-leverage learning tools ever invented, yet students have traditionally been forced to choose between powerful but intimidating legacy software or gamified flashcard apps filled with ads and paywalls. Mopiq brings modern AI deck creation, clean native design, and serious active recall together in one calm workspace.',
  privacyHeading: '🔒 Privacy & ownership first',
  privacyBodyBefore:
    'Your notes, PDFs, slides, and recorded lectures belong strictly to you. Mopiq uses your uploaded materials only to generate your private study decks and quizzes—never to sell data or publish your content publicly. You can delete selected data or your entire account anytime from',
  privacyLinkLabel: 'mopiq.app/delete-account',
  privacyBodyAfter: '.',
  stats: [
    { strong: '4.7★', span: 'App Store rating (1,407+ US ratings)' },
    { strong: '5 Platforms', span: 'iPhone, iPad, Mac, Android & Web sync' },
    { strong: '9 Sources', span: 'PDF, Slides, Word, Audio, YouTube, OCR, Notes, CSV, Anki' },
    { strong: '14 Languages', span: 'Localized web app + cards generated in any language' },
  ],
  contactHeading: '💬 Support, press & feedback',
  contactBodyBefore: 'Have a question, feature request, or review inquiry? Browse our',
  faqLinkLabel: 'FAQ & Help hub',
  contactBodyMid: ', check our',
  pricingLinkLabel: 'Free & Mopiq Pro plans',
  contactBodyMid2: ', or reach us through the',
  helpLinkLabel: 'Mopiq Help Center',
  contactBodyAfter: '.',
};

export default {
  name: 'AboutPage',
  components: { MarketingShell },
  data() {
    return {
      appStoreUrl: APP_STORE_URL,
      googlePlayUrl: GOOGLE_PLAY_URL,
    };
  },
  methods: {
    aboutCopy(localePack) {
      return localePack?.ABOUT_PAGE || EN_ABOUT;
    },
    faqPath(locale) {
      return buildLocalizedGeoPath('/faq', locale);
    },
    supportPath(locale) {
      return buildSupportPath(locale);
    },
  },
};
</script>

<style scoped>
.ab-wrap {
  max-width: 1040px;
  margin: 0 auto;
  padding: 40px 24px 20px;
}
.ab-crumb {
  display: flex;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 14px;
}
.ab-crumb a { color: inherit; text-decoration: none; }
.ab-crumb a:hover { color: var(--blue); }

.ab-pill {
  display: inline-flex;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--lilac);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 14px;
}
.ab-h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(32px, 5vw, 50px);
  line-height: 1.08;
  font-weight: 800;
  margin: 0 0 22px;
}
.ab-hl {
  background: var(--sun);
  color: #18213a;
  padding: 0 10px;
  border-radius: 12px;
  display: inline-block;
}
.ab-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
  padding: 24px;
}
.ab-sky { background: var(--sky); }
.ab-lilac { background: var(--lilac); }
.ab-mint { background: var(--mint); }
.ab-peach { background: var(--peach); }
.ab-lead p { margin: 0; font-size: 17px; line-height: 1.65; }
.ab-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 24px;
}
@media (max-width: 720px) { .ab-grid { grid-template-columns: 1fr; } }
.ab-grid h2,
.ab-contact h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 23px;
  font-weight: 800;
  margin: 0 0 10px;
}
.ab-grid p,
.ab-contact p { margin: 0; font-size: 15.5px; line-height: 1.6; }
.ab-grid a,
.ab-contact a { color: var(--blue); font-weight: 700; text-decoration: none; }

.ab-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;
}
@media (max-width: 820px) { .ab-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.ab-stat strong {
  display: block;
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 26px;
  font-weight: 800;
  color: var(--blue);
  margin-bottom: 4px;
}
.ab-stat span {
  font-size: 13.5px;
  color: var(--muted);
  display: block;
}
.ab-contact {
  margin-top: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
}
.ab-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.ab-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--s1);
  color: var(--ink);
  font-weight: 700;
  font-size: 14.5px;
  text-decoration: none;
  cursor: pointer;
}
.ab-cta.primary { background: var(--blue); color: #ffffff; }
.ab-ic { width: 17px; height: 17px; flex-shrink: 0; }
.ab-badges {
  margin-top: 28px;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16px;
}
.ab-badge-link {
  display: inline-flex;
  border-radius: 14px;
  transition: transform 0.15s ease;
}
.ab-badge-link:hover { transform: translateY(-2px); }
.ab-badge-link img {
  display: block;
  max-width: 100%;
  height: auto;
}
</style>
