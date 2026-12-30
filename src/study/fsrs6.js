// Pure, deterministic FSRS-6 implementation matching:
// - open-spaced-repetition/py-fsrs (enable_fuzzing = false)
// - Supabase public.fsrs6_schedule_v1
// - iOS FSRS6Scheduler.swift

export const FSRS6_STABILITY_MIN = 0.001;
export const FSRS6_STABILITY_MAX = 1_000_000_000.0;
export const FSRS6_MIN_DIFFICULTY = 1.0;
export const FSRS6_MAX_DIFFICULTY = 10.0;

export const FSRS6_DEFAULT_WEIGHTS = Object.freeze([
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001,
  1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014,
  1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
]);

const LOWER_BOUNDS = [
  0.001, 0.001, 0.001, 0.001, 1.0, 0.001, 0.001, 0.001,
  0.0, 0.0, 0.001, 0.001, 0.001, 0.001, 0.0, 0.0,
  1.0, 0.0, 0.0, 0.0, 0.1,
];

const UPPER_BOUNDS = [
  100.0, 100.0, 100.0, 100.0, 10.0, 4.0, 4.0, 0.75,
  4.5, 0.8, 3.5, 5.0, 0.25, 0.9, 4.0, 1.0,
  6.0, 2.0, 2.0, 0.8, 0.8,
];

export const FSRS6_DEFAULTS = Object.freeze({
  version: 6,
  desiredRetention: 0.9,
  maxIntervalDays: 3650,
  learningStepsMinutes: [1, 10],
  relearningStepsMinutes: [10],
});

export function areValidFsrs6Weights(raw) {
  if (!Array.isArray(raw) || raw.length !== 21) return false;
  for (let i = 0; i < 21; i += 1) {
    if (typeof raw[i] === 'boolean' || raw[i] === null || raw[i] === '') return false;
    const val = Number(raw[i]);
    if (!Number.isFinite(val) || val < LOWER_BOUNDS[i] || val > UPPER_BOUNDS[i]) return false;
  }
  return true;
}

export function validateFsrs6Weights(raw) {
  if (!areValidFsrs6Weights(raw)) return [...FSRS6_DEFAULT_WEIGHTS];
  return raw.map((v) => Number(v));
}

export function isFsrs6Enabled(extraConfig) {
  const extra = extraConfig && typeof extraConfig === 'object' ? extraConfig : {};
  const sched = typeof extra.scheduler === 'string' ? extra.scheduler.trim().toLowerCase() : '';
  if (sched === 'fsrs6') return true;
  if (sched !== '') return false;
  return Number(extra.presetId) === 3;
}

function parseStepsToSecs(rawMinutes, fallbackMinutes) {
  if (!Array.isArray(rawMinutes)) {
    return fallbackMinutes.map((m) => Math.round(m * 60));
  }
  const out = [];
  for (let i = 0; i < rawMinutes.length && out.length < 20; i += 1) {
    const n = Number(rawMinutes[i]);
    if (Number.isFinite(n) && n > 0) {
      out.push(Math.max(1, Math.min(Math.round(n * 60), 10080 * 60)));
    }
  }
  return out;
}

export function parseFsrs6Config(extraConfig, lapseCfg = {}) {
  const extra = extraConfig && typeof extraConfig === 'object' ? extraConfig : {};
  const raw = extra.fsrsConfig && typeof extra.fsrsConfig === 'object' ? extra.fsrsConfig : {};
  const rawRet = Number(raw.desiredRetention);
  const desiredRetention = Number.isFinite(rawRet)
    ? Math.min(0.99, Math.max(0.7, rawRet))
    : FSRS6_DEFAULTS.desiredRetention;
  const rawMax = Number(raw.maxIntervalDays);
  const maxIntervalDays = Number.isFinite(rawMax)
    ? Math.min(10000, Math.max(1, Math.trunc(rawMax)))
    : FSRS6_DEFAULTS.maxIntervalDays;
  const rawLeech = Number(lapseCfg.leechFails);
  const leechFails = Number.isFinite(rawLeech) && rawLeech > 0
    ? Math.min(1000, Math.max(1, Math.trunc(rawLeech)))
    : 8;
  const leechAction = lapseCfg.leechAction == null ? 1 : Number(lapseCfg.leechAction);
  return {
    version: 6,
    weights: validateFsrs6Weights(raw.weights),
    desiredRetention,
    maxIntervalDays,
    learningStepsInSecs: parseStepsToSecs(raw.learningStepsMinutes, FSRS6_DEFAULTS.learningStepsMinutes),
    relearningStepsInSecs: parseStepsToSecs(raw.relearningStepsMinutes, FSRS6_DEFAULTS.relearningStepsMinutes),
    leechFails,
    leechAction,
  };
}

