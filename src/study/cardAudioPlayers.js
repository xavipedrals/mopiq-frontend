// 1:1 Web translation of iOS AudioHTMLHelper.swift + CustomCSSHelper.swift (releases/2.3.3@b496c0d1).
// Runs in the parent app against a zero-script sandbox="allow-same-origin" iframe document.

export const LONG_AUDIO_THRESHOLD_SECONDS = 5;
export const LONG_AUDIO_RATES = [1, 1.5, 2];
export const LONG_AUDIO_RATE_STORAGE_KEY = 'ankiLongAudioRate';

const SHORT_PLAY_ICON =
  '<g transform="translate(-5.16 56.84) scale(0.76)">'
  + '<path class="anki-audio-play-background" d="M46.2402 4.15039C68.0176 4.15039 85.6934-13.5254 85.6934-35.2539C85.6934-56.9824 68.0176-74.6582 46.2402-74.6582C24.5117-74.6582 6.83594-56.9824 6.83594-35.2539C6.83594-13.5254 24.5117 4.15039 46.2402 4.15039Z"></path>'
  + '<path class="anki-audio-play-foreground" d="M39.0137-19.7754C37.0605-18.5547 34.8145-19.5312 34.8145-21.5332L34.8145-48.9258C34.8145-50.9277 37.2559-51.7578 39.0137-50.6836L61.5723-37.4512C63.2812-36.4258 63.3301-33.9844 61.5723-33.0078Z"></path>'
  + '</g>';

const SHORT_PAUSE_ICON =
  '<g transform="translate(-5.16 56.84) scale(0.76)">'
  + '<path class="anki-audio-pause-background" d="M46.2402 4.15039C68.0176 4.15039 85.6934-13.5254 85.6934-35.2539C85.6934-56.9824 68.0176-74.6582 46.2402-74.6582C24.5117-74.6582 6.83594-56.9824 6.83594-35.2539C6.83594-13.5254 24.5117 4.15039 46.2402 4.15039Z"></path>'
  + '<path class="anki-audio-pause-foreground" d="M34.9609-19.6777C32.8613-19.6777 31.9336-20.752 31.9336-22.3633L31.9336-48.1934C31.9336-49.8047 32.8613-50.8789 34.9609-50.8789L38.8184-50.8789C40.8691-50.8789 41.7969-49.8047 41.7969-48.1934L41.7969-22.3633C41.7969-20.752 40.8691-19.6777 38.8184-19.6777ZM53.8086-19.6777C51.7578-19.6777 50.7812-20.752 50.7812-22.3633L50.7812-48.1934C50.7812-49.8047 51.7578-50.8789 53.8086-50.8789L57.666-50.8789C59.668-50.8789 60.5957-49.8047 60.5957-48.1934L60.5957-22.3633C60.5957-20.752 59.668-19.6777 57.666-19.6777Z"></path>'
  + '</g>';

const LOADING_SPINNER_SVG =
  '<circle class="anki-audio-tint-track" cx="30" cy="30" r="28.25"></circle>'
  + '<g class="anki-audio-tint-rotator">'
  + '<circle class="anki-audio-tint-arc" cx="30" cy="30" r="28.25"></circle>'
  + '</g>';

