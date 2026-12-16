// Port of iOS StudyControls.swift (releases/2.3.3): customizable Keyboard and
// Game Controller controls for Study sessions, Card Viewer, and Deck Navigation.

export const GAMEPAD_CONFIG_STORAGE_KEY = 'mopiqGamepadConfiguration';
export const KEYBOARD_BINDINGS_STORAGE_KEY = 'mopiqKeyboardBindings';
export const CARD_VIEWER_GAMEPAD_STORAGE_KEY = 'mopiqCardViewerGamepadConfiguration';
export const CARD_VIEWER_KEYBOARD_STORAGE_KEY = 'mopiqCardViewerKeyboardBindings';
export const DECK_NAV_GAMEPAD_STORAGE_KEY = 'mopiqDeckNavigationGamepadConfiguration';
export const DECK_NAV_KEYBOARD_STORAGE_KEY = 'mopiqDeckNavigationKeyboardBindings';

export const STUDY_GAMEPAD_ACTIONS = [
  'off',
  'showAnswerOrGood',
  'showAnswer',
  'answerAgain',
  'answerHard',
  'answerGood',
  'answerEasy',
  'undo',
  'replayAudio',
  'scrollUp',
  'scrollDown',
  'askAI',
];

export const STUDY_KEYBOARD_ACTIONS = [
  'showAnswer',
  'showAnswerOrGood',
  'answerAgain',
  'answerHard',
  'answerGood',
  'answerEasy',
  'undo',
  'replayAudio',
  'typeAnswer',
  'askAI',
  'scrollUp',
  'scrollDown',
];

export const CARD_VIEWER_ACTIONS = [
  'previousCard',
  'nextCard',
  'showAnswer',
];

export const DECK_NAV_ACTIONS = [
  'previousDeck',
  'nextDeck',
  'openOrStudy',
  'back',
];

export const STUDY_MODE_OPTIONS = [
  'study',
  'quiz',
  'custom',
];

export const GAMEPAD_BUTTONS = [
  { id: 'buttonA', index: 0, label: 'A', nameKey: null, badge: 'A' },
  { id: 'buttonB', index: 1, label: 'B', nameKey: null, badge: 'B' },
  { id: 'buttonX', index: 2, label: 'X', nameKey: null, badge: 'X' },
  { id: 'buttonY', index: 3, label: 'Y', nameKey: null, badge: 'Y' },
  { id: 'dpadUp', index: 12, label: '▲', nameKey: 'controls.buttonDpadUp', badge: '▲', direction: 'up' },
  { id: 'dpadDown', index: 13, label: '▼', nameKey: 'controls.buttonDpadDown', badge: '▼', direction: 'down' },
  { id: 'dpadLeft', index: 14, label: '◀', nameKey: 'controls.buttonDpadLeft', badge: '◀', direction: 'left' },
  { id: 'dpadRight', index: 15, label: '▶', nameKey: 'controls.buttonDpadRight', badge: '▶', direction: 'right' },
  { id: 'leftShoulder', index: 4, label: null, nameKey: 'controls.buttonLeftShoulder', badge: 'LB' },
  { id: 'rightShoulder', index: 5, label: null, nameKey: 'controls.buttonRightShoulder', badge: 'RB' },
  { id: 'leftTrigger', index: 6, label: null, nameKey: 'controls.buttonLeftTrigger', badge: 'LT', analog: true },
  { id: 'rightTrigger', index: 7, label: null, nameKey: 'controls.buttonRightTrigger', badge: 'RT', analog: true },
  { id: 'leftThumbstickButton', index: 10, label: null, nameKey: 'controls.buttonLeftThumbstick', badge: 'L3' },
  { id: 'rightThumbstickButton', index: 11, label: null, nameKey: 'controls.buttonRightThumbstick', badge: 'R3' },
  { id: 'options', index: 8, label: null, nameKey: 'controls.buttonOptions', badge: '⋯' },
  { id: 'menu', index: 9, label: null, nameKey: 'controls.buttonMenu', badge: '☰' },
];

