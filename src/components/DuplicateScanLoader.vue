<template>
  <div class="dup-loader" role="status" aria-live="polite">
    <div class="dup-stage" aria-hidden="true">
      <div class="dup-halo"></div>
      <div class="dup-mini-card dup-card-left">
        <span class="dup-line dup-line--main"></span>
        <span class="dup-line dup-line--sub"></span>
        <span class="dup-dash"></span>
        <span class="dup-line dup-line--ans"></span>
      </div>
      <div class="dup-mini-card dup-card-right">
        <span class="dup-line dup-line--main"></span>
        <span class="dup-line dup-line--sub"></span>
        <span class="dup-dash"></span>
        <span class="dup-line dup-line--ans"></span>
      </div>
      <div class="dup-magnifier">
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="16" class="mag-lens" stroke-width="3.5" />
          <path d="M21 23a9 9 0 0 1 8-4" class="mag-glint" stroke-width="2.6" stroke-linecap="round" />
          <path d="M40 40l12 12" class="mag-handle" stroke-width="5.5" stroke-linecap="round" />
        </svg>
      </div>
    </div>

    <h3 class="dup-loader-title">{{ $t('duplicates.scanningTitle') }}</h3>
    <p class="dup-loader-body">{{ $t('duplicates.scanningBody') }}</p>

    <div class="dup-loader-pill">
      <span class="dup-live-dot" aria-hidden="true"></span>
      <span>{{ $t('duplicates.scanningBadge') }}</span>
    </div>

    <button type="button" class="dup-loader-back" @click="$emit('back')">
      {{ $t('duplicates.backToDeck') }}
    </button>
  </div>
</template>

<script>
export default {
  name: 'DuplicateScanLoader',
  emits: ['back'],
};
</script>

<style scoped>
.dup-loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 44px 20px;
  gap: 14px;
  border-radius: 22px;
  background: var(--card-bg);
  border: 1px solid var(--card-list-border, var(--card-border));
}

.dup-stage {
  position: relative;
  width: 156px;
  height: 124px;
  display: grid;
  place-items: center;
}

.dup-halo {
  position: absolute;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--blue-button) 22%, transparent) 0%,
    transparent 72%
  );
  animation: dup-halo 2.8s ease-in-out infinite;
}

.dup-mini-card {
  position: absolute;
  width: 70px;
  height: 86px;
  border-radius: 15px;
  background: var(--card-bg);
  border: 1.5px solid color-mix(in srgb, var(--blue-button) 35%, var(--search-border));
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dup-card-left {
  z-index: 2;
  animation: dup-float-left 3s ease-in-out infinite;
}

.dup-card-right {
  z-index: 3;
  border-color: var(--blue-button);
  animation: dup-float-right 3s ease-in-out infinite;
}

.dup-line {
  display: block;
  border-radius: 999px;
}

.dup-line--main {
  height: 5px;
  width: 100%;
  background: color-mix(in srgb, var(--title) 24%, transparent);
}

.dup-line--sub {
  height: 4px;
  width: 64%;
  background: color-mix(in srgb, var(--title) 14%, transparent);
}

.dup-line--ans {
  height: 5px;
  width: 78%;
  background: color-mix(in srgb, var(--blue-button) 30%, transparent);
}

.dup-dash {
  display: block;
  border-top: 1.5px dashed var(--search-border);
  margin: 2px 0;
}

.dup-magnifier {
  position: absolute;
  width: 58px;
  height: 58px;
  z-index: 5;
  filter: drop-shadow(0 8px 16px color-mix(in srgb, var(--blue-button) 32%, rgba(15, 23, 42, 0.25)));
  animation: dup-mag-orbit 3.2s ease-in-out infinite;
}

.dup-magnifier svg {
  width: 100%;
  height: 100%;
  display: block;
}

.mag-lens {
  fill: color-mix(in srgb, var(--blue-button) 16%, rgba(255, 255, 255, 0.55));
  stroke: var(--blue-button);
}

.mag-glint {
  stroke: #ffffff;
  opacity: 0.9;
}

.mag-handle {
  stroke: var(--blue-button);
}

.dup-loader-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--title);
}

.dup-loader-body {
  margin: 0;
  max-width: 390px;
  font-size: 0.92rem;
  line-height: 1.5;
  color: var(--text);
}

.dup-loader-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--inset-bg);
  color: var(--text);
  font-size: 0.84rem;
  font-weight: 600;
}

.dup-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--blue-button);
  animation: dup-dot 1.5s ease-in-out infinite;
}

.dup-loader-back {
  border: 1px solid var(--search-border);
  background: var(--card-bg);
  color: var(--title);
  border-radius: 999px;
  padding: 9px 18px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.dup-loader-back:hover {
  border-color: var(--blue-button);
}

@keyframes dup-halo {
  0%, 100% { transform: scale(0.92); opacity: 0.65; }
  50% { transform: scale(1.1); opacity: 1; }
}

@keyframes dup-float-left {
  0%, 100% { transform: translate(-22px, 4px) rotate(-9deg); }
  50% { transform: translate(-12px, -3px) rotate(-4deg); }
}

@keyframes dup-float-right {
  0%, 100% { transform: translate(22px, -3px) rotate(9deg); }
  50% { transform: translate(12px, 3px) rotate(4deg); }
}

@keyframes dup-mag-orbit {
  0%, 100% { transform: translate(-14px, -6px) rotate(-6deg); }
  50% { transform: translate(16px, 8px) rotate(8deg); }
}

@keyframes dup-dot {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .dup-halo,
  .dup-card-left,
  .dup-card-right,
  .dup-magnifier,
  .dup-live-dot {
    animation: none;
  }
}
</style>
