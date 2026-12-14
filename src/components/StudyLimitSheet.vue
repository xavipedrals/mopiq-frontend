<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="limit-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-limit-title"
    >
      <button type="button" class="limit-backdrop" :aria-label="actionText" @click="$emit('dismiss')"></button>
      <section class="limit-sheet">
        <div class="limit-hero" aria-hidden="true">
          <div class="brand-tile-wrap">
            <div class="brand-tile">
              <img class="brand-logo" src="/logo-small.svg" alt="" width="44" height="33">
            </div>
            <span class="plus-ribbon">{{ $t('limit.plusBadge') }}</span>
            <svg class="sparkle sparkle-a" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1z" />
            </svg>
            <svg class="sparkle sparkle-b" width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1z" />
            </svg>
          </div>
        </div>

        <div class="limit-body">
          <h2 id="study-limit-title">{{ $t('limit.title') }}</h2>
          <p class="limit-sub">
            {{ $t('limit.body', { limit }) }}
          </p>

          <div class="limit-perks-card">
            <ul class="limit-perks-list">
              <li>
                <span class="perk-dot sky" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9.828 9.172a4 4 0 1 0 0 5.656a10 10 0 0 0 2.172 -2.828a10 10 0 0 1 2.172 -2.828a4 4 0 1 1 0 5.656a10 10 0 0 1 -2.172 -2.828a10 10 0 0 0 -2.172 -2.828" />
                  </svg>
                </span>
                <span>{{ $t('limit.perkUnlimitedCards') }}</span>
              </li>
              <li>
                <span class="perk-dot lilac" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z" />
                  </svg>
                </span>
                <span>{{ $t('limit.perkUnlimitedAi') }}</span>
              </li>
              <li>
                <span class="perk-dot mint" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M13 4v4a1 1 0 0 0 1 1h4" />
                    <path d="M10 19h-5a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v3" />
                    <rect x="14" y="13" width="7" height="8" rx="1.5" />
                  </svg>
                </span>
                <span>{{ $t('limit.perkAllDevices') }}</span>
              </li>
            </ul>

            <div class="reset-docked-strip">
              <span class="reset-docked-left">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {{ $t('limit.resetsIn') }}
              </span>
              <span class="reset-docked-badge">{{ resetCountdown }}</span>
            </div>
          </div>

          <router-link v-if="pricingEnabled" class="limit-cta" to="/pricing">
            <span>{{ $t('limit.pricing') }}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </router-link>

          <div class="limit-later-wrap">
            <button type="button" class="limit-later" @click="$emit('dismiss')">
              <svg v-if="showStatsIcon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 12m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
                <path d="M9 8m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
                <path d="M15 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
              </svg>
              <span>{{ actionText }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script>
import { isLocalDebugHost } from '../debug/flags';
import { loadWebPricingEnabled } from '../pricing/visibility';
import { ankiDayEndExclusive } from '../study/ankiDay';
import { formatQuotaResetCountdown, FREE_CARD_DAILY_LIMIT } from '../study/freeStudyQuota';

export default {
  name: 'StudyLimitSheet',
  props: {
    open: { type: Boolean, default: false },
    limit: { type: Number, default: FREE_CARD_DAILY_LIMIT },
    actionKey: { type: String, default: 'common.ok' },
  },
  emits: ['dismiss'],
  data() {
    return {
      pricingEnabled: isLocalDebugHost(),
      nowMs: Date.now(),
      countdownTimer: null,
    };
  },
  created() {
    loadWebPricingEnabled().then((enabled) => {
      this.pricingEnabled = enabled;
    });
  },
  watch: {
    open: {
      immediate: true,
      handler(isOpen) {
        if (isOpen) {
          this.startCountdown();
          window.addEventListener('keydown', this.onKeydown);
        } else {
          this.stopCountdown();
          window.removeEventListener('keydown', this.onKeydown);
        }
      },
    },
  },
  beforeUnmount() {
    this.stopCountdown();
    window.removeEventListener('keydown', this.onKeydown);
  },
  computed: {
    actionText() {
      return this.$t(this.actionKey);
    },
    showStatsIcon() {
      return this.actionKey === 'limit.deckStats' || this.actionKey === 'quiz.seeResults';
    },
    resetCountdown() {
      const now = new Date(this.nowMs);
      return formatQuotaResetCountdown(now, ankiDayEndExclusive(now));
    },
  },
  methods: {
    startCountdown() {
      this.stopCountdown();
      this.nowMs = Date.now();
      this.countdownTimer = window.setInterval(() => {
        this.nowMs = Date.now();
      }, 30000);
    },
    stopCountdown() {
      if (this.countdownTimer != null) {
        window.clearInterval(this.countdownTimer);
        this.countdownTimer = null;
      }
    },
    onKeydown(event) {
      if (event.key === 'Escape') {
        this.$emit('dismiss');
      }
    },
  },
};
</script>

<style scoped>
.limit-root {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.limit-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(2px);
  cursor: pointer;
}
.limit-sheet {
  position: relative;
  width: min(434px, 100%);
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: #fffdf7;
  color: #18213a;
  border-radius: 26px;
  border: 1.5px solid rgba(24, 33, 58, 0.12);
  box-shadow: 0 24px 56px rgba(15, 23, 42, 0.32);
  text-align: center;
}
.limit-hero {
  position: relative;
  height: 130px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 20px;
  background:
    linear-gradient(to right, rgba(24, 33, 58, 0.045) 1px, transparent 1px) 0 0 / 20px 20px,
    linear-gradient(to bottom, rgba(24, 33, 58, 0.045) 1px, transparent 1px) 0 0 / 20px 20px,
    radial-gradient(circle at 20% 20%, rgba(255, 210, 63, 0.48), transparent 54%),
    radial-gradient(circle at 82% 22%, rgba(56, 189, 248, 0.26), transparent 50%),
    #fffaf0;
  border-bottom: 1px solid #e9e3d4;
}
.brand-tile-wrap {
  position: relative;
  display: inline-grid;
  place-items: center;
}
.brand-tile {
  width: 76px;
  height: 76px;
  border-radius: 22px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.95);
  box-shadow:
    0 14px 32px rgba(10, 122, 255, 0.18),
    0 4px 10px rgba(24, 33, 58, 0.08),
    0 0 0 6px rgba(255, 255, 255, 0.42);
  display: grid;
  place-items: center;
}
.brand-logo {
  display: block;
  width: 44px;
  height: 33px;
}
.plus-ribbon {
  position: absolute;
  top: -8px;
  right: -18px;
  padding: 3px 9px;
  border-radius: 999px;
  background: linear-gradient(135deg, #18213a 0%, #273558 100%);
  color: #ffd23f;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 2px solid #fffdf7;
  box-shadow: 0 6px 14px rgba(24, 33, 58, 0.24);
}
.sparkle {
  position: absolute;
}
.sparkle-a {
  left: -22px;
  bottom: 8px;
  color: #f59e0b;
  opacity: 0.85;
}
.sparkle-b {
  right: -24px;
  bottom: 18px;
  color: #0a7aff;
  opacity: 0.7;
}
.limit-body {
  padding: 20px 22px 18px;
}
.limit-body h2 {
  margin: 0 0 6px;
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #18213a;
}
.limit-sub {
  margin: 0 0 16px;
  font-size: 0.875rem;
  line-height: 1.48;
  color: #58637d;
}
.limit-perks-card {
  background: #f7f3e8;
  border: 1px solid #e9e3d4;
  border-radius: 16px;
  overflow: hidden;
  text-align: start;
  margin-bottom: 16px;
}
.limit-perks-list {
  list-style: none;
  margin: 0;
  padding: 12px 14px;
  display: grid;
  gap: 9px;
}
.limit-perks-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.83rem;
  font-weight: 600;
  color: #18213a;
}
.perk-dot {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.perk-dot.sky {
  background: #dbeafe;
  color: #0369a1;
}
.perk-dot.lilac {
  background: #ede9fe;
  color: #6d28d9;
}
.perk-dot.mint {
  background: #dcfce7;
  color: #15803d;
}
.reset-docked-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  background: rgba(255, 253, 247, 0.78);
  border-top: 1px solid #e9e3d4;
  font-size: 0.8rem;
  font-weight: 600;
  color: #58637d;
}
.reset-docked-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.reset-docked-badge {
  padding: 2.5px 9px;
  border-radius: 999px;
  background: #fef3c7;
  color: #92400e;
  font-size: 0.78rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.limit-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  padding: 12.5px 18px;
  border-radius: 999px;
  background: linear-gradient(180deg, #1b88ff 0%, #0a7aff 100%);
  color: #ffffff;
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 10px 22px rgba(10, 122, 255, 0.28);
  transition: transform 0.14s ease, box-shadow 0.14s ease, filter 0.14s ease;
}
.limit-cta:hover {
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 13px 26px rgba(10, 122, 255, 0.35);
}
.limit-cta:active {
  transform: translateY(0);
}
.limit-later-wrap {
  margin-top: 12px;
}
.limit-later {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #58637d;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;
}
.limit-later:hover {
  color: #18213a;
  background: rgba(24, 33, 58, 0.05);
}

/* Dark theme counterpart matching Pricing.vue & app-shell dark palette */
:global(html[data-theme="dark"]) .limit-sheet {
  background: #171e31;
  color: #f4f6fc;
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 28px 64px rgba(2, 6, 23, 0.62);
}
:global(html[data-theme="dark"]) .limit-hero {
  background:
    linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px) 0 0 / 20px 20px,
    linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px) 0 0 / 20px 20px,
    radial-gradient(circle at 20% 20%, rgba(251, 191, 36, 0.2), transparent 56%),
    radial-gradient(circle at 82% 22%, rgba(56, 189, 248, 0.22), transparent 52%),
    #1c253d;
  border-bottom-color: #2a3552;
}
:global(html[data-theme="dark"]) .brand-tile {
  background: linear-gradient(180deg, #24304e 0%, #1a2339 100%);
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow:
    0 14px 32px rgba(10, 122, 255, 0.28),
    0 4px 10px rgba(2, 6, 23, 0.45),
    0 0 0 6px rgba(255, 255, 255, 0.06);
}
:global(html[data-theme="dark"]) .plus-ribbon {
  background: linear-gradient(135deg, #ffd23f 0%, #f59e0b 100%);
  color: #18213a;
  border-color: #1c253d;
}
:global(html[data-theme="dark"]) .sparkle-b {
  color: #38bdf8;
}
:global(html[data-theme="dark"]) .limit-body h2 {
  color: #f4f6fc;
}
:global(html[data-theme="dark"]) .limit-sub {
  color: #a2aec8;
}
:global(html[data-theme="dark"]) .limit-perks-card {
  background: #1f2840;
  border-color: #2a3552;
}
:global(html[data-theme="dark"]) .limit-perks-list li {
  color: #eef2ff;
}
:global(html[data-theme="dark"]) .perk-dot.sky {
  background: rgba(56, 189, 248, 0.18);
  color: #7dd3fc;
}
:global(html[data-theme="dark"]) .perk-dot.lilac {
  background: rgba(167, 139, 250, 0.2);
  color: #c4b5fd;
}
:global(html[data-theme="dark"]) .perk-dot.mint {
  background: rgba(52, 211, 153, 0.18);
  color: #6ee7b7;
}
:global(html[data-theme="dark"]) .reset-docked-strip {
  background: rgba(15, 20, 34, 0.56);
  border-top-color: #2a3552;
  color: #a2aec8;
}
:global(html[data-theme="dark"]) .reset-docked-badge {
  background: rgba(251, 191, 36, 0.16);
  color: #fde68a;
}
:global(html[data-theme="dark"]) .limit-cta {
  box-shadow: 0 10px 26px rgba(10, 122, 255, 0.42);
}
:global(html[data-theme="dark"]) .limit-later {
  color: #a2aec8;
}
:global(html[data-theme="dark"]) .limit-later:hover {
  color: #f4f6fc;
  background: rgba(255, 255, 255, 0.08);
}
</style>
