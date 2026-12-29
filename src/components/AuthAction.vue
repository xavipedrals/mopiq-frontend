<template>
  <!-- Design 1: Quiet Apple-Native Focus (matches Welcome.vue) -->
  <div class="aa" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="aa-topbar">
      <div class="aa-topbar-inner">
        <router-link class="aa-brand" :to="signedIn ? '/decks' : '/'">
          <img src="/logo-small.svg" alt="Mopiq" width="28" height="21">
          <span>Mopiq</span>
        </router-link>
      </div>
    </header>

    <main class="aa-main">
      <!-- State: Auto-verifying on load -->
      <section v-if="status === 'verifying'" class="aa-card" aria-live="polite">
        <div class="aa-emblem" aria-hidden="true">
          <img src="/logo-small.svg" alt="" width="30" height="22">
          <span class="aa-emblem-badge aa-emblem-badge-sync">
            <svg class="aa-spinner" viewBox="0 0 24 24">
              <path d="M21 12a9 9 0 1 1-6.22-8.56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
            </svg>
          </span>
        </div>

        <p class="aa-eyebrow">Email verification</p>
        <h1>Verifying your email…</h1>
        <p class="aa-lede">
          Hang tight for a moment while we confirm your email address.
        </p>

        <div class="aa-progress" aria-hidden="true">
          <div class="aa-progress-bar"></div>
        </div>
      </section>

      <!-- State: Verified (freshly confirmed or already verified on active session) -->
      <template v-else-if="status === 'verified' || status === 'already_verified'">
        <section class="aa-card" aria-live="polite">
          <div class="aa-emblem" aria-hidden="true">
            <img src="/logo-small.svg" alt="" width="30" height="22">
            <span class="aa-emblem-badge aa-emblem-badge-ok">
              <svg viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </div>

          <p class="aa-eyebrow aa-eyebrow-ok">Email verified</p>
          <h1>You’re verified.</h1>
          <p class="aa-lede">
            Your email address is confirmed. You’re ready to study, sync, and share decks across all your devices.
          </p>

          <div v-if="verifiedEmail" class="aa-email-chip">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M3.5 7l8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>{{ verifiedEmail }}</span>
          </div>

          <a
            v-if="verifiedCta.primary.kind === 'app'"
            class="aa-cta"
            :href="verifiedCta.primary.href"
          >
            {{ verifiedCta.primary.label }}
          </a>
          <router-link
            v-else
            class="aa-cta"
            :to="verifiedCta.primary.to"
          >
            {{ verifiedCta.primary.label }}
          </router-link>

          <router-link
            v-if="verifiedCta.secondary"
            class="aa-secondary-link"
            :to="verifiedCta.secondary.to"
          >
            {{ verifiedCta.secondary.label }}
          </router-link>
          <p v-else-if="verifiedCta.showCloseTabNote" class="aa-note">
            Signed up on another device? You can close this tab.
          </p>
        </section>

        <p class="aa-mobile-links">
          Also studying on mobile?
          <a :href="appStoreUrl" target="_blank" rel="noopener">App Store</a>
          <span aria-hidden="true">·</span>
          <a :href="googlePlayUrl" target="_blank" rel="noopener">Google Play</a>
        </p>
      </template>

      <!-- State: Expired or already-used link -->
      <section v-else-if="status === 'expired' || status === 'invalid'" class="aa-card" aria-live="polite">
        <div class="aa-emblem" aria-hidden="true">
          <img src="/logo-small.svg" alt="" width="30" height="22">
          <span class="aa-emblem-badge aa-emblem-badge-warn">
            <svg viewBox="0 0 24 24">
              <path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
              <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
            </svg>
          </span>
        </div>

        <p class="aa-eyebrow aa-eyebrow-warn">
          {{ status === 'invalid' ? 'Invalid link' : 'Link expired' }}
        </p>
        <h1>{{ status === 'invalid' ? 'This link is incomplete' : 'This link has expired' }}</h1>
        <p class="aa-lede">
          <template v-if="status === 'invalid'">
            This verification link is missing its security code. Open the latest verification email from Mopiq or sign in to continue.
          </template>
          <template v-else>
            Verification links can only be used once and expire after a short time. Sign in to send a fresh one — or your email may already be verified.
          </template>
        </p>

        <p v-if="resendMessage" class="aa-banner" :class="resendError ? 'aa-banner-error' : 'aa-banner-ok'" role="status">
          {{ resendMessage }}
        </p>

        <template v-if="canResend">
          <button
            type="button"
            class="aa-cta"
            :disabled="resending || resendSent"
            @click="resendVerificationEmail"
          >
            {{ resending ? 'Sending…' : (resendSent ? 'Verification email sent' : 'Send a new verification email') }}
          </button>
          <router-link class="aa-secondary-link" to="/decks">
            Go to your decks
          </router-link>
        </template>
        <template v-else>
          <router-link class="aa-cta" to="/login">
            Log in to Mopiq
          </router-link>
          <router-link class="aa-secondary-link" to="/">
            Back to Mopiq home
          </router-link>
        </template>
      </section>

      <!-- State: Transient network / verification error -->
      <section v-else class="aa-card" aria-live="polite">
        <div class="aa-emblem" aria-hidden="true">
          <img src="/logo-small.svg" alt="" width="30" height="22">
          <span class="aa-emblem-badge aa-emblem-badge-warn">
            <svg viewBox="0 0 24 24">
              <path d="M12 8v5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
              <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
            </svg>
          </span>
        </div>

        <p class="aa-eyebrow aa-eyebrow-warn">Connection issue</p>
        <h1>Could not verify yet</h1>
        <p class="aa-lede">
          We couldn’t reach Mopiq to confirm your email. Check your connection and try again.
        </p>

        <button type="button" class="aa-cta" @click="runVerification">
          Try again
        </button>
        <router-link class="aa-secondary-link" to="/login">
          Log in to Mopiq
        </router-link>
      </section>
    </main>
  </div>
