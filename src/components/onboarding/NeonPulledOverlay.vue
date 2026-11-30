<template>
  <!-- 1:1 Web Canvas port of iOS NeonPulledOverlay + PulledRoundedRect (GeneratingFlashcardsView.swift) -->
  <canvas
    ref="canvas"
    class="neon-pulled-canvas"
    aria-hidden="true"
  ></canvas>
</template>

<script>
const PAD = 48;
const SAMPLES = 140;

function buildPulledRoundedRectPoints(x, y, w, h, cornerRadius, strength, angleDegrees, spread) {
  const cr = Math.max(0, Math.min(cornerRadius, Math.min(w, h) / 2));
  const topLen = Math.max(0, w - 2 * cr);
  const rightLen = Math.max(0, h - 2 * cr);
  const bottomLen = topLen;
  const leftLen = rightLen;
  const arcLen = 0.5 * Math.PI * cr;
  const perim = topLen + rightLen + bottomLen + leftLen + 4 * arcLen;

  const sPull = (((angleDegrees % 360) + 360) % 360) / 360;
  const sigma = Math.max(0.01, spread);

  const C0 = 0;
  const C1 = C0 + topLen;
  const C2 = C1 + arcLen;
  const C3 = C2 + rightLen;
  const C4 = C3 + arcLen;
  const C5 = C4 + bottomLen;
  const C6 = C5 + arcLen;
  const C7 = C6 + leftLen;

  function bump(s) {
    let d = Math.abs(s - sPull);
    if (d > 0.5) d = 1 - d;
    const gauss = Math.exp(-0.5 * (d / sigma) ** 2);
    return Math.max(0, strength) * gauss;
  }

  function pointAndNormal(s) {
    let sLen = s * perim;
    if (sLen < 0) sLen = (sLen % perim) + perim;
    if (sLen >= perim) sLen %= perim;

    if (sLen < C1) {
      const t = (sLen - C0) / Math.max(1, topLen);
      return [x + cr + t * topLen, y, 0, -1];
    }
    if (sLen < C2) {
      const t = (sLen - C1) / Math.max(1, arcLen);
      const ang = Math.PI * 1.5 + t * (Math.PI / 2);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      return [x + w - cr + cr * ca, y + cr + cr * sa, ca, sa];
    }
    if (sLen < C3) {
      const t = (sLen - C2) / Math.max(1, rightLen);
      return [x + w, y + cr + t * rightLen, 1, 0];
    }
    if (sLen < C4) {
      const t = (sLen - C3) / Math.max(1, arcLen);
      const ang = t * (Math.PI / 2);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      return [x + w - cr + cr * ca, y + h - cr + cr * sa, ca, sa];
    }
    if (sLen < C5) {
      const t = (sLen - C4) / Math.max(1, bottomLen);
      return [x + w - cr - t * bottomLen, y + h, 0, 1];
    }
    if (sLen < C6) {
      const t = (sLen - C5) / Math.max(1, arcLen);
      const ang = Math.PI * 0.5 + t * (Math.PI / 2);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      return [x + cr + cr * ca, y + h - cr + cr * sa, ca, sa];
    }
    if (sLen < C7) {
      const t = (sLen - C6) / Math.max(1, leftLen);
      return [x, y + h - cr - t * leftLen, -1, 0];
    }
    const t = (sLen - C7) / Math.max(1, arcLen);
    const ang = Math.PI + t * (Math.PI / 2);
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    return [x + cr + cr * ca, y + cr + cr * sa, ca, sa];
  }

  const pts = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const s = i / SAMPLES;
    const [px, py, nx, ny] = pointAndNormal(s);
    const b = bump(s);
    pts.push([px + nx * b, py + ny * b]);
  }
  return pts;
}

