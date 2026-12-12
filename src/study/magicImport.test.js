import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ANKI_IMPORT_BUCKET,
  ankiMaxBytes,
  ankiSizeErrorCode,
  backgroundsPromptDeck,
  bucketForSource,
  createUploadSpeedTracker,
  fileMatchesSource,
  fileTooLarge,
  formatAnkiFileSize,
  formatAnkiLimit,
  formatEtaShort,
  formatUploadSizePair,
  formatUploadSpeed,
  importJobView,
  isFileDropSource,
  MAGIC_IMPORT_BUCKET,
  MAGIC_SOURCES,
  magicImportObjectPath,
  magicImportRoute,
  mapImportJob,
  MAX_ANKI_BYTES,
  MAX_ANKI_BYTES_FREE,
  MAX_ANKI_BYTES_PREMIUM,
  resolveAnkiPlusLimit,
  sourcesForExistingDeck,
  usesAnkiImportReview,
  validateNotes,
  validatePrompt,
  validateYouTubeUrl,
} from './magicImport.js';

describe('magic import routing', () => {
  it('sends spreadsheet to the importer and Anki plus other new-deck sources to a job', () => {
    assert.equal(magicImportRoute('sheets'), 'spreadsheet');
    assert.equal(magicImportRoute('anki'), 'job');
    assert.equal(magicImportRoute('pdf'), 'job');
    assert.equal(magicImportRoute('aiPrompt'), 'job');
    assert.equal(magicImportRoute('missing'), 'rejected');
  });

  it('keeps Anki off the add-to-deck list', () => {
    const ids = sourcesForExistingDeck().map((source) => source.id);
    assert.equal(ids.includes('anki'), false);
    assert.equal(ids.includes('sheets'), true);
    assert.equal(magicImportRoute('anki', { existingDeck: true }), 'rejected');
    assert.equal(magicImportRoute('paste', { existingDeck: true }), 'job');
  });

  it('uses Tabler icons and a file-only drop step for uploads', () => {
    for (const source of MAGIC_SOURCES) {
      assert.ok(Array.isArray(source.icon) && source.icon.length > 0);
    }
    for (const id of ['pdf', 'powerpoint', 'word', 'photo', 'audioFile', 'anki']) {
      assert.equal(isFileDropSource(id), true);
    }
    for (const id of ['aiPrompt', 'paste', 'sheets', 'youtube']) {
      assert.equal(isFileDropSource(id), false);
    }
    assert.equal(MAGIC_SOURCES.some((source) => source.id === 'record'), false);
  });
});

describe('magic import jobs', () => {
  it('maps a poll row and treats done with warnings as finished', () => {
    const job = mapImportJob({
      job_id: 'job-1',
      deck_version_id: 'deck-1',
      source_kind: 'pdf',
      status: 'done_with_warnings',
      progress: 100,
      inserted_cards: 12,
      warning_messages: ['short_source'],
      error_code: null,
      error_message: null,
    });
    assert.equal(job.jobId, 'job-1');
    assert.equal(job.insertedCards, 12);
    const view = importJobView(job);
    assert.equal(view.phase, 'done');
    assert.equal(view.finished, true);
    assert.equal(view.warnings, true);
    assert.deepEqual(importJobView({ status: 'queued', progress: 0 }), {
      phase: 'active',
      progress: 0,
      finished: false,
      failed: false,
      warnings: false,
    });
    assert.equal(importJobView({ status: 'failed', progress: 100 }).phase, 'failed');
    assert.equal(importJobView(null).phase, 'missing');
    assert.equal(mapImportJob(null), null);
    assert.equal(backgroundsPromptDeck({
      source: 'aiPrompt',
      deckId: '',
      jobId: 'job-1',
      status: 'queued',
    }), true);
    assert.equal(backgroundsPromptDeck({
      source: 'aiPrompt',
      deckId: 'deck-1',
      jobId: 'job-1',
      status: 'queued',
    }), false);
    assert.equal(backgroundsPromptDeck({
      source: 'pdf',
      deckId: '',
      jobId: 'job-1',
      status: 'queued',
    }), false);
    assert.equal(backgroundsPromptDeck({
      source: 'aiPrompt',
      deckId: '',
      jobId: 'job-1',
      status: 'done',
    }), false);
  });
});

