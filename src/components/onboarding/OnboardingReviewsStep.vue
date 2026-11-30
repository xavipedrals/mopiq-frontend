<template>
  <!-- Ported from iOS BOnboardingView.swift -> BRateAppView + OnboardingReviewQuoteCard -->
  <div class="ob-step-flex">
    <div class="ob-rev-col">
      <h1 class="ob-rev-title">Trusted by {{ studentLabel }} worldwide</h1>

      <div class="ob-rev-list">
        <article v-for="review in reviews" :key="review.id" class="ob-rev-card">
          <div class="ob-rev-stars" aria-label="5 out of 5 stars">
            <svg v-for="n in 5" :key="n" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
              />
            </svg>
          </div>
          <p class="ob-rev-quote">{{ review.quote }}</p>
          <footer class="ob-rev-author">
            <span class="ob-rev-dash" aria-hidden="true"></span>
            <span>{{ review.name }}</span>
          </footer>
        </article>
      </div>
    </div>

    <footer class="ob-footer ob-footer-reviews">
      <div class="ob-footer-inner">
        <button type="button" class="ob-primary-btn" @click="$emit('continue')">
          Continue
        </button>
      </div>
    </footer>
  </div>
</template>

<script>
import { getSocialReviews } from '../../onboarding/onboardingDraft';

export default {
  name: 'OnboardingReviewsStep',
  props: {
    studentLabel: { type: String, required: true },
    isLanguagePath: { type: Boolean, default: false },
  },
  emits: ['continue'],
  computed: {
    reviews() {
      return getSocialReviews(this.isLanguagePath);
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
.ob-rev-col {
  flex: 1;
  width: 100%;
  max-width: 652px;
  margin: 0 auto;
  padding: 20px 24px 20px;
}
.ob-rev-title {
  margin: 0 0 20px;
  font-size: 30px;
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-align: center;
  color: var(--ob-title);
}
.ob-rev-list {
  display: grid;
  gap: 12px;
}
.ob-rev-card {
  background: var(--ob-multi-card);
  border-radius: 20px;
  padding: 20px;
  box-shadow: var(--ob-shadow);
}
.ob-rev-stars {
  display: flex;
  gap: 4px;
  color: #F97316;
  margin-bottom: 10px;
}
.ob-rev-stars svg {
  width: 18px;
  height: 18px;
}
.ob-rev-quote {
  margin: 0 0 14px;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.42;
  color: var(--ob-title);
}
.ob-rev-author {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ob-muted);
}
.ob-rev-dash {
  width: 12px;
  height: 2px;
  background: currentColor;
  border-radius: 2px;
}
.ob-footer-reviews {
  background: linear-gradient(to top, var(--ob-reviews-bg) 82%, transparent);
}
@media (max-width: 640px) {
  .ob-rev-col { padding: 16px 16px 16px; }
  .ob-rev-title { font-size: 26px; }
}
</style>
