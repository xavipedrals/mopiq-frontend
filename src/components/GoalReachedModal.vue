<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="goal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-reached-title"
      data-testid="goal-reached-modal"
    >
      <div class="goal-sheet">
        <canvas ref="confettiCanvas" class="goal-confetti" aria-hidden="true"></canvas>

        <!-- Sky Stage Hero -->
        <div class="goal-stage">
          <span class="goal-spark s1" aria-hidden="true">✦</span>
          <span class="goal-spark s2" aria-hidden="true">✦</span>
          <span class="goal-spark s3" aria-hidden="true">★</span>

          <div class="goal-hero-block">
            <div class="goal-ring-stage">
              <div class="goal-ring-halo" aria-hidden="true"></div>
              <svg class="goal-ring-svg" viewBox="0 0 168 168" aria-hidden="true">
                <circle class="goal-ring-track" cx="84" cy="84" r="73" />
                <circle
                  class="goal-ring-progress"
                  cx="84"
                  cy="84"
                  r="73"
                  :style="{ strokeDashoffset: ringDashOffset }"
                />
              </svg>
              <img class="goal-trophy" src="/study/trophy.png" alt="" />
            </div>
            <div class="goal-exp-pill">+{{ bonusExp }} EXP</div>
          </div>

          <div class="goal-lvl-meta">
            {{ $t('study.goalReachedLevelProgress', { level: levelInfo.level, percent: percentToNext, nextLevel: levelInfo.level + 1 }) }}
          </div>
        </div>

        <!-- Lower Body -->
        <div class="goal-body">
          <div class="goal-copy">
            <span class="goal-badge">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {{ $t('study.goalReachedBadge') }}
            </span>
            <h2 id="goal-reached-title" class="goal-title">{{ $t('study.goalReachedTitle') }}</h2>
            <p class="goal-sub">{{ $t('study.goalReachedSubtitle') }}</p>
          </div>

          <!-- Option 2: Floating Capsule Pill -->
          <div class="goal-cards-pill" data-testid="goal-reached-cards">
            <span class="goal-pill-ico" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <span class="goal-pill-text">
              <strong>{{ cardsStudied }}</strong>
              {{ $t('study.goalReachedCardsLabel') }}
            </span>
          </div>

          <button
            type="button"
            class="goal-cta"
            data-testid="goal-reached-claim"
            :disabled="busy"
            @click="$emit('claim')"
          >
            {{ busy ? $t('study.saving') : $t('study.goalReachedButton') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script>
import { getLevelAndPercentage } from '../profile/experience.js';

const CIRCUMFERENCE = 2 * Math.PI * 73;

export default {
  name: 'GoalReachedModal',
  props: {
    open: { type: Boolean, default: false },
    bonusExp: { type: Number, default: 15 },
    experience: { type: Number, default: 0 },
    cardsStudied: { type: Number, default: 0 },
    busy: { type: Boolean, default: false },
  },
  emits: ['claim'],
  data() {
    return {
      animatedPct: 0,
      confettiRaf: null,
      confettiTimer: null,
    };
  },
  computed: {
    levelInfo() {
      return getLevelAndPercentage(this.experience);
    },
    percentToNext() {
      return Math.round(Math.min(1, Math.max(0, this.levelInfo.percentage)) * 100);
    },
    ringDashOffset() {
      return String(CIRCUMFERENCE * (1 - this.animatedPct));
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(isOpen) {
        if (isOpen) {
          this.startCelebration();
        } else {
          this.stopConfetti();
          this.animatedPct = 0;
        }
      },
    },
  },
  beforeUnmount() {
    this.stopConfetti();
  },
  methods: {
    startCelebration() {
      this.animatedPct = 0;
      const target = Math.min(1, Math.max(0, this.levelInfo.percentage));
      this.$nextTick(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.animatedPct = target;
          });
        });
        this.confettiTimer = window.setTimeout(() => this.launchConfetti(), 240);
      });
    },
    stopConfetti() {
      if (this.confettiTimer) {
        window.clearTimeout(this.confettiTimer);
        this.confettiTimer = null;
      }
      if (this.confettiRaf) {
        cancelAnimationFrame(this.confettiRaf);
        this.confettiRaf = null;
      }
    },
    launchConfetti() {
      const canvas = this.$refs.confettiCanvas;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const colors = ['#22c55e', '#0a7aff', '#0a91b2', '#fbbf24', '#f87171', '#67e8f9'];
      const particles = Array.from({ length: 68 }, (_, i) => {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.8;
        const spd = 2.4 + Math.random() * 5.8;
        return {
          x: rect.width * 0.5,
          y: 126,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.4,
          w: 4 + Math.random() * 5,
          h: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.24,
          color: colors[i % colors.length],
          life: 1,
          decay: 0.0085 + Math.random() * 0.0065,
        };
      });

      const tick = () => {
        ctx.clearRect(0, 0, rect.width, rect.height);
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.145;
          p.vx *= 0.985;
          p.life -= p.decay;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.fillStyle = p.color;
          p.rot += p.vr;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
        if (particles.length > 0) {
          this.confettiRaf = requestAnimationFrame(tick);
        } else {
          this.confettiRaf = null;
        }
      };

      this.confettiRaf = requestAnimationFrame(tick);
    },
  },
};
</script>