export function mappedEaseFactorFromDifficulty(difficulty) {
  const d = Number.isFinite(difficulty) ? difficulty : 5.0;
  const raw = Math.floor(2500.0 + (5.0 - d) * 300.0 + 0.5);
  return Math.min(3500, Math.max(1300, raw));
}

export function fsrs6Retrievability(elapsedDays, stability, weights = FSRS6_DEFAULT_WEIGHTS) {
  const w = validateFsrs6Weights(weights);
  const decay = -w[20];
  const factor = Math.pow(0.9, 1.0 / decay) - 1.0;
  const t = Math.max(0, Number(elapsedDays) || 0);
  return Math.pow(1.0 + (factor * t) / Math.max(FSRS6_STABILITY_MIN, stability), decay);
}

function clampStability(s) {
  if (!Number.isFinite(s)) return FSRS6_STABILITY_MIN;
  return Math.min(FSRS6_STABILITY_MAX, Math.max(FSRS6_STABILITY_MIN, s));
}

function clampDifficulty(d) {
  if (!Number.isFinite(d)) return 5.0;
  return Math.min(FSRS6_MAX_DIFFICULTY, Math.max(FSRS6_MIN_DIFFICULTY, d));
}

function ratingForAnswer(answer) {
  switch (answer) {
    case 'AGAIN': return 1;
    case 'HARD': return 2;
    case 'GOOD': return 3;
    case 'EASY': return 4;
    default: return 3;
  }
}

function isValidMemory(stability, difficulty) {
  return (
    typeof stability === 'number' && Number.isFinite(stability)
    && stability >= FSRS6_STABILITY_MIN && stability <= FSRS6_STABILITY_MAX
    && typeof difficulty === 'number' && Number.isFinite(difficulty)
    && difficulty >= FSRS6_MIN_DIFFICULTY && difficulty <= FSRS6_MAX_DIFFICULTY
  );
}

function resolveElapsedDays(state, intervalSecs, lastReviewedAt, reviewedMs) {
  if (lastReviewedAt != null) {
    const lastMs = lastReviewedAt instanceof Date
      ? lastReviewedAt.getTime()
      : new Date(lastReviewedAt).getTime();
    if (Number.isFinite(lastMs)) {
      return Math.max(0, Math.floor((reviewedMs - lastMs) / 86_400_000));
    }
  }
  if (state === 'REVIEW' || state === 'RELEARNING') {
    return Math.max(1, Math.floor(Math.max(0, Number(intervalSecs) || 0) / 86400.0 + 0.5));
  }
  return null;
}

