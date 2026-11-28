<template>
  <div class="pp" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="pp-nav">
      <div class="pp-wrap pp-nav-inner">
        <router-link class="pp-brand" to="/">
          <img src="/logo-small.svg" alt="Mopiq" width="34" height="25">
          <span>Mopiq</span>
        </router-link>
        <nav class="pp-nav-links" aria-label="On this page">
          <a href="#compare">Compare</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div class="pp-nav-right">
          <button
            class="pp-theme-btn"
            type="button"
            :aria-label="currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleTheme"
          >
            <span></span>
          </button>
          <router-link class="pp-pill-btn sm" :to="accountTo">
            {{ loggedIn ? 'My decks' : 'Log in' }}
          </router-link>
        </div>
      </div>
    </header>

    <main id="top" class="pp-wrap">
      <section class="pp-hero-stage">
        <div class="pp-hero-copy">
          <span class="pp-eyebrow">Mopiq Plus</span>
          <h1>Study without a <span class="pp-hl">daily cap.</span></h1>
          <p class="pp-lede">
            Everything in Mopiq unlocked on one account — iPhone, iPad, Mac, Android and web.
          </p>
          <ul class="pp-perks">
            <li><span class="pp-perk-ic"><Glyph d="M5 12.5l4.5 4.5L19 7" /></span>Unlimited flashcard reviews every day</li>
            <li><span class="pp-perk-ic"><Glyph d="M5 12.5l4.5 4.5L19 7" /></span>Unlimited AI quiz questions &amp; explanations</li>
            <li><span class="pp-perk-ic"><Glyph d="M5 12.5l4.5 4.5L19 7" /></span>AI-optimised spaced repetition schedule</li>
            <li><span class="pp-perk-ic"><Glyph d="M5 12.5l4.5 4.5L19 7" /></span>Ready-to-study premade decks &amp; 2 streak freezes</li>
          </ul>
          <blockquote class="pp-quote">
            <p>“I use it regularly for medical school. Much nicer than classic Anki — and it actually makes studying fun.”</p>
            <cite>★★★★★ · Lucy · Medical student · App Store (4.7 ★)</cite>
          </blockquote>
        </div>

        <div ref="plusCard" class="pp-picker-card">
          <div class="pp-picker-head">
            <h2>Choose your plan</h2>
            <span class="pp-cancel-pill">Cancel anytime</span>
          </div>

          <p v-if="errorMessage" class="pp-error" role="alert">{{ errorMessage }}</p>
          <p v-else-if="selectedQuote?.trialPeriod" class="pp-error" role="status">
            This plan is temporarily unavailable. Please choose another billing option.
          </p>

          <div ref="billing" class="pp-plan-opts" role="radiogroup" aria-label="Billing plan">
            <button
              type="button"
              role="radio"
              class="pp-plan-opt"
              :class="{ on: frequency === 'year' }"
              :aria-checked="frequency === 'year'"
              :tabindex="frequency === 'year' ? 0 : -1"
              @click="frequency = 'year'"
              @keydown="onBillingKey"
            >
              <span class="pp-plan-left">
                <span class="pp-radio" aria-hidden="true"></span>
                <span>
                  <strong>
                    Yearly
                    <span v-if="savingsPercent" class="pp-save-pill">SAVE {{ savingsPercent }}%</span>
                  </strong>
                  <small>
                    <template v-if="yearQuote">{{ yearQuote.formatted }} billed once a year</template>
                    <template v-else-if="loadingPrices">Loading yearly price…</template>
                    <template v-else>Billed once a year</template>
                  </small>
                </span>
              </span>
              <span class="pp-plan-right" aria-live="polite">
                <b>{{ yearlyDisplayAmount }}</b>
                <span>{{ yearlyDisplayPer }}</span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              class="pp-plan-opt"
              :class="{ on: frequency === 'month' }"
              :aria-checked="frequency === 'month'"
              :tabindex="frequency === 'month' ? 0 : -1"
              @click="frequency = 'month'"
              @keydown="onBillingKey"
            >
              <span class="pp-plan-left">
                <span class="pp-radio" aria-hidden="true"></span>
                <span>
                  <strong>Monthly</strong>
                  <small>Flexible · billed monthly</small>
                </span>
              </span>
              <span class="pp-plan-right" aria-live="polite">
                <b>{{ monthlyDisplayAmount }}</b>
                <span>{{ monthQuote ? '/ month' : '' }}</span>
              </span>
            </button>
          </div>

          <router-link v-if="alreadyPlus" class="pp-cta-btn" to="/decks">Plus is active</router-link>
          <button
            v-else
            class="pp-cta-btn"
            type="button"
            :disabled="!canSubscribe"
            @click="subscribe"
          >
            {{ ctaLabel }}
            <Glyph d="M5 12h14M13 6l6 6-6 6" />
          </button>

          <p class="pp-fine">
            {{
              alreadyPlus
                ? 'This account already has Plus, from the website or the iPhone app. You do not need to buy it again.'
                : finePrint
            }}
          </p>

          <router-link class="pp-free-link" :to="accountTo">
            Or <b>keep studying for free</b> ({{ freePrice }} forever · {{ dailyLimit }} cards/day, no card needed)
          </router-link>
        </div>
      </section>

      <div class="pp-trust-row">
        <span><b class="pp-stars-inline">★★★★★</b> 4.7 on the App Store</span>
        <span aria-hidden="true">•</span>
        <span>Secure checkout via Paddle</span>
        <span aria-hidden="true">•</span>
        <span>Syncs across iPhone, iPad, Mac, Android &amp; web</span>
      </div>

      <section id="compare" class="pp-section">
        <div class="pp-section-head">
          <span class="pp-eyebrow">Compare</span>
          <h2>Free vs. Plus, side by side</h2>
        </div>
        <div class="pp-compare-card">
          <table>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Free</th>
                <th scope="col">Mopiq Plus</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Your own decks &amp; cross-device sync</td>
                <td class="pp-yes">✓</td>
                <td class="pp-yes">✓</td>
              </tr>
              <tr>
                <td>Cards per day</td>
                <td>{{ dailyLimit }}</td>
                <td>Unlimited</td>
              </tr>
              <tr>
                <td>AI quiz questions</td>
                <td>Daily allowance</td>
                <td>Unlimited</td>
              </tr>
              <tr>
                <td>AI-optimised review schedule</td>
                <td class="pp-no">—</td>
                <td class="pp-yes">✓</td>
              </tr>
              <tr>
                <td>Ready-to-study premade decks</td>
                <td class="pp-no">—</td>
                <td class="pp-yes">✓</td>
              </tr>
              <tr>
                <td>Streak freeze slots</td>
                <td>1 slot</td>
                <td>2 slots</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="features" class="pp-section">
        <div class="pp-section-head">
          <span class="pp-eyebrow">Made for whatever you’re studying</span>
          <h2>One subscription. Every subject.</h2>
        </div>
        <div class="pp-chips">
          <span v-for="topic in topics" :key="topic.label">
            <span class="pp-topic-icon" aria-hidden="true">{{ topic.icon }}</span>{{ topic.label }}
          </span>
        </div>
        <div class="pp-bento">
          <article class="bg-lilac">
            <span class="pp-bento-pill">
              <Glyph d="M7 8c-2.2 0-4 1.8-4 4s1.8 4 4 4c3 0 7-8 10-8 2.2 0 4 1.8 4 4s-1.8 4-4 4c-3 0-7-8-10-8z" />
              Unlimited
            </span>
            <h3>Study on your schedule</h3>
            <p>No daily limits. Do ten cards on the bus or five hundred the night before an exam.</p>
          </article>
          <article class="bg-mint">
            <span class="pp-bento-pill">
              <Glyph d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z" />
              Smart SRS
            </span>
            <h3>Reviews that adapt to you</h3>
            <p>Mopiq’s AI learns what you know and what you’re about to forget, so each session counts.</p>
          </article>
          <article class="bg-peach">
            <span class="pp-bento-pill">
              <Glyph :d="['M5 8h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z', 'M7 4h12a2 2 0 0 1 2 2v10']" />
              Instant decks
            </span>
            <h3>Skip the setup</h3>
            <p>Open ready-to-study premade decks across medicine, languages, law, nursing and more.</p>
          </article>
        </div>
      </section>

      <section id="faq" class="pp-section">
        <div class="pp-section-head">
          <span class="pp-eyebrow">FAQ</span>
          <h2>Questions, answered</h2>
          <p class="pp-sub">
            Can’t find what you need?
            <a :href="helpUrl" target="_blank" rel="noopener">Contact support</a> and we’ll help.
          </p>
        </div>
        <div class="pp-faq-list">
          <details class="pp-faq-item" open>
            <summary>
              <span>When will I be charged?</span>
              <span class="pp-faq-plus" aria-hidden="true"><Glyph d="M12 5v14M5 12h14" /></span>
            </summary>
            <p>Your first payment is taken at checkout. Monthly plans renew each month and yearly plans renew once a year, until you cancel. Web subscriptions do not include a free trial.</p>
          </details>
          <details class="pp-faq-item">
            <summary>
              <span>Can I switch or cancel later?</span>
              <span class="pp-faq-plus" aria-hidden="true"><Glyph d="M12 5v14M5 12h14" /></span>
            </summary>
            <p>Yes. Monthly and yearly plans renew automatically until you cancel from the link in your Paddle receipt. After you cancel, Plus stays active until the end of the period you already paid for.</p>
          </details>
          <details class="pp-faq-item">
            <summary>
              <span>I already subscribe in the iPhone app.</span>
              <span class="pp-faq-plus" aria-hidden="true"><Glyph d="M12 5v14M5 12h14" /></span>
            </summary>
            <p>Log in with the same Mopiq account first. If Plus is already active, you’re all set and don’t need to buy it again.</p>
          </details>
          <details class="pp-faq-item">
            <summary>
              <span>Is payment secure?</span>
              <span class="pp-faq-plus" aria-hidden="true"><Glyph d="M12 5v14M5 12h14" /></span>
            </summary>
            <p>Checkout is handled by Paddle, our payment partner. Mopiq never sees or stores your card details.</p>
          </details>
        </div>
      </section>

      <section class="pp-final">
        <h2>Your next exam will thank you.</h2>
        <p>{{ finalSub }}</p>
        <router-link v-if="alreadyPlus" class="pp-final-btn" to="/decks">Plus is active</router-link>
        <button
          v-else
          class="pp-final-btn"
          type="button"
          :disabled="!canSubscribe"
          @click="subscribe"
        >
          {{ ctaLabel }}
          <Glyph d="M5 12h14M13 6l6 6-6 6" />
        </button>
      </section>

      <footer class="pp-footer">
        <router-link class="pp-brand" to="/">
          <img src="/logo-small.svg" alt="Mopiq" width="30" height="22">
          <span>Mopiq</span>
        </router-link>
        <span>© {{ year }} Mopiq</span>
        <nav aria-label="Legal">
          <router-link to="/">Home</router-link>
          <router-link to="/terms">Terms</router-link>
          <router-link to="/privacy">Privacy</router-link>
          <router-link to="/refund">Refund policy</router-link>
          <a :href="helpUrl" target="_blank" rel="noopener">Support</a>
        </nav>
      </footer>
    </main>

    <div class="pp-sticky" :class="{ show: stickyVisible }">
      <div>
        <small>{{ stickyPlan }}</small>
        <strong>{{ stickyPrice }}</strong>
      </div>
      <router-link v-if="alreadyPlus" class="pp-sticky-btn" to="/decks">Open decks</router-link>
      <button v-else class="pp-sticky-btn" type="button" :disabled="!canSubscribe" @click="subscribe">
        {{ shortCta }}
      </button>
    </div>

    <Login
      :open="loginOpen"
      inline
      :lede="$t('login.purchaseLede')"
      @dismiss="loginOpen = false"
      @signed-in="onSignedIn"
    />
  </div>
