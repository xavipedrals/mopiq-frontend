import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CARD_VIEWER_ACTIONS,
  STUDY_KEYBOARD_ACTIONS,
  assignCardViewerGamepadButton,
  assignKeyboardBinding,
  captureKeyBinding,
  clearKeyboardBinding,
  defaultStudyControls,
  formatKeyBinding,
  isGamepadControlsDefault,
  isKeyboardControlsDefault,
  makeKeyBinding,
  matchActionInBindings,
  readStudyControls,
  setStudyGamepadMapping,
  studyActionKeycap,
  studyGamepadActionForButton,
  cardViewerGamepadActionForButton,
  writeStudyControls,
} from './studyControls.js';
import {
  emitSyntheticGamepadButton,
  registerGamepadHandler,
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
});