const GAMEPAD_BUTTON_BY_ID = Object.fromEntries(GAMEPAD_BUTTONS.map((b) => [b.id, b]));
const STUDY_GAMEPAD_ACTION_SET = new Set(STUDY_GAMEPAD_ACTIONS);
const STUDY_KEYBOARD_ACTION_SET = new Set(STUDY_KEYBOARD_ACTIONS);
const CARD_VIEWER_ACTION_SET = new Set(CARD_VIEWER_ACTIONS);
const DECK_NAV_ACTION_SET = new Set(DECK_NAV_ACTIONS);

const MODIFIER_ONLY_CODES = new Set([
  'CapsLock',
  'ShiftLeft', 'ShiftRight',
  'ControlLeft', 'ControlRight',
  'AltLeft', 'AltRight',
  'MetaLeft', 'MetaRight',
]);

const RESERVED_META_OR_CTRL_CODES = new Set([
  'KeyQ', 'KeyW', 'KeyH', 'KeyM', 'KeyN', 'KeyL', 'Tab', 'Space',
]);

const NUMPAD_EQUIVALENTS = {
  Digit0: 'Numpad0',
  Digit1: 'Numpad1',
  Digit2: 'Numpad2',
  Digit3: 'Numpad3',
  Digit4: 'Numpad4',
  Digit5: 'Numpad5',
  Digit6: 'Numpad6',
  Digit7: 'Numpad7',
  Digit8: 'Numpad8',
  Digit9: 'Numpad9',
  Enter: 'NumpadEnter',
};

const SPECIAL_KEY_LABELS = {
  Space: 'Space',
  Enter: '↵',
  NumpadEnter: '↵',
  Escape: 'Esc',
  Tab: '⇥',
  Backspace: '⌫',
  Delete: '⌦',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  Home: 'Home',
  End: 'End',
  Minus: '-',
  NumpadSubtract: '-',
  Equal: '=',
  NumpadAdd: '+',
  NumpadMultiply: '*',
  NumpadDivide: '/',
  NumpadDecimal: '.',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Backquote: '`',
  Comma: ',',
  Period: '.',
  Slash: '/',
};

export function makeKeyBinding(code, modifiers = {}, label = null) {
  return {
    code,
    ctrlKey: Boolean(modifiers.ctrlKey),
    altKey: Boolean(modifiers.altKey),
    shiftKey: Boolean(modifiers.shiftKey),
    metaKey: Boolean(modifiers.metaKey),
    label: label || defaultKeyLabel(code),
  };
}

export function defaultKeyLabel(code) {
  if (!code) return '';
  if (SPECIAL_KEY_LABELS[code]) return SPECIAL_KEY_LABELS[code];
  if (code.startsWith('Key') && code.length === 4) return code.slice(3).toUpperCase();
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code.startsWith('Numpad') && code.length === 7 && /\d/.test(code[6])) return code[6];
  return code;
}

export function formatKeyBinding(binding, spaceLabel = 'Space') {
  if (!binding?.code) return '';
  let prefix = '';
  if (binding.ctrlKey) prefix += '⌃';
  if (binding.altKey) prefix += '⌥';
  if (binding.shiftKey) prefix += '⇧';
  if (binding.metaKey) prefix += '⌘';
  const base = binding.code === 'Space' ? spaceLabel : (binding.label || defaultKeyLabel(binding.code));
  return prefix + base;
}

export function keyBindingEquals(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.code === b.code
    && Boolean(a.ctrlKey) === Boolean(b.ctrlKey)
    && Boolean(a.altKey) === Boolean(b.altKey)
    && Boolean(a.shiftKey) === Boolean(b.shiftKey)
    && Boolean(a.metaKey) === Boolean(b.metaKey);
}

