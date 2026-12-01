<template>
  <!-- Design 3: Quiet Apple-Native Focus (ambient glow, brand-linked verified emblem, no theme toggle) -->
  <div class="wp" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="wp-topbar">
      <div class="wp-topbar-inner">
        <router-link class="wp-brand" to="/decks">
          <img src="/logo-small.svg" alt="Mopiq" width="28" height="21">
          <span>Mopiq</span>
        </router-link>
      </div>
    </header>

    <main class="wp-main">
      <!-- State: Activating while Paddle webhook finishes syncing -->
      <section v-if="accessState === 'activating' || accessState === 'delayed'" class="wp-card" aria-live="polite">
        <div class="wp-emblem wp-emblem-sync" aria-hidden="true">
          <img src="/logo-small.svg" alt="" width="30" height="22">
          <span class="wp-emblem-badge wp-emblem-badge-sync">
            <svg class="wp-spinner" viewBox="0 0 24 24">
              <path d="M21 12a9 9 0 1 1-6.22-8.56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
            </svg>
          </span>
        </div>

        <p class="wp-eyebrow">Payment received</p>
        <h1>{{ accessState === 'delayed' ? 'Still syncing Plus…' : 'Activating Mopiq Plus…' }}</h1>
        <p class="wp-lede">
          <template v-if="accessState === 'delayed'">
            Your payment went through. Syncing your subscription is taking a few extra seconds — it will unlock automatically on your account.
          </template>
          <template v-else>
            Hang tight for a moment while we confirm Mopiq Plus on your account. This usually takes a few seconds.
          </template>
        </p>

        <div v-if="accessState === 'activating'" class="wp-progress" aria-hidden="true">
          <div class="wp-progress-bar"></div>
        </div>

        <template v-else>
          <button type="button" class="wp-cta" :disabled="retrying" @click="retryActivationCheck">
            {{ retrying ? 'Checking…' : 'Check again' }}
          </button>
          <router-link
            class="wp-secondary-link"
            :to="primaryDestination"
            @click="completeWelcome"
          >
            {{ primaryCtaLabel }}
          </router-link>
        </template>
      </section>

      <!-- State: Confirmed Mopiq Plus -->
      <template v-else-if="accessState === 'ready'">
        <section class="wp-card">
          <div class="wp-emblem" aria-hidden="true">
            <img src="/logo-small.svg" alt="" width="30" height="22">
            <span class="wp-emblem-badge">
              <svg viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </div>

          <p class="wp-eyebrow">Mopiq Plus active</p>
          <h1>You’re all set.</h1>
          <p class="wp-lede">
            <template v-if="needsOnboarding">
              Mopiq Plus is active on your account. Let’s take 30 seconds to personalize your study plan.
            </template>
            <template v-else>
              Unlimited reviews, AI quizzes, and smart scheduling are active across all your devices.
            </template>
          </p>

          <ul class="wp-pills" aria-label="Included with Mopiq Plus">
            <li>Unlimited cards</li>
            <li>AI quizzes</li>
            <li>All devices synced</li>
          </ul>

          <router-link
            class="wp-cta"
            :to="primaryDestination"
            @click="completeWelcome"
          >
            {{ primaryCtaLabel }}
          </router-link>
        </section>

        <p class="wp-mobile-links">
          Also studying on mobile?
          <a :href="appStoreUrl" target="_blank" rel="noopener">App Store</a>
          <span aria-hidden="true">·</span>
          <a :href="googlePlayUrl" target="_blank" rel="noopener">Google Play</a>
        </p>
      </template>
    </main>
  </div>
</template>

<script>
import { trackProductEvent } from '../analytics';
import { fetchUserProfile } from '../api/mopiq';
import { authReady, getOnboardingCompletion, isLoggedIn } from '../auth/session';
import { APP_STORE_URL, GOOGLE_PLAY_URL } from '../constants';
import { requiresWebOnboarding } from '../onboarding/onboardingDraft';
import { hasPostCheckoutSignal, isProfilePremium, resolveWelcomeAccess } from '../pricing/entitlements';
import { clearCheckoutStarted, readCheckoutStartedAt } from '../pricing/paddleClient';
import { loadWebPricingEnabled } from '../pricing/visibility';
import { getTheme, subscribeTheme } from '../theme/theme';

const ACTIVATION_POLL_INTERVAL_MS = 1500;
const ACTIVATION_MAX_ATTEMPTS = 10;

