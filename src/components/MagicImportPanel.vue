<template>
  <form class="magic-form" @submit.prevent="submit">
    <ImportPreparation
      v-if="officePhase"
      :file-name="file?.name || ''"
      :current="officeCurrent"
      :total="officeTotal"
      :starting="officePhase === 'starting'"
      :source="source"
    />
    <div v-else-if="pdfBusy" class="pdf-wait" aria-live="polite" aria-busy="true">
      <span class="pdf-spin" aria-hidden="true"></span>
      <p>{{ pdfPhase === 'uploading' ? $t('decks.pdfUploading') : $t('decks.pdfOpening') }}</p>
    </div>
    <template v-else-if="pdfPhase === 'pages'">
      <p v-if="formError" class="form-error">{{ formError }}</p>
      <GenerationFocusControl v-if="sharedGenerationEnabled" v-model="generationInstructions" />
      <PdfPageSelector
        :pages="pdfPages"
        :selected="pdfPageSelection"
        @toggle="togglePdfPage"
        @toggle-all="toggleAllPdfPages"
        @continue="submitPdf"
      />
    </template>
    <AnkiImportProgress
      v-else-if="showAnkiProgress"
      :phase="ankiFlowPhase"
      :failed-step="ankiFailedStep"
      :file-name="ankiFileName || file?.name || ''"
      :file-size-bytes="ankiFileSize || file?.size || 0"
      :upload-loaded="uploadLoaded"
      :upload-total="uploadTotal"
      :upload-speed-bps="ankiUploadSpeedBps"
      :upload-eta-seconds="ankiUploadEtaSeconds"
      :import-progress="progress"
      :inserted-cards="ankiInsertedCards"
      :deck-name="ankiCompletedDeck?.name || name"
      :error-message="formError"
      :plus-limit="ankiPlusLimit"
      :hard-limit="ankiHardLimit"
      :can-upgrade="webPricingEnabled"
      @open-deck="openCompletedAnkiDeck"
      @retry="retryAnkiImport"
      @upgrade="$emit('upgrade')"
    />
    <div v-else-if="showFileUploading" class="import-wait" aria-live="polite" aria-busy="true">
      <span class="pdf-spin" aria-hidden="true"></span>
      <p id="add-deck-import-title" class="wait-title">{{ file?.name || $t('decks.magicWorking') }}</p>
      <p v-if="uploadProgressText">{{ uploadProgressText }}</p>
      <p v-else>{{ $t('decks.magicWorking') }}</p>
    </div>
    <div v-else-if="showJobProgress" class="import-wait" aria-live="polite" :aria-busy="formError ? 'false' : 'true'">
      <span v-if="!formError" class="pdf-spin" aria-hidden="true"></span>
      <p id="add-deck-import-title" class="wait-title">{{ $t('decks.magicProgressTitle') }}</p>
      <p v-if="formError" class="form-error">{{ formError }}</p>
      <p v-else-if="hasProgress">{{ $t('decks.magicProgressBody', { progress }) }}</p>
      <p v-else>{{ $t('decks.magicProgressQueued') }}</p>
    </div>
    <template v-else>
    <h2 id="add-deck-import-title" class="page-title left">{{ $t(titleKey) }}</h2>
    <p v-if="bodyKey" class="page-body left">{{ $t(bodyKey) }}</p>

    <template v-if="asksForDeckDetails">
      <label class="field">
        <span>{{ $t('decks.magicNameLabel') }}</span>
        <input v-model="name" type="text" maxlength="120" :disabled="busy" :placeholder="$t('decks.magicNameOptional')">
      </label>
      <p class="topic-label">{{ $t('settings.topic') }}</p>
      <DeckTopicsPicker v-model="topicId" :disabled="busy" />
    </template>

    <label v-if="source === 'aiPrompt'" class="field">
      <span class="sr-only">{{ $t('decks.magicPromptPlaceholder') }}</span>
      <textarea
        v-model="text"
        rows="6"
        maxlength="2000"
        :disabled="busy"
        :placeholder="$t('decks.magicPromptPlaceholder')"
      ></textarea>
    </label>
    <label v-else-if="source === 'paste'" class="field notes-field">
      <textarea
        v-model="text"
        rows="8"
        :disabled="busy"
        :aria-label="$t('decks.magicPaste')"
        :placeholder="$t('decks.magicPaste')"
      ></textarea>
    </label>
    <label v-else-if="source === 'youtube'" class="field">
      <input
        v-model="text"
        type="url"
        inputmode="url"
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
        :disabled="busy"
        :aria-label="$t('decks.youtubeLinkTitle')"
        :placeholder="$t('decks.magicYoutubePlaceholder')"
      >
    </label>
    <div
      v-else-if="source === 'photo'"
      class="file-drop"
      :class="{ targeted: dragOver, busy: busy || polling }"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onPhotoDrop"
    >
      <input
        ref="fileInput"
        class="file-input"
        type="file"
        multiple
        :accept="accept"
        :disabled="busy"
        @change="onPhotos"
      >
      <svg class="file-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path v-for="(d, index) in fileGlyph" :key="index" :d="d" />
      </svg>
      <p class="drag-title">{{ photos.length ? $t('decks.photoCount', { count: photos.length }) : $t('decks.magicDragHint') }}</p>
      <p class="drop-hint">{{ $t(hintKey) }}</p>
      <ul v-if="photos.length" class="photo-strip">
        <li v-for="(photo, index) in photos" :key="photo.url">
          <img :src="photo.url" alt="">
          <button type="button" class="photo-remove" :disabled="busy" :aria-label="$t('common.clear')" @click="removePhoto(index)">×</button>
        </li>
      </ul>
      <button type="button" class="select-files" :disabled="busy" @click="pickFile">
        {{ $t('decks.magicSelectFiles') }}
      </button>
      <p v-if="photoReading" class="drop-hint">{{ $t('decks.photoReading') }}</p>
    </div>
    <template v-else-if="isAnkiReview">
      <input
        ref="fileInput"
        class="file-input"
        type="file"
        :accept="accept"
        :disabled="busy || polling"
        @change="onFile"
      >
      <AnkiImportReview
        v-model:keep-study-progress="keepStudyProgress"
        :file-name="file.name"
        :file-size-label="ankiFileSizeLabel"
        :busy="busy || polling"
        @change-file="pickFile"
      />
    </template>
    <div
      v-else
      class="file-drop"
      :class="{ targeted: dragOver, busy: busy || polling }"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <input
        ref="fileInput"
        class="file-input"
        type="file"
        :accept="accept"
        :disabled="busy || polling"
        @change="onFile"
      >
      <svg class="file-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path v-for="(d, index) in fileGlyph" :key="index" :d="d" />
      </svg>
      <p class="drag-title">{{ file ? file.name : $t('decks.magicDragHint') }}</p>
      <p class="drop-hint">{{ dropHintText }}</p>
      <button type="button" class="select-files" :disabled="busy || polling" @click="pickFile">
        {{ $t('decks.magicSelectFiles') }}
      </button>
    </div>

    <p v-if="formError" class="form-error">{{ formError }}</p>
    <button v-if="showContinue && !polling" type="submit" class="primary-btn" :disabled="busy || linkEmpty || photosEmpty">
      {{ busy ? $t('decks.magicWorking') : $t('decks.continue') }}
    </button>
    </template>
  </form>