export function defaultStudyGamepadConfig() {
  return {
    isEnabled: true,
    mappings: {
      buttonA: 'showAnswerOrGood',
      buttonB: 'answerEasy',
      buttonX: 'answerAgain',
      buttonY: 'answerHard',
      dpadUp: 'scrollUp',
      dpadDown: 'scrollDown',
      leftShoulder: 'undo',
      rightShoulder: 'replayAudio',
    },
  };
}

export function defaultStudyKeyboardBindings() {
  return {
    showAnswer: makeKeyBinding('Space'),
    answerAgain: makeKeyBinding('Digit1'),
    answerHard: makeKeyBinding('Digit2'),
    answerGood: makeKeyBinding('Digit3'),
    answerEasy: makeKeyBinding('Digit4'),
    undo: makeKeyBinding('ArrowLeft'),
    replayAudio: makeKeyBinding('KeyR'),
    typeAnswer: makeKeyBinding('KeyT'),
    askAI: makeKeyBinding('KeyQ'),
  };
}

export function defaultCardViewerGamepadBindings() {
  return {
    previousCard: 'dpadLeft',
    nextCard: 'dpadRight',
    showAnswer: 'buttonA',
  };
}

export function defaultCardViewerKeyboardBindings() {
  return {
    previousCard: makeKeyBinding('ArrowLeft'),
    nextCard: makeKeyBinding('ArrowRight'),
    showAnswer: makeKeyBinding('Space'),
  };
}

export function defaultDeckNavGamepadBindings() {
  return {
    previousDeck: 'dpadUp',
    nextDeck: 'dpadDown',
    openOrStudy: 'buttonA',
    back: 'buttonB',
  };
}

export function defaultDeckNavKeyboardBindings() {
  return {
    previousDeck: makeKeyBinding('ArrowUp'),
    nextDeck: makeKeyBinding('ArrowDown'),
    openOrStudy: makeKeyBinding('Enter'),
    back: makeKeyBinding('Escape'),
  };
}

export function defaultStudyControls() {
  return {
    gamepad: defaultStudyGamepadConfig(),
    keyboard: defaultStudyKeyboardBindings(),
    cardViewerGamepad: defaultCardViewerGamepadBindings(),
    cardViewerKeyboard: defaultCardViewerKeyboardBindings(),
    deckNavigationGamepad: defaultDeckNavGamepadBindings(),
    deckNavigationKeyboard: defaultDeckNavKeyboardBindings(),
  };
}

function normalizeBinding(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.code !== 'string' || !raw.code) return null;
  return makeKeyBinding(raw.code, raw, typeof raw.label === 'string' && raw.label ? raw.label : null);
}

function normalizeKeyboardMap(raw, allowedSet, fallback) {
  if (!raw || typeof raw !== 'object') return fallback();
  const out = {};
  for (const [action, binding] of Object.entries(raw)) {
    if (!allowedSet.has(action)) continue;
    const normalized = normalizeBinding(binding);
    if (normalized) out[action] = normalized;
  }
  return out;
}

function normalizeGamepadConfig(raw) {
  if (!raw || typeof raw !== 'object') return defaultStudyGamepadConfig();
  const mappings = {};
  if (raw.mappings && typeof raw.mappings === 'object') {
    for (const [button, action] of Object.entries(raw.mappings)) {
      if (!GAMEPAD_BUTTON_BY_ID[button]) continue;
      if (!STUDY_GAMEPAD_ACTION_SET.has(action) || action === 'off') continue;
      mappings[button] = action;
    }
  }
  return {
    isEnabled: raw.isEnabled !== false,
    mappings,
  };
}

function normalizeActionButtonMap(raw, allowedSet, fallback) {
  if (!raw || typeof raw !== 'object') return fallback();
  const out = {};
  for (const [action, button] of Object.entries(raw)) {
    if (!allowedSet.has(action)) continue;
    if (GAMEPAD_BUTTON_BY_ID[button]) out[action] = button;
  }
  return out;
}

