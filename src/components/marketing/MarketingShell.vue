<template>
  <div class="mp-root" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="mp-nav">
      <div class="mp-wrap mp-nav-inner">
        <router-link class="mp-brand" to="/">
          <img src="/logo-small.svg" alt="Mopiq" width="34" height="25">
          <span>Mopiq</span>
        </router-link>

        <nav class="mp-nav-links" aria-label="Main">
          <router-link :to="localized('/ai-flashcard-maker')">{{ ui.nav.features }}</router-link>
          <router-link :to="localized('/best-anki-alternatives')">{{ ui.nav.compare }}</router-link>
          <router-link to="/pricing">{{ ui.nav.pricing }}</router-link>
          <router-link :to="localized('/faq')">{{ ui.nav.faq }}</router-link>
        </nav>

        <div class="mp-nav-actions">
          <GeoLanguagePicker
            v-if="hasLocalizedVariants"
            :locale="pickerLocale"
            :base-path="basePath"
            :locales="pickerLocales"
            :resolve-path="pickerResolvePath"
            :label="ui.nav.language"
          />
          <button
            class="mp-theme-btn"
            type="button"
            :aria-label="currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleTheme"
          >
            <svg
              v-if="currentTheme === 'dark'"
              class="mp-theme-ic"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg
              v-else
              class="mp-theme-ic"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
          <button type="button" class="mp-btn sm" @click="openLogin">
            {{ loggedIn ? ui.nav.myDecks : ui.nav.login }}
          </button>
          <button type="button" class="mp-btn sm blue" @click="openLogin">
            {{ ui.nav.tryFree }}
          </button>
        </div>
      </div>
    </header>

    <main id="top" class="mp-main">
      <slot
        :open-login="openLogin"
        :locale="locale"
        :base-path="basePath"
        :ui="ui"
        :locale-pack="localePack"
        :geo-ready="geoReady"
      />
    </main>

    <MarketingFooter
      :is-dark="currentTheme === 'dark'"
      :locale="locale"
      :active-lang="pickerLocale"
      :base-path="basePath"
      :footer-labels="localePack?.FOOTER_LABELS || null"
    />
    <Login :open="loginOpen" @dismiss="loginOpen = false" />
  </div>
</template>

<script>
import { isLoggedIn } from '../../auth/session';
import { getTheme, setTheme, subscribeTheme } from '../../theme/theme';
import {
  GEO_LOCALES,
  buildLocalizedGeoPath,
  getCachedGeoLocalePack,
  getGeoUi,
  loadGeoLocalePack,
  parseLocalizedGeoPath,
} from '../../seo/geoLocales.js';
import { MARKETING_PAGE_BY_PATH } from '../../seo/pages/index.js';
import { SUPPORT_LOCALES, buildSupportPath, parseSupportPath } from '../../seo/supportData.js';
import Login from '../Login.vue';
import GeoLanguagePicker from './GeoLanguagePicker.vue';
import MarketingFooter from './MarketingFooter.vue';

export default {
  name: 'MarketingShell',
  components: { GeoLanguagePicker, Login, MarketingFooter },
  data() {
    return {
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      loginOpen: false,
      loggedIn: isLoggedIn(),
      localePack: null,
      loadingLocale: false,
      loadToken: 0,
    };
  },
  computed: {
    supportParsed() {
      return parseSupportPath(this.$route.path);
    },
    isSupportPage() {
      return this.supportParsed.isSupport;
    },
    parsed() {
      return parseLocalizedGeoPath(this.$route.path);
    },
    locale() {
      if (this.isSupportPage) {
        return GEO_LOCALES.some((item) => item.code === this.supportParsed.locale)
          ? this.supportParsed.locale
          : 'en';
      }
      return this.parsed.locale;
    },
    pickerLocale() {
      return this.isSupportPage ? this.supportParsed.locale : this.locale;
    },
    pickerLocales() {
      return this.isSupportPage ? SUPPORT_LOCALES : GEO_LOCALES;
    },
    pickerResolvePath() {
      return this.isSupportPage ? buildSupportPath : null;
    },
    basePath() {
      return this.isSupportPage ? '/support' : this.parsed.basePath;
    },
    hasLocalizedVariants() {
      return this.isSupportPage || MARKETING_PAGE_BY_PATH.has(this.basePath);
    },
    ui() {
      return getGeoUi(this.locale);
    },
    geoReady() {
      return this.locale === 'en' || (!this.loadingLocale && Boolean(this.localePack));
    },
  },
  watch: {
    locale: {
      immediate: true,
      async handler(nextLocale) {
        const token = ++this.loadToken;
        if (nextLocale === 'en') {
          this.localePack = null;
          this.loadingLocale = false;
          return;
        }
        const cached = getCachedGeoLocalePack(nextLocale);
        if (cached) {
          this.localePack = cached;
          this.loadingLocale = false;
          return;
        }
        this.loadingLocale = true;
        const loaded = await loadGeoLocalePack(nextLocale);
        if (token !== this.loadToken) return;
        this.localePack = loaded;
        this.loadingLocale = false;
      },
    },
  },
  mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });
  },
  beforeUnmount() {
    if (this.unsubscribeTheme) this.unsubscribeTheme();
  },
  methods: {
    localized(path) {
      return buildLocalizedGeoPath(path, this.locale);
    },
    toggleTheme() {
      setTheme(this.currentTheme === 'dark' ? 'light' : 'dark');
    },
    openLogin() {
      if (isLoggedIn()) {
        this.$router.push('/decks');
        return;
      }
      this.loginOpen = true;
    },
  },
};
</script>

