<template>
  <!-- Ported from iOS BOnboardingView.swift -> BStudyMaterialsToFlashcardsView -->
  <div class="ob-step-flex">
    <div class="ob-col ob-materials-col">
      <h1 class="ob-title ob-materials-title">Turn your study materials into flashcards</h1>

      <div class="ob-materials-stage">
        <!-- PDF + scan bar + bullets -->
        <div v-if="phase !== 'done'" class="ob-pdf-view">
          <div class="ob-pdf-frame">
            <img
              src="/onboarding/ob-pdf-screenshot.png"
              alt="Study notes PDF preview"
              class="ob-pdf-img"
            >
            <div v-if="phase === 'generating'" class="ob-scan-overlay" aria-hidden="true">
              <div class="ob-scan-bar">
                <div class="ob-scan-halo"></div>
                <div class="ob-scan-core"></div>
              </div>
            </div>
          </div>

          <ul class="ob-materials-bullets">
            <li
              v-for="(bullet, idx) in bullets"
              :key="bullet"
              class="ob-materials-bullet"
              :class="{ visible: visibleBullets > idx }"
            >
              <span class="ob-bullet-ic" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" fill="currentColor" />
                  <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="var(--ob-bg)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </div>

        <!-- Stacked flashcards revealed after scan -->
        <div v-else class="ob-stack-view">
          <div class="ob-fc-stack">
            <div class="ob-fc-card ob-fc-back" aria-hidden="true"></div>
            <div class="ob-fc-card ob-fc-middle" aria-hidden="true"></div>
            <div class="ob-fc-card ob-fc-front">
              <span class="ob-fc-tag">HEART ANATOMY</span>
              <h2 class="ob-fc-q">What is the conus arteriosus?</h2>
              <p class="ob-fc-a">
                The smooth upper part of the right ventricle leading to the pulmonary trunk
              </p>
              <img
                src="/onboarding/ob-heart-flashcard.png"
                alt="Heart anatomy diagram"
                class="ob-fc-img"
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="ob-footer">
      <div class="ob-footer-inner">
        <button
          v-if="phase === 'done'"
          type="button"
          class="ob-primary-btn"
          @click="$emit('continue')"
        >
          Continue
        </button>
        <button
          v-else
          type="button"
          class="ob-gradient-btn"
          :class="{ generating: phase === 'generating' }"
          :disabled="phase === 'generating'"
          @click="startGenerating"
        >
          <span class="ob-gradient-btn-inner">
            <TablerIcon
              class="ob-sparkle-ic"
              :class="{ faded: phase === 'generating' }"
              name="sparkles"
            />
            <span>Generate flashcards</span>
          </span>
          <NeonPulledOverlay
            :active="phase === 'generating'"
            :corner-radius="20"
            :max-strength="5"
            :spread="0.12"
            :duration-ms="animationDurationMs"
          />
        </button>
      </div>
    </footer>
  </div>
</template>

<script>
import TablerIcon from '../TablerIcon.vue';
import NeonPulledOverlay from './NeonPulledOverlay.vue';

export default {
  name: 'OnboardingStudyMaterialsStep',
  components: { TablerIcon, NeonPulledOverlay },
  emits: ['continue'],
  data() {
    return {
      bullets: [
        'Extract key ideas',
        'Simplify complex topics',
        'Extract images',
      ],
      visibleBullets: 0,
      phase: 'idle', // 'idle' | 'generating' | 'done'
      animationDurationMs: 3000,
      timers: [],
    };
  },
  mounted() {
    const prefersReduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.visibleBullets = this.bullets.length;
      return;
    }
    this.bullets.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        this.visibleBullets = idx + 1;
      }, 280 * (idx + 1));
      this.timers.push(id);
    });
  },
  beforeUnmount() {
    this.timers.forEach((id) => window.clearTimeout(id));
  },
  methods: {
    startGenerating() {
      if (this.phase !== 'idle') return;
      this.phase = 'generating';
      const prefersReduced = typeof window !== 'undefined'
        && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const duration = prefersReduced ? 650 : 3000;
      this.animationDurationMs = duration;
      const id = window.setTimeout(() => {
        this.phase = 'done';
      }, duration);
      this.timers.push(id);
    },
  },
};
</script>

<style scoped>
.ob-step-flex {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}
.ob-materials-col {
  flex: 1;
  width: 100%;
  max-width: 652px;
  margin: 0 auto;
  padding: 20px 24px 16px;
  display: flex;
  flex-direction: column;
}
h1.ob-materials-title {
  margin: 0 0 24px;
}
.ob-materials-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.ob-pdf-view {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.ob-pdf-view.hidden {
  opacity: 0;
  pointer-events: none;
  position: absolute;
  inset: 0;
}
.ob-pdf-frame {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
  margin-bottom: 24px;
  max-width: 520px;
  margin-left: auto;
  margin-right: auto;
}
.ob-pdf-img {
  display: block;
  width: 100%;
  height: auto;
}
.ob-scan-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.ob-scan-bar {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 28px;
  display: flex;
  align-items: center;
  animation: ob-scan-sweep 3s linear infinite;
}
.ob-scan-halo {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent, rgba(96, 165, 250, 0.38), rgba(96, 165, 250, 0.38), transparent);
}
.ob-scan-core {
  width: 100%;
  height: 3px;
  background: #ffffff;
  box-shadow: 0 0 8px rgba(147, 197, 253, 0.95), 0 0 18px rgba(59, 130, 246, 0.8), 0 0 28px rgba(29, 78, 216, 0.45);
}
@keyframes ob-scan-sweep {
  0% { top: 0; }
  50% { top: calc(100% - 28px); }
  100% { top: 0; }
}