function escapeAttr(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatAudioTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function formatAudioRate(rate) {
  const normalized = LONG_AUDIO_RATES.includes(Number(rate)) ? Number(rate) : 1;
  return `${Math.round(normalized * 10) / 10}x`;
}

export function audioPlayerHtml(url) {
  const safeUrl = escapeAttr(url);
  return (
    '<div class="play-pause-btn" role="group" aria-label="Audio player">'
    + '<div class="anki-audio-compact anki-audio-toggle" role="button" tabindex="0" aria-label="Play" aria-pressed="false">'
    + '<svg class="anki-audio-control" viewBox="0 0 60 60" aria-hidden="true">'
    + `<g class="anki-audio-icon-play">${SHORT_PLAY_ICON}</g>`
    + `<g class="anki-audio-icon-pause">${SHORT_PAUSE_ICON}</g>`
    + LOADING_SPINNER_SVG
    + '<g transform="rotate(-90 30 30)">'
    + '<circle class="anki-audio-ring-track" cx="30" cy="30" r="27.5"></circle>'
    + '<circle class="anki-audio-ring-progress" cx="30" cy="30" r="27.5"></circle>'
    + '</g>'
    + '</svg>'
    + '</div>'
    + '<div class="anki-audio-expanded">'
    + '<button type="button" class="anki-audio-toggle anki-audio-expanded-play" aria-label="Play" aria-pressed="false">'
    + '<svg class="anki-audio-expanded-icon" viewBox="0 0 60 60" aria-hidden="true">'
    + `<g class="anki-audio-icon-play">${SHORT_PLAY_ICON}</g>`
    + `<g class="anki-audio-icon-pause">${SHORT_PAUSE_ICON}</g>`
    + LOADING_SPINNER_SVG
    + '</svg>'
    + '</button>'
    + '<div class="anki-audio-expanded-mid">'
    + '<div class="anki-audio-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">'
    + '<div class="anki-audio-seek-track">'
    + '<div class="anki-audio-seek-fill"></div>'
    + '<div class="anki-audio-seek-thumb"></div>'
    + '</div>'
    + '</div>'
    + '<div class="anki-audio-times">'
    + '<span class="anki-audio-time anki-audio-current">0:00</span>'
    + '<span class="anki-audio-time anki-audio-duration">0:00</span>'
    + '</div>'
    + '</div>'
    + '<button type="button" class="anki-audio-rate" aria-label="Playback speed">1x</button>'
    + '</div>'
    + `<audio playsinline preload="metadata" src="${safeUrl}"></audio>`
    + '</div>'
  );
}

export function ttsPlayerHtml(language, text) {
  const safeLang = escapeAttr(language || 'auto');
  const safeText = escapeAttr(text || '');
  return (
    `<div class="play-pause-btn anki-tts-btn" role="group" aria-label="Text-to-speech player" data-tts-lang="${safeLang}" data-tts-text="${safeText}" data-tts-loaded="0">`
    + '<div class="anki-audio-compact anki-audio-toggle" role="button" tabindex="0" aria-label="Play pronunciation" aria-pressed="false">'
    + '<svg class="anki-audio-control" viewBox="0 0 60 60" aria-hidden="true">'
    + `<g class="anki-audio-icon-play">${SHORT_PLAY_ICON}</g>`
    + `<g class="anki-audio-icon-pause">${SHORT_PAUSE_ICON}</g>`
    + LOADING_SPINNER_SVG
    + '<g transform="rotate(-90 30 30)">'
    + '<circle class="anki-audio-ring-track" cx="30" cy="30" r="27.5"></circle>'
    + '<circle class="anki-audio-ring-progress" cx="30" cy="30" r="27.5"></circle>'
    + '</g>'
    + '</svg>'
    + '</div>'
    + '<span class="anki-tts-status" aria-live="polite"></span>'
    + '<audio playsinline preload="none"></audio>'
    + '</div>'
  );
}

function decodeTtsAttr(value) {
  return String(value || '')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ');
}

export function replaceTtsTagsWithPlayers(html) {
  const src = String(html || '');
  if (!src.includes('anki-tts')) return src;
  const tagRe = /<span\b([^>]*\bclass\s*=\s*(?:"[^"]*\banki-tts\b[^"]*"|'[^']*\banki-tts\b[^']*')[^>]*)>\s*<\/span>/gi;
  return src.replace(tagRe, (full, attrs) => {
    const langMatch = String(attrs || '').match(/\bdata-tts-lang\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const textMatch = String(attrs || '').match(/\bdata-tts-text\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const language = decodeTtsAttr(langMatch?.[1] ?? langMatch?.[2] ?? 'auto').trim() || 'auto';
    const text = decodeTtsAttr(textMatch?.[1] ?? textMatch?.[2] ?? '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    return ttsPlayerHtml(language, text);
  });
}

export function pendingAudioPlayerHtml() {
  return (
    '<div class="play-pause-btn is-loading" role="group" aria-label="Audio player" aria-busy="true" data-audio-pending="1">'
    + '<div class="anki-audio-compact anki-audio-toggle" role="button" tabindex="-1" aria-label="Loading audio" aria-pressed="false">'
    + '<svg class="anki-audio-control" viewBox="0 0 60 60" aria-hidden="true">'
    + `<g class="anki-audio-icon-play">${SHORT_PLAY_ICON}</g>`
    + `<g class="anki-audio-icon-pause">${SHORT_PAUSE_ICON}</g>`
    + LOADING_SPINNER_SVG
    + '</svg>'
    + '</div>'
    + '</div>'
  );
}

export function replaceAudioTagsWithPlayers(html) {
  const src = String(html || '');
  if (!/<audio\b/i.test(src)) return src;
  return src.replace(/<audio\b([^>]*)>([\s\S]*?)<\/audio>/gi, (full, attrs, inner) => {
    if (/\bdata-audio-pending\s*=\s*(?:"1"|'1')/i.test(String(attrs || ''))) {
      return pendingAudioPlayerHtml();
    }
    const direct = String(attrs || '').match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const nested = String(inner || '').match(/<source\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const url = (direct?.[1] ?? direct?.[2] ?? nested?.[1] ?? nested?.[2] ?? '').trim();
    if (!url) return '';
    return audioPlayerHtml(url);
  });
}

export function cardAudioCss(dark) {
  return `
    .play-pause-btn {
      display: flex;
      justify-content: center;
      align-items: center;
      width: auto;
      max-width: 100%;
      min-width: 60px;
      min-height: 60px;
      margin: 0 auto;
      box-sizing: border-box;
      padding: 15px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      -webkit-user-select: none;
      user-select: none;
      touch-action: manipulation;
      background: transparent !important;
      background-color: transparent !important;
      position: relative;
    }
    .play-pause-btn:focus { outline: none; }
    .play-pause-btn audio {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    .anki-audio-control {
      width: 60px;
      height: 60px;
      max-width: 60px;
      max-height: 60px;
      flex: 0 0 60px;
      display: block;
      overflow: visible;
      pointer-events: none;
      transform-origin: 50% 50%;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .anki-audio-compact {
      display: flex;
      justify-content: center;
      align-items: center;
      flex: 0 0 auto;
      width: 60px;
      height: 60px;
      background: transparent !important;
    }
    .anki-audio-compact:active .anki-audio-control { transform: scale(0.92); }
    .anki-audio-play-background,
    .anki-audio-pause-background {
      fill: ${dark ? '#67E8F9' : '#0A7AFF'};
      transition: fill 0.24s ease, opacity 0.24s ease;
    }
    .anki-audio-play-foreground,
    .anki-audio-pause-foreground {
      fill: ${dark ? '#083344' : '#FFFFFF'};
      transition: fill 0.24s ease, opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .anki-audio-tint-track,
    .anki-audio-tint-arc {
      fill: none;
      stroke-linecap: round;
      opacity: 0;
      transition: opacity 0.22s ease;
    }
    .anki-audio-tint-track {
      stroke: ${dark ? 'rgba(103, 232, 249, 0.22)' : 'rgba(10, 122, 255, 0.18)'};
      stroke-width: 2.6;
    }
    .anki-audio-tint-arc {
      stroke: ${dark ? '#67E8F9' : '#0A7AFF'};
      stroke-width: 3.2;
      stroke-dasharray: 52 177.5;
    }
    .anki-audio-tint-rotator {
      transform-box: view-box;
      transform-origin: 30px 30px;
    }
    .play-pause-btn.is-loading .anki-audio-icon-play {
      opacity: 1;
      transform: scale(1);
    }
    .play-pause-btn.is-loading .anki-audio-icon-pause,
    .play-pause-btn.is-loading .anki-audio-ring-track,
    .play-pause-btn.is-loading .anki-audio-ring-progress {
      opacity: 0;
    }
    .play-pause-btn.is-loading .anki-audio-play-background {
      fill: ${dark ? 'rgba(103, 232, 249, 0.14)' : 'rgba(10, 122, 255, 0.11)'};
    }
    .play-pause-btn.is-loading .anki-audio-play-foreground {
      fill: ${dark ? '#67E8F9' : '#0A7AFF'};
      transform-box: fill-box;
      transform-origin: 50% 50%;
      animation: anki-audio-tint-breathe 1.3s ease-in-out infinite;
    }
    .play-pause-btn.is-loading .anki-audio-tint-track,
    .play-pause-btn.is-loading .anki-audio-tint-arc {
      opacity: 1;
    }
    .play-pause-btn.is-loading .anki-audio-tint-rotator {
      animation: anki-audio-tint-spin 0.98s linear infinite;
    }
    .play-pause-btn.is-loading .anki-audio-tint-arc {
      animation: anki-audio-tint-dash 1.38s ease-in-out infinite;
    }
    @keyframes anki-audio-tint-spin {
      from { transform: rotate(-90deg); }
      to { transform: rotate(270deg); }
    }
    @keyframes anki-audio-tint-dash {
      0% { stroke-dasharray: 28 177.5; stroke-dashoffset: 0; }
      50% { stroke-dasharray: 86 177.5; stroke-dashoffset: -38; }
      100% { stroke-dasharray: 28 177.5; stroke-dashoffset: -177.5; }
    }
    @keyframes anki-audio-tint-breathe {
      0%, 100% { transform: scale(0.82); opacity: 0.42; }
      50% { transform: scale(0.90); opacity: 0.86; }
    }
    .anki-audio-ring-track,
    .anki-audio-ring-progress {
      fill: none;
      stroke-width: 3.5;
      stroke-linecap: round;
    }
    .anki-audio-ring-track {
      stroke: transparent;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .anki-audio-ring-progress {
      stroke: ${dark ? '#0891B2' : '#93C5FD'};
      stroke-dasharray: 172.788;
      stroke-dashoffset: 172.788;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .is-playing .anki-audio-ring-track,
    .has-progress .anki-audio-ring-track,
    .is-playing .anki-audio-ring-progress,
    .has-progress .anki-audio-ring-progress { opacity: 1; }
    .anki-audio-icon-play,
    .anki-audio-icon-pause {
      transform-box: view-box;
      transform-origin: 50% 50%;
      transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .anki-audio-icon-play { opacity: 1; transform: scale(1); }
    .anki-audio-icon-pause { opacity: 0; transform: scale(0.72); }
    .is-playing .anki-audio-icon-play { opacity: 0; transform: scale(0.72); }
    .is-playing .anki-audio-icon-pause { opacity: 1; transform: scale(1); }
    .anki-audio-expanded {
      display: none;
      width: 100%;
      padding: 8px 12px 8px 8px;
      border-radius: 999px;
      -webkit-backdrop-filter: ${dark ? 'blur(36px) saturate(180%)' : 'blur(24px) saturate(140%)'};
      backdrop-filter: ${dark ? 'blur(36px) saturate(180%)' : 'blur(24px) saturate(140%)'};
      background: ${dark
        ? 'linear-gradient(135deg, rgba(103, 232, 249, 0.18), rgba(8, 51, 68, 0.44))'
        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.90), rgba(10, 122, 255, 0.08))'} !important;
      border: 1px solid ${dark ? 'rgba(103, 232, 249, 0.38)' : 'rgba(10, 122, 255, 0.20)'};
      box-shadow: ${dark
        ? '0 10px 28px rgba(8, 51, 68, 0.34), inset 0 1px 0 rgba(103, 232, 249, 0.20), inset 0 -1px 0 rgba(8, 51, 68, 0.22)'
        : '0 8px 24px rgba(10, 122, 255, 0.12), 0 2px 6px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 -1px 0 rgba(10, 122, 255, 0.08)'};
      box-sizing: border-box;
      align-items: center;
      gap: 12px;
    }
    .play-pause-btn.is-long {
      display: block;
      width: 100%;
      max-width: 340px;
      margin: 0 auto;
      padding: 8px 0;
    }
    .play-pause-btn.is-long .anki-audio-compact { display: none; }
    .play-pause-btn.is-long .anki-audio-expanded { display: flex; }
    .anki-audio-expanded-play {
      flex: 0 0 auto;
      width: 46px;
      height: 46px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      appearance: none;
      -webkit-appearance: none;
      border: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      background: transparent !important;
      -webkit-tap-highlight-color: transparent;
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .anki-audio-expanded-play:active { transform: scale(0.9); }
    .anki-audio-expanded-icon {
      width: 46px;
      height: 46px;
      display: block;
      pointer-events: none;
    }
    .anki-audio-expanded-mid {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
      background: transparent !important;
    }
    .anki-audio-seek {
      height: 16px;
      display: flex;
      align-items: center;
      touch-action: none;
      cursor: pointer;
      background: transparent !important;
    }
    .anki-audio-seek-track {
      position: relative;
      width: 100%;
      height: 4px;
      border-radius: 99px;
      background: ${dark ? 'rgba(103, 232, 249, 0.22)' : 'rgba(10, 122, 255, 0.14)'} !important;
    }
    .anki-audio-seek-fill {
      position: absolute;
      inset: 0 auto 0 0;
      width: 0%;
      border-radius: 99px;
      background: ${dark ? '#67E8F9' : '#0A7AFF'} !important;
    }
    .anki-audio-seek-thumb {
      position: absolute;
      top: 50%;
      left: 0%;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      box-sizing: border-box;
      background: ${dark ? '#083344' : '#FFFFFF'} !important;
      border: 2px solid ${dark ? '#67E8F9' : '#0A7AFF'};
      transform: translate(-50%, -50%);
      transition: transform 0.12s ease;
    }
    .anki-audio-seek.is-dragging .anki-audio-seek-thumb {
      transform: translate(-50%, -50%) scale(1.35);
    }
    .anki-audio-times {
      display: flex;
      justify-content: space-between;
      padding: 0 1px;
      background: transparent !important;
    }
    .anki-audio-time {
      font: 500 12px/1 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-variant-numeric: tabular-nums;
      color: ${dark ? '#94A3B8' : '#64748B'} !important;
      background: transparent !important;
    }
    .anki-audio-rate {
      appearance: none;
      -webkit-appearance: none;
      border: none;
      margin: 0;
      padding: 5px 9px;
      min-width: 40px;
      border-radius: 9px;
      cursor: pointer;
      font: 600 13px/1 -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
      letter-spacing: -0.02em;
      color: ${dark ? '#67E8F9' : '#0A7AFF'} !important;
      background: ${dark ? 'rgba(103, 232, 249, 0.20)' : 'rgba(10, 122, 255, 0.12)'} !important;
      -webkit-tap-highlight-color: transparent;
    }
    .anki-audio-rate:active { transform: scale(0.94); }
    .play-pause-btn svg { background: transparent !important; }
    .anki-tts-btn {
      flex-direction: column;
      gap: 6px;
    }
    .anki-tts-btn.is-unavailable .anki-audio-play-background {
      fill: ${dark ? '#475569' : '#94A3B8'};
    }
    .anki-tts-btn.is-unavailable .anki-audio-play-foreground {
      fill: #FFFFFF;
    }
    .anki-tts-status {
      font: 500 12px/1.2 -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
      color: ${dark ? '#94A3B8' : '#64748B'};
      min-height: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      .anki-audio-control,
      .anki-audio-icon-play,
      .anki-audio-icon-pause,
      .anki-audio-play-background,
      .anki-audio-play-foreground,
      .anki-audio-tint-track,
      .anki-audio-tint-arc,
      .anki-audio-ring-track,
      .anki-audio-ring-progress,
      .anki-audio-seek-track,
      .anki-audio-seek-thumb,
      .anki-audio-expanded-play,
      .anki-audio-rate { transition: none !important; }
      .play-pause-btn.is-loading .anki-audio-play-foreground,
      .play-pause-btn.is-loading .anki-audio-tint-rotator,
      .play-pause-btn.is-loading .anki-audio-tint-arc { animation-duration: 3.2s !important; }
    }
  `;
}

function readStoredRate(storage) {
  try {
    const raw = storage?.getItem?.(LONG_AUDIO_RATE_STORAGE_KEY);
    const parsed = Number(raw);
    return LONG_AUDIO_RATES.includes(parsed) ? parsed : 1;
  } catch {
    return 1;
  }
}

function writeStoredRate(storage, rate) {
  try {
    storage?.setItem?.(LONG_AUDIO_RATE_STORAGE_KEY, String(rate));
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
}

export function bindCardAudioPlayers(
  doc,
  { autoplay = false, answerSideOnly = false, storage = null, ttsLoader = null, canRequestTts = null } = {},
) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return () => {};
  const buttons = Array.from(doc.querySelectorAll('.play-pause-btn'));
  if (!buttons.length) return () => {};

  const win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
  const raf = win?.requestAnimationFrame?.bind(win) || ((fn) => setTimeout(fn, 16));
  const cancelRaf = win?.cancelAnimationFrame?.bind(win) || clearTimeout;

  let rafId = 0;
  let disposed = false;
  let ttsAbort = null;
  let ttsGeneration = 0;
  let currentRate = readStoredRate(storage);
  const cleanups = [];

  function listen(el, event, handler) {
    if (!el || typeof el.addEventListener !== 'function') return;
    el.addEventListener(event, handler);
    cleanups.push(() => el.removeEventListener(event, handler));
  }

  function audioRatio(audio) {
    const d = audio?.duration;
    if (!Number.isFinite(d) || d <= 0) return 0;
    return Math.max(0, Math.min(1, (audio.currentTime || 0) / d));
  }

  function updateRateLabel(btn) {
    const label = btn.querySelector('.anki-audio-rate');
    if (label) label.textContent = formatAudioRate(currentRate);
  }

  function applyStoredRate(btn, audio) {
    if (!btn.classList.contains('is-long')) return;
    if (audio) audio.playbackRate = currentRate;
    updateRateLabel(btn);
  }

  function updateProgress(btn, audio) {
    const ratio = audioRatio(audio);
    if (ratio > 0.002) btn.classList.add('has-progress');
    const ring = btn.querySelector('.anki-audio-ring-progress');
    if (ring) {
      const r = Number.parseFloat(ring.getAttribute('r') || '27.5');
      const circumference = 2 * Math.PI * r;
      ring.style.strokeDasharray = String(circumference);
      ring.style.strokeDashoffset = String(circumference * (1 - ratio));
    }
    const pct = `${(ratio * 100).toFixed(3)}%`;
    const fill = btn.querySelector('.anki-audio-seek-fill');
    const thumb = btn.querySelector('.anki-audio-seek-thumb');
    if (fill) fill.style.width = pct;
    if (thumb) thumb.style.left = pct;
    const currentEl = btn.querySelector('.anki-audio-current');
    if (currentEl) currentEl.textContent = formatAudioTime(audio?.currentTime || 0);
    const durationEl = btn.querySelector('.anki-audio-duration');
    if (durationEl && Number.isFinite(audio?.duration) && audio.duration > 0) {
      durationEl.textContent = formatAudioTime(audio.duration);
    }
    const seek = btn.querySelector('.anki-audio-seek');
    if (seek) seek.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
  }

  function setControlLoading(btn, loading) {
    btn.classList.toggle('is-loading', loading);
    btn.setAttribute('aria-busy', loading ? 'true' : 'false');
    if (loading) {
      btn.classList.remove('is-playing');
      btn.setAttribute('aria-pressed', 'false');
    }
    const playing = btn.classList.contains('is-playing');
    for (const toggle of btn.querySelectorAll('.anki-audio-toggle')) {
      toggle.setAttribute('aria-label', loading ? 'Loading audio' : (playing ? 'Pause' : 'Play'));
      toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
  }

  function setControlPlaying(btn, playing) {
    if (playing) {
      btn.classList.remove('is-loading');
      btn.setAttribute('aria-busy', 'false');
    }
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    for (const toggle of btn.querySelectorAll('.anki-audio-toggle')) {
      toggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
  }

  function startPlayback(btn, audio) {
    applyStoredRate(btn, audio);
    const needsBuffer = typeof audio.readyState === 'number' && audio.readyState < 3;
    if (needsBuffer) {
      setControlLoading(btn, true);
    } else {
      setControlPlaying(btn, true);
    }
    const result = audio.play?.();
    if (result && typeof result.then === 'function') {
      result.then(() => {
        if (disposed) return;
        const ready = typeof audio.readyState !== 'number' || audio.readyState >= 3;
        if (!audio.paused && !audio.ended && ready) {
          setControlPlaying(btn, true);
          startProgressLoop();
        }
      }).catch(() => {
        if (!disposed) {
          setControlLoading(btn, false);
          setControlPlaying(btn, false);
        }
      });
    }
    if (!needsBuffer) startProgressLoop();
  }

  function resetControl(btn, audio) {
    btn.classList.remove('is-playing', 'is-loading', 'has-progress');
    btn.setAttribute('aria-busy', 'false');
    setControlPlaying(btn, false);
    if (audio) {
      try { audio.currentTime = 0; } catch { /* ignore unready seek */ }
    }
    const ring = btn.querySelector('.anki-audio-ring-progress');
    if (ring) {
      const r = Number.parseFloat(ring.getAttribute('r') || '27.5');
      const circumference = 2 * Math.PI * r;
      ring.style.strokeDasharray = String(circumference);
      ring.style.strokeDashoffset = String(circumference);
    }
    if (audio) updateProgress(btn, audio);
  }

  function applyLongLayout(btn, audio) {
    const d = audio?.duration;
    if (Number.isFinite(d) && d > LONG_AUDIO_THRESHOLD_SECONDS) {
      btn.classList.add('is-long');
      applyStoredRate(btn, audio);
      updateProgress(btn, audio);
    }
  }

  function startProgressLoop() {
    if (rafId || disposed) return;
    function tick() {
      if (disposed) {
        rafId = 0;
        return;
      }
      let running = false;
      for (const btn of buttons) {
        const audio = btn.querySelector('audio');
        if (audio && !audio.paused && !audio.ended) {
          running = true;
          updateProgress(btn, audio);
        }
      }
      rafId = running ? raf(tick) : 0;
    }
    rafId = raf(tick);
  }

  function cycleRate() {
    const idx = LONG_AUDIO_RATES.indexOf(currentRate);
    currentRate = LONG_AUDIO_RATES[(idx < 0 ? 0 : idx + 1) % LONG_AUDIO_RATES.length];
    writeStoredRate(storage, currentRate);
    for (const btn of buttons) {
      applyStoredRate(btn, btn.querySelector('audio'));
    }
  }

  function setTtsStatus(btn, message, unavailable = false) {
    btn.classList.toggle('is-unavailable', unavailable);
    const statusEl = btn.querySelector('.anki-tts-status');
    if (statusEl) statusEl.textContent = message || '';
  }

  async function loadAndPlayTts(btn, audio) {
    const clip = {
      language: btn.getAttribute('data-tts-lang') || 'auto',
      text: btn.getAttribute('data-tts-text') || '',
    };
    if (!ttsLoader || (typeof canRequestTts === 'function' && !canRequestTts(clip))) {
      setTtsStatus(btn, 'Audio unavailable', true);
      return;
    }
    if (ttsAbort) {
      ttsAbort.abort();
      ttsAbort = null;
    }
    const runId = ++ttsGeneration;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    ttsAbort = controller;
    setControlLoading(btn, true);
    setTtsStatus(btn, '', false);
    try {
      const url = await ttsLoader(clip, { signal: controller?.signal });
      if (disposed || runId !== ttsGeneration) return;
      if (!url) {
        setControlLoading(btn, false);
        setTtsStatus(btn, 'Audio unavailable', true);
        return;
      }
      audio.src = url;
      btn.setAttribute('data-tts-loaded', '1');
      startPlayback(btn, audio);
    } catch (err) {
      if (disposed || runId !== ttsGeneration) return;
      setControlLoading(btn, false);
      if (err?.name === 'AbortError') return;
      const rateLimited = err?.status === 429 || err?.code === 'rate_limited';
      setTtsStatus(btn, rateLimited ? 'Audio limit reached' : 'Audio unavailable', true);
    }
  }

  function toggleAt(btn) {
    const audio = btn.querySelector('audio');
    if (!audio) return;
    if (btn.classList.contains('anki-tts-btn') && btn.classList.contains('is-loading')
      && btn.getAttribute('data-tts-loaded') !== '1') {
      if (ttsAbort) {
        ttsAbort.abort();
        ttsAbort = null;
      }
      ttsGeneration += 1;
      setControlLoading(btn, false);
      return;
    }
    if (btn.classList.contains('is-loading')) {
      audio.pause();
      setControlLoading(btn, false);
      setControlPlaying(btn, false);
      return;
    }
    const isUnloadedTts = btn.classList.contains('anki-tts-btn') && btn.getAttribute('data-tts-loaded') !== '1';
    const shouldPlay = isUnloadedTts || audio.paused;
    for (const otherBtn of buttons) {
      if (otherBtn === btn) continue;
      setControlLoading(otherBtn, false);
      const otherAudio = otherBtn.querySelector('audio');
      if (otherAudio) {
        otherAudio.pause();
        resetControl(otherBtn, otherAudio);
      }
    }
    if (isUnloadedTts) {
      void loadAndPlayTts(btn, audio);
      return;
    }
    if (shouldPlay) {
      startPlayback(btn, audio);
    } else {
      audio.pause();
      setControlPlaying(btn, false);
      updateProgress(btn, audio);
    }
  }

  function isAnswerSideAudio(btn) {
    const divider = doc.getElementById('answer') || doc.querySelector('hr');
    if (!divider) return true;
    if (divider.contains(btn)) return true;
    const posFlag = doc.defaultView?.Node?.DOCUMENT_POSITION_FOLLOWING ?? 4;
    return Boolean(divider.compareDocumentPosition(btn) & posFlag);
  }

  for (const btn of buttons) {
    if (btn.getAttribute('data-audio-pending') === '1') continue;
    const audio = btn.querySelector('audio');
    if (!audio) continue;
    resetControl(btn, null);
    if (audio.readyState >= 1) applyLongLayout(btn, audio);

    listen(audio, 'loadedmetadata', () => applyLongLayout(btn, audio));
    listen(audio, 'durationchange', () => applyLongLayout(btn, audio));
    listen(audio, 'waiting', () => {
      if (!audio.paused && !audio.ended) setControlLoading(btn, true);
    });
    listen(audio, 'playing', () => {
      setControlPlaying(btn, true);
      startProgressLoop();
    });
    listen(audio, 'canplay', () => {
      const pendingTts = btn.classList.contains('anki-tts-btn') && btn.getAttribute('data-tts-loaded') !== '1';
      if (btn.classList.contains('is-loading') && !pendingTts && !audio.paused && !audio.ended) {
        setControlPlaying(btn, true);
        startProgressLoop();
      }
    });
    listen(audio, 'pause', () => {
      const pendingTts = btn.classList.contains('anki-tts-btn') && btn.getAttribute('data-tts-loaded') !== '1';
      if (btn.classList.contains('is-loading') && !pendingTts) setControlLoading(btn, false);
    });
    listen(audio, 'error', () => {
      setControlLoading(btn, false);
      setControlPlaying(btn, false);
    });
    listen(audio, 'abort', () => {
      setControlLoading(btn, false);
      setControlPlaying(btn, false);
    });
    listen(audio, 'ended', () => resetControl(btn, audio));

    listen(btn, 'click', (e) => e.stopPropagation());
    listen(btn, 'pointerdown', (e) => e.stopPropagation());

    for (const toggle of btn.querySelectorAll('.anki-audio-toggle')) {
      listen(toggle, 'click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleAt(btn);
      });
    }

    const rateBtn = btn.querySelector('.anki-audio-rate');
    if (rateBtn) {
      listen(rateBtn, 'click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cycleRate();
      });
    }

    const seek = btn.querySelector('.anki-audio-seek');
    const track = btn.querySelector('.anki-audio-seek-track');
    if (seek && track) {
      let dragging = false;
      const applyPointerSeek = (e) => {
        const rect = track.getBoundingClientRect();
        const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) : 0;
        const d = audio.duration;
        if (!Number.isFinite(d) || d <= 0) return;
        audio.currentTime = ratio * d;
        updateProgress(btn, audio);
      };
      listen(seek, 'pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        seek.classList.add('is-dragging');
        try { seek.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
        applyPointerSeek(e);
      });
      listen(seek, 'pointermove', (e) => {
        if (!dragging) return;
        e.preventDefault();
        applyPointerSeek(e);
      });
      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        seek.classList.remove('is-dragging');
        applyPointerSeek(e);
      };
      listen(seek, 'pointerup', endDrag);
      listen(seek, 'pointercancel', endDrag);
      listen(seek, 'keydown', (e) => {
        const d = audio.duration;
        if (!Number.isFinite(d) || d <= 0) return;
        const step = d * 0.05;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          audio.currentTime = Math.max(0, (audio.currentTime || 0) - step);
          updateProgress(btn, audio);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          audio.currentTime = Math.min(d, (audio.currentTime || 0) + step);
          updateProgress(btn, audio);
        } else if (e.key === 'Home') {
          e.preventDefault();
          audio.currentTime = 0;
          updateProgress(btn, audio);
        } else if (e.key === 'End') {
          e.preventDefault();
          audio.currentTime = d;
          updateProgress(btn, audio);
        }
      });
    }

    listen(btn, 'keydown', (e) => {
      if (e.target?.classList?.contains('anki-audio-rate') || e.target?.classList?.contains('anki-audio-seek')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        toggleAt(btn);
      }
    });
  }

  if (autoplay) {
    const target = answerSideOnly ? buttons.find(isAnswerSideAudio) : buttons[0];
    if (target) toggleAt(target);
  }

  return () => {
    disposed = true;
    ttsGeneration += 1;
    if (ttsAbort) {
      ttsAbort.abort();
      ttsAbort = null;
    }
    if (rafId) {
      cancelRaf(rafId);
      rafId = 0;
    }
    for (const btn of buttons) {
      const audio = btn.querySelector('audio');
      try { audio?.pause?.(); } catch { /* ignore */ }
    }
    for (const off of cleanups) off();
  };
}
