<template>
  <!-- Matches iPad/iOS Mopiq app aesthetic (slate50900 canvas, clean elevated white/slate card, blueButton pill) -->
  <div class="wp" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="wp-topbar">
      <div class="wp-topbar-inner">
        <router-link class="wp-brand" to="/decks">
          <img src="/logo-small.svg" alt="Mopiq" width="30" height="22">
          <span>Mopiq</span>
        </router-link>
        <button
          type="button"
          class="wp-theme-btn"
          :aria-label="currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        >
          <span></span>
        </button>
      </div>
    </header>

    <main class="wp-main">
      <section class="wp-card">
        <div class="wp-check-circle" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>

        <span class="wp-badge">Mopiq Plus active</span>
        <h1>You're in</h1>
        <p class="wp-lede">Mopiq Flashcards Pro is ready on this account.</p>

        <p v-if="needsOnboarding" class="wp-note">
          Let’s take 30 seconds to personalize your study plan and set up your profile.
        </p>

        <router-link
          v-if="needsOnboarding"
          class="wp-cta"
          :to="{ path: '/onboarding', query: { from: 'checkout' } }"
          @click="completeWelcome"
        >
          Personalize my study plan
        </router-link>
        <router-link
          v-else
          class="wp-cta"
          to="/decks"
          @click="completeWelcome"
        >
          Go to your decks
        </router-link>

        <p class="wp-alt">
          Your Plus subscription is linked across iPhone, iPad, Mac, Android, and web.
        </p>
      </section>
    </main>
  </div>
</template>

<script>
import { trackProductEvent } from '../analytics';
import { authReady, getOnboardingCompletion, isLoggedIn } from '../auth/session';
import { requiresWebOnboarding } from '../onboarding/onboardingDraft';
import { getTheme, setTheme, subscribeTheme } from '../theme/theme';

export default {
  name: 'WelcomePage',
  data() {
    return {
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      needsOnboarding: false,
    };
  },
  async mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });
    void trackProductEvent('onboarding_welcome_shown');
    await authReady;
    if (isLoggedIn()) {
      const completion = await getOnboardingCompletion();
      this.needsOnboarding = requiresWebOnboarding(completion);
    }
  },
  beforeUnmount() {
    if (this.unsubscribeTheme) this.unsubscribeTheme();
  },
  methods: {
    toggleTheme() {
      setTheme(this.currentTheme === 'dark' ? 'light' : 'dark');
    },
    completeWelcome() {
      void trackProductEvent('onboarding_welcome_completed');
    },
  },
};
</script>

<style scoped>
.wp {
  --wp-bg: #F8FAFC;
  --wp-card: #FFFFFF;
  --wp-title: #1E293D;
  --wp-text: #475569;
  --wp-muted: #64748B;
  --wp-border: #E2E8F0;
  --wp-blue: #0A7AFF;
  --wp-btn-fg: #FFFFFF;
  --wp-shadow: 0 6px 24px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04);

  min-height: 100vh;
  background: var(--wp-bg);
  color: var(--wp-title);
  font: 16px/1.5 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
}
.wp.is-dark {
  --wp-bg: #0F172A;
  --wp-card: #1E293B;
  --wp-title: #F1F5FA;
  --wp-text: #CBD5E1;
  --wp-muted: #94A3B8;
  --wp-border: #334155;
  --wp-blue: #67E8F9;
  --wp-btn-fg: #083344;
  --wp-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}
.wp * { box-sizing: border-box; }
.wp :where(h1, p) { margin: 0; }
.wp :where(a) { color: inherit; text-decoration: none; }
.wp :where(button) { font: inherit; color: inherit; cursor: pointer; }

.wp-topbar-inner {
  max-width: 700px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wp-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  color: var(--wp-title);
}
.wp-theme-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--wp-border);
  background: var(--wp-card);
  display: grid;
  place-items: center;
  padding: 0;
}
.wp-theme-btn span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  box-shadow: inset -4px -2px 0 0 var(--wp-title);
}

.wp-main {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 20px 24px 64px;
}
.wp-card {
  width: min(480px, 100%);
  background: var(--wp-card);
  border: 1px solid var(--wp-border);
  border-radius: 24px;
  padding: 36px 32px;
  box-shadow: var(--wp-shadow);
  text-align: center;
}
.wp-check-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #DCFCE7;
  color: #16A34A;
  display: grid;
  place-items: center;
  margin: 0 auto 16px;
}
.wp.is-dark .wp-check-circle {
  background: rgba(34, 197, 94, 0.18);
  color: #4ADE80;
}
.wp-check-circle svg { width: 28px; height: 28px; }
.wp-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--wp-blue) 12%, transparent);
  color: var(--wp-blue);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
}
h1 {
  font-size: 30px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: 8px;
}
.wp-lede {
  font-size: 16.5px;
  color: var(--wp-text);
  margin-bottom: 10px;
}
.wp-note {
  font-size: 15px;
  color: var(--wp-muted);
  max-width: 360px;
  margin: 0 auto 22px;
}
.wp-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 52px;
  margin-top: 16px;
  border-radius: 999px;
  background: var(--wp-blue);
  color: var(--wp-btn-fg);
  font-size: 16.5px;
  font-weight: 650;
  transition: opacity 0.15s ease;
}
.wp-cta:hover { opacity: 0.92; }
.wp-alt {
  margin-top: 16px;
  font-size: 13px;
  color: var(--wp-muted);
}
</style>
