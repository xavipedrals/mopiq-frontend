<template>
  <MarketingShell v-slot="{ openLogin }">
    <article
      class="sp-wrap"
      :lang="localeInfo.hreflang"
      :dir="localeInfo.dir"
      data-geo-ready="true"
    >
      <nav class="sp-crumb" aria-label="Breadcrumb">
        <router-link to="/">{{ copy.crumbHome }}</router-link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ copy.breadcrumbName }}</span>
      </nav>

      <span class="sp-pill">{{ copy.pill }}</span>
      <h1 class="sp-h1">
        {{ copy.h1Before }} <span class="sp-hl">{{ copy.h1Highlight }}</span>{{ copy.h1After ? ` ${copy.h1After}` : '' }}
      </h1>

      <section class="sp-card sp-sky sp-contact-box">
        <div>
          <h2>{{ copy.welcomeTitle }}</h2>
          <p>
            {{ copy.welcomeBefore }}
            <router-link :to="faqTo">{{ copy.welcomeFaq }}</router-link>{{ copy.welcomeAfter }}
            <a href="mailto:support@mopiq.app">support@mopiq.app</a>.
          </p>
        </div>
        <a class="sp-cta primary" href="mailto:support@mopiq.app">
          {{ copy.emailCta }}
        </a>
      </section>

      <section class="sp-section">
        <h2 class="sp-h2">{{ copy.guidesHeading }}</h2>
        <div class="sp-list">
          <details
            v-for="(item, idx) in copy.articles"
            :key="`${locale}:${item.q}`"
            class="sp-card sp-item"
            @toggle="onGuideToggle"
          >
            <summary class="sp-summary">
              <span>{{ item.q }}</span>
              <span v-if="item.video" class="sp-video-badge" aria-hidden="true">▶</span>
            </summary>
            <div class="sp-body" :class="{ 'has-video': Boolean(item.video) }">
              <div class="sp-body-text">
                <p v-for="(para, pIdx) in item.paragraphs" :key="`${locale}:${idx}:${pIdx}`">{{ para }}</p>
                <p v-if="item.linkTo">
                  <router-link :to="item.linkTo">{{ item.linkLabel }} {{ arrowChar }}</router-link>
                </p>
                <p v-if="item.externalUrl">
                  <a :href="item.externalUrl" target="_blank" rel="noopener">{{ item.externalLabel }} ↗</a>
                </p>
              </div>
              <figure v-if="item.video" class="sp-phone-frame">
                <video
                  class="sp-video"
                  :src="item.video.src"
                  :poster="item.video.poster"
                  :width="item.video.width"
                  :height="item.video.height"
                  :aria-label="item.q"
                  controls
                  muted
                  loop
                  playsinline
                  preload="none"
                ></video>
              </figure>
            </div>
          </details>
        </div>
      </section>

      <section class="sp-section">
        <h2 class="sp-h2">{{ copy.quickLinksHeading }}</h2>
        <div class="sp-links-grid">
          <router-link
            v-for="card in copy.quickLinks"
            :key="`${locale}:${card.to}:${card.title}`"
            class="sp-card sp-link-card"
            :class="`tone-${card.tone}`"
            :to="card.to"
          >
            <strong>{{ card.title }}</strong>
            <span>{{ card.sub }}</span>
          </router-link>
        </div>
      </section>

      <section class="sp-card sp-mint sp-bottom">
        <div>
          <h2>{{ copy.bottomTitle }}</h2>
          <p>
            {{ copy.bottomBefore }} <a href="mailto:support@mopiq.app">support@mopiq.app</a>
            <template v-if="copy.bottomAfter"> {{ copy.bottomAfter }}</template>
          </p>
        </div>
        <div class="sp-bottom-actions">
          <a class="sp-cta primary" href="mailto:support@mopiq.app">✉️ support@mopiq.app</a>
          <button type="button" class="sp-cta" @click="openLogin">{{ copy.openWeb }}</button>
        </div>
      </section>
    </article>
  </MarketingShell>
</template>

<script>
import {
  getSupportLocaleInfo,
  getSupportPageCopy,
  parseSupportPath,
} from '../seo/supportData.js';
import MarketingShell from './marketing/MarketingShell.vue';

export default {
  name: 'SupportPage',
  components: { MarketingShell },
  computed: {
    locale() {
      return parseSupportPath(this.$route.path).locale || 'en';
    },
    localeInfo() {
      return getSupportLocaleInfo(this.locale);
    },
    copy() {
      return getSupportPageCopy(this.locale);
    },
    faqTo() {
      return this.copy.quickLinks?.[0]?.to || '/faq';
    },
    arrowChar() {
      return this.localeInfo.dir === 'rtl' ? '←' : '→';
    },
  },
  methods: {
    onGuideToggle(event) {
      const details = event?.currentTarget;
      const video = details?.querySelector('video');
      if (!video) return;
      if (details.open) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } else {
        video.pause();
      }
    },
  },
};
</script>