</template>

<script>
import { h } from 'vue';
import { trackProductEvent } from '../analytics';
import { HELP_CENTER_URL } from '../constants';
import { authReady, getCurrentUser, isLoggedIn } from '../auth/session';
import { fetchUserProfile } from '../api/mopiq';
import { getTheme, setTheme, subscribeTheme } from '../theme/theme';
import Login from './Login.vue';
import { isProfilePremium } from '../pricing/entitlements';
import { loadPaddleClient, openPlusCheckout, previewPlanQuotes } from '../pricing/paddleClient';
import { plan } from '../pricing/plan';
import { formatMoney, yearlyMonthlyEquivalent, yearlySavingsPercent } from '../pricing/money';
import { FREE_CARD_DAILY_LIMIT } from '../study/freeStudyQuota';

const Glyph = {
  name: 'Glyph',
  props: { d: { type: [String, Array], required: true } },
  computed: {
    paths() {
      return Array.isArray(this.d) ? this.d : [this.d];
    },
  },
  render() {
    return h('svg', { class: 'pp-glyph', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
      this.paths.map((d, index) => h('path', { key: index, d })));
  },
};

export default {
  name: 'PricingPage',
  components: { Glyph, Login },
  props: {
    country: { type: String, default: '' },
  },
  data() {
    return {
      plan,
      frequency: 'year',
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      paddle: null,
      quotes: {},
      currency: '',
      loadingPrices: true,
      errorMessage: '',
      customerEmail: '',
      loggedIn: false,
      alreadyPlus: false,
      loginOpen: false,
      stickyVisible: false,
      helpUrl: HELP_CENTER_URL,
      dailyLimit: FREE_CARD_DAILY_LIMIT,
      topics: [
        { icon: '🩺', label: 'Medicine' }, { icon: '🗣️', label: 'Languages' },
        { icon: '🫁', label: 'Anatomy' },
        { icon: '🧬', label: 'Biology' }, { icon: '🧪', label: 'Chemistry' },
        { icon: '⚛️', label: 'Physics' }, { icon: '🏥', label: 'Nursing' },
        { icon: '📐', label: 'Maths' },
        { icon: '⚖️', label: 'Law' }, { icon: '🏛️', label: 'History' },
        { icon: '🌍', label: 'Geography' }, { icon: '📊', label: 'Economics' },
        { icon: '🧠', label: 'Psychology' }, { icon: '📚', label: 'School' },
        { icon: '💻', label: 'Computing' }, { icon: '⚙️', label: 'Engineering' },
        { icon: '🎵', label: 'Music' }, { icon: '🎨', label: 'Art' },
        { icon: '💭', label: 'Philosophy' }, { icon: '💼', label: 'Business' },
        { icon: '📝', label: 'Exams' },
      ],
    };
  },
  computed: {
    year() {
      return new Date().getFullYear();
    },
    accountTo() {
      return this.loggedIn ? '/decks' : { path: '/', query: { login: '1' } };
    },
    monthQuote() {
      return this.quotes[this.plan.priceId.month] || null;
    },
    yearQuote() {
      return this.quotes[this.plan.priceId.year] || null;
    },
    selectedQuote() {
      return this.frequency === 'year' ? this.yearQuote : this.monthQuote;
    },
    savingsPercent() {
      if (!this.monthQuote || !this.yearQuote) return null;
      return yearlySavingsPercent(this.monthQuote.lowest, this.yearQuote.lowest, this.currency);
    },
    monthlyEquivalent() {
      if (!this.yearQuote) return '';
      return yearlyMonthlyEquivalent(this.yearQuote.lowest, this.currency);
    },
    yearlyDisplayAmount() {
      if (this.loadingPrices || !this.yearQuote) return '…';
      return this.monthlyEquivalent || this.yearQuote.formatted;
    },
    yearlyDisplayPer() {
      if (!this.yearQuote) return '';
      return this.monthlyEquivalent ? '/ month' : '/ year';
    },
    monthlyDisplayAmount() {
      if (this.loadingPrices || !this.monthQuote) return '…';
      return this.monthQuote.formatted;
    },
    freePrice() {
      return this.currency ? formatMoney(0, this.currency) : '$0';
    },
    ctaLabel() {
      return this.frequency === 'year' ? 'Get Plus yearly' : 'Get Plus monthly';
    },
    shortCta() {
      return 'Get Plus';
    },
    finalSub() {
      if (this.frequency === 'year') return 'Plus for a year. Cancel anytime.';
      return 'Plus billed monthly. Cancel anytime.';
    },
    stickyPlan() {
      return this.frequency === 'year' ? 'Yearly' : 'Monthly';
    },
    stickyPrice() {
      if (!this.selectedQuote) return '…';
      const suffix = this.frequency === 'year' ? '/year' : '/month';
      return `${this.selectedQuote.formatted}${suffix}`;
    },
    finePrint() {
      if (this.loadingPrices || !this.selectedQuote) return 'Prices load for your country before checkout.';
      const period = this.frequency === 'year' ? 'year' : 'month';
      return `You’ll be charged ${this.selectedQuote.formatted} today, then every ${period} until you cancel. Web subscriptions do not include a free trial.`;
    },
    canSubscribe() {
      // Trials are configured on Paddle prices, so copy alone cannot remove them.
      return Boolean(this.paddle && this.selectedQuote && !this.selectedQuote.trialPeriod && !this.errorMessage);
    },
  },
  async mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
    });
    this.observePlusCard();
    void trackProductEvent('paywall_view');
    await authReady;
    this.refreshAccount();
    await this.loadEntitlement();
    try {
      this.paddle = await loadPaddleClient({
        onPurchaseConfirmed: () => trackProductEvent('purchase_confirmed'),
      });
      await this.loadPrices();
    } catch (error) {
      this.loadingPrices = false;
      this.errorMessage = error instanceof Error ? error.message : 'Could not load prices.';
    }
  },
  beforeUnmount() {
    if (this.unsubscribeTheme) this.unsubscribeTheme();
    this.stickyObserver?.disconnect();
  },
  methods: {
    toggleTheme() {
      setTheme(this.currentTheme === 'dark' ? 'light' : 'dark');
    },
    onBillingKey(event) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      this.frequency = this.frequency === 'month' ? 'year' : 'month';
      this.$nextTick(() => {
        this.$refs.billing?.querySelector('[aria-checked="true"]')?.focus();
      });
    },
    observePlusCard() {
      const card = this.$refs.plusCard;
      if (!card || typeof IntersectionObserver === 'undefined') return;
      this.stickyObserver = new IntersectionObserver(([entry]) => {
        this.stickyVisible = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      }, { threshold: 0.2 });
      this.stickyObserver.observe(card);
    },
    async resolveCountry() {
      if (/^[A-Z]{2}$/.test(this.country)) return this.country;
      try {
        const response = await fetch('/api/visitor-country');
        if (!response.ok) return '';
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return '';
        const body = await response.json();
        const code = typeof body.country === 'string' ? body.country.trim().toUpperCase() : '';
        return /^[A-Z]{2}$/.test(code) ? code : '';
      } catch {
        return '';
      }
    },
    async loadPrices() {
      const country = await this.resolveCountry();
      const { quotes, currency } = await previewPlanQuotes(this.paddle, this.plan.priceId, country);
      this.quotes = quotes;
      this.currency = currency;
      this.loadingPrices = false;
    },
    async loadEntitlement() {
      if (!isLoggedIn()) {
        this.alreadyPlus = false;
        return;
      }
      try {
        const profile = await fetchUserProfile();
        this.alreadyPlus = isProfilePremium(profile);
      } catch {
        this.alreadyPlus = false;
      }
    },
    refreshAccount() {
      this.loggedIn = isLoggedIn();
      this.customerEmail = getCurrentUser()?.email || '';
    },
    async subscribe() {
      if (!this.canSubscribe) return;
      void trackProductEvent('paywall_continue');
      await authReady;
      this.refreshAccount();
      if (!this.loggedIn) {
        this.loginOpen = true;
        return;
      }
      await this.loadEntitlement();
      if (this.alreadyPlus) return;
      this.openCheckout();
    },
    async onSignedIn() {
      this.loginOpen = false;
      await authReady;
      this.refreshAccount();
      await this.loadEntitlement();
      if (this.loggedIn && !this.alreadyPlus) this.openCheckout();
    },
    openCheckout() {
      openPlusCheckout(this.paddle, {
        priceId: this.plan.priceId[this.frequency],
        user: getCurrentUser(),
        origin: window.location.origin,
      });
    },
  },
};
</script>

