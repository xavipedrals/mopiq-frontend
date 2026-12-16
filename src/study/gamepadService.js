// Web Gamepad API observer mirroring iOS GamepadInputService.swift:
// - Routes button press/release events by priority:
//   Settings monitors > Study / Card Viewer / Study Sheet handlers > Deck Navigation handlers.
// - Applies hysteresis to analog triggers (>= 0.5 press, <= 0.25 release).
// - Polls via requestAnimationFrame only while a controller is connected and
//   at least one handler, navigation handler, or settings monitor is registered.

import { GAMEPAD_BUTTONS } from './studyControls.js';

const TRIGGER_PRESS_THRESHOLD = 0.5;
const TRIGGER_RELEASE_THRESHOLD = 0.25;

let nextId = 1;
const handlers = [];
const navigationHandlers = [];
const settingsMonitors = [];
const statusSubscribers = new Set();
const pressedStateByPad = new Map();

let rafId = null;
let windowBound = false;
let currentStatus = { connected: false, name: '' };

function readConnectedGamepads() {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return [];
  try {
    return Array.from(navigator.getGamepads() || []).filter((gp) => Boolean(gp && gp.connected));
  } catch {
    return [];
  }
}

function cleanControllerName(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/\s*\(STANDARD GAMEPAD[^)]*\)/i, '').trim();
}

function notifyStatus() {
  const pads = readConnectedGamepads();
  const connected = pads.length > 0;
  const name = connected ? cleanControllerName(pads[0].id) : '';
  if (connected === currentStatus.connected && name === currentStatus.name) return;
  currentStatus = { connected, name };
  for (const fn of statusSubscribers) {
    try { fn(currentStatus); } catch { /* ignore subscriber errors */ }
  }
}

function dispatchButton(buttonId, pressed) {
  if (settingsMonitors.length > 0) {
    if (pressed) {
      const top = settingsMonitors[settingsMonitors.length - 1];
      try { top.fn(buttonId); } catch { /* ignore */ }
    }
    return;
  }
  if (handlers.length > 0) {
    const top = handlers[handlers.length - 1];
    try { top.fn(buttonId, pressed); } catch { /* ignore */ }
    return;
  }
  for (let i = navigationHandlers.length - 1; i >= 0; i -= 1) {
    try {
      if (navigationHandlers[i].fn(buttonId, pressed) === true) return;
    } catch { /* ignore */ }
  }
}

function pollOnce() {
  const pads = readConnectedGamepads();
  const activeIndices = new Set();
  for (const pad of pads) {
    activeIndices.add(pad.index);
    let pressedSet = pressedStateByPad.get(pad.index);
    if (!pressedSet) {
      pressedSet = new Set();
      pressedStateByPad.set(pad.index, pressedSet);
    }
    for (const def of GAMEPAD_BUTTONS) {
      const btn = pad.buttons?.[def.index];
      if (!btn) continue;
      const wasPressed = pressedSet.has(def.id);
      let isPressed;
      if (def.analog) {
        const value = typeof btn.value === 'number' ? btn.value : (btn.pressed ? 1 : 0);
        if (!wasPressed && value >= TRIGGER_PRESS_THRESHOLD) isPressed = true;
        else if (wasPressed && value <= TRIGGER_RELEASE_THRESHOLD) isPressed = false;
        else isPressed = wasPressed;
      } else {
        isPressed = Boolean(btn.pressed || (typeof btn.value === 'number' && btn.value >= TRIGGER_PRESS_THRESHOLD));
      }
      if (isPressed !== wasPressed) {
        if (isPressed) pressedSet.add(def.id);
        else pressedSet.delete(def.id);
        dispatchButton(def.id, isPressed);
      }
    }
  }
  for (const idx of Array.from(pressedStateByPad.keys())) {
    if (!activeIndices.has(idx)) pressedStateByPad.delete(idx);
  }
  notifyStatus();
}

function hasActiveConsumers() {
  return handlers.length > 0 || navigationHandlers.length > 0 || settingsMonitors.length > 0;
}

function syncLoop() {
  const shouldPoll = hasActiveConsumers() && readConnectedGamepads().length > 0;
  if (shouldPoll && rafId == null && typeof requestAnimationFrame === 'function') {
    const step = () => {
      rafId = null;
      pollOnce();
      if (hasActiveConsumers() && readConnectedGamepads().length > 0) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
  } else if (!shouldPoll && rafId != null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function ensureWindowEvents() {
  if (windowBound || typeof window === 'undefined') return;
  windowBound = true;
  window.addEventListener('gamepadconnected', () => {
    notifyStatus();
    syncLoop();
  });
  window.addEventListener('gamepaddisconnected', () => {
    notifyStatus();
    syncLoop();
  });
  notifyStatus();
}

export function getGamepadStatus() {
  ensureWindowEvents();
  notifyStatus();
  return currentStatus;
}

export function subscribeGamepadStatus(fn) {
  ensureWindowEvents();
  statusSubscribers.add(fn);
  fn(currentStatus);
  return () => { statusSubscribers.delete(fn); };
}

export function registerGamepadHandler(fn) {
  ensureWindowEvents();
  const id = nextId++;
  handlers.push({ id, fn });
  syncLoop();
  return () => {
    const idx = handlers.findIndex((item) => item.id === id);
    if (idx >= 0) handlers.splice(idx, 1);
    syncLoop();
  };
}

export function registerGamepadNavigationHandler(fn) {
  ensureWindowEvents();
  const id = nextId++;
  navigationHandlers.push({ id, fn });
  syncLoop();
  return () => {
    const idx = navigationHandlers.findIndex((item) => item.id === id);
    if (idx >= 0) navigationHandlers.splice(idx, 1);
    syncLoop();
  };
}

export function registerGamepadSettingsMonitor(fn) {
  ensureWindowEvents();
  const id = nextId++;
  settingsMonitors.push({ id, fn });
  syncLoop();
  return () => {
    const idx = settingsMonitors.findIndex((item) => item.id === id);
    if (idx >= 0) settingsMonitors.splice(idx, 1);
    syncLoop();
  };
}

// Exposed for tests to inject synthetic controller presses.
export function emitSyntheticGamepadButton(buttonId, pressed = true) {
  dispatchButton(buttonId, pressed);
}
