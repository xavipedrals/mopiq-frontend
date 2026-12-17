import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filteredStudyMessages } from '../i18n/filteredStudyMessages.js';
import { extendReleaseMessages } from '../i18n/releaseMessages.js';
import { buildFilteredStudyTokens, hasFilteredStudyFilters } from './filteredStudy.js';

describe('hasFilteredStudyFilters', () => {
  it('returns false for default query or sort-only changes', () => {
    assert.equal(hasFilteredStudyFilters({}), false);
    assert.equal(hasFilteredStudyFilters({ sort: 'reviewDate', ascending: true }), false);
    assert.equal(hasFilteredStudyFilters({ query: '   ' }), false);
  });

  it('returns true when text search, folder scope, or any predicate filter is active', () => {
    assert.equal(hasFilteredStudyFilters({ query: 'thorax' }), true);
    assert.equal(hasFilteredStudyFilters({ hasImage: true }), true);
    assert.equal(hasFilteredStudyFilters({ status: 'studied' }), true);
    assert.equal(hasFilteredStudyFilters({ lastAnswers: ['AGAIN'] }), true);
    assert.equal(hasFilteredStudyFilters({ anyFlag: true }), true);
    assert.equal(hasFilteredStudyFilters({ flagIDs: ['starter-important'] }), true);
    assert.equal(hasFilteredStudyFilters({}, true), true);
  });
});

describe('buildFilteredStudyTokens', () => {
  const labels = {
    'deck.containsImage': 'Contains Image',
    'deck.containsAudio': 'Contains Audio',
    'deck.statusNew': 'New',
    'deck.statusStudied': 'Studied',
    'deck.flaggedOnly': 'Flagged only',
    'study.again': 'Again',
    'study.hard': 'Hard',
    'study.good': 'Good',
    'study.easy': 'Easy',
    'study.flagImportant': 'Important',
  };
  const t = (key) => labels[key] || key;

  it('builds ordered multi-filter tokens and prefers specific flags over anyFlag', () => {
    const tokens = buildFilteredStudyTokens({
      query: {
        query: '  thorax  ',
        hasImage: true,
        hasAudio: true,
        status: 'studied',
        lastAnswers: ['EASY', 'AGAIN'],
        anyFlag: true,
        flagIDs: ['starter-important', 'custom-exam'],
      },
      activeFolder: { id: 42, title: 'Thorax' },
      flags: [
        { flag_id: 'starter-important', name: 'Important', color: 'blue', labelKey: 'study.flagImportant' },
        { flag_id: 'custom-exam', name: 'Exam', color: 'orange', emoji: '🔥' },
      ],
      t,
    });

    assert.deepEqual(
      tokens.map((token) => ({ id: token.id, label: token.label, icon: token.icon, emoji: token.emoji })),
      [
        { id: 'search:thorax', label: '“thorax”', icon: 'search', emoji: undefined },
        { id: 'subdeck:42', label: 'Thorax', icon: 'folder', emoji: undefined },
        { id: 'has-image', label: 'Contains Image', icon: 'image', emoji: undefined },
        { id: 'has-audio', label: 'Contains Audio', icon: 'audio', emoji: undefined },
        { id: 'status:studied', label: 'Studied', icon: undefined, emoji: undefined },
        { id: 'answer:AGAIN', label: 'Again', icon: undefined, emoji: undefined },
        { id: 'answer:EASY', label: 'Easy', icon: undefined, emoji: undefined },
        { id: 'flag:custom-exam', label: 'Exam', icon: undefined, emoji: '🔥' },
        { id: 'flag:starter-important', label: 'Important', icon: undefined, emoji: undefined },
      ],
    );
    assert.equal(tokens.find((token) => token.id === 'answer:AGAIN')?.dot, '#ef4444');
    assert.equal(tokens.find((token) => token.id === 'flag:starter-important')?.dot, '#3b82f6');
  });

  it('falls back to flagged-only token when anyFlag is true without specific flags', () => {
    const tokens = buildFilteredStudyTokens({
      query: { anyFlag: true },
      t,
    });
    assert.deepEqual(tokens, [{ id: 'flag:any', label: 'Flagged only', icon: 'flag' }]);
  });
});

describe('shuffle info copy across locales', () => {
  it('exposes non-empty deck and filtered study shuffle explanations in every web locale', () => {
    for (const locale of Object.keys(filteredStudyMessages)) {
      const merged = extendReleaseMessages(locale, { settings: {} });
      assert.ok(merged.filteredStudy.shuffleInfo?.trim(), `${locale}: missing filteredStudy.shuffleInfo`);
      assert.ok(merged.filteredStudy.shuffleInfoLabel?.trim(), `${locale}: missing filteredStudy.shuffleInfoLabel`);
      assert.ok(merged.settings.shuffleInfo?.trim(), `${locale}: missing settings.shuffleInfo`);
      assert.ok(merged.settings.shuffleInfoLabel?.trim(), `${locale}: missing settings.shuffleInfoLabel`);
      assert.notEqual(merged.settings.shuffleInfo, merged.filteredStudy.shuffleInfo, `${locale}: explanations should differ`);
    }
  });
});