<style scoped>
.pp {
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
  --ok: #0f9f6e;
  --hard: 0 4px 0 #18213a;

  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  font: 17px/1.55 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}
.pp.is-dark {
  --bg: #0f1422;
  --s1: #171e31;
  --s2: #1f2840;
  --ink: #f4f6fc;
  --muted: #a2aec8;
  --line: #2a3552;
  --sun: #f2be22;
  --sky: #1c3152;
  --mint: #193933;
  --lilac: #2d264d;
  --peach: #442b23;
  --ok: #34d399;
  --hard: 0 4px 0 #000;
}

.pp * { box-sizing: border-box; }
.pp :where(h1, h2, h3) {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", "Varela Round", -apple-system, sans-serif;
  margin: 0;
}
.pp :where(p, blockquote) { margin: 0; }
.pp :where(a) { color: inherit; text-decoration: none; }
.pp :where(button) { font: inherit; color: inherit; cursor: pointer; }
.pp :where(button):disabled { cursor: default; opacity: .55; }
.pp :focus-visible { outline: 3px solid var(--blue); outline-offset: 3px; border-radius: 10px; }
.pp :deep(.pp-glyph) {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.pp-wrap { max-width: 1140px; margin: 0 auto; padding: 0 28px; }

/* Sticky Sunny Navbar */
.pp-nav {
  position: sticky;
  top: 0;
  z-index: 30;
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  backdrop-filter: blur(16px);
}
.pp-nav-inner { display: flex; align-items: center; gap: 26px; height: 72px; }
.pp-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 800 21px/1 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  color: var(--blue);
}
.pp-brand img { width: 34px; height: 25px; flex-shrink: 0; }
.pp-nav-links { display: flex; gap: 24px; font-weight: 600; font-size: 15px; color: var(--muted); }
.pp-nav-links a:hover { color: var(--ink); }
.pp-nav-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.pp-theme-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--line);
  background: var(--s1);
  display: grid;
  place-items: center;
  padding: 0;
}
.pp-theme-btn span { width: 16px; height: 16px; border-radius: 50%; box-shadow: inset -5px -2px 0 0 var(--ink); }
.pp-pill-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 14px;
  border: 2px solid var(--ink);
  background: var(--s1);
  color: var(--ink);
  white-space: nowrap;
  transition: transform .15s;
}
.pp-pill-btn:hover { transform: translateY(-1px); }