function normalizeCardViewerGamepad(raw) {
  return normalizeActionButtonMap(raw, CARD_VIEWER_ACTION_SET, defaultCardViewerGamepadBindings);
}

function normalizeDeckNavGamepad(raw) {
  return normalizeActionButtonMap(raw, DECK_NAV_ACTION_SET, defaultDeckNavGamepadBindings);
}

function defaultStorage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function readJson(storage, key) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(storage, key, value) {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable in private browsing.
  }
}

const listeners = new Set();

export function readStudyControls(storage = defaultStorage()) {
  return {
    gamepad: normalizeGamepadConfig(readJson(storage, GAMEPAD_CONFIG_STORAGE_KEY)),
    keyboard: normalizeKeyboardMap(
      readJson(storage, KEYBOARD_BINDINGS_STORAGE_KEY),
      STUDY_KEYBOARD_ACTION_SET,
      defaultStudyKeyboardBindings,
    ),
    cardViewerGamepad: normalizeCardViewerGamepad(readJson(storage, CARD_VIEWER_GAMEPAD_STORAGE_KEY)),
    cardViewerKeyboard: normalizeKeyboardMap(
      readJson(storage, CARD_VIEWER_KEYBOARD_STORAGE_KEY),
      CARD_VIEWER_ACTION_SET,
      defaultCardViewerKeyboardBindings,
    ),
    deckNavigationGamepad: normalizeDeckNavGamepad(readJson(storage, DECK_NAV_GAMEPAD_STORAGE_KEY)),
    deckNavigationKeyboard: normalizeKeyboardMap(
      readJson(storage, DECK_NAV_KEYBOARD_STORAGE_KEY),
      DECK_NAV_ACTION_SET,
      defaultDeckNavKeyboardBindings,
    ),
  };
}

export function writeStudyControls(controls, storage = defaultStorage()) {
  writeJson(storage, GAMEPAD_CONFIG_STORAGE_KEY, controls.gamepad);
  writeJson(storage, KEYBOARD_BINDINGS_STORAGE_KEY, controls.keyboard);
  writeJson(storage, CARD_VIEWER_GAMEPAD_STORAGE_KEY, controls.cardViewerGamepad);
  writeJson(storage, CARD_VIEWER_KEYBOARD_STORAGE_KEY, controls.cardViewerKeyboard);
  writeJson(storage, DECK_NAV_GAMEPAD_STORAGE_KEY, controls.deckNavigationGamepad || defaultDeckNavGamepadBindings());
  writeJson(storage, DECK_NAV_KEYBOARD_STORAGE_KEY, controls.deckNavigationKeyboard || defaultDeckNavKeyboardBindings());
  for (const listener of listeners) {
    try { listener(controls); } catch { /* ignore subscriber errors */ }
  }
  return controls;
}

