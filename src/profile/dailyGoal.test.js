import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildDailyBonusProfileSyncPayload,
  dailyGoalBonusExp,
  isSameAnkiDay,
} from './dailyGoal.js';

describe('dailyGoal helpers', () => {
  it('maps daily time objectives to iOS bonus EXP values', () => {
    assert.equal(dailyGoalBonusExp('study10minutesPerDay'), 10);
    assert.equal(dailyGoalBonusExp('study15minutesPerDay'), 15);
    assert.equal(dailyGoalBonusExp('study20minutesPerDay'), 20);
    assert.equal(dailyGoalBonusExp('study30minutesOrMorePerDay'), 30);
    assert.equal(dailyGoalBonusExp(null), 15);
  });

  it('respects the 4 AM local study-day rollover', () => {
    const beforeRollover = new Date(2026, 11, 14, 2, 30, 0);
    const previousEvening = new Date(2026, 11, 13, 21, 0, 0);
    const afterRollover = new Date(2026, 11, 14, 4, 5, 0);

    assert.equal(isSameAnkiDay(beforeRollover, previousEvening), true);
    assert.equal(isSameAnkiDay(beforeRollover, afterRollover), false);
    assert.equal(isSameAnkiDay(null, afterRollover), false);
  });

  it('builds a monotonic profile-sync payload without overwriting premium state', () => {
    const now = new Date('2026-12-14T11:30:00.000Z');
    const raw = {
      name: 'Alex',
      experience: 165,
      level: 4,
      seconds_studied: 420,
      days_using_app: 6,
      cards_studied: 120,
      avatar_number: 2,
      daily_time_objective: 'study10minutesPerDay',
      joined_date: '2026-01-10T12:00:00.000Z',
      locale: 'en',
      answer_feedback_position: 'top',
    };

    const result = buildDailyBonusProfileSyncPayload(raw, { now });
    assert.equal(result.bonusExp, 10);
    assert.equal(result.updatedExp, 175);
    assert.equal(result.payload.experience, 175);
    assert.equal(result.payload.level, 4);
    assert.equal(result.payload.secondsStudied, 420);
    assert.equal(result.payload.cardsStudied, 120);
    assert.equal(result.payload.lastDailyBonusClaimed, '2026-12-14T11:30:00.000Z');
    assert.equal('isPremium' in result.payload, false);
  });
});