/* Option 2: Split Paywall Hero on Warm Sunlit Notebook Grid Stage */
.pp-hero-stage {
  margin-top: 18px;
  border-radius: 38px;
  padding: 46px 40px;
  background:
    linear-gradient(to right, rgba(24, 33, 58, .048) 1px, transparent 1px) 0 0/24px 24px,
    linear-gradient(to bottom, rgba(24, 33, 58, .048) 1px, transparent 1px) 0 0/24px 24px,
    radial-gradient(circle at 12% 14%, rgba(251, 146, 60, .38), transparent 52%),
    radial-gradient(circle at 88% 86%, rgba(250, 204, 21, .32), transparent 50%),
    #fffdf9;
  border: 1.5px solid rgba(180, 83, 9, .14);
  box-shadow: 0 22px 54px rgba(24, 33, 58, .06), inset 0 1px 0 rgba(255, 255, 255, .85);
  display: grid;
  grid-template-columns: 1.02fr .98fr;
  gap: 40px;
  align-items: center;
}
.pp.is-dark .pp-hero-stage {
  background:
    linear-gradient(to right, rgba(148, 163, 184, .085) 1px, transparent 1px) 0 0/24px 24px,
    linear-gradient(to bottom, rgba(148, 163, 184, .085) 1px, transparent 1px) 0 0/24px 24px,
    radial-gradient(circle at 14% 16%, rgba(56, 189, 248, .16), transparent 52%),
    radial-gradient(circle at 86% 85%, rgba(167, 139, 250, .14), transparent 50%),
    #121829;
  border-color: rgba(255, 255, 255, .09);
  box-shadow: 0 26px 64px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 255, 255, .06);
}
.pp-eyebrow {
  display: inline-block;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: .09em;
  text-transform: uppercase;
  color: var(--blue);
  margin-bottom: 10px;
}
.pp-hero-copy h1 {
  font-size: clamp(38px, 4.8vw, 58px);
  line-height: 1.02;
  letter-spacing: -.035em;
  font-weight: 800;
  margin-bottom: 14px;
}
.pp-hl {
  position: relative;
  color: var(--blue);
  white-space: nowrap;
  isolation: isolate;
}
.pp-hl::after {
  content: "";
  position: absolute;
  left: -2%;
  right: -2%;
  bottom: .02em;
  height: .27em;
  background: var(--sun);
  z-index: -1;
  border-radius: 6px;
  transform: rotate(-1.3deg);
}
.pp-lede { font-size: 18px; color: var(--muted); max-width: 470px; margin-bottom: 26px; }
.pp-perks { list-style: none; padding: 0; margin: 0 0 26px; display: grid; gap: 11px; font-size: 15.5px; font-weight: 600; }
.pp-perks li { display: flex; align-items: center; gap: 11px; }
.pp-perk-ic {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--s1);
  border: 1.5px solid var(--ink);
  display: grid;
  place-items: center;
  color: var(--blue);
  flex: 0 0 auto;
}
.pp-perk-ic :deep(.pp-glyph) { width: 15px; height: 15px; stroke-width: 2.6; }
.pp-quote {
  background: var(--sun);
  color: #18213a;
  border: 2px solid #18213a;
  border-radius: 20px;
  padding: 16px 18px;
  box-shadow: var(--hard);
  transform: rotate(-1.2deg);
  max-width: 446px;
}
.pp-quote p { font-size: 14.5px; font-weight: 650; line-height: 1.42; }
.pp-quote cite { display: block; font-style: normal; font-size: 12.5px; font-weight: 800; opacity: .78; margin-top: 7px; }