export function subscribeStudyControls(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function captureKeyBinding(event) {
  if (!event || !event.code || event.code === 'Unidentified' || event.isComposing || event.keyCode === 229) {
    return { status: 'rejected' };
  }
  const hasMod = Boolean(event.ctrlKey || event.altKey || event.shiftKey || event.metaKey);
  if (event.code === 'Escape' && !hasMod) {
    return { status: 'cancelled' };
  }
  if (MODIFIER_ONLY_CODES.has(event.code)) {
    return { status: 'rejected' };
  }
  if ((event.metaKey || event.ctrlKey) && RESERVED_META_OR_CTRL_CODES.has(event.code)) {
    return { status: 'rejected' };
  }
  let label = SPECIAL_KEY_LABELS[event.code];
  if (!label) {
    const key = typeof event.key === 'string' ? event.key.trim() : '';
    if (key && key.length <= 2 && !event.altKey) {
      label = key.toUpperCase();
    } else {
      label = defaultKeyLabel(event.code);
    }
  }
  if (!label) return { status: 'rejected' };
  return {
    status: 'captured',
    binding: makeKeyBinding(event.code, {
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey,
    }, label),
  };
}

export function assignKeyboardBinding(bindings, allowedActions, action, binding) {
  if (!allowedActions.includes(action)) return { bindings, displaced: null };
  const next = { ...bindings };
  let displaced = null;
  for (const [existingAction, existingBinding] of Object.entries(next)) {
    if (existingAction !== action && keyBindingEquals(existingBinding, binding)) {
      delete next[existingAction];
      displaced = existingAction;
      break;
    }
  }
  next[action] = binding;
  return { bindings: next, displaced };
}

export function clearKeyboardBinding(bindings, action) {
  const next = { ...bindings };
  delete next[action];
  return next;
}

export function setStudyGamepadMapping(config, buttonId, action) {
  if (!GAMEPAD_BUTTON_BY_ID[buttonId] || !STUDY_GAMEPAD_ACTION_SET.has(action)) return config;
  const mappings = { ...config.mappings };
  if (action === 'off') {
    delete mappings[buttonId];
  } else {
    mappings[buttonId] = action;
  }
  return { ...config, mappings };
}

function assignActionGamepadButton(bindings, allowedSet, action, buttonId) {
  if (!allowedSet.has(action)) return { bindings, displaced: null };
  const next = { ...bindings };
  if (!buttonId) {
    delete next[action];
    return { bindings: next, displaced: null };
  }
  if (!GAMEPAD_BUTTON_BY_ID[buttonId]) return { bindings, displaced: null };
  let displaced = null;
  for (const [existingAction, existingButton] of Object.entries(next)) {
    if (existingAction !== action && existingButton === buttonId) {
      delete next[existingAction];
      displaced = existingAction;
      break;
    }
  }
  next[action] = buttonId;
  return { bindings: next, displaced };
}

export function assignCardViewerGamepadButton(bindings, action, buttonId) {
  return assignActionGamepadButton(bindings, CARD_VIEWER_ACTION_SET, action, buttonId);
}

export function assignDeckNavGamepadButton(bindings, action, buttonId) {
  return assignActionGamepadButton(bindings, DECK_NAV_ACTION_SET, action, buttonId);
}

export function studyGamepadActionForButton(config, buttonId) {
  if (!config?.isEnabled) return null;
  const action = config.mappings?.[buttonId];
  return action && action !== 'off' ? action : null;
}

export function cardViewerGamepadActionForButton(bindings, isEnabled, buttonId) {
  if (!isEnabled) return null;
  for (const action of CARD_VIEWER_ACTIONS) {
    if (bindings?.[action] === buttonId) return action;
  }
  return null;
}

export function deckNavGamepadActionForButton(bindings, isEnabled, buttonId) {
  if (!isEnabled) return null;
  for (const action of DECK_NAV_ACTIONS) {
    if (bindings?.[action] === buttonId) return action;
  }
  return null;
}

export function stepDeckNavFocus(direction, items, currentFocus, selectedDeckId = null) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const delta = direction === 'next' ? 1 : -1;
  if (currentFocus) {
    const currentIndex = items.indexOf(currentFocus);
    if (currentIndex >= 0) {
      const nextIndex = Math.min(Math.max(currentIndex + delta, 0), items.length - 1);
      return items[nextIndex];
    }
  }
  if (selectedDeckId) {
    const selectedKey = `deck:${selectedDeckId}`;
    const selectedIndex = items.indexOf(selectedKey);
    if (selectedIndex >= 0) {
      const nextIndex = Math.min(Math.max(selectedIndex + delta, 0), items.length - 1);
      return items[nextIndex];
    }
  }
  return items[0];
}