</template>

<script>
import {
  authReady,
  isLoggedIn,
  requestVerificationEmailResend,
  verifyEmailActionCode,
} from '../auth/session';
import {
  detectIosBrowser,
  parseAuthActionParams,
  resolveAuthActionVerifiedCta,
} from '../auth/emailAction';
import {
  APP_DEEPLINK_SCHEME,
  APP_STORE_URL,
  GOOGLE_PLAY_URL,
} from '../constants';
import {
  requiresAccountOnboarding,
} from '../onboarding/onboardingState';
import { getTheme, subscribeTheme } from '../theme/theme';

export default {
  name: 'AuthActionPage',
  data() {
    return {
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      status: 'verifying', // 'verifying' | 'verified' | 'already_verified' | 'expired' | 'invalid' | 'error'
      verifiedEmail: '',
      canResend: false,
      resending: false,
      resendSent: false,
      resendMessage: '',
      resendError: false,
      signedIn: false,
      needsOnboarding: false,
      oobCode: '',
      actionMode: '',
      isIos: typeof navigator !== 'undefined' && detectIosBrowser(navigator.userAgent),
      unmounted: false,
      appStoreUrl: APP_STORE_URL,
      googlePlayUrl: GOOGLE_PLAY_URL,
    };
  },
  computed: {
    verifiedCta() {
      return resolveAuthActionVerifiedCta({
        signedIn: this.signedIn,
        needsOnboarding: this.needsOnboarding,
        isIos: this.isIos,
        webDestination: this.needsOnboarding ? '/onboarding' : '/decks',
        appDeepLinkScheme: APP_DEEPLINK_SCHEME,
      });
    },
  },
  mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });

    const params = parseAuthActionParams(this.$route.query);
    this.actionMode = params.mode || 'verifyEmail';
    this.oobCode = params.oobCode;

    // Strip the one-time action code from the address bar so it isn't kept in history or screenshots.
    if (this.oobCode && typeof window !== 'undefined' && window.history?.replaceState) {
      const cleanUrl = `/auth/action?mode=${encodeURIComponent(this.actionMode)}`;
      window.history.replaceState(window.history.state, '', cleanUrl);
    }

    if (this.actionMode !== 'verifyEmail') {
      this.status = 'invalid';
      return;
    }

    void this.runVerification();
  },
  beforeUnmount() {
    this.unmounted = true;
    this.unsubscribeTheme?.();
    this.unsubscribeTheme = null;
  },
  methods: {
    async hydrateSessionContext() {
      await authReady;
      if (this.unmounted) return;
      this.signedIn = isLoggedIn();
      if (this.signedIn) {
        try {
          this.needsOnboarding = await requiresAccountOnboarding();
        } catch {
          this.needsOnboarding = false;
        }
      }
    },
    async runVerification() {
      this.status = 'verifying';
      const [result] = await Promise.all([
        verifyEmailActionCode(this.oobCode),
        this.hydrateSessionContext().catch(() => {}),
      ]);
      if (this.unmounted) return;

      this.verifiedEmail = result.email || '';
      this.canResend = Boolean(result.canResend);
      this.status = result.status;
    },
    async resendVerificationEmail() {
      if (this.resending || this.resendSent) return;
      this.resending = true;
      this.resendMessage = '';
      this.resendError = false;
      try {
        const res = await requestVerificationEmailResend();
        if (this.unmounted) return;
        if (res?.status === 'already_verified') {
          this.status = 'already_verified';
          return;
        }
        this.resendSent = true;
        this.resendMessage = 'A fresh verification email is on its way. Check your inbox (and junk folder).';
      } catch (error) {
        if (this.unmounted) return;
        this.resendError = true;
        this.resendMessage = error?.message || 'Could not send a new verification email right now. Please try again shortly.';
      } finally {
        if (!this.unmounted) {
          this.resending = false;
        }
      }
    },
  },
};
</script>