function computeNextMemory(state, curS, curD, elapsedDays, rating, w, decay, factor) {
  if ((state === 'NEW' || state === 'LEARNING') && (curS == null || curD == null)) {
    const initS = clampStability(w[rating - 1]);
    const initD = clampDifficulty(w[4] - Math.exp(w[5] * (rating - 1)) + 1.0);
    return { nextS: initS, nextD: initD };
  }
  const s = curS ?? w[0];
  const d = curD ?? 5.0;
  let nextS;
  if (elapsedDays != null && elapsedDays < 1) {
    let inc = Math.exp(w[17] * ((rating - 3) + w[18])) * Math.pow(s, -w[19]);
    if (rating >= 2) inc = Math.max(inc, 1.0);
    nextS = clampStability(s * inc);
  } else {
    const t = Math.max(0, elapsedDays ?? 0);
    const r = Math.pow(1.0 + (factor * t) / s, decay);
    if (rating === 1) {
      const sFail = w[11]
        * Math.pow(d, -w[12])
        * (Math.pow(s + 1.0, w[13]) - 1.0)
        * Math.exp((1.0 - r) * w[14]);
      const sMin = s / Math.exp(w[17] * w[18]);
      nextS = clampStability(Math.min(sFail, sMin));
    } else {
      const hardPenalty = rating === 2 ? w[15] : 1.0;
      const easyBonus = rating === 4 ? w[16] : 1.0;
      const mult = 1.0
        + Math.exp(w[8])
        * (11.0 - d)
        * Math.pow(s, -w[9])
        * (Math.exp((1.0 - r) * w[10]) - 1.0)
        * hardPenalty
        * easyBonus;
      nextS = clampStability(s * mult);
    }
  }
  const initD4 = w[4] - Math.exp(w[5] * 3.0) + 1.0;
  const deltaD = -w[6] * (rating - 3);
  const damped = d + deltaD * ((10.0 - d) / 9.0);
  const nextD = clampDifficulty(w[7] * initD4 + (1.0 - w[7]) * damped);
  return { nextS, nextD };
}

function inferStep(steps, curStep, intervalSecs) {
  if (steps.length === 0) return 0;
  if (Number.isInteger(curStep) && curStep >= 0) {
    return curStep;
  }
  const idx = steps.indexOf(intervalSecs);
  return idx >= 0 ? idx : 0;
}

