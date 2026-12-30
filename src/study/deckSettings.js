/** Same presets as iOS DeckConfigPreset. Web study reads nested extra_config, so
 * changing preset also writes those nested scheduler fields. */

export const DECK_PRESETS = [
  {
    id: 0,
    key: 'general',
    newCardsConfig: {
      learningStepsMinutes: [1, 10],
      graduationIntervalDays: 1,
      easyGraduationIntervalDays: 4,
      defaultEaseFactor: 2500,
    },
    reviewCardsConfig: {
      maxReviewsPerDay: 100,
      intervalModifier: 1,
      maxIntervalDays: 180,
      easyBonusMultiplier: 1.3,
      hardFactor: 1.2,
    },
    lapseCardsConfig: {
      leechFails: 8,
      minIntervalDays: 1,
      relearningStepsMinutes: [10],
      leechAction: 1,
      rehabilitationIntervalMultiplier: 0,
    },
  },
  {
    id: 3,
    key: 'fsrs6',
    scheduler: 'fsrs6',
    fsrsConfig: {
      version: 6,
      desiredRetention: 0.9,
      maxIntervalDays: 3650,
      learningStepsMinutes: [1, 10],
      relearningStepsMinutes: [10],
    },
    newCardsConfig: {
      learningStepsMinutes: [1, 10],
      graduationIntervalDays: 1,
      easyGraduationIntervalDays: 4,
      defaultEaseFactor: 2500,
    },
    reviewCardsConfig: {
      maxReviewsPerDay: 200,
      intervalModifier: 1,
      maxIntervalDays: 3650,
      easyBonusMultiplier: 1.3,
      hardFactor: 1.2,
    },
    lapseCardsConfig: {
      leechFails: 8,
      minIntervalDays: 1,
      relearningStepsMinutes: [10],
      leechAction: 1,
      rehabilitationIntervalMultiplier: 0,
    },
  },
  {
    id: 1,
    key: 'medical',
    newCardsConfig: {
      learningStepsMinutes: [1, 24, 96, 240],
      graduationIntervalDays: 10,
      easyGraduationIntervalDays: 10,
      defaultEaseFactor: 2500,
    },
    reviewCardsConfig: {
      maxReviewsPerDay: 100,
      intervalModifier: 1,
      maxIntervalDays: 180,
      easyBonusMultiplier: 1.3,
      hardFactor: 1.2,
    },
    lapseCardsConfig: {
      leechFails: 8,
      minIntervalDays: 1,
      relearningStepsMinutes: [1, 24, 96, 240],
      leechAction: 1,
      rehabilitationIntervalMultiplier: 0,
    },
  },
  {
    id: 2,
    key: 'languages',
    newCardsConfig: {
      learningStepsMinutes: [1, 5, 60],
      graduationIntervalDays: 1,
      easyGraduationIntervalDays: 5,
      defaultEaseFactor: 2500,
    },
    reviewCardsConfig: {
      maxReviewsPerDay: 100,
      intervalModifier: 1,
      maxIntervalDays: 180,
      easyBonusMultiplier: 1.4,
      hardFactor: 1.3,
    },
    lapseCardsConfig: {
      leechFails: 8,
      minIntervalDays: 1,
      relearningStepsMinutes: [10],
      leechAction: 1,
      rehabilitationIntervalMultiplier: 0,
    },
  },
];