describe('magic import input checks', () => {
  it('matches the server limits for prompts, notes, YouTube, files, and storage paths', () => {
    assert.equal(validatePrompt('short'), 'prompt_too_short');
    assert.equal(validatePrompt('Explain photosynthesis for a quiz'), '');
    assert.equal(validateNotes('too short'), 'notes_too_short');
    assert.equal(validateNotes(`${'n'.repeat(200)}`), '');
    assert.equal(validateYouTubeUrl('https://youtu.be/abcdefghijk'), '');
    assert.equal(validateYouTubeUrl('https://vimeo.com/123'), 'youtube_invalid');
    assert.equal(fileMatchesSource('pdf', 'notes.PDF'), true);
    assert.equal(fileMatchesSource('pdf', 'notes.docx'), false);
    assert.equal(fileMatchesSource('anki', 'deck.apkg'), true);
    assert.equal(bucketForSource('anki'), ANKI_IMPORT_BUCKET);
    assert.equal(bucketForSource('pdf'), MAGIC_IMPORT_BUCKET);
    assert.equal(formatAnkiLimit(false), '500 MB');
    assert.equal(formatAnkiLimit(true), '3 GB');
    assert.equal(usesAnkiImportReview('anki'), true);
    assert.equal(usesAnkiImportReview('pdf'), false);
    assert.equal(formatAnkiFileSize(24.6 * 1024 * 1024), '24.6 MB');
    assert.equal(formatAnkiFileSize(820 * 1024), '820 KB');
    assert.equal(formatAnkiFileSize(1.5 * 1024 * 1024 * 1024), '1.5 GB');
    assert.equal(formatAnkiFileSize(512), '512 B');
    assert.equal(fileTooLarge('anki', MAX_ANKI_BYTES + 1), true);
    assert.equal(ankiMaxBytes(false), MAX_ANKI_BYTES_FREE);
    assert.equal(ankiMaxBytes(true), MAX_ANKI_BYTES_PREMIUM);
    assert.equal(MAX_ANKI_BYTES_PREMIUM, 3 * 1024 * 1024 * 1024);
    assert.equal(fileTooLarge('anki', MAX_ANKI_BYTES_FREE + 1, { isPremium: false }), true);
    assert.equal(fileTooLarge('anki', MAX_ANKI_BYTES_FREE + 1, { isPremium: true }), false);
    assert.equal(fileTooLarge('anki', MAX_ANKI_BYTES_PREMIUM + 1, { isPremium: true }), true);
    assert.equal(ankiSizeErrorCode(MAX_ANKI_BYTES_FREE, false), '');
    assert.equal(ankiSizeErrorCode(MAX_ANKI_BYTES_FREE + 1, false), 'anki_file_too_large_free');
    assert.equal(ankiSizeErrorCode(MAX_ANKI_BYTES_FREE + 1, true), '');
    assert.equal(ankiSizeErrorCode(MAX_ANKI_BYTES_PREMIUM + 1, false), 'file_too_large');
    assert.equal(ankiSizeErrorCode(MAX_ANKI_BYTES_PREMIUM + 1, true), 'file_too_large');
    assert.equal(
      magicImportObjectPath('USER', 'JOB', 'my notes.pdf'),
      'users/user/imports/job/my_notes.pdf',
    );
    const longAudio = 'ytmp3free.cc_the-entire-history-of-the-united-states-of-america-youtubemp3free.org.mp3';
    const audioPath = magicImportObjectPath('USER', 'JOB', longAudio);
    assert.equal(audioPath.endsWith('.mp3'), true);
    assert.equal(audioPath.split('/').pop().length <= 80, true);
    assert.equal(fileMatchesSource('audioFile', audioPath), true);
  });

  it('formats upload byte pairs, speed, ETA, and rolling speed telemetry', () => {
    const MB = 1024 * 1024;
    const GB = 1024 * MB;
    assert.equal(formatUploadSizePair(85.8 * MB, 204.3 * MB), '85.8 / 204.3 MB');
    assert.equal(formatUploadSizePair(1.2 * GB, 2.5 * GB), '1.2 / 2.5 GB');
    assert.equal(formatUploadSizePair(512 * 1024, 900 * 1024), '512 / 900 KB');
    assert.equal(formatUploadSizePair(300 * MB, 200 * MB), '200.0 / 200.0 MB');
    assert.equal(formatUploadSizePair(0, 0), '');

    assert.equal(formatUploadSpeed(8.8 * MB), '8.8 MB/s');
    assert.equal(formatUploadSpeed(640 * 1024), '640 KB/s');
    assert.equal(formatUploadSpeed(0), '');

    assert.equal(formatEtaShort(13.4), '~13s');
    assert.equal(formatEtaShort(62), '~1m');
    assert.equal(formatEtaShort(135), '~2m 15s');
    assert.equal(formatEtaShort(3660), '~1h 1m');
    assert.equal(formatEtaShort(0), '');

    const tracker = createUploadSpeedTracker({ windowMs: 4000, minElapsedMs: 300 });
    const total = 100 * MB;
    assert.deepEqual(tracker.update(0, total, 1000), { bytesPerSecond: 0, etaSeconds: 0 });
    assert.deepEqual(tracker.update(2 * MB, total, 1200), { bytesPerSecond: 0, etaSeconds: 0 });
    const mid = tracker.update(10 * MB, total, 2000);
    assert.ok(mid.bytesPerSecond > 9 * MB && mid.bytesPerSecond < 11 * MB);
    assert.ok(mid.etaSeconds > 8 && mid.etaSeconds < 10);

    // Rewind on chunk retry resets rolling speed cleanly.
    const rewound = tracker.update(6 * MB, total, 2200);
    assert.deepEqual(rewound, { bytesPerSecond: 0, etaSeconds: 0 });
  });

  it('classifies Free-tier Anki limits for Mopiq Plus upsell and ignores fatal errors', () => {
    const MB = 1024 * 1024;
    const GB = 1024 * MB;

    const liveSizeLimit = resolveAnkiPlusLimit({
      code: 'anki_file_too_large_free',
      message: 'Free accounts can import .apkg files up to 80 MB. Upgrade to Plus for files up to 3 GB.',
      fileSizeBytes: Math.round(271.2 * MB),
      maxBytes: 80 * MB,
    });
    assert.deepEqual(liveSizeLimit, {
      kind: 'file_size',
      actualValue: Math.round(271.2 * MB),
      freeLimit: 80 * MB,
      plusLimit: 3 * GB,
      freeBarPercent: 12,
    });

    const cardLimit = resolveAnkiPlusLimit({
      code: 'anki_too_many_free',
      message: 'This deck has 7,001 cards. Free accounts support up to 2,000 cards per deck — upgrade to Plus for up to 25,000 cards.',
    });
    assert.deepEqual(cardLimit, {
      kind: 'cards',
      actualValue: 7001,
      freeLimit: 2000,
      plusLimit: 25000,
      freeBarPercent: 12,
    });

    const mediaLimit = resolveAnkiPlusLimit({
      code: 'anki_too_many_media_free',
      message: 'This deck has 2,756 media files. Free accounts support up to 1,000 media files.',
    });
    assert.equal(mediaLimit.kind, 'media');
    assert.equal(mediaLimit.actualValue, 2756);
    assert.equal(mediaLimit.freeLimit, 1000);
    assert.equal(mediaLimit.plusLimit, 20000);

    assert.equal(resolveAnkiPlusLimit({ code: 'file_too_large', message: 'Max 3 GB' }), null);
    assert.equal(resolveAnkiPlusLimit({ code: 'upload_failed', message: 'Network reset' }), null);
  });
});