function traceClosedPath(ctx, pts) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 1) {
    const [px, py] = pts[i];
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export default {
  name: 'NeonPulledOverlay',
  props: {
    active: { type: Boolean, default: false },
    cornerRadius: { type: Number, default: 20 },
    maxStrength: { type: Number, default: 5 },
    spread: { type: Number, default: 0.12 },
    durationMs: { type: Number, default: 3000 },
  },
  data() {
    return {
      rafId: null,
      startTs: 0,
      ro: null,
    };
  },
  watch: {
    active(val) {
      if (val) this.startLoop();
      else this.stopLoop();
    },
  },
  mounted() {
    if (typeof ResizeObserver !== 'undefined' && this.$refs.canvas?.parentElement) {
      this.ro = new ResizeObserver(() => {
        this.resizeCanvas();
        if (this.active) this.drawFrame(performance.now());
      });
      this.ro.observe(this.$refs.canvas.parentElement);
    }
    this.resizeCanvas();
    if (this.active) this.startLoop();
  },
  beforeUnmount() {
    this.stopLoop();
    if (this.ro) {
      this.ro.disconnect();
      this.ro = null;
    }
  },
  methods: {
    resizeCanvas() {
      const canvas = this.$refs.canvas;
      if (!canvas || !canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(1, rect.width + PAD * 2);
      const cssH = Math.max(1, rect.height + PAD * 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    },
    startLoop() {
      this.stopLoop();
      this.resizeCanvas();
      this.startTs = performance.now();
      const tick = (now) => {
        if (!this.active) return;
        this.drawFrame(now);
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    },
    stopLoop() {
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const canvas = this.$refs.canvas;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    },
    drawFrame(now) {
      const canvas = this.$refs.canvas;
      if (!canvas || !canvas.parentElement) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      const elapsed = Math.max(0, now - this.startTs);
      const dur = Math.max(300, this.durationMs);

      // Ease-in pullStrength over first 40% of duration (matches iOS animationDuration * 0.4)
      const pullT = Math.min(1, elapsed / (dur * 0.4));
      const strength = this.maxStrength * (pullT * pullT);

      // Linear 360deg rotation per durationMs (matches iOS repeatForever)
      const phaseDegrees = ((elapsed / dur) * 360) % 360;
      const phaseRad = (phaseDegrees * Math.PI) / 180;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w + PAD * 2, h + PAD * 2);

      const cx = PAD + w / 2;
      const cy = PAD + h / 2;
      let strokeStyle;
      if (typeof ctx.createConicGradient === 'function') {
        const grad = ctx.createConicGradient(phaseRad, cx, cy);
        grad.addColorStop(0.00, '#22D3EE'); // cyan
        grad.addColorStop(0.20, '#3B82F6'); // blue
        grad.addColorStop(0.42, '#A855F7'); // purple
        grad.addColorStop(0.65, '#EC4899'); // pink
        grad.addColorStop(0.84, '#14B8A6'); // teal
        grad.addColorStop(1.00, '#22D3EE'); // wrap smoothly to cyan
        strokeStyle = grad;
      } else {
        const grad = ctx.createLinearGradient(PAD, PAD, PAD + w, PAD + h);
        grad.addColorStop(0, '#22D3EE');
        grad.addColorStop(0.35, '#A855F7');
        grad.addColorStop(0.7, '#EC4899');
        grad.addColorStop(1, '#14B8A6');
        strokeStyle = grad;
      }

      const pts = buildPulledRoundedRectPoints(
        PAD,
        PAD,
        w,
        h,
        this.cornerRadius,
        strength,
        phaseDegrees,
        this.spread,
      );

      // Layer 1: Wide blurred neon aura (iOS: lineWidth 18, blur 16)
      ctx.save();
      ctx.filter = 'blur(14px)';
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeStyle;
      traceClosedPath(ctx, pts);
      ctx.stroke();
      ctx.restore();

      // Layer 2: Crisp glowing neon border with cyan + purple bloom (iOS: lineWidth 2 + cyan/purple shadows)
      ctx.save();
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeStyle;
      ctx.shadowColor = 'rgba(168, 85, 247, 0.55)';
      ctx.shadowBlur = 12;
      traceClosedPath(ctx, pts);
      ctx.stroke();

      ctx.shadowColor = 'rgba(34, 211, 238, 0.75)';
      ctx.shadowBlur = 6;
      traceClosedPath(ctx, pts);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    },
  },
};
</script>

<style scoped>
.neon-pulled-canvas {
  position: absolute;
  top: -48px;
  left: -48px;
  pointer-events: none;
  z-index: 3;
}
</style>