<style scoped>
.mp-root {
  --bg: #fffdf7;
  --s1: #ffffff;
  --s2: #f6f2e8;
  --ink: #18213a;
  --muted: #58637d;
  --line: #e9e3d4;
  --blue: #007aff;
  --sun: #ffd23f;
  --sky: #d9ecff;
  --mint: #d8f5e7;
  --lilac: #e7e0ff;
  --peach: #ffe4d6;
  --rose: #ffdce9;
  --hard: 0 4px 0 #18213a;

  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  font: 17px/1.6 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.mp-root.is-dark {
  --bg: #0f1422;
  --s1: #171e31;
  --s2: #1f2840;
  --ink: #f4f6fc;
  --muted: #a2aec8;
  --line: #2a3552;
  --blue: #3b9eff;
  --sun: #f2be22;
  --sky: #1c3152;
  --mint: #193933;
  --lilac: #2d264d;
  --peach: #442b23;
  --rose: #4a2236;
  --hard: 0 4px 0 #000000;
}
.mp-root * { box-sizing: border-box; }
.mp-wrap { max-width: 1040px; margin: 0 auto; padding: 0 24px; }

.mp-nav {
  position: sticky;
  top: 0;
  z-index: 30;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--line);
}
.mp-nav-inner {
  max-width: 1180px;
  display: flex;
  align-items: center;
  gap: 24px;
  height: 70px;
}
.mp-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font: 800 21px/1 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  color: var(--blue);
  text-decoration: none;
}
.mp-nav-links {
  display: flex;
  gap: 22px;
  font-weight: 600;
  font-size: 15px;
  color: var(--muted);
}
.mp-nav-links a {
  color: inherit;
  text-decoration: none;
}
.mp-nav-links a:hover,
.mp-nav-links a.router-link-active {
  color: var(--ink);
}
@media (max-width: 860px) {
  .mp-nav-links { display: none; }
}
.mp-nav-actions {
  margin-inline-start: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
.mp-theme-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--line);
  background: var(--s1);
  color: var(--ink);
  display: grid;
  place-items: center;
  padding: 0;
  cursor: pointer;
  transition: border-color 0.14s ease, transform 0.14s ease;
}
.mp-theme-btn:hover {
  border-color: var(--ink);
  transform: translateY(-1px);
}
.mp-theme-ic {
  width: 18px;
  height: 18px;
  display: block;
}
.mp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 15px;
  border: 2px solid var(--ink);
  background: var(--s1);
  color: var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.mp-btn:hover {
  transform: translateY(-1px);
}
.mp-btn:active {
  transform: translateY(1px);
  box-shadow: 0 1px 0 var(--ink);
}
.mp-btn.sm {
  height: 38px;
  padding: 0 15px;
  font-size: 14px;
}
.mp-btn.blue {
  background: var(--blue);
  color: #ffffff;
}
@media (max-width: 560px) {
  .mp-nav-inner {
    height: 62px;
    gap: 10px;
    padding: 0 14px;
  }
  .mp-brand {
    gap: 7px;
    font-size: 18px;
  }
  .mp-brand img {
    width: 28px;
    height: 21px;
  }
  .mp-nav-actions {
    gap: 6px;
  }
  .mp-theme-btn {
    width: 36px;
    height: 36px;
  }
  .mp-btn.sm:not(.blue) { display: none; }
  .mp-btn.sm.blue {
    height: 36px;
    padding: 0 12px;
    font-size: 13px;
  }
}
.mp-main {
  overflow-x: clip;
}
</style>