export function stepStudyModeOption(direction, options, currentOption = null) {
  if (!Array.isArray(options) || options.length === 0) return null;
  const delta = direction === 'next' ? 1 : -1;
  if (currentOption) {
    const currentIndex = options.indexOf(currentOption);
    if (currentIndex >= 0) {
      const nextIndex = Math.min(Math.max(currentIndex + delta, 0), options.length - 1);
      return options[nextIndex];
    }
  }
  return options[0];
}

function bindingMatchesEvent(binding, event, allowImplicitNumpad) {
  if (!binding?.code) return false;
  if (Boolean(event.ctrlKey) !== Boolean(binding.ctrlKey)) return false;
  if (Boolean(event.altKey) !== Boolean(binding.altKey)) return false;
  if (Boolean(event.shiftKey) !== Boolean(binding.shiftKey)) return false;
  if (Boolean(event.metaKey) !== Boolean(binding.metaKey)) return false;
  const code = event.code || (event.key === ' ' ? 'Space' : event.key);
  if (code === binding.code) return true;
  if (allowImplicitNumpad && NUMPAD_EQUIVALENTS[binding.code] === code) return true;
  return false;
}

export function matchActionInBindings(event, bindings, orderedActions) {
  for (const action of orderedActions) {
    if (bindingMatchesEvent(bindings?.[action], event, false)) return action;
  }
  for (const action of orderedActions) {
    if (bindingMatchesEvent(bindings?.[action], event, true)) return action;
  }
  return null;
}

function mapsEqual(a, b, keys, comparator) {
  for (const key of keys) {
    if (!comparator(a?.[key] || null, b?.[key] || null)) return false;
  }
  return true;
}

export function isKeyboardControlsDefault(controls) {
  const defaults = defaultStudyControls();
  return mapsEqual(controls?.keyboard, defaults.keyboard, STUDY_KEYBOARD_ACTIONS, keyBindingEquals)
    && mapsEqual(controls?.cardViewerKeyboard, defaults.cardViewerKeyboard, CARD_VIEWER_ACTIONS, keyBindingEquals)
    && mapsEqual(controls?.deckNavigationKeyboard, defaults.deckNavigationKeyboard, DECK_NAV_ACTIONS, keyBindingEquals);
}

export function isGamepadControlsDefault(controls) {
  const defaults = defaultStudyControls();
  if (Boolean(controls?.gamepad?.isEnabled) !== defaults.gamepad.isEnabled) return false;
  const buttonIds = GAMEPAD_BUTTONS.map((b) => b.id);
  const studyMatches = mapsEqual(
    controls?.gamepad?.mappings,
    defaults.gamepad.mappings,
    buttonIds,
    (x, y) => (x || 'off') === (y || 'off'),
  );
  const viewerMatches = mapsEqual(
    controls?.cardViewerGamepad,
    defaults.cardViewerGamepad,
    CARD_VIEWER_ACTIONS,
    (x, y) => (x || null) === (y || null),
  );
  const deckNavMatches = mapsEqual(
    controls?.deckNavigationGamepad,
    defaults.deckNavigationGamepad,
    DECK_NAV_ACTIONS,
    (x, y) => (x || null) === (y || null),
  );
  return studyMatches && viewerMatches && deckNavMatches;
}

export function studyActionKeycap(keyboardBindings, action, spaceLabel = 'Space') {
  if (action === 'showAnswer') {
    const binding = keyboardBindings?.showAnswer || keyboardBindings?.showAnswerOrGood;
    return binding ? formatKeyBinding(binding, spaceLabel) : '';
  }
  const binding = keyboardBindings?.[action];
  return binding ? formatKeyBinding(binding, spaceLabel) : '';
}

export function actionContinuesCheckpoint(action) {
  return action === 'showAnswer' || action === 'showAnswerOrGood';
}

export function studyActionToGrade(action) {
  return ({
    answerAgain: 'AGAIN',
    answerHard: 'HARD',
    answerGood: 'GOOD',
    answerEasy: 'EASY',
  })[action] || null;
}