<style scoped>
.sp-wrap {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 24px 20px;
}
.sp-crumb {
  display: flex;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 14px;
}
.sp-crumb a { color: inherit; text-decoration: none; }
.sp-crumb a:hover { color: var(--blue); }

.sp-pill {
  display: inline-flex;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--lilac);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 14px;
}
.sp-h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(32px, 5vw, 48px);
  line-height: 1.08;
  font-weight: 800;
  margin: 0 0 22px;
}
.sp-hl {
  background: var(--sun);
  color: #18213a;
  padding: 0 10px;
  margin-inline: 2px;
  border-radius: 12px;
  display: inline-block;
}
.sp-h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 26px;
  font-weight: 800;
  margin: 0 0 16px;
}
.sp-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
}
.sp-sky { background: var(--sky); }
.sp-mint { background: var(--mint); }
.tone-lilac { background: var(--lilac); }
.tone-mint { background: var(--mint); }
.tone-peach { background: var(--peach); }
.tone-s1 { background: var(--s1); }

.sp-contact-box {
  padding: 24px 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
}
.sp-contact-box h2,
.sp-bottom h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 23px;
  font-weight: 800;
  margin: 0 0 6px;
}
.sp-contact-box p,
.sp-bottom p {
  margin: 0;
  font-size: 16px;
  line-height: 1.55;
  max-width: 600px;
  overflow-wrap: anywhere;
}
.sp-contact-box a:not(.sp-cta),
.sp-bottom a:not(.sp-cta),
.sp-body a {
  color: var(--blue);
  font-weight: 700;
  text-decoration: none;
}

.sp-section { margin-top: 42px; }
.sp-list { display: grid; gap: 12px; }
.sp-item { padding: 18px 22px; }
.sp-item summary {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sp-item summary::-webkit-details-marker { display: none; }
.sp-video-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--sky);
  color: var(--ink);
  font-size: 11px;
  flex-shrink: 0;
}
.sp-body {
  margin-top: 12px;
  display: grid;
  gap: 14px;
  color: var(--muted);
  font-size: 15.5px;
}
.sp-body.has-video {
  grid-template-columns: minmax(0, 1fr) 232px;
  gap: 24px;
  align-items: start;
}
.sp-body-text {
  display: grid;
  gap: 10px;
}
.sp-body p {
  margin: 0;
  overflow-wrap: anywhere;
}
.sp-phone-frame {
  margin: 0;
  width: 232px;
  border-radius: 26px;
  padding: 7px;
  background: var(--s2);
  border: 2px solid var(--ink);
  box-shadow: 0 4px 0 var(--ink);
}
.sp-video {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 480 / 1042;
  border-radius: 20px;
  background: #0f1422;
}
@media (max-width: 680px) {
  .sp-body.has-video {
    grid-template-columns: 1fr;
  }
  .sp-phone-frame {
    width: min(260px, 100%);
    margin-inline: auto;
  }
}

.sp-links-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 820px) {
  .sp-links-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .sp-links-grid { grid-template-columns: 1fr; gap: 10px; }
}
.sp-link-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px;
  text-decoration: none;
  color: var(--ink);
  transition: transform 0.12s ease;
}
.sp-link-card:hover { transform: translateY(-2px); }
.sp-link-card strong { font-size: 16px; font-weight: 800; }
.sp-link-card span { font-size: 13.5px; color: var(--muted); }

.sp-bottom {
  margin-top: 46px;
  padding: 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}
.sp-bottom-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.sp-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--s1);
  color: var(--ink);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
  cursor: pointer;
}
.sp-cta.primary {
  background: var(--blue);
  color: #ffffff;
}
@media (max-width: 600px) {
  .sp-wrap {
    padding: 24px 16px 20px;
  }
  .sp-pill {
    font-size: 12px;
    padding: 4px 12px;
  }
  .sp-h1 {
    font-size: 30px;
    line-height: 1.12;
    margin-bottom: 18px;
  }
  .sp-h2 {
    font-size: 22px;
  }
  .sp-section {
    margin-top: 32px;
  }
  .sp-contact-box,
  .sp-bottom {
    padding: 18px;
    gap: 14px;
  }
  .sp-contact-box h2,
  .sp-bottom h2 {
    font-size: 20px;
  }
  .sp-contact-box .sp-cta,
  .sp-bottom-actions {
    width: 100%;
  }
  .sp-bottom-actions .sp-cta {
    flex: 1 1 auto;
    font-size: 14px;
    padding: 11px 16px;
  }
  .sp-item {
    padding: 15px 16px;
    border-radius: 16px;
  }
  .sp-item summary {
    font-size: 16.5px;
    line-height: 1.35;
  }
  .sp-body {
    font-size: 15px;
  }
  .sp-link-card {
    padding: 15px 16px;
    border-radius: 16px;
  }
}
</style>
