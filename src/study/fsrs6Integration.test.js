import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { applyDeckSettings, DECK_PRESETS, expandPreset, readDeckSettings } from './deckSettings.js';
import { parseDeckConfig } from './deckConfig.js';
import { ANSWERS, applyAnswer, previewIntervals, STATES } from './scheduler.js';
import { applyFilteredAnswer, filteredPreviewIntervals } from './filteredScheduling.js';
import { mapStudyBundleRow, mapUserDeckRow } from '../api/webReads.js';

describe('FSRS-6 Web full-depth E2E integration', () => {
  it('keeps General SM-2 as default and makes FSRS-6 an explicit opt-in preset (id = 3)', () => {
    assert.equal(DECK_PRESETS[0].id, 0);
    assert.equal(DECK_PRESETS[0].key, 'general');
    const fsrsPreset = DECK_PRESETS.find((p) => p.id === 3);
    assert.ok(fsrsPreset);
    assert.equal(fsrsPreset.key, 'fsrs6');

    const defaultExtra = {};
    assert.equal(readDeckSettings(defaultExtra).presetId, 0);
    assert.equal(parseDeckConfig(defaultExtra).isFsrs6, false);

    // Activate FSRS-6 on a deck with a custom newCardsPerDay override.
    const enabled = applyDeckSettings(
      { presetId: 0, newCardsConfig: { newCardsPerDay: 15 } },
      { presetId: 3, expandPreset: true },
    );
    assert.equal(enabled.presetId, 3);
    assert.equal(enabled.scheduler, 'fsrs6');
    assert.equal(enabled.fsrsConfig.version, 6);
    assert.equal(enabled.newCardsConfig.newCardsPerDay, 15);
    assert.equal(parseDeckConfig(enabled).isFsrs6, true);

    const mappedDeck = mapUserDeckRow({
      id: 'deck-fsrs',
      name: 'Anatomy',
      topic: 'medicine',
      content_mode: 'postgres',
      content_mode_2: 'postgres',
      creator_id: 'u1',
      extra_config: enabled,
    }, 'u1');
    assert.equal(mappedDeck.config.isFsrs6, true);
    assert.equal(mappedDeck.config.presetId, 3);

    // Switch back to General SM-2 -> disables FSRS-6 cleanly.
    const reverted = applyDeckSettings(enabled, { presetId: 0, expandPreset: true });
    assert.equal(reverted.presetId, 0);
    assert.equal(reverted.scheduler, 'sm2');
    assert.equal(parseDeckConfig(reverted).isFsrs6, false);
  });

  it('runs a full multi-day bundle hydration + scheduler + SM-2 fallback lifecycle end-to-end', () => {
    const fsrsExtra = expandPreset({}, 3);
    const fsrsConfig = parseDeckConfig(fsrsExtra);
    const sm2Config = parseDeckConfig(expandPreset(fsrsExtra, 0));

    // Hydrate cards as returned by get_deck_study_bundle_v2 (new + legacy SM-2 card + existing FSRS card).
    const cardNew = mapStudyBundleRow({
      id: 'card-new',
      question: 'Front 1',
      answer: 'Back 1',
      note_fields: ['Front 1', 'Back 1'],
      position: 1,
    });
    const cardLegacySm2 = mapStudyBundleRow({
      id: 'card-legacy',
      question: 'Front 2',
      answer: 'Back 2',
      note_fields: ['Front 2', 'Back 2'],
      position: 2,
      state: 'REVIEW',
      ease_factor: 2200,
      interval_secs: 14 * 86400,
      review_count: 5,
      lapse_count: 0,
      due_date: '2026-06-01T00:00:00.000Z',
      last_reviewed: '2026-05-18T00:00:00.000Z',
      fsrs_stability: null,
      fsrs_difficulty: null,
      fsrs_step: null,
    });
    const cardResumedFsrs = mapStudyBundleRow({
      id: 'card-fsrs',
      question: 'Front 3',
      answer: 'Back 3',
      note_fields: ['Front 3', 'Back 3'],
      position: 3,
      state: 'REVIEW',
      ease_factor: 3367,
      interval_secs: 172800,
      review_count: 2,
      lapse_count: 0,
      due_date: '2026-06-03T12:10:00.000Z',
      last_reviewed: '2026-06-01T12:10:00.000Z',
      fsrs_stability: 2.3065,
      fsrs_difficulty: 2.1112142332,
      fsrs_step: null,
    });

    assert.equal(cardNew.fsrsStability, null);
    assert.equal(cardLegacySm2.fsrsStability, null);
    assert.equal(cardResumedFsrs.fsrsStability, 2.3065);
    assert.equal(cardResumedFsrs.fsrsDifficulty, 2.1112142332);
    assert.equal(cardResumedFsrs.fsrsStep, null);

    const t0 = new Date('2026-06-01T12:00:00.000Z');

    // Step 1: NEW + GOOD -> LEARNING step 1 (600s, S=2.3065)
    const p1 = previewIntervals(cardNew, fsrsConfig, t0);
    assert.equal(p1.AGAIN, 60);
    assert.equal(p1.HARD, 330);
    assert.equal(p1.GOOD, 600);
    assert.equal(p1.EASY, 8 * 86400);

    const r1 = applyAnswer(cardNew, ANSWERS.GOOD, fsrsConfig, t0);
    assert.equal(r1.state, STATES.LEARNING);
    assert.equal(r1.intervalSecs, 600);
    assert.equal(r1.fsrsStep, 1);
    assert.equal(r1.lastReviewedAt, t0.toISOString());

    // Step 2: 10 minutes later, LEARNING step 1 + GOOD -> graduates to REVIEW (2d = 172800s)
    const t1 = new Date(t0.getTime() + 600 * 1000);
    const r2 = applyAnswer(r1, ANSWERS.GOOD, fsrsConfig, t1);
    assert.equal(r2.state, STATES.REVIEW);
    assert.equal(r2.intervalSecs, 172800);
    assert.equal(r2.fsrsStep, null);

    // Step 3: 2 days later, REVIEW + GOOD -> 11d = 950400s (matches py-fsrs, Postgres, iOS, and resumed card)
    const t2 = new Date(t1.getTime() + 172800 * 1000);
    const r3 = applyAnswer(r2, ANSWERS.GOOD, fsrsConfig, t2);
    assert.equal(r3.state, STATES.REVIEW);
    assert.equal(r3.intervalSecs, 950400);
    assert.ok(Math.abs(r3.fsrsStability - 10.9710397843) < 1e-5);

    const resumedNext = applyAnswer(cardResumedFsrs, ANSWERS.GOOD, fsrsConfig, t2);
    assert.equal(resumedNext.intervalSecs, 950400);

    // Step 4: Legacy SM-2 card reviewed under FSRS-6 seeds lazily and schedules cleanly.
    const legRes = applyAnswer(cardLegacySm2, ANSWERS.GOOD, fsrsConfig, t0);
    assert.equal(legRes.state, STATES.REVIEW);
    assert.ok(legRes.intervalSecs > 14 * 86400);
    assert.ok(Number.isFinite(legRes.fsrsStability));
    assert.ok(Number.isFinite(legRes.fsrsDifficulty));

    // Step 5: Switch back to SM-2 -> review clears stale FSRS state.
    const sm2Back = applyAnswer(r3, ANSWERS.GOOD, sm2Config);
    assert.equal(sm2Back.state, STATES.REVIEW);
    assert.equal(sm2Back.fsrsStability, null);
    assert.equal(sm2Back.fsrsDifficulty, null);
    assert.equal(sm2Back.fsrsStep, null);
  });

  it('preserves early-learning protection under filtered custom study for FSRS-6', () => {
    const fsrsConfig = parseDeckConfig(expandPreset({}, 3));
    const now = new Date('2026-06-01T12:02:00.000Z');
    const learningCard = {
      id: 'c-learn',
      state: STATES.LEARNING,
      intervalSecs: 600,
      easeFactor: 3365,
      reviewCount: 1,
      lapseCount: 0,
      dueDate: '2026-06-01T12:10:00.000Z',
      lastReviewedAt: '2026-06-01T12:00:00.000Z',
      fsrsStability: 2.3065,
      fsrsDifficulty: 2.1181,
      fsrsStep: 1,
    };

    const preview = filteredPreviewIntervals(learningCard, fsrsConfig, now);
    assert.equal(preview.AGAIN, 60);
    assert.equal(preview.GOOD, 480);

    const earlyGood = applyFilteredAnswer(learningCard, ANSWERS.GOOD, fsrsConfig, now);
    assert.equal(earlyGood.state, STATES.LEARNING);
    assert.equal(earlyGood.fsrsStep, 1);
    assert.equal(earlyGood.dueDate, learningCard.dueDate);
    assert.equal(earlyGood.reviewCount, 2);

    const earlyAgain = applyFilteredAnswer(learningCard, ANSWERS.AGAIN, fsrsConfig, now);
    assert.equal(earlyAgain.state, STATES.LEARNING);
    assert.equal(earlyAgain.fsrsStep, 0);
    assert.equal(earlyAgain.intervalSecs, 60);
  });

  it('wires v2 study RPCs with graceful v1 fallback and conditional FSRS bulk_sync fields', () => {
    const mopiqSource = readFileSync(fileURLToPath(new URL('../api/mopiq.js', import.meta.url)), 'utf8');
    const customSource = readFileSync(fileURLToPath(new URL('../api/customStudy.js', import.meta.url)), 'utf8');
    assert.equal(mopiqSource.includes('get_deck_study_bundle_v2'), true);
    assert.equal(mopiqSource.includes("'get_deck_study_bundle'"), true);
    assert.equal(mopiqSource.includes('fsrsStability: card.fsrsStability'), true);
    assert.equal(customSource.includes('custom_study_cards_v2'), true);
    assert.equal(customSource.includes("'custom_study_cards_v1'"), true);
  });
});