export function scheduleFsrs6(card, answer, config, now = new Date()) {
  const fsrs = config?.fsrsConfig || parseFsrs6Config({}, {
    leechFails: config?.leechFails,
    leechAction: config?.leechAction,
  });
  const w = fsrs.weights;
  const rating = ratingForAnswer(answer);
  const decay = -w[20];
  const factor = Math.pow(0.9, 1.0 / decay) - 1.0;
  const reviewedAt = now instanceof Date ? now : new Date(now);
  const reviewedMs = reviewedAt.getTime();

  const state = card.state || 'NEW';
  const intervalSecs = Math.max(0, Number(card.intervalSecs) || 0);
  const lapseCount = Math.max(0, Number(card.lapseCount) || 0);

  let curS = isValidMemory(card.fsrsStability, card.fsrsDifficulty) ? card.fsrsStability : null;
  let curD = isValidMemory(card.fsrsStability, card.fsrsDifficulty) ? card.fsrsDifficulty : null;
  const curStep = Number.isInteger(card.fsrsStep) && card.fsrsStep >= 0 && card.fsrsStep <= 20
    ? card.fsrsStep
    : null;

  const elapsedDays = resolveElapsedDays(state, intervalSecs, card.lastReviewedAt, reviewedMs);

  // Lazy SM-2 -> FSRS-6 cold-start seeding for graduated cards without FSRS memory.
  if ((state === 'REVIEW' || state === 'RELEARNING') && (curS == null || curD == null)) {
    const safeEase = Number(card.easeFactor) > 0 ? Number(card.easeFactor) : 2500.0;
    curD = clampDifficulty(5.0 - (safeEase - 2500.0) / 300.0);
    if (state === 'REVIEW') {
      curS = clampStability(Math.max(1.0, intervalSecs / 86400.0));
    } else {
      const prior = Math.max(0, Number(card.intervalSecsBeforeLapse ?? 86400) || 86400);
      curS = clampStability(Math.max(w[0], (prior / 86400.0) * 0.25));
    }
  }

  const { nextS, nextD } = computeNextMemory(state, curS, curD, elapsedDays, rating, w, decay, factor);

  const rawDays = (nextS / factor) * (Math.pow(fsrs.desiredRetention, 1.0 / decay) - 1.0);
  const nextDays = Math.min(fsrs.maxIntervalDays, Math.max(1, Math.floor(rawDays + 0.5)));
  const reviewIntervalSecs = nextDays * 86400;

  let nextState;
  let nextStep = null;
  let nextSecs;
  let nextLapses = lapseCount;
  let intervalSecsBeforeLapse = card.intervalSecsBeforeLapse ?? null;
  let suspended = Boolean(card.suspended);

  if (state === 'REVIEW') {
    if (rating === 1) {
      nextLapses = lapseCount + 1;
      intervalSecsBeforeLapse = intervalSecs;
      if (nextLapses >= fsrs.leechFails && fsrs.leechAction === 0) {
        suspended = true;
      }
      if (fsrs.relearningStepsInSecs.length === 0) {
        nextState = 'REVIEW';
        nextStep = null;
        nextSecs = reviewIntervalSecs;
      } else {
        nextState = 'RELEARNING';
        nextStep = 0;
        nextSecs = fsrs.relearningStepsInSecs[0];
      }
    } else {
      nextState = 'REVIEW';
      nextStep = null;
      nextSecs = reviewIntervalSecs;
    }
  } else {
    const activeState = state === 'RELEARNING' ? 'RELEARNING' : 'LEARNING';
    const steps = activeState === 'RELEARNING' ? fsrs.relearningStepsInSecs : fsrs.learningStepsInSecs;
    const stepIdx = state === 'NEW' ? 0 : inferStep(steps, curStep, intervalSecs);
    if (activeState === 'RELEARNING' && rating === 1) {
      nextLapses = lapseCount + 1;
    }

    if (steps.length === 0 || (stepIdx >= steps.length && rating >= 2)) {
      nextState = 'REVIEW';
      nextStep = null;
      nextSecs = reviewIntervalSecs;
    } else if (rating === 1) {
      nextState = activeState;
      nextStep = 0;
      nextSecs = steps[0];
    } else if (rating === 2) {
      nextState = activeState;
      nextStep = stepIdx;
      if (stepIdx === 0 && steps.length === 1) {
        nextSecs = Math.floor(steps[0] * 1.5 + 0.5);
      } else if (stepIdx === 0 && steps.length >= 2) {
        nextSecs = Math.floor((steps[0] + steps[1]) / 2.0 + 0.5);
      } else {
        nextSecs = steps[stepIdx];
      }
    } else if (rating === 3) {
      if (stepIdx + 1 >= steps.length) {
        nextState = 'REVIEW';
        nextStep = null;
        nextSecs = reviewIntervalSecs;
      } else {
        nextState = activeState;
        nextStep = stepIdx + 1;
        nextSecs = steps[nextStep];
      }
    } else {
      nextState = 'REVIEW';
      nextStep = null;
      nextSecs = reviewIntervalSecs;
    }
  }

  const finalSecs = Math.max(1, nextSecs);
  return {
    ...card,
    state: nextState,
    intervalSecs: finalSecs,
    easeFactor: mappedEaseFactorFromDifficulty(nextD),
    lapseCount: nextLapses,
    intervalSecsBeforeLapse,
    suspended,
    dueDate: new Date(reviewedMs + finalSecs * 1000),
    lastReviewedAt: reviewedAt.toISOString(),
    reviewCount: (card.reviewCount || 0) + 1,
    fsrsStability: nextS,
    fsrsDifficulty: nextD,
    fsrsStep: nextStep,
  };
}

export function previewFsrs6Intervals(card, config, now = new Date()) {
  return {
    AGAIN: scheduleFsrs6(card, 'AGAIN', config, now).intervalSecs,
    HARD: scheduleFsrs6(card, 'HARD', config, now).intervalSecs,
    GOOD: scheduleFsrs6(card, 'GOOD', config, now).intervalSecs,
    EASY: scheduleFsrs6(card, 'EASY', config, now).intervalSecs,
  };
}