</template>

<script>
import { trackProductEvent } from '../analytics';
import { getCurrentUser } from '../auth/session';
import { isLocalDebugHost } from '../debug/flags';
import { loadWebPricingEnabled } from '../pricing/visibility';
import { sharedGenerationEnabled } from '../api/aiGeneration';
import { observePdfStart, observePdfProgress, submitAdditionalGeneration } from '../study/generationJobs';
import { trimGenerationInstructions } from '../study/sharedGeneration';
import { fetchDeck, fetchMagicImportJob, logApkgImportLimitEvent, refreshAnkiImportLimits, startMagicImport } from '../api/mopiq';
import { removeCachedDeck } from '../api/deckCache';
import DeckTopicsPicker from './DeckTopicsPicker.vue';
import AnkiImportProgress from './AnkiImportProgress.vue';
import AnkiImportReview from './AnkiImportReview.vue';
import PdfPageSelector from './PdfPageSelector.vue';
import GenerationFocusControl from './GenerationFocusControl.vue';
import ImportPreparation from './ImportPreparation.vue';
import { preparedOfficeSubmission } from '../study/officeSubmission';
import { getLocale } from '../i18n';
import { extractNotePhotoText, MAX_NOTE_PHOTOS } from '../study/notePhotoOcr';
import { loadPdfPreviews } from '../study/pdfDocument';
import {
  sortedPdfPages,
  validatePdfPageSelection,
} from '../study/pdfPages';
import {
  acceptForSource,
  ankiMaxBytes,
  ankiMaxCards,
  ankiSizeErrorCode,
  backgroundsPromptDeck,
  computeApkgContentFingerprint,
  createUploadSpeedTracker,
  fileMatchesSource,
  fileTooLarge,
  formatAnkiFileSize,
  formatAnkiLimit,
  importJobView,
  isFileDropSource,
  MAGIC_SOURCES,
  POLL_INTERVAL_MS,
  resolveAnkiHardLimit,
  resolveAnkiPlusLimit,
  usesAnkiImportReview,
  usesPdfPagePicker,
  validateNotes,
  validatePrompt,
  validateYouTubeUrl,
} from '../study/magicImport';

const FILE_GLYPH = [
  'M14 3v4a1 1 0 0 0 1 1h4',
  'M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z',
];

const UPLOAD_TITLES = {
  pdf: 'decks.magicUploadPdf',
  powerpoint: 'decks.magicUploadPowerpoint',
  word: 'decks.magicUploadWord',
  photo: 'decks.magicUploadPhoto',
  audioFile: 'decks.magicUploadAudio',
  anki: 'decks.magicUploadAnki',
};

const ERROR_KEYS = {
  prompt_too_short: 'decks.magicPromptTooShort',
  prompt_too_long: 'decks.magicPromptTooLong',
  notes_too_short: 'decks.magicNotesTooShort',
  notes_too_long: 'decks.magicNotesTooLong',
  youtube_invalid: 'decks.magicYoutubeInvalid',
  file_type: 'decks.magicFileType',
  file_too_large: 'decks.magicFileTooLarge',
  file_required: 'decks.magicChooseFile',
  too_many_jobs: 'decks.magicTooMany',
  deck_busy: 'decks.magicTooMany',
  enqueue_failed: 'decks.magicProgressFailed',
  pages_required: 'decks.pdfContinueEmpty',
  photo_required: 'decks.photoNone',
  photo_too_many: 'decks.photoTooMany',
  pages: 'decks.pdfInvalid',
  pdf_invalid: 'decks.pdfInvalid',
  too_many_pages: 'decks.pdfTooManyPages',
  docx_invalid: 'decks.wordInvalid',
  docx_empty: 'decks.wordEmpty',
  docx_too_short: 'decks.wordTooShort',
  docx_too_long: 'decks.wordTooLong',
  pptx_invalid: 'decks.pptInvalid',
  pptx_empty: 'decks.pptEmpty',
  pptx_too_short: 'decks.pptTooShort',
  pptx_too_long: 'decks.pptTooLong',
};