.ob-materials-bullets {
  list-style: none;
  margin: 0 auto;
  padding: 0;
  max-width: 520px;
  display: grid;
  gap: 14px;
}
.ob-materials-bullet {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 17px;
  color: var(--ob-title);
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.38s ease, transform 0.38s ease;
}
.ob-materials-bullet.visible {
  opacity: 1;
  transform: translateY(0);
}
.ob-bullet-ic {
  width: 22px;
  height: 22px;
  color: var(--ob-title);
  flex-shrink: 0;
  display: grid;
  place-items: center;
}
.ob-bullet-ic svg {
  width: 22px;
  height: 22px;
}

/* Flashcard stack (matches iOS BFlashcardStackView: front 0s, middle +0.2s, back +0.4s from x: +340px with spring) */
.ob-stack-view {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 0;
}
.ob-fc-stack {
  position: relative;
  width: 100%;
  max-width: 380px;
  padding-bottom: 42px;
}
.ob-fc-card {
  background: var(--ob-card);
  border: 1px solid var(--ob-border);
  border-radius: 28px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04);
}
.ob-fc-back,
.ob-fc-middle {
  position: absolute;
  inset: 0 0 42px;
  transform-origin: top center;
}
.ob-fc-back {
  z-index: 1;
  animation: ob-fc-slide-back 0.55s cubic-bezier(0.22, 1.08, 0.36, 1) 0.4s both;
}
.ob-fc-middle {
  z-index: 2;
  animation: ob-fc-slide-middle 0.55s cubic-bezier(0.22, 1.08, 0.36, 1) 0.2s both;
}
.ob-fc-front {
  position: relative;
  z-index: 3;
  padding: 28px 24px 32px;
  animation: ob-fc-slide-front 0.55s cubic-bezier(0.22, 1.08, 0.36, 1) 0s both;
}
@keyframes ob-fc-slide-front {
  from {
    opacity: 0;
    transform: translateX(340px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
@keyframes ob-fc-slide-middle {
  from {
    opacity: 0;
    transform: translate(340px, 24px) scaleX(0.95);
  }
  to {
    opacity: 1;
    transform: translate(0, 24px) scaleX(0.95);
  }
}
@keyframes ob-fc-slide-back {
  from {
    opacity: 0;
    transform: translate(340px, 42px) scaleX(0.90);
  }
  to {
    opacity: 1;
    transform: translate(0, 42px) scaleX(0.90);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ob-fc-front {
    animation: none;
    opacity: 1;
    transform: none;
  }
  .ob-fc-middle {
    animation: none;
    opacity: 1;
    transform: translateY(24px) scaleX(0.95);
  }
  .ob-fc-back {
    animation: none;
    opacity: 1;
    transform: translateY(42px) scaleX(0.90);
  }
}
.ob-fc-tag {
  display: inline-block;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #22C55E;
  margin-bottom: 10px;
}
.ob-fc-q {
  margin: 0 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ob-title);
}
.ob-fc-a {
  margin: 0 0 20px;
  font-size: 17px;
  line-height: 1.45;
  color: var(--ob-muted);
}
.ob-fc-img {
  display: block;
  max-width: 100%;
  max-height: 210px;
  margin: 0 auto;
  object-fit: contain;
}

/* Gradient border button (matches iOS BGradientBorderButton + NeonPulledOverlay) */
.ob-gradient-btn {
  position: relative;
  display: block;
  width: 100%;
  padding: 2px;
  border: 0;
  border-radius: 20px;
  background: linear-gradient(90deg, #F472B6, #A855F7, #6366F1);
  transition: transform 0.12s ease, background 0.25s ease;
}
.ob-gradient-btn:active:not(:disabled) {
  transform: scale(0.99);
}
.ob-gradient-btn.generating {
  background: transparent;
}
.ob-gradient-btn-inner {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 52px;
  border-radius: 18px;
  background: var(--ob-bg);
  color: var(--ob-title);
  font-size: 17px;
  font-weight: 600;
}
.ob-gradient-btn-inner :deep(.ob-sparkle-ic) {
  width: 18px;
  height: 18px;
  transition: opacity 0.3s ease;
}
.ob-gradient-btn-inner :deep(.ob-sparkle-ic.faded) {
  opacity: 0;
}

@media (max-width: 640px) {
  .ob-materials-col { padding: 16px 16px 12px; }
}
</style>
