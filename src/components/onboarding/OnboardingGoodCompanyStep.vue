<template>
  <!-- Ported from iOS BOnboardingView.swift -> BGoodCompanyView -->
  <div class="ob-step-flex">
    <div class="ob-gc-col">
      <h1 class="ob-gc-title">You're in good company!</h1>
      <p class="ob-gc-sub">
        We have <strong class="ob-gc-hl">{{ userCount }} {{ studentLabel }}</strong> using Mopiq to:
      </p>

      <ul class="ob-gc-card">
        <li v-for="bullet in bullets" :key="bullet" class="ob-gc-row">
          <span class="ob-gc-ic" aria-hidden="true">
            <TablerIcon class="ob-gc-check" name="check" />
          </span>
          <span class="ob-gc-text">{{ bullet }}</span>
        </li>
      </ul>
    </div>

    <footer class="ob-footer">
      <div class="ob-footer-inner">
        <button type="button" class="ob-primary-btn" @click="$emit('continue')">
          Continue
        </button>
      </div>
    </footer>
  </div>
</template>

<script>
import TablerIcon from '../TablerIcon.vue';
import { GOOD_COMPANY_BULLETS } from '../../onboarding/onboardingDraft';

export default {
  name: 'OnboardingGoodCompanyStep',
  components: { TablerIcon },
  props: {
    userCount: { type: String, required: true },
    studentLabel: { type: String, required: true },
    isLanguagePath: { type: Boolean, default: false },
  },
  emits: ['continue'],
  computed: {
    bullets() {
      return this.isLanguagePath ? GOOD_COMPANY_BULLETS.language : GOOD_COMPANY_BULLETS.exam;
    },
  },
};
</script>

<style scoped>
.ob-step-flex {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.ob-gc-col {
  flex: 1;
  width: 100%;
  max-width: 652px;
  margin: 0 auto;
  padding: 20px 24px 24px;
}
.ob-gc-title {
  margin: 0 0 12px;
  font-size: 28px;
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ob-title);
}
.ob-gc-sub {
  margin: 0 0 32px;
  font-size: 18px;
  line-height: 1.45;
  color: var(--ob-title);
}
.ob-gc-hl {
  color: var(--ob-blue);
  font-weight: 700;
}
.ob-gc-card {
  list-style: none;
  margin: 0;
  padding: 0;
  background: var(--ob-card);
  border-radius: 20px;
  box-shadow: var(--ob-shadow);
  overflow: hidden;
}
.ob-gc-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 15px 20px;
  position: relative;
}
.ob-gc-row + .ob-gc-row::before {
  content: "";
  position: absolute;
  top: 0;
  left: 76px;
  right: 0;
  height: 1px;
  background: var(--ob-border);
}
.ob-gc-ic {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(34, 197, 94, 0.14);
  color: #22C55E;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.ob-gc-ic :deep(.ob-gc-check) {
  width: 19px;
  height: 19px;
  stroke-width: 2.6;
}
.ob-gc-text {
  font-size: 16px;
  line-height: 1.4;
  color: var(--ob-title);
}
@media (max-width: 640px) {
  .ob-gc-col { padding: 16px 16px 20px; }
  .ob-gc-title { font-size: 25px; }
}
</style>