export default {
  name: 'WelcomePage',
  data() {
    return {
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      needsOnboarding: false,
      accessState: 'checking', // 'checking' | 'activating' | 'delayed' | 'ready'
      retrying: false,
      welcomeTracked: false,
      pollTimer: null,
      pollAttempts: 0,
      unmounted: false,
      appStoreUrl: APP_STORE_URL,
      googlePlayUrl: GOOGLE_PLAY_URL,
    };
  },
  computed: {
    primaryDestination() {
      return this.needsOnboarding
        ? { path: '/onboarding', query: { from: 'checkout' } }
        : '/decks';
    },
    primaryCtaLabel() {
      return this.needsOnboarding ? 'Personalize my study plan' : 'Go to your decks';
    },
  },
  async mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });

    await authReady;
    if (this.unmounted) return;
    if (!isLoggedIn()) {
      await this.$router.replace('/');
      return;
    }

    const [profile, completion] = await Promise.all([
      this.safeFetchProfile(),
      this.safeFetchOnboarding(),
    ]);
    if (this.unmounted) return;

    this.needsOnboarding = requiresWebOnboarding(completion);

    const hasCheckoutSignal = hasPostCheckoutSignal(
      this.$route.query,
      readCheckoutStartedAt(),
    );
    const decision = resolveWelcomeAccess({
      isPremium: isProfilePremium(profile),
      hasCheckoutSignal,
    });

    if (decision === 'ready') {
      this.enterReadyState();
      return;
    }

    if (decision === 'activating') {
      this.accessState = 'activating';
      this.scheduleNextPoll();
      return;
    }

    const pricingEnabled = await loadWebPricingEnabled();
    if (this.unmounted) return;
    await this.$router.replace(pricingEnabled ? '/pricing' : '/decks');
  },
  beforeUnmount() {
    this.unmounted = true;
    if (this.unsubscribeTheme) this.unsubscribeTheme();
    this.clearPollTimer();
  },
  methods: {
    clearPollTimer() {
      if (this.pollTimer !== null) {
        clearTimeout(this.pollTimer);
        this.pollTimer = null;
      }
    },
    async safeFetchProfile() {
      try {
        return await fetchUserProfile();
      } catch {
        return null;
      }
    },
    async safeFetchOnboarding() {
      try {
        return await getOnboardingCompletion();
      } catch {
        return null;
      }
    },
    enterReadyState() {
      this.clearPollTimer();
      clearCheckoutStarted();
      this.accessState = 'ready';
      if (!this.welcomeTracked) {
        this.welcomeTracked = true;
        void trackProductEvent('onboarding_welcome_shown');
      }
    },
    scheduleNextPoll() {
      this.clearPollTimer();
      if (this.unmounted) return;
      if (this.pollAttempts >= ACTIVATION_MAX_ATTEMPTS) {
        this.accessState = 'delayed';
        return;
      }
      this.pollTimer = setTimeout(() => {
        void this.pollActivationStatus();
      }, ACTIVATION_POLL_INTERVAL_MS);
    },
    async pollActivationStatus() {
      this.pollTimer = null;
      if (this.unmounted) return;
      this.pollAttempts += 1;
      const profile = await this.safeFetchProfile();
      if (this.unmounted) return;
      if (isProfilePremium(profile)) {
        this.enterReadyState();
        return;
      }
      this.scheduleNextPoll();
    },
    async retryActivationCheck() {
      if (this.retrying) return;
      this.retrying = true;
      const profile = await this.safeFetchProfile();
      this.retrying = false;
      if (this.unmounted) return;
      if (isProfilePremium(profile)) {
        this.enterReadyState();
      }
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
  --wp-surface-2: #F1F5F9;
  --wp-title: #1E293D;
  --wp-text: #475569;
  --wp-muted: #64748B;
  --wp-border: #E2E8F0;
  --wp-blue: #0A7AFF;
  --wp-btn-fg: #FFFFFF;
  --wp-ok: #16A34A;
  --wp-shadow: 0 10px 30px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04);

  min-height: 100vh;
  background:
    radial-gradient(600px 320px at 50% 18%, rgba(10, 122, 255, 0.11), transparent 70%),
    radial-gradient(420px 260px at 50% 24%, rgba(22, 163, 74, 0.08), transparent 65%),
    var(--wp-bg);
  color: var(--wp-title);
  font: 16px/1.5 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
}
.wp.is-dark {
  --wp-bg: #0F172A;
  --wp-card: #1E293B;
  --wp-surface-2: #162033;
  --wp-title: #F1F5FA;
  --wp-text: #CBD5E1;
  --wp-muted: #94A3B8;
  --wp-border: #334155;
  --wp-blue: #67E8F9;
  --wp-btn-fg: #083344;
  --wp-ok: #22C55E;
  --wp-shadow: 0 16px 40px rgba(0, 0, 0, 0.42);

  background:
    radial-gradient(640px 340px at 50% 16%, rgba(103, 232, 249, 0.12), transparent 68%),
    radial-gradient(440px 260px at 50% 24%, rgba(74, 222, 128, 0.09), transparent 65%),
    var(--wp-bg);
}
.wp * { box-sizing: border-box; }
.wp :where(h1, p, ul) { margin: 0; padding: 0; }
.wp :where(a) { color: inherit; text-decoration: none; }
.wp :where(button) { font: inherit; color: inherit; cursor: pointer; }

