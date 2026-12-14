<template>
  <div
    v-if="grade"
    class="answer-feedback-toast"
    :class="[`toast-${grade.className}`, `toast-pos-${position}`]"
    data-testid="study-answer-toast"
  >
    <svg v-if="grade.icon === 'x'" class="toast-icon toast-stroke" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" />
    </svg>
    <svg v-else-if="grade.icon === 'down'" class="toast-icon toast-fill" viewBox="0 0 24 24" aria-hidden="true">
      <!-- Solid filled thumbs-down matching iOS SF Symbol hand.thumbsdown.fill -->
      <path d="M4.75 4.25h2.5c.69 0 1.25.56 1.25 1.25v7.5c0 .69-.56 1.25-1.25 1.25h-2.5c-.69 0-1.25-.56-1.25-1.25v-7.5c0-.69.56-1.25 1.25-1.25Zm5.5.25h6.72c1.1 0 2.04.78 2.24 1.86l1.06 5.65a2.25 2.25 0 0 1-2.21 2.66h-4.18l.67 3.16a2.1 2.1 0 0 1-1.97 2.52c-.78.03-1.5-.38-1.88-1.06L9.5 14.5V5.25c0-.41.34-.75.75-.75Z" />
    </svg>
    <svg v-else-if="grade.icon === 'up'" class="toast-icon toast-fill" viewBox="0 0 24 24" aria-hidden="true">
      <!-- Solid filled thumbs-up matching iOS SF Symbol hand.thumbsup.fill -->
      <path d="M4.75 9.75h2.5c.69 0 1.25.56 1.25 1.25v7.5c0 .69-.56 1.25-1.25 1.25h-2.5c-.69 0-1.25-.56-1.25-1.25V11c0-.69.56-1.25 1.25-1.25Zm5.5 9.75h6.72c1.1 0 2.04-.78 2.24-1.86l1.06-5.65a2.25 2.25 0 0 0-2.21-2.66h-4.18l.67-3.16a2.1 2.1 0 0 0-1.97-2.52c-.78-.03-1.5.38-1.88 1.06L9.5 9.5v9.25c0 .41.34.75.75.75Z" />
    </svg>
    <svg v-else class="toast-icon toast-stroke" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5.5 12.75 4.25 4.25L18.5 7.5" />
    </svg>
  </div>
</template>

<script>
import { answerFeedbackGrade } from '../study/answerFeedback';

export default {
  name: 'StudyAnswerToast',
  props: {
    ease: { type: String, default: '' },
    position: { type: String, default: 'top' },
  },
  computed: {
    grade() {
      return answerFeedbackGrade(this.ease);
    },
  },
};
</script>

<style scoped>
.answer-feedback-toast {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  margin: 0;
  padding: 0;
  border-radius: 12px;
  box-sizing: border-box;
  pointer-events: none;
  animation: feedback-in 0.1s linear;
}
.toast-pos-top { top: 12px; }
.toast-pos-bottom { bottom: 12px; }
.toast-again { left: 12px; background: #ef4444; }
.toast-hard { left: 12px; background: #f59e0b; }
.toast-good { right: 12px; background: #84cc16; }
.toast-easy { right: 12px; background: #0ea5e9; }
.toast-icon {
  display: block;
  flex: none;
  width: 24px;
  height: 24px;
}
.toast-stroke {
  fill: none;
  stroke: #fff;
  stroke-width: 2.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.toast-fill {
  fill: #fff;
  stroke: none;
}
@keyframes feedback-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