<style scoped>
.aa {
  --aa-bg: #F8FAFC;
  --aa-card: #FFFFFF;
  --aa-surface-2: #F1F5F9;
  --aa-title: #1E293D;
  --aa-text: #475569;
  --aa-muted: #64748B;
  --aa-border: #E2E8F0;
  --aa-blue: #0A7AFF;
  --aa-btn-fg: #FFFFFF;
  --aa-ok: #16A34A;
  --aa-ok-soft: #ECFDF5;
  --aa-ok-border: #A7F3D0;
  --aa-warn: #D97706;
  --aa-error: #DC2626;
  --aa-error-soft: #FEF2F2;
  --aa-error-border: #FECACA;
  --aa-shadow: 0 10px 30px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04);

  min-height: 100vh;
  background:
    radial-gradient(600px 320px at 50% 18%, rgba(10, 122, 255, 0.11), transparent 70%),
    radial-gradient(420px 260px at 50% 24%, rgba(22, 163, 74, 0.08), transparent 65%),
    var(--aa-bg);
  color: var(--aa-title);
  font: 16px/1.5 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
}
.aa.is-dark {
  --aa-bg: #0F172A;
  --aa-card: #1E293B;
  --aa-surface-2: #162033;
  --aa-title: #F1F5FA;
  --aa-text: #CBD5E1;
  --aa-muted: #94A3B8;
  --aa-border: #334155;
  --aa-blue: #67E8F9;
  --aa-btn-fg: #083344;
  --aa-ok: #22C55E;
  --aa-ok-soft: rgba(34, 197, 94, 0.14);
  --aa-ok-border: rgba(74, 222, 128, 0.28);
  --aa-warn: #FBBF24;
  --aa-error: #F87171;
  --aa-error-soft: rgba(248, 113, 113, 0.14);
  --aa-error-border: rgba(248, 113, 113, 0.28);
  --aa-shadow: 0 16px 40px rgba(0, 0, 0, 0.42);

  background:
    radial-gradient(640px 340px at 50% 16%, rgba(103, 232, 249, 0.12), transparent 68%),
    radial-gradient(440px 260px at 50% 24%, rgba(74, 222, 128, 0.09), transparent 65%),
    var(--aa-bg);
}
.aa * { box-sizing: border-box; }
.aa :where(h1, p) { margin: 0; padding: 0; }
.aa :where(a) { color: inherit; text-decoration: none; }
.aa :where(button) { font: inherit; color: inherit; cursor: pointer; }

.aa-topbar-inner {
  max-width: 760px;
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  align-items: center;
}
.aa-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 700;
  color: var(--aa-title);
}

