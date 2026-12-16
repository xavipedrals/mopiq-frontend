import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CARD_VIEWER_ACTIONS,
  DECK_NAV_ACTIONS,
  STUDY_KEYBOARD_ACTIONS,
  assignCardViewerGamepadButton,
  assignDeckNavGamepadButton,
  assignKeyboardBinding,
  captureKeyBinding,
  clearKeyboardBinding,
  deckNavGamepadActionForButton,
  defaultStudyControls,
  formatKeyBinding,
  isGamepadControlsDefault,
  isKeyboardControlsDefault,
  makeKeyBinding,
  matchActionInBindings,
  readStudyControls,
  setStudyGamepadMapping,
  stepDeckNavFocus,
  stepStudyModeOption,
  studyActionKeycap,
  studyGamepadActionForButton,
  cardViewerGamepadActionForButton,
  writeStudyControls,
} from './studyControls.js';
import {
  emitSyntheticGamepadButton,
  registerGamepadHandler,
  registerGamepadNavigationHandler,
  registerGamepadSettingsMonitor,
} from './gamepadService.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
  };
}

describe('study & card viewer controls', () => {
  it('provides iOS-matching defaults and detects default state', () => {
    const controls = defaultStudyControls();
    assert.equal(isKeyboardControlsDefault(controls), true);
    assert.equal(isGamepadControlsDefault(controls), true);
    assert.equal(controls.keyboard.showAnswer.code, 'Space');
    assert.equal(controls.keyboard.undo.code, 'ArrowLeft');
    assert.equal(controls.cardViewerKeyboard.previousCard.code, 'ArrowLeft');
    assert.equal(controls.cardViewerKeyboard.nextCard.code, 'ArrowRight');
    assert.equal(controls.cardViewerKeyboard.showAnswer.code, 'Space');
    assert.equal(controls.gamepad.mappings.buttonA, 'showAnswerOrGood');
    assert.equal(controls.cardViewerGamepad.previousCard, 'dpadLeft');
    assert.equal(controls.cardViewerGamepad.nextCard, 'dpadRight');
    assert.equal(controls.cardViewerGamepad.showAnswer, 'buttonA');
  });

  it('persists custom keyboard and gamepad bindings and isolates study from card viewer conflicts', () => {
    const storage = memoryStorage();
    const controls = readStudyControls(storage);

    const studyRes = assignKeyboardBinding(controls.keyboard, STUDY_KEYBOARD_ACTIONS, 'answerGood', makeKeyBinding('KeyJ'));
    assert.equal(studyRes.displaced, null);
    controls.keyboard = studyRes.bindings;

    const displacedStudy = assignKeyboardBinding(controls.keyboard, STUDY_KEYBOARD_ACTIONS, 'answerHard', makeKeyBinding('KeyJ'));
    assert.equal(displacedStudy.displaced, 'answerGood');
    controls.keyboard = displacedStudy.bindings;
    assert.equal(controls.keyboard.answerGood, undefined);

    // Assigning Space in Card Viewer displaces Card Viewer showAnswer only, never Study showAnswer.
    const viewerRes = assignKeyboardBinding(controls.cardViewerKeyboard, CARD_VIEWER_ACTIONS, 'nextCard', makeKeyBinding('Space'));
    assert.equal(viewerRes.displaced, 'showAnswer');
    controls.cardViewerKeyboard = viewerRes.bindings;
    assert.equal(controls.keyboard.showAnswer.code, 'Space');

    controls.gamepad = setStudyGamepadMapping(controls.gamepad, 'leftTrigger', 'askAI');
    const gpViewerRes = assignCardViewerGamepadButton(controls.cardViewerGamepad, 'nextCard', 'buttonA');
    assert.equal(gpViewerRes.displaced, 'showAnswer');
    controls.cardViewerGamepad = gpViewerRes.bindings;
    assert.equal(controls.gamepad.mappings.buttonA, 'showAnswerOrGood');

    writeStudyControls(controls, storage);
    const reloaded = readStudyControls(storage);
    assert.equal(isKeyboardControlsDefault(reloaded), false);
    assert.equal(isGamepadControlsDefault(reloaded), false);
    assert.equal(reloaded.keyboard.answerHard.code, 'KeyJ');
    assert.equal(reloaded.keyboard.answerGood, undefined);
    assert.equal(reloaded.cardViewerKeyboard.nextCard.code, 'Space');
    assert.equal(reloaded.cardViewerKeyboard.showAnswer, undefined);
    assert.equal(reloaded.gamepad.mappings.leftTrigger, 'askAI');
    assert.equal(reloaded.cardViewerGamepad.nextCard, 'buttonA');
    assert.equal(reloaded.cardViewerGamepad.showAnswer, undefined);

    reloaded.cardViewerKeyboard = clearKeyboardBinding(reloaded.cardViewerKeyboard, 'previousCard');
    assert.equal(reloaded.cardViewerKeyboard.previousCard, undefined);
  });

  it('captures valid keys, cancels on Escape, and rejects modifiers or reserved shortcuts', () => {
    assert.deepEqual(captureKeyBinding({ code: 'Escape', key: 'Escape' }), { status: 'cancelled' });
    assert.deepEqual(captureKeyBinding({ code: 'ShiftLeft', key: 'Shift', shiftKey: true }), { status: 'rejected' });
    assert.deepEqual(captureKeyBinding({ code: 'KeyQ', key: 'q', metaKey: true }), { status: 'rejected' });
    const ok = captureKeyBinding({ code: 'KeyK', key: 'k', shiftKey: true });
    assert.equal(ok.status, 'captured');
    assert.equal(formatKeyBinding(ok.binding), '⇧K');
    assert.equal(formatKeyBinding(makeKeyBinding('Space'), 'Espacio'), 'Espacio');
  });

  it('matches exact and implicit numpad keys and respects gamepad enabled flag', () => {
    const controls = defaultStudyControls();
    assert.equal(matchActionInBindings({ code: 'Numpad1' }, controls.keyboard, STUDY_KEYBOARD_ACTIONS), 'answerAgain');
    assert.equal(matchActionInBindings({ code: 'KeyR' }, controls.keyboard, STUDY_KEYBOARD_ACTIONS), 'replayAudio');
    assert.equal(matchActionInBindings({ code: 'Space', shiftKey: true }, controls.keyboard, STUDY_KEYBOARD_ACTIONS), null);
    assert.equal(studyActionKeycap(controls.keyboard, 'showAnswer', 'Space'), 'Space');

    assert.equal(studyGamepadActionForButton(controls.gamepad, 'buttonA'), 'showAnswerOrGood');
    assert.equal(cardViewerGamepadActionForButton(controls.cardViewerGamepad, true, 'dpadLeft'), 'previousCard');
    controls.gamepad.isEnabled = false;
    assert.equal(studyGamepadActionForButton(controls.gamepad, 'buttonA'), null);
    assert.equal(cardViewerGamepadActionForButton(controls.cardViewerGamepad, false, 'dpadLeft'), null);
  });

  it('routes gamepad events to settings monitors ahead of study/viewer handlers', () => {
    const runtimeEvents = [];
    const monitorEvents = [];
    const stopHandler = registerGamepadHandler((btn, pressed) => {
      if (pressed) runtimeEvents.push(btn);
    });
    emitSyntheticGamepadButton('buttonA', true);
    assert.deepEqual(runtimeEvents, ['buttonA']);

    const stopMonitor = registerGamepadSettingsMonitor((btn) => monitorEvents.push(btn));
    emitSyntheticGamepadButton('buttonB', true);
    assert.deepEqual(runtimeEvents, ['buttonA']);
    assert.deepEqual(monitorEvents, ['buttonB']);

    stopMonitor();
    emitSyntheticGamepadButton('buttonX', true);
    assert.deepEqual(runtimeEvents, ['buttonA', 'buttonX']);
    stopHandler();
  });

  it('provides deck navigation defaults, isolates conflicts, and persists custom bindings', () => {
    const storage = memoryStorage();
    const controls = readStudyControls(storage);
    assert.equal(controls.deckNavigationKeyboard.previousDeck.code, 'ArrowUp');
    assert.equal(controls.deckNavigationKeyboard.nextDeck.code, 'ArrowDown');
    assert.equal(controls.deckNavigationKeyboard.openOrStudy.code, 'Enter');
    assert.equal(controls.deckNavigationKeyboard.back.code, 'Escape');
    assert.equal(formatKeyBinding(controls.deckNavigationKeyboard.back), 'Esc');
    assert.equal(matchActionInBindings({ code: 'NumpadEnter' }, controls.deckNavigationKeyboard, DECK_NAV_ACTIONS), 'openOrStudy');
    assert.equal(controls.deckNavigationGamepad.previousDeck, 'dpadUp');
    assert.equal(controls.deckNavigationGamepad.nextDeck, 'dpadDown');
    assert.equal(controls.deckNavigationGamepad.openOrStudy, 'buttonA');
    assert.equal(controls.deckNavigationGamepad.back, 'buttonB');
    assert.equal(deckNavGamepadActionForButton(controls.deckNavigationGamepad, true, 'buttonB'), 'back');
    assert.equal(deckNavGamepadActionForButton(controls.deckNavigationGamepad, false, 'buttonB'), null);

    const kbRes = assignKeyboardBinding(controls.deckNavigationKeyboard, DECK_NAV_ACTIONS, 'nextDeck', makeKeyBinding('KeyJ'));
    assert.equal(kbRes.displaced, null);
    const kbConflict = assignKeyboardBinding(kbRes.bindings, DECK_NAV_ACTIONS, 'previousDeck', makeKeyBinding('KeyJ'));
    assert.equal(kbConflict.displaced, 'nextDeck');
    controls.deckNavigationKeyboard = kbConflict.bindings;

    const gpRes = assignDeckNavGamepadButton(controls.deckNavigationGamepad, 'nextDeck', 'buttonA');
    assert.equal(gpRes.displaced, 'openOrStudy');
    controls.deckNavigationGamepad = gpRes.bindings;
    // Study & Card Viewer mappings stay untouched.
    assert.equal(controls.gamepad.mappings.buttonA, 'showAnswerOrGood');
    assert.equal(controls.cardViewerGamepad.showAnswer, 'buttonA');

    writeStudyControls(controls, storage);
    const reloaded = readStudyControls(storage);
    assert.equal(isKeyboardControlsDefault(reloaded), false);
    assert.equal(isGamepadControlsDefault(reloaded), false);
    assert.equal(reloaded.deckNavigationKeyboard.previousDeck.code, 'KeyJ');
    assert.equal(reloaded.deckNavigationKeyboard.nextDeck, undefined);
    assert.equal(reloaded.deckNavigationGamepad.nextDeck, 'buttonA');
    assert.equal(reloaded.deckNavigationGamepad.openOrStudy, undefined);
  });

  it('steps deck focus and study mode options with clamping', () => {
    const items = ['folder:f1', 'deck:d1', 'deck:d2', 'deck:d3'];
    assert.equal(stepDeckNavFocus('next', items, null, null), 'folder:f1');
    assert.equal(stepDeckNavFocus('next', items, 'folder:f1', null), 'deck:d1');
    assert.equal(stepDeckNavFocus('previous', items, 'folder:f1', null), 'folder:f1');
    assert.equal(stepDeckNavFocus('next', items, 'deck:d3', null), 'deck:d3');
    // Split view starts relative to the open deck.
    assert.equal(stepDeckNavFocus('next', items, null, 'd2'), 'deck:d3');
    assert.equal(stepDeckNavFocus('previous', items, null, 'd2'), 'deck:d1');

    const options = ['study', 'quiz', 'custom'];
    assert.equal(stepStudyModeOption('next', options, null), 'study');
    assert.equal(stepStudyModeOption('previous', options, 'study'), 'study');
    assert.equal(stepStudyModeOption('next', options, 'study'), 'quiz');
    assert.equal(stepStudyModeOption('next', options, 'quiz'), 'custom');
    assert.equal(stepStudyModeOption('next', options, 'custom'), 'custom');
    assert.equal(stepStudyModeOption('previous', options, 'custom'), 'quiz');
    assert.equal(stepStudyModeOption('next', ['study', 'quiz'], 'quiz'), 'quiz');
  });

  it('routes gamepad navigation handlers below study/sheet handlers with fallthrough', () => {
    const lowerNav = [];
    const upperNav = [];
    const studyEvents = [];
    const stopLower = registerGamepadNavigationHandler((btn, pressed) => {
      if (!pressed) return false;
      lowerNav.push(btn);
      return true;
    });
    const stopUpper = registerGamepadNavigationHandler((btn, pressed) => {
      if (!pressed || btn !== 'buttonA') return false;
      upperNav.push(btn);
      return true;
    });

    emitSyntheticGamepadButton('buttonA', true);
    emitSyntheticGamepadButton('dpadDown', true);
    assert.deepEqual(upperNav, ['buttonA']);
    assert.deepEqual(lowerNav, ['dpadDown']);

    const stopStudy = registerGamepadHandler((btn, pressed) => {
      if (pressed) studyEvents.push(btn);
    });
    emitSyntheticGamepadButton('dpadDown', true);
    emitSyntheticGamepadButton('buttonA', true);
    assert.deepEqual(studyEvents, ['dpadDown', 'buttonA']);
    assert.deepEqual(lowerNav, ['dpadDown']);
    assert.deepEqual(upperNav, ['buttonA']);

    stopStudy();
    emitSyntheticGamepadButton('dpadUp', true);
    assert.deepEqual(lowerNav, ['dpadDown', 'dpadUp']);

    stopUpper();
    stopLower();
  });
});