/* Focused Plan Picker Card */
.pp-picker-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  border-radius: 30px;
  padding: 28px;
  box-shadow: var(--hard);
}
.pp-picker-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 18px; }
.pp-picker-head h2 { font-size: 23px; font-weight: 800; letter-spacing: -.02em; }
.pp-cancel-pill {
  font-size: 12px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--mint);
  color: #0b6e4f;
  white-space: nowrap;
  flex-shrink: 0;
}
.pp.is-dark .pp-cancel-pill { background: #124538; color: #6ee7b7; }
.pp-error {
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 14px;
  background: #fee2e2;
  color: #991b1b;
  font-size: 13.5px;
  font-weight: 650;
}
.pp.is-dark .pp-error { background: #451a1d; color: #fecaca; }

.pp-plan-opts { display: grid; gap: 12px; margin-bottom: 18px; }
.pp-plan-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 16px 18px;
  border-radius: 20px;
  border: 2px solid var(--line);
  background: var(--bg);
  text-align: left;
  transition: border-color .15s, background-color .15s, box-shadow .15s;
}
.pp-plan-opt:hover { border-color: color-mix(in srgb, var(--ink) 45%, transparent); }
.pp-plan-opt.on {
  border-color: var(--blue);
  background: color-mix(in srgb, var(--blue) 7%, var(--s1));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--blue) 22%, transparent);
}
.pp-plan-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
.pp-radio {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid var(--line);
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}
.pp-plan-opt.on .pp-radio { border-color: var(--blue); background: var(--blue); }
.pp-plan-opt.on .pp-radio::after { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #fff; }
.pp-plan-opt strong { display: block; font-size: 16px; font-weight: 800; line-height: 1.25; }
.pp-plan-opt small { display: block; font-size: 13px; color: var(--muted); font-weight: 600; margin-top: 2px; }
.pp-save-pill {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--sun);
  color: #18213a;
  font-size: 11px;
  font-weight: 850;
  vertical-align: 1px;
}
.pp-plan-right { text-align: right; flex-shrink: 0; }
.pp-plan-right b {
  display: block;
  font: 800 24px/1.05 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  font-variant-numeric: tabular-nums;
}
.pp-plan-right span { display: block; font-size: 12.5px; color: var(--muted); font-weight: 600; margin-top: 2px; }