export default {
  name: 'MagicImportPanel',
  components: { AnkiImportProgress, AnkiImportReview, DeckTopicsPicker, PdfPageSelector, GenerationFocusControl, ImportPreparation },
  props: {
    source: { type: String, required: true },
    deckId: { type: String, default: '' },
    targetSubdeckId: { type: Number, default: null },
    backgroundExistingDeck: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
  },
  emits: ['busy', 'queued', 'done', 'background', 'layout', 'status-pill', 'submitted', 'upgrade'],
  data() {
    return {
      sharedGenerationEnabled,
      webPricingEnabled: isLocalDebugHost(),
      generationInstructions: '',
      name: '',
      topicId: 'other',
      text: '',
      file: null,
      keepStudyProgress: true,
      ankiFlowPhase: '',
      ankiFailedStep: '',
      ankiFileName: '',
      ankiFileSize: 0,
      ankiUploadSpeedBps: 0,
      ankiUploadEtaSeconds: 0,
      ankiInsertedCards: 0,
      ankiCompletedDeck: null,
      ankiPlusLimit: null,
      ankiHardLimit: null,
      ankiLimitsVersion: 0,
      ankiSpeedTracker: createUploadSpeedTracker(),
      photos: [],
      photoReading: false,
      fileGlyph: FILE_GLYPH,
      dragOver: false,
      dragDepth: 0,
      starting: false,
      busy: false,
      polling: false,
      progress: 0,
      uploadLoaded: 0,
      uploadTotal: 0,
      formError: '',
      jobId: '',
      resultDeckId: '',
      timer: 0,
      pdfPhase: '',
      pdfPages: [],
      pdfPageSelection: [],
      pdfRenderToken: 0,
      officePhase: '',
      officeCurrent: 0,
      officeTotal: 0,
      officeController: null,
    };
  },
  computed: {
    isOfficeSource() { return this.source === 'powerpoint' || this.source === 'word'; },
    sourceMeta() {
      return MAGIC_SOURCES.find((item) => item.id === this.source) || MAGIC_SOURCES[0];
    },
    accept() {
      return acceptForSource(this.source);
    },
    isFileSource() {
      return isFileDropSource(this.source);
    },
    asksForDeckDetails() {
      return !this.deckId && !this.isFileSource && this.source !== 'aiPrompt' && this.source !== 'paste' && this.source !== 'youtube';
    },
    linkEmpty() {
      return (this.source === 'paste' || this.source === 'youtube') && !this.text.trim();
    },
    photosEmpty() {
      return this.source === 'photo' && this.photos.length === 0;
    },
    showContinue() {
      return !this.isFileSource || this.source === 'photo';
    },
    isAnkiReview() {
      return usesAnkiImportReview(this.source) && Boolean(this.file);
    },
    ankiFileSizeLabel() {
      return this.file ? formatAnkiFileSize(this.file.size) : '';
    },
    titleKey() {
      if (this.source === 'paste') return 'decks.pasteNotesTitle';
      if (this.source === 'youtube') return 'decks.youtubeLinkTitle';
      return UPLOAD_TITLES[this.source] || this.sourceMeta.titleKey;
    },
    bodyKey() {
      if (this.source === 'paste' || this.source === 'youtube') return '';
      if (this.isAnkiReview) return 'decks.ankiReviewSubtitle';
      if (this.source === 'anki') return 'decks.magicAnkiBody';
      if (this.isFileSource) return 'decks.magicDragSubtitle';
      if (this.source === 'aiPrompt') return 'decks.magicPromptBody';
      return 'decks.magicDropBody';
    },
    hintKey() {
      if (this.source === 'powerpoint') return 'decks.magicDropHintSlides';
      if (this.source === 'word') return 'decks.magicDropHintWord';
      if (this.source === 'photo') return 'decks.magicDropHintPhoto';
      if (this.source === 'audioFile') return 'decks.magicDropHintAudio';
      if (this.source === 'anki') return 'decks.magicDropHintAnki';
      return 'decks.magicDropHintPdf';
    },
    dropHintText() {
      const base = this.$t(this.hintKey);
      if (this.source !== 'anki') return base;
      void this.ankiLimitsVersion;
      return `${base} · ${formatAnkiLimit(this.isPremium)}`;
    },
    pdfBusy() {
      return this.pdfPhase === 'opening' || this.pdfPhase === 'uploading';
    },
    showAnkiProgress() {
      return this.source === 'anki' && Boolean(this.ankiFlowPhase);
    },
    ankiStatusPill() {
      if (!this.showAnkiProgress) return null;
      if (this.ankiFlowPhase === 'uploading') {
        return { tone: 'upload', label: this.$t('decks.ankiStepUploading') };
      }
      if (this.ankiFlowPhase === 'unpacking' || this.ankiFlowPhase === 'importing') {
        return { tone: 'import', label: this.$t('decks.ankiStepImporting') };
      }
      if (this.ankiFlowPhase === 'done') {
        return { tone: 'done', label: this.$t('decks.ankiStepDone') };
      }
      if (this.ankiFlowPhase === 'plus_required') {
        return { tone: 'plus', label: this.$t('decks.ankiStepPlus') };
      }
      if (this.ankiFlowPhase === 'too_large') {
        return { tone: 'error', label: this.$t('decks.ankiStepTooLarge') };
      }
      return { tone: 'error', label: this.$t('decks.ankiStepError') };
    },
    ankiPhaseBusy() {
      return this.showAnkiProgress && ['uploading', 'unpacking', 'importing'].includes(this.ankiFlowPhase);
    },
    showFileUploading() {
      return this.busy && !this.polling && this.isFileSource && this.source !== 'photo' && !this.pdfBusy && !this.officePhase;
    },
    uploadProgressText() {
      if (this.uploadTotal <= 0) return '';
      const pct = Math.min(100, Math.round((this.uploadLoaded / this.uploadTotal) * 100));
      const loadedMb = (this.uploadLoaded / (1024 * 1024)).toFixed(1);
      const totalMb = (this.uploadTotal / (1024 * 1024)).toFixed(1);
      return `${pct}% · ${loadedMb} / ${totalMb} MB`;
    },
    showJobProgress() {
      return this.polling || this.pdfPhase === 'progress';
    },
    hasProgress() {
      return this.progress > 0;
    },
  },
  created() {
    if (this.source === 'anki') {
      loadWebPricingEnabled().then((enabled) => {
        this.webPricingEnabled = enabled;
      });
      refreshAnkiImportLimits().then(() => {
        this.ankiLimitsVersion += 1;
      });
    }
  },
  watch: {
    source(nextSource) {
      if (nextSource === 'anki') {
        refreshAnkiImportLimits().then(() => {
          this.ankiLimitsVersion += 1;
        });
      }
    },
    pdfPhase(phase) {
      const wide = phase === 'opening' || phase === 'pages' || phase === 'uploading';
      this.$emit('layout', wide ? 'pdf-pages' : this.ankiLayoutName());
    },
    ankiFlowPhase() {
      if (this.showAnkiProgress) {
        this.$emit('layout', this.ankiLayoutName());
      } else {
        const wide = this.pdfPhase === 'opening' || this.pdfPhase === 'pages' || this.pdfPhase === 'uploading';
        this.$emit('layout', wide ? 'pdf-pages' : '');
      }
    },
    ankiStatusPill: {
      immediate: true,
      handler(pill) {
        this.$emit('status-pill', pill);
      },
    },
    ankiPhaseBusy(active) {
      this.$emit('busy', this.busy || active);
    },
  },
  beforeUnmount() {
    this.officeController?.abort();
    this.pdfRenderToken += 1;
    this.revokePdfThumbnails();
    this.revokePhotoUrls();
    this.stopPoll();
    this.$emit('status-pill', null);
  },
  methods: {
    ankiLayoutName() {
      if (!this.showAnkiProgress) return '';
      if (this.ankiFlowPhase === 'plus_required' || this.ankiFlowPhase === 'too_large') {
        return 'anki-plus-limit';
      }
      return 'anki-progress';
    },
    trimInstructions: trimGenerationInstructions,
    setBusy(value) {
      this.busy = value;
      this.$emit('busy', value || this.ankiPhaseBusy);
    },
    openCompletedAnkiDeck() {
      if (!this.ankiCompletedDeck && !this.resultDeckId) return;
      this.$emit('done', this.ankiCompletedDeck || { id: this.resultDeckId });
    },
    retryAnkiImport() {
      this.stopPoll();
      this.ankiFlowPhase = '';
      this.ankiFailedStep = '';
      this.ankiFileName = '';
      this.ankiFileSize = 0;
      this.ankiUploadSpeedBps = 0;
      this.ankiUploadEtaSeconds = 0;
      this.ankiInsertedCards = 0;
      this.ankiCompletedDeck = null;
      this.ankiPlusLimit = null;
      this.ankiHardLimit = null;
      this.ankiSpeedTracker.reset();
      this.file = null;
      this.name = '';
      this.formError = '';
      this.progress = 0;
      this.uploadLoaded = 0;
      this.uploadTotal = 0;
      this.jobId = '';
      this.resultDeckId = '';
    },
    recordAnkiHardLimitEvent(file, hardLimit) {
      void trackProductEvent('apkg_import_too_large_shown');
      const fileName = file?.name || this.ankiFileName || '';
      const fileSizeBytes = Number(file?.size) || Number(this.ankiFileSize) || 0;
      if (fileSizeBytes <= 0) return;
      const limitKind = hardLimit?.kind === 'cards' ? 'cards' : 'file_size';
      const cardCount = limitKind === 'cards' ? (hardLimit?.actualValue ?? null) : null;
      const maxBytes = limitKind === 'file_size' ? (hardLimit?.maxLimit || ankiMaxBytes(true)) : ankiMaxBytes(true);
      const maxCards = limitKind === 'cards' ? (hardLimit?.maxLimit || ankiMaxCards(true)) : ankiMaxCards(true);
      void computeApkgContentFingerprint(file).then((contentHash) => logApkgImportLimitEvent({
        fileName,
        fileSizeBytes,
        contentHash,
        limitKind,
        cardCount,
        maxBytes,
        maxCards,
      }));
    },
    ankiHardSizeErrorMessage(serverMessage = '') {
      const cleanServer = String(serverMessage || '').trim();
      if (cleanServer && /\d+\s*(?:GB|MB)/i.test(cleanServer)) return cleanServer;
      const capLabel = formatAnkiLimit(true);
      if (!capLabel) return this.$t('decks.magicFileTooLarge');
      return `${this.$t('decks.magicFileTooLarge')} (${this.$t('decks.ankiPlusUpTo', { limit: capLabel })})`;
    },
    messageFor(error) {
      if (this.source === 'anki') {
        const code = String(error?.code || '').trim();
        const serverMessage = String(error?.message || '').trim();
        if (code === 'file_too_large') {
          return this.ankiHardSizeErrorMessage(serverMessage);
        }
        if (
          serverMessage
          && ['anki_too_many', 'anki_too_large', 'anki_too_many_media', 'anki_media_too_many'].includes(code)
        ) {
          return serverMessage;
        }
      }
      const key = ERROR_KEYS[error?.code];
      return key ? this.$t(key) : (error?.message || this.$t('decks.magicProgressFailed'));
    },
    pickFile() {
      this.$refs.fileInput?.click();
    },
    onDragEnter() {
      if (this.busy || this.polling || this.starting || this.pdfBusy) return;
      this.dragDepth += 1;
      this.dragOver = true;
    },
    onDragOver() {
      if (this.busy || this.polling || this.starting || this.pdfBusy) return;
      this.dragOver = true;
    },
    onDragLeave() {
      this.dragDepth = Math.max(0, this.dragDepth - 1);
      if (this.dragDepth === 0) this.dragOver = false;
    },
    onDrop(event) {
      this.dragDepth = 0;
      this.dragOver = false;
      if (this.busy || this.polling) return;
      this.acceptFile(event.dataTransfer?.files?.[0]);
    },
    onPhotoDrop(event) {
      this.dragDepth = 0;
      this.dragOver = false;
      if (this.busy) return;
      this.addPhotos(event.dataTransfer?.files);
    },
    onPhotos(event) {
      const files = event.target?.files;
      event.target.value = '';
      this.addPhotos(files);
    },
    addPhotos(fileList) {
      if (this.busy) return;
      const incoming = [...(fileList || [])];
      if (!incoming.length) return;
      const next = this.photos.slice();
      for (const file of incoming) {
        if (!fileMatchesSource('photo', file.name)) {
          this.formError = this.$t('decks.magicFileType');
          continue;
        }
        if (fileTooLarge('photo', file.size)) {
          this.formError = this.$t('decks.magicFileTooLarge');
          continue;
        }
        next.push({ file, url: URL.createObjectURL(file) });
      }
      if (next.length > MAX_NOTE_PHOTOS) {
        for (const photo of next.slice(MAX_NOTE_PHOTOS)) URL.revokeObjectURL(photo.url);
        this.photos = next.slice(0, MAX_NOTE_PHOTOS);
        this.formError = this.$t('decks.photoTooMany');
        return;
      }
      this.photos = next;
      if (incoming.every((file) => fileMatchesSource('photo', file.name))) this.formError = '';
    },
    removePhoto(index) {
      const photo = this.photos[index];
      if (photo?.url) URL.revokeObjectURL(photo.url);
      this.photos = this.photos.filter((_, item) => item !== index);
    },
    revokePhotoUrls() {
      for (const photo of this.photos) {
        if (photo?.url) URL.revokeObjectURL(photo.url);
      }
    },
    onFile(event) {
      const next = event.target?.files?.[0];
      event.target.value = '';
      this.acceptFile(next);
    },
    async acceptFile(next) {
      if (!next || this.busy || this.polling || this.starting || this.pdfBusy) return;
      if (!fileMatchesSource(this.source, next.name)) {
        this.formError = this.$t('decks.magicFileType');
        this.file = null;
        return;
      }
      if (this.source === 'anki') {
        await refreshAnkiImportLimits();
        this.ankiLimitsVersion += 1;
        const sizeCode = ankiSizeErrorCode(next.size, this.isPremium);
        if (sizeCode === 'anki_file_too_large_free') {
          this.ankiFileName = next.name;
          this.ankiFileSize = next.size;
          this.uploadTotal = next.size;
          this.ankiFailedStep = '';
          this.ankiPlusLimit = resolveAnkiPlusLimit({ code: sizeCode, fileSizeBytes: next.size });
          this.ankiFlowPhase = 'plus_required';
          this.formError = '';
          this.file = null;
          return;
        }
        if (sizeCode) {
          const hardLimit = resolveAnkiHardLimit({ code: sizeCode, fileSizeBytes: next.size });
          this.ankiFileName = next.name;
          this.ankiFileSize = next.size;
          this.uploadTotal = next.size;
          this.ankiFailedStep = '';
          this.ankiPlusLimit = null;
          this.ankiHardLimit = hardLimit;
          this.ankiFlowPhase = 'too_large';
          this.formError = '';
          this.file = null;
          this.recordAnkiHardLimitEvent(next, hardLimit);
          return;
        }
      } else if (fileTooLarge(this.source, next.size, { isPremium: this.isPremium })) {
        this.formError = this.$t('decks.magicFileTooLarge');
        this.file = null;
        return;
      }
      this.file = next;
      this.formError = '';
      this.name = next.name.replace(/\.[^.]+$/, '').slice(0, 120);
      if (usesPdfPagePicker(this.source)) {
        this.openSelectedPdf();
        return;
      }
      if (usesAnkiImportReview(this.source)) {
        return;
      }
      this.starting = true;
      this.submit();
    },
    revokePdfThumbnails() {
      for (const page of this.pdfPages) {
        if (String(page.thumbnail || '').startsWith('blob:')) URL.revokeObjectURL(page.thumbnail);
      }
    },
    async openSelectedPdf() {
      const token = this.pdfRenderToken + 1;
      this.pdfRenderToken = token;
      this.revokePdfThumbnails();
      this.pdfPages = [];
      this.pdfPageSelection = [];
      this.formError = '';
      this.pdfPhase = 'opening';
      try {
        await loadPdfPreviews(this.file, {
          isCancelled: () => token !== this.pdfRenderToken,
          onOpen: ({ pageCount }) => {
            if (token !== this.pdfRenderToken) return;
            this.pdfPages = Array.from({ length: pageCount }, (_, index) => ({
              number: index + 1,
              thumbnail: '',
            }));
            this.pdfPhase = 'pages';
            void trackProductEvent('pdf_generation_document_selected');
          },
          onThumbnails: (batch) => {
            if (token !== this.pdfRenderToken) {
              for (const page of batch) {
                if (String(page.thumbnail || '').startsWith('blob:')) URL.revokeObjectURL(page.thumbnail);
              }
              return;
            }
            const next = this.pdfPages.slice();
            for (const page of batch) {
              const index = page.number - 1;
              if (next[index]) next[index] = { ...next[index], thumbnail: page.thumbnail };
            }
            this.pdfPages = next;
          },
        });
        if (token !== this.pdfRenderToken) return;
        if (this.pdfPhase === 'opening') this.pdfPhase = 'pages';
      } catch (error) {
        if (token !== this.pdfRenderToken) return;
        this.revokePdfThumbnails();
        this.pdfPages = [];
        this.pdfPageSelection = [];
        this.file = null;
        this.pdfPhase = '';
        this.formError = this.messageFor(error);
      }
    },
    togglePdfPage(number) {
      if (this.pdfPageSelection.includes(number)) {
        this.pdfPageSelection = this.pdfPageSelection.filter((page) => page !== number);
      } else {
        this.pdfPageSelection = [...this.pdfPageSelection, number];
      }
    },
    toggleAllPdfPages() {
      if (this.pdfPageSelection.length === this.pdfPages.length) {
        this.pdfPageSelection = [];
        return;
      }
      this.pdfPageSelection = this.pdfPages.map((page) => page.number);
    },
    async submitPdf() {
      const code = validatePdfPageSelection(this.pdfPageSelection, this.pdfPages.length);
      if (code) {
        this.formError = this.messageFor({ code });
        return;
      }
      this.formError = '';
      this.pdfPhase = 'uploading';
      await this.submit();
    },
    localError() {
      if (this.source === 'aiPrompt') return validatePrompt(this.text);
      if (this.source === 'paste') return validateNotes(this.text);
      if (this.source === 'youtube') return validateYouTubeUrl(this.text);
      if (!this.file) return 'file_required';
      if (usesPdfPagePicker(this.source)) {
        return validatePdfPageSelection(this.pdfPageSelection, this.pdfPages.length);
      }
      return '';
    },
    submitInBackground(start) {
      if (!submitAdditionalGeneration(this.deckId, start, (error) => this.messageFor(error))) return false;
      this.$emit('submitted');
      return true;
    },
    async prepareOfficeFile(payload) {
      const controller = new AbortController();
      this.officeController = controller;
      const owner = getCurrentUser()?.supabaseUid;
      this.officeCurrent = 0;
      this.officeTotal = 0;
      this.officePhase = 'opening';
      this.setBusy(true);
      // Let the preparation screen paint before loading the parser or opening XML.
      await this.$nextTick();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      try {
        const extract = this.source === 'word'
          ? (await import('../study/wordImport')).extractWord
          : (await import('../study/powerpointImport')).extractPowerPoint;
        const result = await extract(payload.file, {
          signal: controller.signal,
          onProgress: (current, total) => {
            this.officePhase = 'reading';
            this.officeCurrent = current;
            this.officeTotal = total;
          },
        });
        controller.signal.throwIfAborted();
        // Account changes must not send a previous account's selected source.
        if (owner !== getCurrentUser()?.supabaseUid) throw new DOMException('Import cancelled', 'AbortError');
        const prepared = preparedOfficeSubmission(payload, result.text, sharedGenerationEnabled);
        this.officePhase = 'starting';
        return prepared;
      } catch (error) {
        if (error.name === 'AbortError' || ['file_type', 'file_too_large', 'pptx_empty', 'pptx_too_short', 'pptx_too_long', 'docx_empty', 'docx_too_short', 'docx_too_long'].includes(error.code)) throw error;
        throw Object.assign(new Error(this.$t(this.source === 'word' ? 'decks.wordInvalid' : 'decks.pptInvalid')), { code: this.source === 'word' ? 'docx_invalid' : 'pptx_invalid' });
      }
    },
    async submitPhotos() {
      if (this.busy || this.photos.length === 0) {
        this.formError = this.$t('decks.photoNone');
        return;
      }
      this.formError = '';
      if (this.backgroundExistingDeck && this.deckId) {
        const photos = this.photos.map((photo) => photo.file);
        const locale = getLocale() || 'en';
        const payload = { source: sharedGenerationEnabled ? 'photo' : 'paste',
          deckId: this.deckId, targetSubdeckId: this.targetSubdeckId, name: '', topic: '' };
        const noText = this.$t('decks.photoNoText');
        this.submitInBackground(async (isCurrent) => {
          const text = await extractNotePhotoText(photos, { locale });
          if (!isCurrent()) return null;
          if (text.trim().length < 40) throw new Error(noText);
          return startMagicImport({ ...payload, text });
        });
        return;
      }
      this.photoReading = true;
      this.setBusy(true);
      try {
        const text = await extractNotePhotoText(this.photos.map((photo) => photo.file), {
          locale: getLocale() || 'en',
        });
        if (text.trim().length < 40) {
          this.formError = this.$t('decks.photoNoText');
          return;
        }
        const started = await startMagicImport({
          source: sharedGenerationEnabled ? 'photo' : 'paste',
          deckId: this.deckId,
          targetSubdeckId: this.targetSubdeckId,
          name: '',
          topic: '',
          text,
        });
        this.resultDeckId = started.deckId;
        this.jobId = started.jobId;
        if (started.deck) this.$emit('queued', started.deck);
        const view = importJobView(started);
        if (view.finished || !started.jobId) {
          const deck = started.deck || await fetchDeck(started.deckId).catch(() => ({ id: started.deckId }));
          this.$emit('done', deck);
          return;
        }
        if (started.pipeline === 'shared') {
          this.$emit('background', { jobId: started.jobId, deckId: started.deckId, status: started.status || 'queued', pipeline: 'shared' });
          return;
        }
        this.polling = true;
        this.progress = 0;
        this.timer = window.setInterval(() => this.poll(), POLL_INTERVAL_MS);
        this.poll();
      } catch (error) {
        this.formError = this.messageFor(error);
        if (error?.deckId) this.$emit('queued', { id: error.deckId });
      } finally {
        this.photoReading = false;
        this.setBusy(false);
      }
    },
    async submit() {
      if (this.source === 'photo') {
        await this.submitPhotos();
        return;
      }
      if (this.busy || this.polling) return;
      const code = this.localError();
      if (code) {
        this.starting = false;
        this.formError = this.messageFor({ code });
        if (this.pdfPhase === 'uploading') this.pdfPhase = 'pages';
        return;
      }
      this.formError = '';
      const isAnki = this.source === 'anki';
      if (isAnki) {
        this.ankiSpeedTracker.reset();
        this.ankiFileName = this.file?.name || '';
        this.ankiFileSize = this.file?.size || 0;
        this.ankiUploadSpeedBps = 0;
        this.ankiUploadEtaSeconds = 0;
        this.ankiInsertedCards = 0;
        this.ankiFailedStep = '';
        this.ankiCompletedDeck = null;
        this.ankiPlusLimit = null;
        this.ankiHardLimit = null;
        this.uploadLoaded = 0;
        this.uploadTotal = this.file?.size || 0;
        this.progress = 0;
        this.ankiFlowPhase = 'uploading';
      }
      let payload = {
        source: this.source,
        deckId: this.deckId,
        targetSubdeckId: this.targetSubdeckId,
        name: this.source === 'aiPrompt' ? '' : this.name,
        topic: this.source === 'aiPrompt' ? '' : this.topicId,
        text: this.text,
        file: this.file,
        pages: usesPdfPagePicker(this.source) ? sortedPdfPages(this.pdfPageSelection) : null,
        generationInstructions: this.generationInstructions,
        isPremium: this.isPremium,
        keepStudyProgress: this.keepStudyProgress,
        onUploadProgress: ({ loaded, total, done }) => {
          this.uploadLoaded = loaded;
          this.uploadTotal = total;
          if (isAnki) {
            const metrics = this.ankiSpeedTracker.update(loaded, total);
            this.ankiUploadSpeedBps = metrics.bytesPerSecond;
            this.ankiUploadEtaSeconds = metrics.etaSeconds;
            if (done && this.ankiFlowPhase === 'uploading') {
              this.ankiFlowPhase = 'unpacking';
            }
          }
        },
      };
      if (this.isOfficeSource) {
        try {
          payload = await this.prepareOfficeFile(payload);
        } catch (error) {
          this.officePhase = '';
          this.starting = false;
          this.setBusy(false);
          if (error.name !== 'AbortError') this.formError = this.messageFor(error);
          return;
        }
      }
      const start = async () => {
        if (payload.source !== 'pdf') return startMagicImport(payload);
        const owner = getCurrentUser()?.supabaseUid;
        void trackProductEvent('pdf_generation_started');
        const result = await startMagicImport(payload);
        if (owner && owner === getCurrentUser()?.supabaseUid) observePdfStart(result);
        return result;
      };
      if (this.backgroundExistingDeck && this.deckId) {
        if (!this.submitInBackground(start) && this.pdfPhase === 'uploading') this.pdfPhase = 'pages';
        if (this.isOfficeSource) {
          this.officePhase = '';
          this.starting = false;
          this.setBusy(false);
        }
        return;
      }
      this.setBusy(true);
      try {
        const started = await start();
        this.resultDeckId = started.deckId;
        this.jobId = started.jobId;
        if (started.deck) this.$emit('queued', started.deck);
        const view = importJobView(started);
        if (view.finished || !started.jobId) {
          const deck = started.deck || await fetchDeck(started.deckId).catch(() => ({ id: started.deckId }));
          if (isAnki) {
            this.ankiCompletedDeck = deck;
            this.ankiInsertedCards = Number(deck?.cardCount) || Number(started.insertedCards) || 0;
            this.ankiFlowPhase = 'done';
            return;
          }
          this.$emit('done', deck);
          return;
        }
        if ((sharedGenerationEnabled && this.source !== 'anki' && started.jobId) || (this.isOfficeSource && started.jobId && !this.deckId) || backgroundsPromptDeck({
          source: this.source,
          deckId: this.deckId,
          jobId: started.jobId,
          status: started.status,
        })) {
          this.$emit('background', {
            jobId: started.jobId,
            deckId: started.deckId,
            status: started.status || 'queued',
            pipeline: started.pipeline || 'legacy',
          });
          return;
        }
        if (isAnki) {
          this.ankiFlowPhase = view.progress > 0 ? 'importing' : 'unpacking';
        }
        this.polling = true;
        this.progress = view.progress || 0;
        this.timer = window.setInterval(() => this.poll(), POLL_INTERVAL_MS);
        this.poll();
      } catch (error) {
        const plusLimit = isAnki
          ? resolveAnkiPlusLimit({
            code: error?.code,
            message: error?.message,
            fileSizeBytes: this.ankiFileSize || this.file?.size || 0,
            maxBytes: error?.maxBytes,
          })
          : null;
        const hardLimit = isAnki && !plusLimit
          ? resolveAnkiHardLimit({
            code: error?.code,
            message: error?.message,
            fileSizeBytes: this.ankiFileSize || this.file?.size || 0,
            maxBytes: error?.maxBytes,
          })
          : null;
        if (isAnki && plusLimit) {
          this.formError = '';
          this.ankiFailedStep = '';
          this.ankiPlusLimit = plusLimit;
          this.ankiHardLimit = null;
          this.ankiFlowPhase = 'plus_required';
        } else if (isAnki && hardLimit) {
          this.formError = '';
          this.ankiFailedStep = '';
          this.ankiPlusLimit = null;
          this.ankiHardLimit = hardLimit;
          this.ankiFlowPhase = 'too_large';
          this.recordAnkiHardLimitEvent(this.file, hardLimit);
        } else {
          this.formError = this.messageFor(error);
          if (isAnki) {
            this.ankiFailedStep = this.ankiFlowPhase === 'uploading' ? 'upload' : 'import';
            this.ankiFlowPhase = 'error';
          }
        }
        if (error?.deckId) this.$emit('queued', { id: error.deckId });
      } finally {
        this.officePhase = '';
        this.starting = false;
        if (!isAnki) {
          this.uploadLoaded = 0;
          this.uploadTotal = 0;
        }
        this.setBusy(false);
        if (this.pdfPhase === 'uploading') {
          this.pdfPhase = this.formError ? 'pages' : 'progress';
        }
      }
    },
    stopPoll() {
      if (this.timer) window.clearInterval(this.timer);
      this.timer = 0;
      this.polling = false;
    },
    async poll() {
      if (!this.jobId) return;
      try {
        const job = await fetchMagicImportJob(this.jobId);
        observePdfProgress(this.jobId, job);
        const view = importJobView(job);
        this.progress = view.progress;
        if (this.source === 'anki') {
          if (Number(job?.insertedCards) > 0) {
            this.ankiInsertedCards = Number(job.insertedCards);
          }
          if (view.progress > 0 && this.ankiFlowPhase === 'unpacking') {
            this.ankiFlowPhase = 'importing';
          }
        }
        if (!view.finished && !view.failed) return;
        this.stopPoll();
        if (view.failed) {
          if (this.source === 'anki' && this.resultDeckId) {
            removeCachedDeck(this.resultDeckId);
            this.$emit('queued', null);
          }
          const plusLimit = this.source === 'anki'
            ? resolveAnkiPlusLimit({
              code: job?.errorCode,
              message: job?.errorMessage,
              fileSizeBytes: this.ankiFileSize || this.file?.size || 0,
            })
            : null;
          const hardLimit = this.source === 'anki' && !plusLimit
            ? resolveAnkiHardLimit({
              code: job?.errorCode,
              message: job?.errorMessage,
              fileSizeBytes: this.ankiFileSize || this.file?.size || 0,
            })
            : null;
          if (this.source === 'anki' && plusLimit) {
            this.formError = '';
            this.ankiFailedStep = '';
            this.ankiPlusLimit = plusLimit;
            this.ankiHardLimit = null;
            this.ankiFlowPhase = 'plus_required';
            return;
          }
          if (this.source === 'anki' && hardLimit) {
            this.formError = '';
            this.ankiFailedStep = '';
            this.ankiPlusLimit = null;
            this.ankiHardLimit = hardLimit;
            this.ankiFlowPhase = 'too_large';
            this.recordAnkiHardLimitEvent(this.file, hardLimit);
            return;
          }
          this.formError = this.messageFor({ code: job?.errorCode, message: job?.errorMessage });
          if (this.source === 'anki') {
            this.ankiFailedStep = 'import';
            this.ankiFlowPhase = 'error';
          }
          return;
        }
        const deck = await fetchDeck(this.resultDeckId).catch(() => ({ id: this.resultDeckId }));
        if (this.source === 'anki') {
          this.$emit('queued', deck);
          this.ankiCompletedDeck = deck;
          this.ankiInsertedCards = Number(deck?.cardCount) || Number(job?.insertedCards) || this.ankiInsertedCards || 0;
          this.ankiFlowPhase = 'done';
          return;
        }
        this.$emit('done', deck);
      } catch (error) {
        this.stopPoll();
        this.formError = error.message || this.$t('decks.magicProgressFailed');
        if (this.source === 'anki') {
          this.ankiFailedStep = 'import';
          this.ankiFlowPhase = 'error';
        }
      }
    },
  },
};
</script>

