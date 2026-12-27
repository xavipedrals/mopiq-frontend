<template>
  <footer class="mf-footer" :class="{ 'is-dark': isDark }">
    <div class="mf-wrap">
      <div class="mf-grid">
        <div v-for="group in linkGroups" :key="group.heading" class="mf-col">
          <h2 class="mf-col-heading">{{ ui.footerHeadings[group.heading] || group.heading }}</h2>
          <ul>
            <li v-for="link in group.links" :key="link.to">
              <router-link :to="linkTarget(link.to)">{{ linkLabel(link) }}</router-link>
            </li>
            <li v-if="group.heading === 'Mopiq'">
              <router-link :to="helpCenterPath">{{ ui.helpCenter }}</router-link>
            </li>
          </ul>
        </div>
      </div>

      <nav class="mf-langs" aria-label="Languages">
        <span class="mf-langs-label">{{ ui.nav.language }}:</span>
        <router-link
          v-for="item in languageLinks"
          :key="item.code"
          :to="langLinkTarget(item.code)"
          :hreflang="item.hreflang"
          :lang="item.hreflang"
          :class="{ active: item.code === currentLang }"
        >
          {{ item.nativeName }}
        </router-link>
      </nav>

      <div class="mf-bottom">
        <router-link class="mf-brand" to="/">
          <img src="/logo-small.svg" alt="Mopiq" width="30" height="22">
          <span>Mopiq</span>
        </router-link>
        <p class="mf-meta">
          © {{ year }} Mopiq · {{ ui.footerMeta }}
        </p>
        <div class="mf-stores">
          <a :href="appStoreUrl" target="_blank" rel="noopener">App Store</a>
          <span aria-hidden="true">·</span>
          <a :href="googlePlayUrl" target="_blank" rel="noopener">Google Play</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script>
import { APP_STORE_URL, GOOGLE_PLAY_URL } from '../../constants';
import {
  GEO_LOCALES,
  buildLocalizedGeoPath,
  getGeoUi,
} from '../../seo/geoLocales.js';
import { FOOTER_LINK_GROUPS, MARKETING_PAGE_BY_PATH } from '../../seo/pages/index.js';
import { SUPPORT_LOCALES, buildSupportPath } from '../../seo/supportData.js';

export default {
  name: 'MarketingFooter',
  props: {
    isDark: { type: Boolean, default: false },
    locale: { type: String, default: 'en' },
    activeLang: { type: String, default: '' },
    basePath: { type: String, default: '' },
    footerLabels: { type: Object, default: null },
  },
  data() {
    return {
      linkGroups: FOOTER_LINK_GROUPS,
      appStoreUrl: APP_STORE_URL,
      googlePlayUrl: GOOGLE_PLAY_URL,
    };
  },
  computed: {
    year() {
      return new Date().getFullYear();
    },
    ui() {
      return getGeoUi(this.locale);
    },
    currentLang() {
      return this.activeLang || this.locale;
    },
    languageLinks() {
      return this.basePath === '/support' ? SUPPORT_LOCALES : GEO_LOCALES;
    },
    helpCenterPath() {
      return buildSupportPath(this.currentLang);
    },
  },
  methods: {
    linkTarget(path) {
      if (MARKETING_PAGE_BY_PATH.has(path)) {
        return buildLocalizedGeoPath(path, this.locale);
      }
      return path;
    },
    linkLabel(link) {
      return this.footerLabels?.[link.to] || link.label;
    },
    langLinkTarget(targetLocale) {
      if (this.basePath === '/support') {
        return buildSupportPath(targetLocale);
      }
      const base = this.basePath && MARKETING_PAGE_BY_PATH.has(this.basePath)
        ? this.basePath
        : '/best-anki-alternatives';
      return buildLocalizedGeoPath(base, targetLocale);
    },
  },
};
</script>

<style scoped>
.mf-footer {
  --mf-bg: #f6f2e8;
  --mf-ink: #18213a;
  --mf-muted: #58637d;
  --mf-line: #e9e3d4;
  --mf-blue: #007aff;

  margin-top: 72px;
  border-top: 2px solid var(--mf-ink);
  background: var(--mf-bg);
  color: var(--mf-ink);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
}
.mf-footer.is-dark {
  --mf-bg: #141b2e;
  --mf-ink: #f4f6fc;
  --mf-muted: #a2aec8;
  --mf-line: #2a3552;
  --mf-blue: #3b9eff;
}
.mf-wrap {
  max-width: 1180px;
  margin: 0 auto;
  padding: 48px 28px 32px;
}
.mf-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px 24px;
}
@media (max-width: 820px) {
  .mf-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 480px) {
  .mf-grid {
    grid-template-columns: 1fr;
  }
}
.mf-col-heading {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--mf-ink);
  margin: 0 0 12px;
}
.mf-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}
.mf-col a {
  color: var(--mf-muted);
  text-decoration: none;
  font-size: 14.5px;
  font-weight: 500;
  transition: color 0.14s ease;
}
.mf-col a:hover {
  color: var(--mf-blue);
}
.mf-langs {
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px solid var(--mf-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  font-size: 13.5px;
}
.mf-langs-label {
  font-weight: 700;
  color: var(--mf-ink);
}
.mf-langs a {
  color: var(--mf-muted);
  text-decoration: none;
  font-weight: 500;
}
.mf-langs a:hover,
.mf-langs a.active {
  color: var(--mf-blue);
  font-weight: 700;
}
.mf-bottom {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--mf-line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
}
.mf-brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-family: "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  font-weight: 800;
  font-size: 19px;
  color: var(--mf-blue);
  text-decoration: none;
}
.mf-meta {
  margin: 0;
  font-size: 13.5px;
  color: var(--mf-muted);
}
.mf-stores {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  font-weight: 700;
}
.mf-stores a {
  color: var(--mf-ink);
  text-decoration: none;
}
.mf-stores a:hover {
  color: var(--mf-blue);
}
</style>