.pp-cta-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 54px;
  padding: 0 22px;
  border-radius: 999px;
  border: 2px solid var(--blue);
  background: var(--blue);
  color: #fff;
  font-size: 16.5px;
  font-weight: 750;
  box-shadow: 0 8px 22px rgba(0, 122, 255, .28);
  transition: transform .15s, opacity .15s;
}
.pp-cta-btn:hover:not(:disabled) { transform: translateY(-1px); opacity: .95; }
.pp-cta-btn:active:not(:disabled) { transform: none; }
.pp-fine { font-size: 12.5px; color: var(--muted); text-align: center; margin-top: 14px; line-height: 1.48; min-height: 37px; }
.pp-free-link {
  display: block;
  text-align: center;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1.5px dashed var(--line);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
}
.pp-free-link b { color: var(--ink); text-decoration: underline; text-underline-offset: 2px; }

/* Trust row */
.pp-trust-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 24px;
  font-size: 14px;
  font-weight: 650;
  color: var(--muted);
}
.pp-trust-row span { display: inline-flex; align-items: center; gap: 6px; }
.pp-stars-inline { color: #ffb400; letter-spacing: 1px; }

/* Sections */
.pp-section { padding-top: 96px; }
#compare, #features, #faq { scroll-margin-top: 84px; }
.pp-section-head { text-align: center; max-width: 680px; margin: 0 auto 32px; }
.pp-section-head h2 {
  font-size: clamp(32px, 4.2vw, 48px);
  line-height: 1.05;
  letter-spacing: -.035em;
  font-weight: 800;
}

/* Comparison Table Card */
.pp-compare-card {
  border-radius: 28px;
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  overflow: hidden;
}
.pp-compare-card table { width: 100%; border-collapse: collapse; font-size: 15px; }
.pp-compare-card th, .pp-compare-card td { padding: 16px 24px; border-bottom: 1.5px solid var(--line); text-align: left; }
.pp-compare-card tr:last-child td { border-bottom: 0; }
.pp-compare-card thead th {
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .06em;
  color: var(--muted);
  background: var(--s2);
}
.pp-compare-card th:not(:first-child), .pp-compare-card td:not(:first-child) { text-align: center; width: 22%; }
.pp-compare-card thead th:last-child { color: var(--blue); }
.pp-compare-card td:last-child { font-weight: 700; }
.pp-yes { color: var(--ok); font-weight: 900; font-size: 17px; }
.pp-no { color: var(--muted); opacity: .55; }

/* Subjects + 3 Pastel Bento Highlights */
.pp-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 9px; margin-bottom: 34px; }
.pp-chips > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--s1);
  border: 2px solid var(--line);
  border-radius: 999px;
  padding: 8px 14px;
  font-size: 14px;
  font-weight: 650;
}
.pp-topic-icon { font-size: 15px; line-height: 1; }
.pp-bento { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.pp-bento article { border-radius: 28px; padding: 26px; display: flex; flex-direction: column; gap: 10px; }
.pp-bento .bg-lilac { background: var(--lilac); }
.pp-bento .bg-mint { background: var(--mint); }
.pp-bento .bg-peach { background: var(--peach); }
.pp-bento-pill {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--s1);
  border: 2px solid var(--line);
  font-size: 13px;
  font-weight: 750;
  margin-bottom: 4px;
}
.pp-bento-pill :deep(.pp-glyph) { width: 15px; height: 15px; color: var(--blue); }
.pp-bento h3 { font-size: 22px; font-weight: 800; letter-spacing: -.02em; }
.pp-bento p { font-size: 15px; color: var(--muted); line-height: 1.5; }

