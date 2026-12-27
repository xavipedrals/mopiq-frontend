<template>
  <div class="glp" @focusout="onFocusOut">
    <button
      ref="trigger"
      type="button"
      class="glp-trigger"
      aria-haspopup="menu"
      :aria-label="`${label}: ${currentLocale.nativeName}`"
      :aria-expanded="open"
      @click="toggle"
      @keydown.esc.prevent="close(true)"
    >
      <img class="glp-flag" :src="currentLocale.flag" alt="" width="20" height="20">
      <span :lang="currentLocale.hreflang">{{ currentLocale.nativeName }}</span>
      <svg class="glp-chevron" :class="{ open }" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4.2 6.2 8 10l3.8-3.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <!-- Always rendered in DOM (hidden via CSS when closed) so AI crawlers & search engines discover every localized URL directly in static HTML. -->
    <nav
      class="glp-menu"
      :class="{ open }"
      :aria-label="label"
      :aria-hidden="!open"
    >
      <router-link
        v-for="item in locales"
        :key="item.code"
        class="glp-row"
        :class="{ on: item.code === locale }"
        :to="targetFor(item.code)"
        :hreflang="item.hreflang"
        :lang="item.hreflang"
        :tabindex="open ? 0 : -1"
        @click="close(false)"
      >
        <img class="glp-flag" :src="item.flag" alt="" width="22" height="22">
        <span class="glp-name">{{ item.nativeName }}</span>
        <svg v-if="item.code === locale" class="glp-check" viewBox="0 0 20 20" aria-hidden="true">
          <path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </router-link>
    </nav>
  </div>
</template>

<script>
import { GEO_LOCALES, buildLocalizedGeoPath, getGeoLocaleInfo } from '../../seo/geoLocales.js';

export default {
  name: 'GeoLanguagePicker',
  props: {
    locale: { type: String, default: 'en' },
    basePath: { type: String, required: true },
    label: { type: String, default: 'Language' },
    locales: { type: Array, default: () => GEO_LOCALES },
    resolvePath: { type: Function, default: null },
  },
  data() {
    return {
      open: false,
    };
  },
  computed: {
    currentLocale() {
      return this.locales.find((item) => item.code === this.locale)
        || this.locales[0]
        || getGeoLocaleInfo(this.locale);
    },
  },
  mounted() {
    document.addEventListener('pointerdown', this.onPointerDown);
  },
  beforeUnmount() {
    document.removeEventListener('pointerdown', this.onPointerDown);
  },
  methods: {
    targetFor(code) {
      if (this.resolvePath) return this.resolvePath(code);
      return buildLocalizedGeoPath(this.basePath, code);
    },
    toggle() {
      this.open = !this.open;
    },
    close(restoreFocus = false) {
      this.open = false;
      if (restoreFocus) this.$refs.trigger?.focus();
    },
    onPointerDown(event) {
      if (!this.$el.contains(event.target)) this.open = false;
    },
    onFocusOut(event) {
      if (!this.$el.contains(event.relatedTarget)) this.open = false;
    },
  },
};
</script>

<style scoped>
.glp {
  position: relative;
  flex-shrink: 0;
}
.glp-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px 0 9px;
  border-radius: 999px;
  border: 2px solid var(--line);
  background: var(--s1);
  color: var(--ink);
  font: inherit;
  font-size: 13.5px;
  font-weight: 650;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.14s ease, transform 0.14s ease;
}
.glp-trigger:hover {
  border-color: var(--ink);
  transform: translateY(-1px);
}
.glp-flag {
  width: 20px;
  height: 20px;
  border-radius: 5px;
  object-fit: cover;
  flex-shrink: 0;
}
.glp-chevron {
  width: 14px;
  height: 14px;
  color: var(--muted);
  transition: transform 0.14s ease;
}
.glp-chevron.open {
  transform: rotate(180deg);
}
.glp-menu {
  position: absolute;
  top: calc(100% + 10px);
  inset-inline-end: 0;
  z-index: 40;
  width: 230px;
  max-height: min(70vh, 460px);
  overflow-y: auto;
  padding: 7px;
  border-radius: 20px;
  border: 2px solid var(--ink);
  background: var(--s1);
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.18);
  display: grid;
  gap: 2px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(-4px);
  transition: opacity 0.14s ease, transform 0.14s ease, visibility 0.14s ease;
}
.glp-menu.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
}
.glp-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: 13px;
  color: var(--ink);
  text-decoration: none;
  font-size: 14.5px;
  font-weight: 600;
  transition: background 0.12s ease;
}
.glp-row:hover {
  background: var(--s2);
}
.glp-row.on {
  background: var(--sky);
  font-weight: 750;
}
.glp-name { flex: 1; }
.glp-check {
  width: 18px;
  height: 18px;
  color: var(--blue);
  flex-shrink: 0;
}
@media (max-width: 560px) {
  .glp-trigger {
    height: 36px;
    padding: 0 9px 0 7px;
    gap: 6px;
    font-size: 12.5px;
    max-width: 136px;
  }
  .glp-trigger span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .glp-flag {
    width: 18px;
    height: 18px;
  }
}
@media (max-width: 440px) {
  .glp-trigger {
    padding: 0 8px;
    gap: 4px;
  }
  .glp-trigger span {
    display: none;
  }
}
</style>
