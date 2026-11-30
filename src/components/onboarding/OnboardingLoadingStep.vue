<template>
  <!-- Ported from iOS PersonalizingLoading.swift + PersonalizedLoadingViewModel.swift -->
  <div class="ob-loading">
    <div class="ob-loading-inner">
      <div class="ob-orbit-stage" aria-hidden="true">
        <div
          class="ob-orbit-ring"
          :class="{ spread: !clustered, spinning: spinning && !clustered }"
        >
          <span class="ob-orb ob-orb-top"></span>
          <span class="ob-orb ob-orb-left"></span>
          <span class="ob-orb ob-orb-right"></span>
          <span class="ob-orb ob-orb-bottom" :class="{ fill: fillScreen }"></span>
        </div>

        <div class="ob-pct" :class="{ visible: showPercentage && !fillScreen }">
          <strong>{{ percentage }}</strong><span>%</span>
        </div>
      </div>

      <div class="ob-loading-copy" :class="{ hidden: fillScreen }">
        <h1>Personalizing your app experience</h1>

        <ul class="ob-checklist" aria-live="polite">
          <li
            v-for="item in visibleChecklist"
            :key="item"
            class="ob-check-item"
          >
            <TablerIcon class="ob-check-mark" name="check" />
            <span>{{ item }}</span>
          </li>
        </ul>

        <div v-if="errorMessage" class="ob-loading-err" role="alert">
          <p>{{ errorMessage }}</p>
          <button type="button" class="ob-primary-btn" @click="$emit('retry')">
            Try again
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TablerIcon from '../TablerIcon.vue';
import { LOADING_CHECKLIST_ITEMS } from '../../onboarding/onboardingDraft';

export default {
  name: 'OnboardingLoadingStep',
  components: { TablerIcon },
  props: {
    saveDone: { type: Boolean, default: false },
    errorMessage: { type: String, default: '' },
  },
  emits: ['done', 'retry'],
  data() {
    return {
      percentage: 0,
      clustered: true,
      spinning: false,
      showPercentage: false,
      fillScreen: false,
      finishedEmitted: false,
      intervalId: null,
      timers: [],
    };
  },
  computed: {
    visibleChecklist() {
      const items = [];
      if (this.percentage > 20) items.push(LOADING_CHECKLIST_ITEMS[0]);
      if (this.percentage > 40) items.push(LOADING_CHECKLIST_ITEMS[1]);
      if (this.percentage > 60) items.push(LOADING_CHECKLIST_ITEMS[2]);
      if (this.percentage > 80) items.push(LOADING_CHECKLIST_ITEMS[3]);
      return items;
    },
  },
  watch: {
    saveDone(ready) {
      if (ready && this.percentage >= 96 && !this.finishedEmitted) {
        this.percentage = 100;
        this.finishAnimation();
      }
    },
  },
  mounted() {
    this.start();
  },
  beforeUnmount() {
    this.clearAllTimers();
  },
  methods: {
    clearAllTimers() {
      if (this.intervalId) {
        window.clearInterval(this.intervalId);
        this.intervalId = null;
      }
      this.timers.forEach((id) => window.clearTimeout(id));
      this.timers = [];
    },
    start() {
      const prefersReduced = typeof window !== 'undefined'
        && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const tickMs = prefersReduced ? 18 : 34;

      this.timers.push(window.setTimeout(() => {
        this.clustered = false;
        this.spinning = true;
      }, 80));

      this.timers.push(window.setTimeout(() => {
        this.showPercentage = true;
      }, prefersReduced ? 120 : 450));

      this.intervalId = window.setInterval(() => {
        if (this.errorMessage) return;
        if (this.percentage < 96) {
          this.percentage += 1;
        } else if (this.saveDone && this.percentage < 100) {
          this.percentage = 100;
          this.finishAnimation();
        }
      }, tickMs);
    },
    finishAnimation() {
      if (this.finishedEmitted) return;
      this.finishedEmitted = true;
      if (this.intervalId) {
        window.clearInterval(this.intervalId);
        this.intervalId = null;
      }
      const prefersReduced = typeof window !== 'undefined'
        && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        this.timers.push(window.setTimeout(() => this.$emit('done'), 180));
        return;
      }
      this.clustered = true;
      this.timers.push(window.setTimeout(() => {
        this.fillScreen = true;
      }, 550));
      this.timers.push(window.setTimeout(() => {
        this.$emit('done');
      }, 920));
    },
  },
};
</script>

<style scoped>
.ob-loading {
  flex: 1;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  overflow: hidden;
  position: relative;
}
.ob-loading-inner {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.ob-orbit-stage {
  position: relative;
  width: 300px;
  height: 300px;
  margin-bottom: 36px;
  display: grid;
  place-items: center;
}
.ob-orbit-ring {
  position: absolute;
  inset: 0;
  transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}
.ob-orbit-ring.spinning {
  animation: ob-orbit-spin 11s linear infinite;
}
@keyframes ob-orbit-spin {
  from { transform: rotate(180deg); }
  to { transform: rotate(540deg); }
}
.ob-orb {
  position: absolute;
  width: 82px;
  height: 82px;
  border-radius: 50%;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), width 0.35s ease, height 0.35s ease;
}
.ob-orb-top { background: #FCA5A5; }
.ob-orb-left { background: #FDBA74; }
.ob-orb-right { background: #7DD3FC; }
.ob-orb-bottom { background: #FCD34D; z-index: 2; }

.ob-orbit-ring.spread .ob-orb-top { transform: translate(-50%, -170%); }
.ob-orbit-ring.spread .ob-orb-bottom { transform: translate(-50%, 70%); }
.ob-orbit-ring.spread .ob-orb-left { transform: translate(-170%, -50%); }
.ob-orbit-ring.spread .ob-orb-right { transform: translate(70%, -50%); }

.ob-orb-bottom.fill {
  width: 220vmax;
  height: 220vmax;
  z-index: 50;
}

.ob-pct {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: baseline;
  color: var(--ob-blue);
  opacity: 0;
  transition: opacity 0.25s ease;
}
.ob-pct.visible { opacity: 1; }
.ob-pct strong {
  font-size: 40px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.ob-pct span {
  font-size: 24px;
  font-weight: 800;
  margin-left: 1px;
}

.ob-loading-copy {
  width: 100%;
  transition: opacity 0.2s ease;
}
.ob-loading-copy.hidden { opacity: 0; }
.ob-loading-copy h1 {
  margin: 0 0 22px;
  font-size: 24px;
  line-height: 1.25;
  font-weight: 700;
  color: var(--ob-title);
}
.ob-checklist {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  align-content: start;
  gap: 16px;
  min-height: 152px;
}
.ob-check-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  line-height: 1.4;
  color: var(--ob-text);
  animation: ob-fade-in 0.25s ease both;
}
.ob-check-item :deep(.ob-check-mark) {
  width: 22px;
  height: 22px;
  stroke-width: 2.6;
  color: var(--ob-blue);
}
@keyframes ob-fade-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
.ob-loading-err {
  margin-top: 20px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(239, 68, 68, 0.12);
  color: #EF4444;
  display: grid;
  gap: 12px;
}
.ob-loading-err p {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
</style>