/* FAQ */
.pp-sub { color: var(--muted); font-size: 17px; line-height: 1.55; margin-top: 12px; }
.pp-sub a { color: var(--blue); font-weight: 700; }
.pp-sub a:hover { text-decoration: underline; }
.pp-faq-list { max-width: 860px; margin: 0 auto; display: grid; gap: 12px; }
.pp-faq-item { border-radius: 24px; background: var(--s1); border: 2px solid var(--line); }
.pp-faq-item[open] { border-color: var(--ink); }
.pp-faq-item summary {
  list-style: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  font: 700 18px/1.3 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  cursor: pointer;
}
.pp-faq-item summary::-webkit-details-marker { display: none; }
.pp-faq-plus {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--sun);
  color: #18213a;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  transition: transform .2s;
}
.pp-faq-item[open] .pp-faq-plus { transform: rotate(45deg); }
.pp-faq-item p { padding: 0 24px 20px; color: var(--muted); font-size: 15.5px; line-height: 1.58; }

/* Final CTA Banner */
.pp-final {
  margin-top: 96px;
  border-radius: 40px;
  background: var(--blue);
  color: #fff;
  padding: 58px 36px;
  text-align: center;
}
.pp-final h2 { font-size: clamp(32px, 4.6vw, 54px); line-height: 1.04; letter-spacing: -.035em; font-weight: 800; }
.pp-final p { font-size: 18.5px; opacity: .9; margin-top: 12px; }
.pp-final-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 54px;
  padding: 0 28px;
  margin-top: 26px;
  border-radius: 999px;
  border: 2px solid #18213a;
  background: var(--sun);
  color: #18213a;
  font-size: 16.5px;
  font-weight: 800;
  box-shadow: 0 4px 0 #18213a;
  transition: transform .15s;
}
.pp-final-btn:hover:not(:disabled) { transform: translateY(-2px); }