<style scoped>
.magic-form { display: flex; flex-direction: column; gap: 14px; flex: 1 1 auto; }
.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--title);
}
.page-title.left, .page-body.left { text-align: left; }
.page-body { margin: 0; color: var(--text-secondary); line-height: 1.45; }
.field, .record { display: flex; flex-direction: column; gap: 8px; }
.notes-field textarea { min-height: 250px; }
.field span, .topic-label { color: var(--text-secondary); font-size: 0.92rem; }
.topic-label { margin: 4px 0 0; }
input, textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--card-list-border, var(--empty-bar));
  border-radius: 16px;
  background: var(--inset-bg);
  color: var(--title);
  font: inherit;
  padding: 12px 14px;
}
textarea { resize: vertical; }
.file-input { display: none; }
.dropzone {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  padding: 18px;
  border: 1px dashed var(--card-list-border, var(--empty-bar));
  border-radius: 18px;
  background: var(--inset-bg);
  color: var(--title);
  font: inherit;
  cursor: pointer;
}
.file-drop {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 36px 24px;
  border-radius: 24px;
  background: var(--card-bg);
  text-align: center;
  border: 1.5px dashed var(--empty-bar);
  transition: background 0.15s ease, border-color 0.15s ease;
}
.file-drop.targeted {
  background: color-mix(in srgb, var(--blue-button) 8%, transparent);
  border-color: var(--blue-button);
  border-width: 2px;
}
.file-drop.busy { opacity: 0.7; }
.file-glyph {
  width: 48px;
  height: 48px;
  margin-bottom: 6px;
  fill: none;
  stroke: var(--text-secondary);
  stroke-width: 1.25;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.file-drop.targeted .file-glyph { stroke: var(--blue-button); }
.drag-title {
  margin: 0;
  color: var(--title);
  font-size: 1rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.drop-hint { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }
.select-files {
  margin-top: 10px;
  border: 1px solid var(--empty-bar);
  border-radius: 999px;
  background: var(--card-bg);
  color: var(--title);
  font: inherit;
  font-weight: 650;
  padding: 12px 28px;
  cursor: pointer;
}
.select-files:disabled { opacity: 0.55; cursor: default; }
.form-error { color: var(--error); margin: 0; }
.primary-btn {
  border: 0;
  border-radius: 16px;
  padding: 14px 18px;
  background: var(--title);
  color: var(--card-bg);
  font: inherit;
  font-weight: 650;
  cursor: pointer;
}
.primary-btn:disabled, .dropzone:disabled { opacity: 0.55; cursor: default; }
.import-wait {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 16px 40px;
  text-align: center;
  color: var(--text-secondary);
}
.import-wait p { margin: 0; }
.wait-title {
  color: var(--title);
  font-size: 1.15rem;
  font-weight: 700;
}
.pdf-wait {
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: var(--text-secondary);
}
.pdf-wait p { margin: 0; }
.pdf-spin {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 3px solid color-mix(in srgb, var(--blue-button) 25%, transparent);
  border-top-color: var(--blue-button);
  animation: pdf-spin 0.8s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .pdf-spin { animation: none; }
}
@keyframes pdf-spin { to { transform: rotate(360deg); } }
.photo-strip {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
  max-width: 100%;
}
.photo-strip li {
  position: relative;
  width: 72px;
  height: 72px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--inset-bg);
}
.photo-strip img { width: 100%; height: 100%; object-fit: cover; }
.photo-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.72);
  color: white;
  font: inherit;
  line-height: 1;
  cursor: pointer;
}
.photo-remove:disabled { opacity: 0.45; cursor: default; }
</style>