.wp-topbar-inner {
  max-width: 760px;
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  align-items: center;
}
.wp-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 700;
  color: var(--wp-title);
}

.wp-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px 24px 64px;
}
.wp-card {
  width: min(460px, 100%);
  background: var(--wp-card);
  border: 1px solid var(--wp-border);
  border-radius: 28px;
  padding: 40px 36px 36px;
  box-shadow: var(--wp-shadow);
  text-align: center;
}

.wp-emblem {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: var(--wp-surface-2);
  border: 1px solid var(--wp-border);
  display: grid;
  place-items: center;
  margin: 0 auto 20px;
}
.wp-emblem-badge {
  position: absolute;
  right: -6px;
  bottom: -6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--wp-ok);
  color: #FFFFFF;
  box-shadow: 0 0 0 3px var(--wp-card);
  display: grid;
  place-items: center;
}
.wp-emblem-badge svg {
  width: 14px;
  height: 14px;
}
.wp-emblem-badge-sync {
  background: var(--wp-blue);
  color: var(--wp-btn-fg);
}
.wp-spinner {
  animation: wp-spin 1s linear infinite;
}
@keyframes wp-spin {
  to { transform: rotate(360deg); }
}

.wp-eyebrow {
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wp-blue);
  margin-bottom: 8px;
}
h1 {
  font-size: 32px;
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--wp-title);
  margin-bottom: 10px;
}
.wp-lede {
  font-size: 15.5px;
  line-height: 1.55;
  color: var(--wp-text);
  max-width: 360px;
  margin: 0 auto;
}

.wp-pills {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 0;
  margin: 24px 0;
  border-top: 1px solid var(--wp-border);
  border-bottom: 1px solid var(--wp-border);
}
.wp-pills li {
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--wp-surface-2);
  color: var(--wp-title);
  font-size: 12.5px;
  font-weight: 550;
}

.wp-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 52px;
  border: none;
  border-radius: 999px;
  background: var(--wp-blue);
  color: var(--wp-btn-fg);
  font-size: 16px;
  font-weight: 650;
  transition: opacity 0.15s ease;
}
.wp-cta:hover { opacity: 0.92; }
.wp-cta:disabled {
  opacity: 0.65;
  cursor: default;
}

.wp-progress {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: var(--wp-surface-2);
  overflow: hidden;
  margin-top: 24px;
}
.wp-progress-bar {
  width: 45%;
  height: 100%;
  border-radius: 999px;
  background: var(--wp-blue);
  animation: wp-slide 1.3s ease-in-out infinite;
}
@keyframes wp-slide {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(240%); }
}

.wp-secondary-link {
  display: inline-block;
  margin-top: 14px;
  font-size: 14px;
  font-weight: 550;
  color: var(--wp-muted);
  transition: color 0.15s ease;
}
.wp-secondary-link:hover {
  color: var(--wp-title);
}

.wp-mobile-links {
  margin-top: 20px;
  font-size: 13px;
  color: var(--wp-muted);
  text-align: center;
}
.wp-mobile-links a {
  color: var(--wp-text);
  font-weight: 550;
  text-decoration: underline;
  text-underline-offset: 2px;
  margin: 0 4px;
}
.wp-mobile-links a:hover {
  color: var(--wp-title);
}
.wp-mobile-links span {
  margin: 0 2px;
  opacity: 0.7;
}

@media (max-width: 480px) {
  .wp-card {
    padding: 32px 24px 28px;
    border-radius: 24px;
  }
  h1 {
    font-size: 28px;
  }
}
</style>