/* Footer */
.pp-footer {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding: 48px 0 42px;
  color: var(--muted);
  font-size: 14.5px;
}
.pp-footer nav { margin-left: auto; display: flex; gap: 18px; flex-wrap: wrap; }
.pp-footer nav a:hover { color: var(--ink); }

/* Sticky Mobile CTA Bar */
.pp-sticky {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: max(14px, env(safe-area-inset-bottom));
  z-index: 40;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 10px 10px 18px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--bg);
  box-shadow: 0 14px 34px rgba(15, 23, 42, .32);
  transform: translateY(140%);
  transition: transform .28s cubic-bezier(.22, 1, .36, 1);
}
.pp-sticky.show { transform: none; }
.pp-sticky:not(.show) { visibility: hidden; }
.pp-sticky small { display: block; font-size: 11.5px; opacity: .72; font-weight: 600; line-height: 1.1; }
.pp-sticky strong { font-size: 15.5px; font-weight: 800; }
.pp-sticky-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  padding: 0 20px;
  border-radius: 999px;
  border: 0;
  background: var(--blue);
  color: #fff;
  font-size: 14.5px;
  font-weight: 750;
  white-space: nowrap;
}

@media (max-width: 960px) {
  .pp-hero-stage { grid-template-columns: 1fr; padding: 34px 26px; gap: 28px; }
  .pp-bento { grid-template-columns: 1fr; }
  .pp-sticky { display: flex; }
}
@media (max-width: 640px) {
  .pp { font-size: 15.5px; }
  .pp-wrap { padding: 0 18px; }
  .pp-nav-inner { height: 64px; gap: 12px; }
  .pp-brand { font-size: 19px; gap: 8px; }
  .pp-brand img { width: 30px; height: 22px; }
  .pp-nav-links { display: none; }
  .pp-theme-btn { width: 36px; height: 36px; }
  .pp-pill-btn { height: 36px; padding: 0 14px; font-size: 13.5px; }
  .pp-hero-stage { margin-top: 10px; border-radius: 28px; padding: 24px 18px; gap: 22px; }
  .pp-hero-copy h1 { font-size: clamp(34px, 9.5vw, 44px); }
  .pp-lede { font-size: 16px; margin-bottom: 18px; }
  .pp-perks { font-size: 14.5px; margin-bottom: 20px; }
  .pp-quote { transform: none; padding: 14px 16px; }
  .pp-picker-card { border-radius: 24px; padding: 20px 18px; }
  .pp-picker-head h2 { font-size: 20px; }
  .pp-plan-opt { padding: 14px; border-radius: 16px; }
  .pp-plan-right b { font-size: 21px; }
  .pp-trust-row { gap: 8px 16px; margin-top: 18px; font-size: 13.5px; }
  .pp-trust-row [aria-hidden='true'] { display: none; }
  .pp-section { padding-top: 64px; }
  .pp-section-head { margin-bottom: 24px; }
  .pp-section-head h2 { font-size: 30px; }
  .pp-compare-card { border-radius: 22px; }
  .pp-compare-card th, .pp-compare-card td { padding: 13px 14px; font-size: 14px; }
  .pp-chips { gap: 7px; margin-bottom: 24px; }
  .pp-chips > span { padding: 6px 11px; font-size: 13px; }
  .pp-bento article { padding: 20px 18px; border-radius: 22px; }
  .pp-faq-item summary { padding: 15px 18px; font-size: 16px; }
  .pp-faq-item p { padding: 0 18px 15px; font-size: 14.5px; }
  .pp-final { margin-top: 64px; border-radius: 28px; padding: 36px 20px; }
  .pp-final h2 { font-size: 30px; }
  .pp-final p { font-size: 16px; }
  .pp-footer { padding: 36px 0 96px; gap: 14px 18px; }
  .pp-footer nav { margin-left: 0; gap: 12px 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .pp-sticky, .pp-faq-plus, .pp-cta-btn, .pp-final-btn, .pp-plan-opt { transition: none !important; }
}
</style>