export const CARD_FONTS = [
  { id: 'system', stack: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Roboto, "Helvetica Neue", Arial, sans-serif' },
  { id: 'rounded', stack: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Helvetica Rounded", system-ui, sans-serif' },
  { id: 'serif', stack: 'ui-serif, Georgia, "New York", "Times New Roman", serif' },
  { id: 'monospace', stack: 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace' },
];

const CARD_FONT_BY_ID = new Map(CARD_FONTS.map((f) => [f.id, f]));

export function normalizeCardFont(value) {
  return typeof value === 'string' && CARD_FONT_BY_ID.has(value) ? value : 'default';
}

export function cardFontCssFamily(value) {
  return CARD_FONT_BY_ID.get(value)?.stack || '';
}

function cloneExtra(extra) {
  return extra && typeof extra === 'object' ? JSON.parse(JSON.stringify(extra)) : {};
}

export function readDeckSettings(extra = {}) {
  const newCfg = extra.newCardsConfig || {};
  return {
    presetId: Number(extra.presetId) || 0,
    newCardsPerDay: Number(newCfg.newCardsPerDay ?? extra.newCardsPerDay ?? 20) || 20,
    displayNewCardsInOrder: newCfg.displayNewCardsInOrder !== false,
    showCheckpoints: extra.showCheckpoints !== false,
    autoplayAudio: extra.autoplayAudio === true,
    fixTextContrast: extra.fixTextContrast !== false,
    cardFont: normalizeCardFont(extra.cardFont),
  };
}

export function expandPreset(extra, presetId) {
  const preset = DECK_PRESETS.find((item) => item.id === presetId) || DECK_PRESETS[0];
  const next = cloneExtra(extra);
  const previousNew = next.newCardsConfig || {};
  next.presetId = preset.id;
  next.newCardsConfig = {
    ...previousNew,
    ...preset.newCardsConfig,
    newCardsPerDay: previousNew.newCardsPerDay ?? next.newCardsPerDay ?? preset.newCardsConfig.newCardsPerDay,
    displayNewCardsInOrder: previousNew.displayNewCardsInOrder !== false,
  };
  next.reviewCardsConfig = {
    ...(next.reviewCardsConfig || {}),
    ...preset.reviewCardsConfig,
  };
  next.lapseCardsConfig = {
    ...(next.lapseCardsConfig || {}),
    ...preset.lapseCardsConfig,
  };
  if (preset.scheduler === 'fsrs6') {
    next.scheduler = 'fsrs6';
    next.fsrsConfig = {
      ...preset.fsrsConfig,
      ...(next.fsrsConfig && typeof next.fsrsConfig === 'object' ? next.fsrsConfig : {}),
      version: 6,
    };
  } else if (next.scheduler === 'fsrs6') {
    next.scheduler = 'sm2';
  }
  return next;
}

/** Mirrors apply_deck_version_extra_config_settings, plus optional preset expansion. */
export function applyDeckSettings(extra, settings = {}) {
  let next = cloneExtra(extra);
  const presetId = settings.presetId == null ? Number(next.presetId) || 0 : Number(settings.presetId) || 0;
  if (settings.expandPreset) {
    next = expandPreset(next, presetId);
  } else {
    next.presetId = presetId;
    if (presetId === 3) {
      next.scheduler = 'fsrs6';
    } else if (next.scheduler === 'fsrs6') {
      next.scheduler = 'sm2';
    }
  }

  const newCfg = { ...(next.newCardsConfig || {}) };
  if (settings.updateNewCardsPerDay) {
    const value = Number(settings.newCardsPerDay);
    if (Number.isFinite(value) && value > 0) {
      newCfg.newCardsPerDay = value;
      next.newCardsPerDay = value;
    }
  }
  if (settings.displayNewCardsInOrder != null) {
    newCfg.displayNewCardsInOrder = Boolean(settings.displayNewCardsInOrder);
  }
  next.newCardsConfig = newCfg;
  if (settings.showCheckpoints != null) next.showCheckpoints = Boolean(settings.showCheckpoints);
  if (settings.autoplayAudio != null) next.autoplayAudio = Boolean(settings.autoplayAudio);
  if (settings.fixTextContrast != null) next.fixTextContrast = Boolean(settings.fixTextContrast);
  if (settings.cardFont != null) next.cardFont = normalizeCardFont(settings.cardFont);
  next.listStatsSettingsSyncedAt = new Date().toISOString();
  return next;
}