.aa-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px 24px 64px;
}
.aa-card {
  width: min(440px, 100%);
  background: var(--aa-card);
  border: 1px solid var(--aa-border);
  border-radius: 28px;
  padding: 40px 36px 36px;
  box-shadow: var(--aa-shadow);
  text-align: center;
}

.aa-emblem {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: var(--aa-surface-2);
  border: 1px solid var(--aa-border);
  display: grid;
  place-items: center;
  margin: 0 auto 20px;
}
.aa-emblem-badge {
  position: absolute;
  right: -6px;
  bottom: -6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--aa-card);
  display: grid;
  place-items: center;
}
.aa-emblem-badge svg {
  width: 14px;
  height: 14px;
}
.aa-emblem-badge-ok {
  background: var(--aa-ok);
  color: #FFFFFF;
}
.aa-emblem-badge-sync {
  background: var(--aa-blue);
  color: var(--aa-btn-fg);
}
.aa-emblem-badge-warn {
  background: var(--aa-warn);
  color: #FFFFFF;
}
.aa-spinner {
  animation: aa-spin 1s linear infinite;
}
@keyframes aa-spin {
  to { transform: rotate(360deg); }
}

.aa-eyebrow {
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--aa-blue);
  margin-bottom: 8px;
}
.aa-eyebrow-ok {
  color: var(--aa-ok);
}
.aa-eyebrow-warn {
  color: var(--aa-warn);
}
h1 {
  font-size: 32px;
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--aa-title);
  margin-bottom: 10px;
}
.aa-lede {
  font-size: 15.5px;
  line-height: 1.55;
  color: var(--aa-text);
  max-width: 348px;
  margin: 0 auto 24px;
}

.aa-email-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 100%;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--aa-surface-2);
  border: 1px solid var(--aa-border);
  font-size: 13.5px;
  font-weight: 550;
  color: var(--aa-title);
  margin-bottom: 24px;
}
.aa-email-chip svg {
  width: 15px;
  height: 15px;
  color: var(--aa-muted);
  flex-shrink: 0;
}
.aa-email-chip span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.aa-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 52px;
  border: none;
  border-radius: 999px;
  background: var(--aa-blue);
  color: var(--aa-btn-fg);
  font-size: 16px;
  font-weight: 650;
  transition: opacity 0.15s ease;
}
.aa-cta:hover { opacity: 0.92; }
.aa-cta:disabled {
  opacity: 0.65;
  cursor: default;
}

.aa-progress {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: var(--aa-surface-2);
  overflow: hidden;
}
.aa-progress-bar {
  width: 45%;
  height: 100%;
  border-radius: 999px;
  background: var(--aa-blue);
  animation: aa-slide 1.3s ease-in-out infinite;
}
@keyframes aa-slide {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(240%); }
}

.aa-secondary-link {
  display: inline-block;
  margin-top: 14px;
  font-size: 14px;
  font-weight: 550;
  color: var(--aa-muted);
  transition: color 0.15s ease;
}
.aa-secondary-link:hover {
  color: var(--aa-title);
}

.aa-note {
  margin-top: 14px;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--aa-muted);
}

.aa-banner {
  margin: 0 0 18px;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 13.5px;
  line-height: 1.45;
}
.aa-banner-ok {
  background: var(--aa-ok-soft);
  border: 1px solid var(--aa-ok-border);
  color: var(--aa-ok);
}
.aa-banner-error {
  background: var(--aa-error-soft);
  border: 1px solid var(--aa-error-border);
  color: var(--aa-error);
}

.aa-mobile-links {
  margin-top: 20px;
  font-size: 13px;
  color: var(--aa-muted);
  text-align: center;
}
.aa-mobile-links a {
  color: var(--aa-text);
  font-weight: 550;
  text-decoration: underline;
  text-underline-offset: 2px;
  margin: 0 4px;
}
.aa-mobile-links a:hover {
  color: var(--aa-title);
}
.aa-mobile-links span {
  margin: 0 2px;
  opacity: 0.7;
}

@media (max-width: 480px) {
  .aa-card {
    padding: 32px 24px 28px;
    border-radius: 24px;
  }
  h1 {
    font-size: 28px;
  }
}
</style>
