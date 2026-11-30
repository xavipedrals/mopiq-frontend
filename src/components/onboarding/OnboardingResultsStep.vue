<template>
  <!-- Ported from iOS BOnboardingView.swift -> BResultsOverviewView -->
  <div class="ob-step-flex">
    <div class="ob-results-col">
      <h1 class="ob-results-title">You took the first step!</h1>
      <p class="ob-results-sub">
        With regular effort, Mopiq helps you study smarter and achieve better results.
      </p>

      <div class="ob-results-card">
        <div class="ob-results-head">
          <h2>{{ cardTitle }}</h2>
          <div class="ob-legend-tabs" aria-label="Chart legend">
            <span class="ob-legend-tab active">with Mopiq</span>
            <span class="ob-legend-tab">self-study</span>
          </div>
        </div>

        <svg
          class="ob-chart-svg"
          :class="{ drawn }"
          viewBox="0 0 420 200"
          role="img"
          aria-label="Progress comparison showing faster improvement with Mopiq than self-study"
        >
          <line
            v-for="y in gridYs"
            :key="y"
            x1="0"
            x2="420"
            :y1="y"
            :y2="y"
            class="ob-chart-grid"
          />
          <path :d="selfStudyPath" pathLength="1" class="ob-chart-self" />
          <path :d="mopiqPath" pathLength="1" class="ob-chart-mopiq" />
        </svg>
      </div>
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
const MOPIQ_POINTS = [0.05, 0.09, 0.22, 0.25, 0.36, 0.40, 0.60, 0.78, 0.95];
const SELF_STUDY_POINTS = [0.05, 0.07, 0.10, 0.15, 0.18, 0.14, 0.19, 0.22, 0.26];

function buildSmoothCurve(points, width, height) {
  const padY = 8;
  const usableH = height - padY * 2;
  const stepX = width / (points.length - 1);
  const coords = points.map((p, i) => ({
    x: i * stepX,
    y: padY + usableH * (1 - p),
  }));
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const c1x = prev.x + stepX * 0.5;
    const c2x = curr.x - stepX * 0.5;
    d += ` C ${c1x.toFixed(1)} ${prev.y.toFixed(1)}, ${c2x.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

const US_TIMEZONES = new Set([
  'America/New_York',
  'America/Detroit',
  'America/Kentucky/Louisville',
  'America/Kentucky/Monticello',
  'America/Indiana/Indianapolis',
  'America/Indiana/Vincennes',
  'America/Indiana/Winamac',
  'America/Indiana/Marengo',
  'America/Indiana/Petersburg',
  'America/Indiana/Vevay',
  'America/Chicago',
  'America/Indiana/Tell_City',
  'America/Indiana/Knox',
  'America/Menominee',
  'America/North_Dakota/Center',
  'America/North_Dakota/New_Salem',
  'America/North_Dakota/Beulah',
  'America/Denver',
  'America/Boise',
  'America/Phoenix',
  'America/Los_Angeles',
  'America/Anchorage',
  'America/Juneau',
  'America/Sitka',
  'America/Metlakatla',
  'America/Yakutat',
  'America/Nome',
  'America/Adak',
  'Pacific/Honolulu',
]);

function isUsRegion() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return tz.startsWith('US/') || US_TIMEZONES.has(tz);
  } catch {
    return false;
  }
}

export default {
  name: 'OnboardingResultsStep',
  emits: ['continue'],
  data() {
    return {
      drawn: false,
      gridYs: [8, 54, 100, 146, 192],
      mopiqPath: buildSmoothCurve(MOPIQ_POINTS, 420, 200),
      selfStudyPath: buildSmoothCurve(SELF_STUDY_POINTS, 420, 200),
      timer: null,
    };
  },
  computed: {
    cardTitle() {
      return isUsRegion() ? 'Your GPA' : 'Your results';
    },
  },
  mounted() {
    this.timer = window.setTimeout(() => {
      this.drawn = true;
    }, 140);
  },
  beforeUnmount() {
    if (this.timer) window.clearTimeout(this.timer);
  },
};
</script>

<style scoped>
.ob-step-flex {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.ob-results-col {
  flex: 1;
  width: 100%;
  max-width: 652px;
  margin: 0 auto;
  padding: 20px 24px 24px;
}
.ob-results-title {
  margin: 0 0 12px;
  font-size: 28px;
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ob-blue);
}
.ob-results-sub {
  margin: 0 0 36px;
  font-size: 18px;
  line-height: 1.48;
  color: var(--ob-title);
}
.ob-results-card {
  background: var(--ob-card);
  border-radius: 20px;
  padding: 22px 20px 20px;
  box-shadow: var(--ob-shadow);
}
.ob-results-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}
.ob-results-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--ob-title);
}
.ob-legend-tabs {
  display: flex;
  align-items: flex-end;
  gap: 16px;
}
.ob-legend-tab {
  font-size: 14px;
  font-weight: 500;
  color: var(--ob-muted);
  padding: 0 3px 6px;
  border-bottom: 2px solid rgba(148, 163, 184, 0.35);
  white-space: nowrap;
}
.ob-legend-tab.active {
  color: var(--ob-blue);
  border-bottom-color: var(--ob-blue);
}
.ob-chart-svg {
  display: block;
  width: 100%;
  height: 210px;
  overflow: visible;
}
.ob-chart-grid {
  stroke: rgba(148, 163, 184, 0.25);
  stroke-width: 1;
  stroke-dasharray: 5 4;
}
.ob-chart-self,
.ob-chart-mopiq {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 1.3s cubic-bezier(0.37, 0, 0.63, 1);
}
.ob-chart-self {
  stroke: rgba(148, 163, 184, 0.55);
  stroke-width: 2.8;
}
.ob-chart-mopiq {
  stroke: var(--ob-blue);
  stroke-width: 3.6;
}
.ob-chart-svg.drawn .ob-chart-self,
.ob-chart-svg.drawn .ob-chart-mopiq {
  stroke-dashoffset: 0;
}
@media (prefers-reduced-motion: reduce) {
  .ob-chart-self,
  .ob-chart-mopiq {
    stroke-dashoffset: 0;
    transition: none;
  }
}
@media (max-width: 640px) {
  .ob-results-col { padding: 16px 16px 20px; }
  .ob-results-title { font-size: 25px; }
}
</style>