<style scoped>
.goal-root {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  animation: goalFadeIn 240ms ease both;
}

.goal-sheet {
  position: relative;
  width: 100%;
  max-width: 424px;
  border-radius: 28px;
  overflow: hidden;
  background: #f8fafc;
  border: 1px solid rgba(203, 213, 225, 0.85);
  box-shadow: 0 28px 60px -18px rgba(15, 23, 42, 0.34);
  display: flex;
  flex-direction: column;
  animation: goalModalIn 380ms cubic-bezier(.22, 1, .36, 1) both;
}

/* Mobile phone viewports: full-bleed celebratory screen matching iOS/Android */
@media (max-width: 639px) {
  .goal-root {
    padding: 0;
    background: #f8fafc;
  }
  .goal-sheet {
    max-width: none;
    height: 100%;
    min-height: 100dvh;
    border-radius: 0;
    border: 0;
    box-shadow: none;
  }
}

.goal-confetti {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 20;
}

.goal-stage {
  position: relative;
  width: 100%;
  padding: 36px 24px 22px;
  background: linear-gradient(180deg, #e0f2fe 0%, #f0f9ff 68%, #f8fafc 100%);
  border-bottom: 1px solid rgba(186, 230, 253, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.goal-hero-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.goal-ring-stage {
  position: relative;
  width: 168px;
  height: 168px;
  display: grid;
  place-items: center;
}

.goal-ring-halo {
  position: absolute;
  width: 186px;
  height: 186px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.88), rgba(10, 145, 178, 0.12) 60%, transparent 74%);
  animation: goalHaloPulse 3.2s ease-in-out infinite;
}

.goal-ring-svg {
  position: absolute;
  inset: 0;
  width: 168px;
  height: 168px;
  transform: rotate(-90deg);
  overflow: visible;
}

.goal-ring-track {
  fill: none;
  stroke: #e2e8f0;
  stroke-width: 11;
}

.goal-ring-progress {
  fill: none;
  stroke: #22c55e;
  stroke-width: 11;
  stroke-linecap: round;
  stroke-dasharray: 458.67;
  transition: stroke-dashoffset 880ms cubic-bezier(.22, 1, .36, 1);
  filter: drop-shadow(0 0 6px rgba(34, 197, 94, 0.35));
}

.goal-trophy {
  width: 96px;
  height: 96px;
  object-fit: contain;
  position: relative;
  z-index: 2;
  animation: goalTrophyPop 480ms cubic-bezier(.22, 1, .36, 1) both, goalFloat 3.4s 0.7s ease-in-out infinite;
  filter: drop-shadow(0 8px 14px rgba(245, 158, 11, 0.24));
}

.goal-exp-pill {
  position: relative;
  margin-top: -18px;
  z-index: 4;
  height: 36px;
  padding: 0 20px;
  border-radius: 999px;
  background: #0a91b2;
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 14px -2px rgba(10, 145, 178, 0.5);
  overflow: hidden;
  animation: goalExpPop 460ms 220ms cubic-bezier(.22, 1, .36, 1) both;
}

.goal-lvl-meta {
  margin-top: 10px;
  font-size: 12px;
  font-weight: 700;
  color: #0a91b2;
}

.goal-spark {
  position: absolute;
  color: #0a91b2;
  font-size: 13px;
  animation: goalTwinkle 2.2s ease-in-out infinite;
  pointer-events: none;
}
.goal-spark.s1 { top: 48px; right: 54px; animation-delay: 0.2s; }
.goal-spark.s2 { top: 104px; left: 48px; animation-delay: 0.9s; color: #22c55e; }
.goal-spark.s3 { bottom: 38px; right: 64px; animation-delay: 1.4s; color: #f59e0b; }

.goal-body {
  padding: 24px 24px 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  flex: 1;
  justify-content: space-between;
}

.goal-copy {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.goal-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 5px 12px;
  border-radius: 999px;
  background: #e0f2fe;
  color: #0a7aff;
}

.goal-title {
  margin: 2px 0 0;
  font-size: 27px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #1e293d;
}

.goal-sub {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.48;
  color: #475569;
  max-width: 280px;
}

.goal-cards-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px 10px 12px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  box-shadow: 0 8px 20px -12px rgba(30, 41, 61, 0.16);
}

.goal-pill-ico {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #dcfce7;
  color: #16a34a;
  display: grid;
  place-items: center;
}

.goal-pill-text {
  font-size: 15px;
  font-weight: 600;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.goal-pill-text strong {
  font-size: 16.5px;
  font-weight: 800;
  color: #1e293d;
  margin-right: 4px;
}

.goal-cta {
  width: 100%;
  border: 0;
  border-radius: 16px;
  padding: 15px 20px;
  background: #0a7aff;
  color: #ffffff;
  font-family: inherit;
  font-size: 15.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 22px -10px rgba(10, 122, 255, 0.6);
  transition: transform 130ms ease, opacity 160ms ease;
}

.goal-cta:hover:not(:disabled) { opacity: 0.94; }
.goal-cta:active:not(:disabled) { transform: scale(0.98); }
.goal-cta:disabled { opacity: 0.65; cursor: default; }

/* Dark Mode — authentic Mopiq palette */
html[data-theme="dark"] .goal-root {
  background: rgba(2, 6, 23, 0.68);
}
@media (max-width: 639px) {
  html[data-theme="dark"] .goal-root {
    background: #1e293c;
  }
}
html[data-theme="dark"] .goal-sheet {
  background: #1e293c;
  border-color: #324054;
  box-shadow: 0 28px 60px -16px rgba(0, 0, 0, 0.6);
}
html[data-theme="dark"] .goal-stage {
  background: linear-gradient(180deg, #0c4a6e 0%, #15344f 64%, #1e293c 100%);
  border-bottom-color: rgba(103, 232, 249, 0.14);
}
html[data-theme="dark"] .goal-ring-halo {
  background: radial-gradient(circle, rgba(103, 232, 249, 0.22), rgba(34, 197, 94, 0.1) 55%, transparent 74%);
}
html[data-theme="dark"] .goal-ring-track {
  stroke: #475569;
}
html[data-theme="dark"] .goal-exp-pill {
  background: #0891b2;
  box-shadow: 0 6px 18px -2px rgba(103, 232, 249, 0.35);
}
html[data-theme="dark"] .goal-lvl-meta,
html[data-theme="dark"] .goal-spark.s1 {
  color: #67e8f9;
}
html[data-theme="dark"] .goal-badge {
  background: #0c4a6e;
  color: #67e8f9;
}
html[data-theme="dark"] .goal-title {
  color: #f1f5fa;
}
html[data-theme="dark"] .goal-sub {
  color: #cbd5e1;
}
html[data-theme="dark"] .goal-cards-pill {
  background: #334155;
  border-color: rgba(148, 163, 184, 0.2);
  box-shadow: 0 8px 20px -12px rgba(0, 0, 0, 0.45);
}
html[data-theme="dark"] .goal-pill-ico {
  background: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}
html[data-theme="dark"] .goal-pill-text {
  color: #cbd5e1;
}
html[data-theme="dark"] .goal-pill-text strong {
  color: #f1f5fa;
}
html[data-theme="dark"] .goal-cta {
  background: #67e8f9;
  color: #083344;
  box-shadow: 0 10px 24px -10px rgba(103, 232, 249, 0.45);
}

@keyframes goalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes goalModalIn {
  from { opacity: 0; transform: scale(0.93) translateY(14px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes goalTrophyPop {
  0% { transform: scale(0.76) translateY(8px); }
  62% { transform: scale(1.06) translateY(-2px); }
  100% { transform: scale(1) translateY(0); }
}
@keyframes goalFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
@keyframes goalExpPop {
  0% { opacity: 0; transform: translateY(10px) scale(0.62); }
  65% { opacity: 1; transform: translateY(-3px) scale(1.08); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes goalHaloPulse {
  0%, 100% { opacity: 0.55; transform: scale(1); }
  50% { opacity: 0.92; transform: scale(1.06); }
}
@keyframes goalTwinkle {
  0%, 100% { opacity: 0.25; transform: scale(0.75) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.15) rotate(20deg); }
}
</style>
