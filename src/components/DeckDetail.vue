<template>
  <div class="detail-page" :class="{ selecting: selectionMode }">
      <SharedGenerationStatus :deck-id="$route.params.deckId" :inline-job-id="inlineGenerationJob?.jobId" @committed="onGenerationCommitted" />
      <div v-if="deckGeneration" class="detail generation-hold">
        <div class="topbar">
          <router-link :to="listTo" class="back glass-action">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ $t('decks.title') }}
          </router-link>
          <div class="tools">
            <button
              v-if="deck?.canManage"
              type="button"
              class="tool glass-action glass-action--icon"
              :aria-label="$t('deck.settings')"
              @click="openSettings"
            >
              <StudyMenuIcon name="settings" />
            </button>
          </div>
        </div>
        <div class="generation-copy" role="status" aria-live="polite">
          <span v-if="deckGeneration.status !== 'failed'" class="generation-spin" aria-hidden="true"></span>
          <h1>{{ generationTitle }}</h1>
          <p v-if="deckGeneration.status !== 'failed'">{{ $t('decks.generatingBody') }}</p>
          <template v-else>
            <p class="error">{{ deckGeneration.errorMessage || $t('decks.magicProgressFailed') }}</p>
            <button type="button" class="mopiq-btn" @click="openGeneratedDeck">
              {{ $t('decks.generatingOpenDeck') }}
            </button>
          </template>
        </div>
      </div>
      <p v-else-if="error" class="error">{{ error }}</p>
      <div v-else class="detail" :aria-busy="pending">
        <div class="topbar">
          <router-link :to="listTo" class="back glass-action">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ $t('decks.title') }}
          </router-link>
          <div class="tools">
            <button
              v-if="deck?.canManage"
              type="button"
              class="tool glass-action glass-action--icon"
              :aria-label="$t('deck.settings')"
              @click="openSettings"
            >
              <StudyMenuIcon name="settings" />
            </button>
            <button
              v-if="deck?.canEdit"
              type="button"
              class="tool add glass-action"
              @click="openAddCard"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
              </svg>
              <span class="add-label">{{ $t('deck.addCards') }}</span>
            </button>
          </div>
        </div>
        <div class="hero">
          <template v-if="deck">
            <h1>{{ deck.name }}</h1>
          </template>
          <SkeletonBlock v-else class="title-line" w="min(340px, 80%)" h="1.5rem" radius="8px" />
          <p class="sub">
            <SkeletonBlock v-if="subPending" w="min(200px, 60%)" h="1rem" radius="6px" />
            <template v-else-if="seenCount !== null">{{ $t('deck.studiedOf', { seen: seenCount, total: deck.cardCount }) }}</template>
            <template v-else>{{ $t('decks.cards', { count: deck.cardCount }) }}</template>
          </p>
        </div>

        <AdditionalGenerationBanner
          v-if="inlineGenerationJob || additionalGeneration"
          :progress="inlineGenerationJob?.progress"
          :error="additionalGeneration?.error || (inlineGenerationJob?.status === 'failed' ? inlineGenerationJob.errorMessage || $t('decks.magicProgressFailed') : '')"
        />

        <DeckStats
          :list-stats="listStats"
          :studied-today="studiedToday"
          :time="time"
          :histogram="histogram"
          :stats-pending="statsPending"
          :grade-pending="gradePending"
          :grade-available="gradeAvailable"
          :grade-syncing="gradeSyncing"
          @retry-grade="retryGradeSync"
          :time-pending="timePending"
        >
          <template #study>
            <div v-if="!deck" class="study-wrap">
              <SkeletonBlock w="100%" h="64px" radius="20px" />
            </div>
            <div v-else-if="deck.canStudy" class="study-wrap">
              <button
                type="button"
                class="mopiq-btn study-btn"
                :disabled="startingStudy"
                @click="openStudySheet"
              >
                {{ $t('deck.study') }}
              </button>
            </div>
            <p v-else class="apple-study-notice">{{ $t('deck.appOnlyBody') }}</p>
          </template>
        </DeckStats>

        <button
          v-if="deck?.canStudy && activeFolder"
          type="button"
          class="folder-back"
          @click="leaveFolder"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          {{ folderBackLabel }}
        </button>
        <DeckFolders
          v-if="showFolders"
          :key="deck.id"
          :folders="deckFolders"
          :parent="folderParent"
          :counts="subdeckCounts"
          :decks="deck.decks"
          :deck-name="deck.name"
          :can-open="deck.canStudy"
          :can-edit="Boolean(deck.canEdit)"
          :can-add="canAddFolder"
          :busy="foldersBusy"
          @open="openFolder"
          @add="createFolder"
          @rename="renameListedFolder"
          @remove="removeFolder"
        />

        <section v-if="cardsVisible" class="cards">
          <div class="browse-sticky">
            <div class="cards-head">
              <h2>{{ cardsHeading }}</h2>
              <div class="cards-head-actions">
              <button
                v-if="checkboxMode"
                type="button"
                class="browse-cancel"
                @click="exitCheckboxMode"
              >
                {{ $t('common.cancel') }}
              </button>
              <div
                v-if="deck?.canEdit"
                class="mode-tabs"
                role="tablist"
                :aria-label="$t('deck.inspectorMode')"
              >
                <button
                  type="button"
                  role="tab"
                  :aria-selected="inspectorMode === 'view'"
                  :class="{ on: inspectorMode === 'view' }"
                  @click="setInspectorMode('view')"
                >
                  {{ $t('deck.inspectorView') }}
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="inspectorMode === 'edit'"
                  :class="{ on: inspectorMode === 'edit' }"
                  @click="setInspectorMode('edit')"
                >
                  {{ $t('deck.inspectorEdit') }}
                </button>
              </div>
              </div>
            </div>
            <div class="browse-bar" :class="{ locked: checkboxMode }">
              <label class="ios-search browse-search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" stroke-width="2"/>
                  <path d="M16 16l4.2 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <input
                  v-model="searchText"
                  type="search"
                  :disabled="checkboxMode"
                  :placeholder="$t('deck.searchCards')"
                  autocomplete="off"
                  autocapitalize="none"
                  spellcheck="false"
                >
                <button
                  v-if="searchText"
                  type="button"
                  class="search-clear"
                  :disabled="checkboxMode"
                  :aria-label="$t('common.clear')"
                  @click="searchText = ''"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
                  </svg>
                </button>
              </label>
              <button
                type="button"
                class="browse-filters"
                :class="{ active: hasActiveFilters }"
                :disabled="checkboxMode"
                :aria-pressed="hasActiveFilters"
                :aria-expanded="filtersOpen"
                aria-haspopup="dialog"
                @click="filtersOpen = true"
              >
                <StudyMenuIcon name="sliders" />
                <span>{{ $t('deck.filters') }}</span>
              </button>
              <button
                v-if="canAnalyzeDuplicates"
                type="button"
                class="browse-duplicates"
                :class="{ active: duplicatesMode }"
                :disabled="checkboxMode || duplicatesCheckingTier"
                data-testid="browse-duplicates-desktop"
                @click="onDuplicatesButtonClick"
              >
                <TablerIcon name="sparkles" />
                <span>{{ duplicatesMode ? $t('duplicates.exit') : $t('duplicates.button') }}</span>
              </button>
            </div>
          </div>
          <template v-if="duplicatesMode">
            <DuplicateScanLoader
              v-if="duplicatesLoading"
              @back="exitDuplicatesMode"
            />
            <div v-else-if="duplicatesError" class="dup-state-card">
              <h3>{{ $t('duplicates.failedTitle') }}</h3>
              <p>{{ duplicatesError }}</p>
              <div class="dup-state-actions">
                <button type="button" class="mopiq-btn" @click="runDuplicateScan(true)">
                  {{ $t('duplicates.tryAgain') }}
                </button>
                <button type="button" class="mopiq-btn secondary" @click="exitDuplicatesMode">
                  {{ $t('duplicates.backToDeck') }}
                </button>
              </div>
            </div>
            <div v-else class="dup-mode-wrap">
              <div class="dup-summary-bar">
                <div>
                  <strong>
                    {{
                      duplicateGroups.length === 1
                        ? $t('duplicates.summaryOne')
                        : $t('duplicates.summaryMany', { count: duplicateGroups.length })
                    }}
                  </strong>
                  <span v-if="duplicateGroups.length > 0">
                    {{
                      $t('duplicates.summaryBreakdown', {
                        exact: duplicateExactCount,
                        similar: duplicateSimilarCount,
                      })
                    }}
                  </span>
                </div>
                <div class="dup-summary-actions">
                  <button
                    v-if="duplicateExactDeleteIds.length > 0"
                    type="button"
                    class="dup-link-btn"
                    data-testid="dup-clean-exact"
                    :disabled="duplicatesActionBusy"
                    @click="cleanAllExactDuplicates"
                  >
                    {{
                      duplicatesActiveBulkAction === 'exact'
                        ? $t('duplicates.cleaning')
                        : $t('duplicates.cleanExact', { count: duplicateExactCount })
                    }}
                  </button>
                  <button
                    v-if="duplicateSimilarCount > 0 && duplicateAllDeleteIds.length > 0"
                    type="button"
                    class="dup-link-btn dup-link-btn-danger"
                    data-testid="dup-clean-all"
                    :disabled="duplicatesActionBusy"
                    @click="cleanAllDuplicates"
                  >
                    {{
                      duplicatesActiveBulkAction === 'all'
                        ? $t('duplicates.cleaning')
                        : $t('duplicates.cleanAll', { count: duplicateGroups.length })
                    }}
                  </button>
                  <button
                    type="button"
                    class="dup-link-btn"
                    :disabled="duplicatesActionBusy"
                    @click="runDuplicateScan(true)"
                  >
                    {{ $t('duplicates.rescan') }}
                  </button>
                  <button
                    type="button"
                    class="dup-link-btn"
                    @click="exitDuplicatesMode"
                  >
                    {{ $t('duplicates.exit') }}
                  </button>
                </div>
              </div>

              <div v-if="duplicateGroups.length > 0" class="dup-filter-chips">
                <button
                  type="button"
                  class="dup-chip"
                  :class="{ on: duplicatesFilter === 'all' }"
                  @click="duplicatesFilter = 'all'"
                >
                  {{ $t('duplicates.filterAll', { count: duplicateGroups.length }) }}
                </button>
                <button
                  type="button"
                  class="dup-chip"
                  :class="{ on: duplicatesFilter === 'exact' }"
                  @click="duplicatesFilter = 'exact'"
                >
                  {{ $t('duplicates.filterExact', { count: duplicateExactCount }) }}
                </button>
                <button
                  type="button"
                  class="dup-chip"
                  :class="{ on: duplicatesFilter === 'similar' }"
                  @click="duplicatesFilter = 'similar'"
                >
                  {{ $t('duplicates.filterSimilar', { count: duplicateSimilarCount }) }}
                </button>
              </div>

              <div v-if="visibleDuplicateGroups.length === 0" class="dup-state-card" data-testid="dup-empty-clean">
                <h3>{{ $t('duplicates.cleanTitle') }}</h3>
                <p>{{ $t('duplicates.cleanBody') }}</p>
                <div v-if="duplicatesDismissedCount > 0" class="dup-dismissed-row">
                  <span>
                    {{
                      duplicatesDismissedCount === 1
                        ? $t('duplicates.dismissedNoticeOne')
                        : $t('duplicates.dismissedNoticeMany', { count: duplicatesDismissedCount })
                    }}
                  </span>
                  <button
                    type="button"
                    class="dup-link-btn"
                    :disabled="duplicatesActionBusy"
                    @click="restoreDismissedDuplicates"
                  >
                    {{ $t('duplicates.restoreDismissed') }}
                  </button>
                </div>
                <div class="dup-state-actions">
                  <button type="button" class="mopiq-btn" @click="exitDuplicatesMode">
                    {{ $t('duplicates.backToDeck') }}
                  </button>
                </div>
              </div>

              <div v-else class="card-rows">
                <button
                  v-for="group in visibleDuplicateGroups"
                  :key="group.id"
                  type="button"
                  class="card-row dup-group-row"
                  :class="{ selected: selectedDuplicateGroup?.id === group.id }"
                  @click="selectDuplicateGroup(group)"
                >
                  <div class="card-open">
                    <div class="card-tags">
                      <span class="dup-kind-tag" :class="group.kind">
                        {{ group.kind === 'exact' ? $t('duplicates.badgeExact') : $t('duplicates.badgeSimilar') }}
                        · {{ $t('duplicates.cardsInGroup', { count: group.cards.length }) }}
                      </span>
                    </div>
                    <div class="q">{{ group.cards[0]?.question }}</div>
                    <div class="card-rule" aria-hidden="true"></div>
                    <div class="a">{{ group.cards[0]?.answer }}</div>
                  </div>
                </button>
              </div>
            </div>
          </template>
          <div v-else-if="!cardsReady" class="card-rows">
            <div v-for="n in 4" :key="n" class="card-row skeleton-row">
              <SkeletonBlock w="88px" h="28px" radius="10px" />
              <SkeletonBlock class="q-line" w="min(320px, 72%)" h="1rem" radius="6px" />
              <div class="card-rule" aria-hidden="true"></div>
              <SkeletonBlock w="min(220px, 48%)" h="0.95rem" radius="6px" />
            </div>
          </div>
          <div v-else class="card-rows">
            <div
              v-for="row in cardRows"
              :key="row.card.id"
              class="card-row"
              :class="{
                selected: !checkboxMode && inspectedCard?.id === row.card.id,
                checked: checkboxMode && selectedIds[row.card.id],
                'has-menu': deck?.canEdit,
              }"
            >
              <button
                type="button"
                class="card-open"
                @click="onCardRowClick(row.card)"
              >
                <div v-if="row.hasTags" class="card-tags">
                  <span v-if="row.due" class="card-tag" :class="row.due.kind">
                    <svg v-if="row.due.kind === 'inDays'" class="tag-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
                      <path d="M8 3v4M16 3v4M3 10h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <svg v-else class="tag-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/>
                      <path d="M12 8v4.5l3 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    {{ row.dueLabel }}
                  </span>
                  <span v-if="row.recent" class="card-tag recent">{{ $t('deck.tagRecent') }}</span>
                </div>
                <div class="q">{{ preview(row.card.question || row.card.noteFields[0]) }}</div>
                <div class="card-rule" aria-hidden="true"></div>
                <div class="a">{{ preview(row.card.answer || row.card.noteFields[1]) }}</div>
                <div v-if="row.card.hasImage || row.card.hasAudio" class="card-media">
                  <svg
                    v-if="row.card.hasImage"
                    class="media-icon"
                    viewBox="0 0 24 24"
                    :aria-label="$t('deck.containsImage')"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="8.5" cy="10" r="1.4" fill="currentColor"/>
                    <path d="M7 16.5l4.2-4.2 2.6 2.6 2.1-2.1L21 16.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <svg
                    v-if="row.card.hasAudio"
                    class="media-icon"
                    viewBox="0 0 24 24"
                    :aria-label="$t('deck.containsAudio')"
                  >
                    <path d="M4 12v2a4 4 0 0 0 4 4h1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                    <path d="M15 15.5V8.8a1 1 0 0 1 1.5-.86l3.2 1.86" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M4 12a3.5 3.5 0 0 1 6.7-1.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                    <circle cx="8.2" cy="16.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/>
                    <circle cx="16.8" cy="15.8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/>
                  </svg>
                </div>
              </button>
              <button
                v-if="deck?.canEdit && checkboxMode"
                type="button"
                class="select-hit"
                :aria-pressed="selectedIds[row.card.id] ? 'true' : 'false'"
                :aria-label="$t('deck.select')"
                @click.stop="toggleCardSelected(row.card)"
              >
                <span class="select-box" :class="{ on: selectedIds[row.card.id] }">
                  <svg v-if="selectedIds[row.card.id]" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 12.5l4 4L18 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </span>
              </button>
              <CardRowMenu
                v-else-if="deck?.canEdit"
                :open="menuCardId === row.card.id"
                :disabled="actionBusy"
                @toggle="toggleCardMenu(row.card.id)"
                @close="menuCardId = null"
                @select="startCheckboxMode(row.card)"
                @edit="editListedCard(row.card)"
                @move="openFolderPicker(row.card)"
                @move-to-deck="openDeckPicker(row.card)"
                @copy="copyListedCard(row.card)"
                @reverse="openReverse(row.card)"
                @delete="openDelete(row.card)"
              />
            </div>
            <p v-if="visibleCards.length === 0 && !cardsLoading" class="empty">{{ $t(browseEmptyKey) }}</p>
          </div>
          <button
            v-if="!duplicatesMode && cards.length < cardTotal"
            type="button"
            class="show-more"
            :disabled="cardsLoading"
            @click="loadMoreCards"
          >
            {{ $t('deck.showMore') }}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div
            v-if="showMobileDuplicatesFab || showFilteredStudyButton"
            class="filtered-study-fab-wrap"
            :class="{
              'has-left-fab': showMobileDuplicatesFab,
              'mobile-only-fab-wrap': showMobileDuplicatesFab && !showFilteredStudyButton,
            }"
          >
            <button
              v-if="showMobileDuplicatesFab"
              type="button"
              class="filtered-study-fab duplicates-fab"
              data-testid="browse-duplicates-mobile"
              :disabled="duplicatesCheckingTier"
              @click="onDuplicatesButtonClick"
            >
              <TablerIcon name="sparkles" />
              <span>{{ $t('duplicates.button') }}</span>
            </button>
            <button
              v-if="showFilteredStudyButton"
              type="button"
              class="filtered-study-fab"
              data-testid="browse-filtered-study"
              :disabled="cardsLoading"
              @click="filteredStudyOpen = true"
            >
              <span>{{ filteredStudyButtonLabel }}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </section>
        <p v-if="deckPending" class="cta">
          <SkeletonBlock w="min(480px, 92%)" h="1rem" radius="6px" />
        </p>
        <p v-else-if="deck?.canStudy && !deck.canEdit" class="cta" v-html="ctaHtml"></p>
      </div>
    <StudyLimitSheet
      :open="limitOpen"
      :limit="freeLimit"
      action-key="common.ok"
      @dismiss="limitOpen = false"
    />
    <DeckSettings
      :open="settingsOpen && Boolean(deck?.canManage)"
      :embedded="settingsEmbedded"
      :deck="deck"
      @dismiss="settingsOpen = false"
      @saved="onSettingsSaved"
      @deleted="onDeckDeleted"
      @reset="onProgressReset"
    />
    <CardBrowseFilters
      :open="filtersOpen"
      :query="browseQuery"
      :folders="deckFolders"
      :counts="subdeckCounts"
      :folder-id="activeFolder?.id ?? null"
      :deck-name="deck?.name || ''"
      :preview="Boolean($route.meta.preview)"
      @folder-change="onBrowseFolderChange"
      @dismiss="filtersOpen = false"
      @update="onBrowseFiltersUpdate"
    />
    <DuplicateInspectorPane
      :open="duplicatesInspectorOpen"
      :embedded="duplicatesInspectorEmbedded"
      :group="selectedDuplicateGroup"
      :busy="duplicatesActionBusy"
      @dismiss="selectedDuplicateGroupId = null"
      @delete-cards="deleteDuplicateCardIds"
      @dismiss-group="dismissSelectedDuplicateGroup"
    />
    <CardViewer
      :open="viewerOpen"
      :embedded="viewerEmbedded"
      :can-expand="paneEmbedded && !viewerExpanded"
      :deck="deck"
      :title="viewerTitle"
      :card="inspectedCard"
      :cards="visibleCards"
      :total="viewerPositionTotal"
      :has-more="viewerHasMore"
      :paging="viewerPaging"
      @dismiss="closeInspector"
      @step="showViewerOffset"
      @expand="viewerExpanded = true"
      @edit="editListedCard(inspectedCard)"
      @move="openFolderPicker(inspectedCard)"
      @move-to-deck="openDeckPicker(inspectedCard)"
      @delete="openDelete(inspectedCard)"
    />
    <CardEditor
      v-if="editorOpen"
      :open="editorOpen"
      :embedded="editorEmbedded"
      :deck="deck"
      :card="editorCard"
      :default-subdeck-id="activeFolder?.id || 0"
      :next-position="deck?.cardCount || 0"
      :additional-generation="additionalGeneration"
      @dismiss="closeEditor"
      @saved="onCardSaved"
      @magic-imported="onMagicImported"
    />
    <CustomStudySetup :open="customStudyOpen" :deck="deck" :counts="subdeckCounts" @dismiss="customStudyOpen = false" @start="startCustomStudy" />
    <FilteredStudySheet
      :open="filteredStudyOpen"
      :deck="deck"
      :query="effectiveBrowseQuery"
      :active-folder="activeFolder"
      :initial-count="filteredStudyCount"
      :preview="Boolean($route.meta.preview)"
      @dismiss="filteredStudyOpen = false"
      @start="startFilteredStudy"
    />
    <StudyModeSheet
      :open="studySheetOpen"
      :title="deck?.name || $t('deck.study')"
      :busy="startingStudy"
      :initial-focused-option="studySheetInitialFocus"
      @dismiss="studySheetOpen = false; studySheetInitialFocus = null"
      @study="onStudyChosen"
      @quiz="onQuizChosen"
      @custom="studySheetOpen = false; studySheetInitialFocus = null; customStudyOpen = true"
    />
    <QuizSetup
      :open="quizOpen"
      :deck="deck"
      @dismiss="quizOpen = false"
      @start="startQuiz"
    />
    <StudyPickerSheet
      :open="folderPickerOpen"
      :title="$t('study.moveToFolder')"
      :subtitle="actionFolderSubtitle"
      :from-path="actionFolderFromPath"
      :count-badge="actionFolderCountBadge"
      :items="actionFolderItems"
      :selected-id="folderSelectedId"
      :current-id="actionCurrentFolderId"
      :confirm-label="$t('study.moveCard')"
      :busy-label="actionMovingLabel"
      :busy="actionBusy"
      :error="actionError"
      :tree="true"
      :allow-create-folder="Boolean(deck?.canManage)"
      :create-busy="foldersBusy"
      @dismiss="folderPickerOpen = false"
      @select="folderSelectedId = $event.id"
      @confirm="confirmMoveToFolder"
      @create-folder="createFolderFromPicker"
    />
    <StudyPickerSheet
      :open="deckPickerOpen"
      :title="$t('study.moveToDeck')"
      :count-badge="actionFolderCountBadge"
      :empty-text="$t('study.noOtherDecks')"
      :items="actionDeckItems"
      :busy="actionBusy"
      :error="actionError"
      @dismiss="deckPickerOpen = false"
      @select="chooseTargetDeck"
    />
    <StudyPickerSheet
      :open="targetFolderOpen"
      :title="$t('study.moveToFolder')"
      :count-badge="actionFolderCountBadge"
      :items="targetFolders"
      :selected-id="targetFolderSelectedId"
      :confirm-label="$t('study.moveCard')"
      :busy-label="actionMovingLabel"
      :busy="actionBusy"
      :error="actionError"
      :tree="true"
      @dismiss="targetFolderOpen = false"
      @select="targetFolderSelectedId = $event.id"
      @confirm="confirmMoveToDeck"
    />
    <StudyConfirmSheet
      :open="reverseOpen"
      :title="reverseConfirmTitle"
      :message="reverseConfirmMessage"
      :confirm-label="$t('deck.reverseConfirm')"
      :danger="false"
      :busy="actionBusy"
      :error="actionError"
      @dismiss="reverseOpen = false"
      @confirm="confirmReverse"
    />
    <StudyConfirmSheet
      :open="deleteOpen"
      :title="$t('study.deleteTitle')"
      :message="deleteConfirmMessage"
      :confirm-label="$t('study.deleteCard')"
      :busy="actionBusy"
      :error="actionError"
      @dismiss="deleteOpen = false"
      @confirm="confirmDelete"
    />
    <Teleport to="body">
      <button
        v-if="selectionMoreOpen || selectionFlagsOpen"
        type="button"
        class="selection-backdrop"
        :aria-label="$t('common.close')"
        @click="selectionMoreOpen = false; selectionFlagsOpen = false"
      ></button>
      <div
        v-if="selectionMode"
        class="selection-root"
        :style="selectionBarStyle"
      >
        <div
          v-if="selectionFlagsOpen"
          class="selection-menu"
          role="menu"
          :aria-label="$t('study.cardFlags')"
        >
          <p v-if="selectionFlagsLoading" class="selection-status" role="status">{{ $t('common.loading') }}</p>
          <p v-if="selectionFlagsError" class="selection-status danger" role="alert">{{ selectionFlagsError }}</p>
          <button
            v-for="flag in selectionFlagsCatalog"
            :key="flag.flag_id"
            type="button"
            class="selection-item"
            role="menuitemcheckbox"
            :aria-checked="selectionFlagAriaChecked(flag.flag_id)"
            :disabled="selectionFlagsLoading || selectionFlagsBusy"
            @click="toggleSelectionFlag(flag)"
          >
            <span class="selection-flag-lead">
              <span v-if="flag.emoji" class="selection-flag-emoji" aria-hidden="true">{{ flag.emoji }}</span>
              <StudyMenuIcon v-else name="flag" :style="{ color: selectionFlagColor(flag.color) }" />
              <span>{{ flag.labelKey ? $t(flag.labelKey) : flag.name }}</span>
            </span>
            <StudyMenuIcon v-if="selectionFlagState(flag.flag_id) === 'all'" name="check" class="selection-flag-on" />
            <span v-else-if="selectionFlagState(flag.flag_id) === 'partial'" class="selection-flag-partial" aria-hidden="true">−</span>
          </button>
        </div>
        <div v-if="selectionMoreOpen" class="selection-menu" role="menu" :aria-label="$t('deck.selectionBar')">
          <button type="button" class="selection-item" role="menuitem" @click="runSelectionAction('move')">
            <span>{{ $t('deck.moveWithinDeck') }}</span>
            <StudyMenuIcon name="folder" />
          </button>
          <button type="button" class="selection-item" role="menuitem" @click="runSelectionAction('move-to-deck')">
            <span>{{ $t('study.moveToDeck') }}</span>
            <StudyMenuIcon name="inbox" />
          </button>
          <button type="button" class="selection-item" role="menuitem" @click="runSelectionAction('copy')">
            <span>{{ $t('deck.copyCard') }}</span>
            <StudyMenuIcon name="copy" />
          </button>
          <button type="button" class="selection-item" role="menuitem" @click="runSelectionAction('reverse')">
            <span>{{ $t('deck.reverseCard') }}</span>
            <StudyMenuIcon name="exchange" />
          </button>
        </div>
        <div class="selection-bar" role="toolbar" :aria-label="$t('deck.nSelected', { count: selectionCount })">
          <button
            type="button"
            class="bar-icon danger"
            :disabled="actionBusy"
            :aria-label="$t('study.deleteCard')"
            @click="openSelectionDelete"
          >
            <StudyMenuIcon name="trash" />
          </button>
          <button
            type="button"
            class="bar-text"
            :disabled="actionBusy || allLoadedSelected"
            @click="selectAllCards"
          >
            {{ $t('deck.selectAll') }}
          </button>
          <div class="selection-trailing">
            <button
              type="button"
              class="bar-icon"
              :disabled="actionBusy || !selectionCount"
              :aria-label="$t('study.cardFlags')"
              :aria-expanded="selectionFlagsOpen ? 'true' : 'false'"
              @click="toggleSelectionFlags"
            >
              <StudyMenuIcon name="flag" />
            </button>
            <button
              type="button"
              class="bar-icon"
              :disabled="actionBusy"
              :aria-label="$t('deck.cardMenu')"
              :aria-expanded="selectionMoreOpen ? 'true' : 'false'"
              @click="selectionFlagsOpen = false; selectionMoreOpen = !selectionMoreOpen"
            >
              <StudyMenuIcon name="ellipsis" />
            </button>
          </div>
        </div>
      </div>
    </Teleport>
    <div v-if="actionToast" class="action-toast" role="status">{{ actionToast }}</div>
  </div>
</template>

<script>
import { trackProductEvent } from '../analytics';
import { fetchCardsFlags, fetchPersonalFlags, saveCardsFlag } from '../api/personalFlags';
import { personalFlagColor } from '../study/personalFlags';
import SharedGenerationStatus from "./SharedGenerationStatus.vue";
import AdditionalGenerationBanner from "./AdditionalGenerationBanner.vue";
import { deckReviewSync } from '../study/reviewSync';
import { getCurrentUser } from '../auth/session';
import { submitReview } from '../api/mopiq';

import DeckStats from './DeckStats.vue';
import StudyLimitSheet from './StudyLimitSheet.vue';
import DeckSettings from './DeckSettings.vue';
import { defineAsyncComponent } from 'vue';
import CardBrowseFilters from './CardBrowseFilters.vue';
const CardEditor = defineAsyncComponent(() => import('./CardEditor.vue'));
import CardViewer from './CardViewer.vue';
import CustomStudySetup from './CustomStudySetup.vue';
import QuizSetup from './QuizSetup.vue';
import StudyModeSheet from './StudyModeSheet.vue';
import SkeletonBlock from './SkeletonBlock.vue';
import { APP_STORE_URL } from '../constants';
import { ankiDayString } from '../study/ankiDay';
import { cardPreviewText } from '../study/cardHtml';
import { FREE_CARD_DAILY_LIMIT, isDailyLimitReached } from '../study/freeStudyQuota';
import {
  copyDeckCard,
  deleteDeckCards,
  fetchAnswerHistogram,
  fetchCardsPage,
  fetchDeck,
  fetchDeckList,
  fetchDeckProgressCounts,
  fetchDeckTodayStats,
  fetchFreeStudyQuota,
  fetchStudyTimeSummary,
  fetchSubdeckCardCounts,
  fetchUserProfile,
  moveCardToAnotherDeck,
  moveCardsToSubdeck,
  prefetchMediaUrlsForFiles,
  reverseDeckCard,
  saveDeckFolders,
} from '../api/mopiq';
import { cacheDeck, cachedDeck, cachedDeckList, cachedDeckStats } from '../api/deckCache';
import { escapeHtml } from '../i18n';
import { deckGradeFromCounts } from '../study/deckStats';
import {
  browseDueTag,
  isRecentBrowseCard,
} from '../study/cardBrowseTags';
import {
  cardBrowsePageLimit,
  defaultCardBrowseQuery,
  filterPreviewBrowseCards,
  hasActiveCardBrowseFilters,
  isDefaultCardBrowseQuery,
  normalizeCardBrowseQuery,
} from '../study/cardBrowse';
import { canShowInspectorColumn } from '../study/splitInspector';
import { replacementAfterRemoval } from '../study/cardViewer';
import { cardEditableOnWeb, extractMediaFilenames, reversedCardFields } from '../study/cardFields';
import { containsClozeMarkup } from '../study/sanitizeCardHtml';
import {
  blocksDeckGeneration,
  dismissGenerationJob,
  generationForDeck,
  additionalGenerationForDeck,
  generationPhase,
  subscribeGenerationJobs,
} from '../study/generationJobs';
import {
  deleteFolder,
  findFolder,
  folderById,
  folderCanAddChild,
  folderCardCount,
  folderHasChildren,
  folderScopeIds,
  FolderEditError,
  isMultiRootFolders,
  parentOf,
  parseDeckFolders,
  completedFolders,
  renameFolder,
  rootFolder,
  rootFolderId,
  visibleFolders,
  addFolder,
} from '../study/deckFolders';
import CardRowMenu from './CardRowMenu.vue';
import DeckFolders from './DeckFolders.vue';
import StudyMenuIcon from './StudyMenuIcon.vue';
import TablerIcon from './TablerIcon.vue';
import StudyConfirmSheet from './StudyConfirmSheet.vue';
import StudyPickerSheet from './StudyPickerSheet.vue';
import FilteredStudySheet from './FilteredStudySheet.vue';
import DuplicateScanLoader from './DuplicateScanLoader.vue';
import DuplicateInspectorPane from './DuplicateInspectorPane.vue';
import {
  clearDeckDuplicateDismissals,
  dismissDeckDuplicateGroup,
  getDeckDuplicateScanStatus,
  resolveDeckDuplicateCards,
  startDeckDuplicateScan,
} from '../api/deckDuplicates';
import { isProfilePremium } from '../pricing/entitlements';
import { hasFilteredStudyFilters } from '../study/filteredStudy';

export default {
  name: 'DeckDetailPage',
  inject: {
    refreshAppSplit: { default: null },
    setInspectorOpen: { default: null },
    registerDeckDetailNav: { default: null },
  },
  components: {
    SharedGenerationStatus,
    AdditionalGenerationBanner,
    DeckStats,
    StudyLimitSheet,
    DeckSettings,
    CardBrowseFilters,
    CardEditor,
    CardViewer,
    CustomStudySetup,
    FilteredStudySheet,
    DuplicateScanLoader,
    DuplicateInspectorPane,
    QuizSetup,
    StudyModeSheet,
    SkeletonBlock,
    CardRowMenu,
    StudyMenuIcon,
    TablerIcon,
    StudyConfirmSheet,
    StudyPickerSheet,
    DeckFolders,
  },
  data() {
    return {
      deckPending: true,
      statsPending: true,
      timePending: true,
      gradePending: true,
      gradeAvailable: false,
      gradeSyncing: false,
      reviewSync: null,
      unsubscribeGradeSync: null,
      seenPending: true,
      cardsReady: false,
      cardsLoading: false,
      startingStudy: false,
      error: '',
      deck: null,
      listStats: null,
      time: null,
      histogram: { counts: { AGAIN: 0, HARD: 0, GOOD: 0, EASY: 0 }, total: 0, grade: 0 },
      cards: [],
      cardTotal: 0,
      cardsRequestId: 0,
      loadGen: 0,
      searchText: '',
      searchTimer: 0,
      browseQuery: defaultCardBrowseQuery(),
      seenCount: null,
      studiedToday: 0,
      storeUrl: APP_STORE_URL,
      limitOpen: false,
      settingsOpen: false,
      generationJobs: [],
      additionalGenerations: new Map(),
      sharedRefreshStamp: '',
      sharedRefreshing: false,
      suppressGenerationReload: false,
      filtersOpen: false,
      addingCard: false,
      inspectedCard: null,
      viewerExpanded: false,
      viewerPaging: false,
      inspectorMode: 'view',
      inspectorCanShow: false,
      quizOpen: false,
      studySheetOpen: false,
      studySheetInitialFocus: null,
      customStudyOpen: false,
      filteredStudyOpen: false,
      menuCardId: null,
      actionCard: null,
      actionBusy: false,
      actionError: '',
      actionToast: '',
      actionToastTimer: 0,
      folderPickerOpen: false,
      deckPickerOpen: false,
      targetFolderOpen: false,
      reverseOpen: false,
      deleteOpen: false,
      actionFolders: [],
      folderSelectedId: null,
      otherDecks: [],
      targetDeck: null,
      targetFolders: [],
      targetFolderSelectedId: null,
      checkboxMode: false,
      selectedIds: {},
      selectionMoreOpen: false,
      selectionFlagsOpen: false,
      selectionFlagsLoading: false,
      selectionFlagsBusy: false,
      selectionFlagsError: '',
      selectionFlagsCatalog: [],
      selectionFlagsByCard: {},
      selectionBarStyle: {},
      subdeckCounts: {},
      duplicatesMode: false,
      duplicatesCheckingTier: false,
      duplicatesScan: null,
      duplicatesError: '',
      duplicatesFilter: 'all',
      selectedDuplicateGroupId: null,
      duplicatesActionBusy: false,
      duplicatesActiveBulkAction: null,
      duplicatesPollTimer: 0,
      foldersBusy: false,
      actionCards: [],
      bulkAction: false,
      trackedUsableDeck: null,
    };
  },
  watch: {
    usableDeckId: {
      flush: 'post',
      immediate: true,
      handler(deckId) {
        if (!deckId || this.trackedUsableDeck === deckId) return;
        this.trackedUsableDeck = deckId;
        void trackProductEvent('deck_with_cards_viewed');
      },
    },
    searchText() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => {
        const query = this.searchText.trim();
        if (query === this.browseQuery.query) return;
        this.browseQuery = normalizeCardBrowseQuery({ ...this.browseQuery, query });
        this.resetAndLoadCards();
      }, 300);
    },
    '$route.params.deckId'(deckId) {
      this.trackedUsableDeck = null;
      if (!deckId || this.$route.meta.preview) return;
      this.reloadAll(deckId);
    },
    showInspectorColumn(open) {
      this.setInspectorOpen?.(open);
      this.$nextTick(this.positionSelectionBar);
    },
    selectionMode(open) {
      this.selectionMoreOpen = false;
      this.selectionFlagsOpen = false;
      if (open) this.$nextTick(this.positionSelectionBar);
    },
    '$route.query.folder'() {
      this.resetAndLoadCards();
    },
  },
  created() {
    if (!this.$route.meta.preview) {
      this.unsubscribeGenerations = subscribeGenerationJobs((next, submissions) => {
        const deckId = this.$route.params.deckId;
        const wasBlocking = blocksDeckGeneration(generationForDeck(this.generationJobs, deckId));
        const previous = additionalGenerationForDeck(this.generationJobs, deckId);
        const previousSubmission = this.additionalGenerations.get(deckId);
        this.generationJobs = next;
        this.additionalGenerations = submissions;
        const nowBlocking = blocksDeckGeneration(generationForDeck(next, deckId));
        if (this.suppressGenerationReload) return;
        if (wasBlocking && !nowBlocking && deckId) this.reloadAll(deckId);
        const job = additionalGenerationForDeck(next, deckId);
        const submission = submissions.get(deckId);
        if (previous && (previous.jobId !== job?.jobId || previous.insertedCards !== job?.insertedCards)
          || previousSubmission?.submitting && !submission) {
          const stamp = job ? `${job.jobId}:${job.revision}:${job.insertedCards}`
            : `${previous?.jobId || previousSubmission.startedAt}:settled`;
          this.refreshCommittedGeneration(deckId, stamp);
        }
      });
    }
    if (this.$route.meta.preview) {
      this.applyLayoutPreview();
    } else {
      this.reloadAll(this.$route.params.deckId);
    }
    this.syncInspectorWidth();
    this.onSelectionLayout = () => {
      this.syncInspectorWidth();
      if (this.selectionMode) this.positionSelectionBar();
    };
    window.addEventListener('resize', this.onSelectionLayout);
    window.addEventListener('scroll', this.onSelectionLayout, true);
    window.addEventListener('online', this.retryGradeSync);
    this.unregisterDeckDetailNav = this.registerDeckDetailNav?.({
      deckId: () => String(this.$route.params.deckId || ''),
      hasBlockingSubscreen: () => this.hasBlockingDeckSubscreen(),
      openStudyFromControl: () => this.openStudySheetFromControl(),
    });
  },
  beforeUnmount() {
    this.unregisterDeckDetailNav?.();
    this.unregisterDeckDetailNav = null;
    this.unsubscribeGenerations?.();
    this.unsubscribeGradeSync?.();
    window.removeEventListener('online', this.retryGradeSync);
    clearTimeout(this.searchTimer);
    this.stopDuplicatesPolling();
    window.removeEventListener('resize', this.onSelectionLayout);
    window.removeEventListener('scroll', this.onSelectionLayout, true);
    this.clearActionToast();
    this.setInspectorOpen?.(false);
  },
  computed: {
    usableDeckId() {
      return !this.$route.meta.preview && this.deck?.cardCount > 0
        && String(this.deck.id) === String(this.$route.params.deckId) ? this.deck.id : null;
    },
    additionalGeneration() {
      return this.additionalGenerations.get(this.$route.params.deckId);
    },
    inlineGenerationJob() {
      const job = additionalGenerationForDeck(this.generationJobs, this.$route.params.deckId);
      return generationPhase(job) === 'active' || job?.pipeline !== 'shared' && job?.status === 'failed' ? job : null;
    },
    deckGeneration() {
      const job = generationForDeck(this.generationJobs, this.$route.params.deckId);
      return blocksDeckGeneration(job) ? job : null;
    },
    generationTitle() {
      return this.deck?.name || this.$t('decks.generatingTitle');
    },
    freeLimit() {
      return FREE_CARD_DAILY_LIMIT;
    },
    subPending() {
      return this.seenPending || !this.deck;
    },
    pending() {
      return this.deckPending
        || this.statsPending
        || this.timePending
        || this.gradePending
        || this.seenPending
        || !this.cardsReady;
    },
    listTo() {
      return this.$route.path.startsWith('/dev/split') ? '/dev/split' : '/decks';
    },
    cardsVisible() {
      return this.deck ? this.deck.canStudy : this.deckPending;
    },
    ctaHtml() {
      const app = `<a href="${this.storeUrl}" target="_blank" rel="noopener">${escapeHtml(this.$t('common.app'))}</a>`;
      return this.$t('deck.cta', { app });
    },
    effectiveBrowseQuery() {
      return normalizeCardBrowseQuery({
        ...this.browseQuery,
        subdeckIDs: this.activeFolder ? folderScopeIds(this.deckFolders, this.activeFolder, this.subdeckCounts) : null,
      });
    },
    hasActiveFilters() {
      return hasActiveCardBrowseFilters(this.effectiveBrowseQuery);
    },
    hasStudyFilters() {
      return hasFilteredStudyFilters(this.effectiveBrowseQuery, Boolean(this.activeFolder));
    },
    filteredStudyCount() {
      return this.$route.meta.preview ? this.visibleCards.length : this.cardTotal;
    },
    showFilteredStudyButton() {
      return Boolean(
        this.deck?.canStudy
        && this.cardsReady
        && this.hasStudyFilters
        && !this.checkboxMode
        && !this.duplicatesMode
        && this.filteredStudyCount > 0,
      );
    },
    filteredStudyButtonLabel() {
      const key = this.filteredStudyCount === 1 ? 'filteredStudy.buttonOne' : 'filteredStudy.buttonMany';
      return this.$t(key, { count: this.filteredStudyCount });
    },
    browseEmptyKey() {
      return this.hasActiveFilters || this.browseQuery.query
        ? 'deck.noCardMatches'
        : 'deck.noCardsYet';
    },
    deckFolders() {
      const folders = parseDeckFolders(this.deck?.decks, this.deck?.name || '');
      return this.deck?.canStudy ? folders : completedFolders(folders);
    },
    isMultiRoot() {
      return isMultiRootFolders(this.deckFolders, this.subdeckCounts);
    },
    activeFolder() {
      if (!this.deck?.canStudy) return null;
      const folder = findFolder(this.deckFolders, this.$route.query.folder);
      if (!folder) return null;
      return folder.depth > 0 || this.isMultiRoot ? folder : null;
    },
    folderParent() {
      if (this.activeFolder) return this.activeFolder;
      if (this.isMultiRoot) return null;
      return rootFolder(this.deckFolders, this.subdeckCounts);
    },
    showFolders() {
      if (!this.deck) return false;
      const parent = this.folderParent;
      if (!parent) return this.deckFolders.length > 0;
      const hasChildren = this.deckFolders.some((folder) => (
        folder.depth === parent.depth + 1 && folder.fullPath.startsWith(`${parent.fullPath}::`)
      ));
      return hasChildren || (this.deck.canEdit && folderCanAddChild(parent));
    },
    canAddFolder() {
      return this.folderParent ? folderCanAddChild(this.folderParent) : this.isMultiRoot;
    },
    folderBackLabel() {
      const parent = parentOf(this.deckFolders, this.activeFolder);
      return parent?.title || this.deck?.name || '';
    },
    visibleCards() {
      const folder = this.activeFolder;
      let cards = this.cards;
      if (folder) {
        const ids = new Set(folderScopeIds(this.deckFolders, folder, this.subdeckCounts));
        cards = cards.filter((card) => ids.has(Number(card.subdeckId) || 0));
      }
      return this.$route.meta.preview ? filterPreviewBrowseCards(cards, this.browseQuery) : cards;
    },
    cardRows() {
      return this.visibleCards.map((card) => {
        const due = browseDueTag(card);
        const recent = isRecentBrowseCard(card);
        let dueLabel = '';
        if (due?.kind === 'today') dueLabel = this.$t('deck.tagToday');
        else if (due?.kind === 'tomorrow') dueLabel = this.$t('deck.tagTomorrow');
        else if (due?.kind === 'inDays') dueLabel = this.$t('deck.tagInDays', { days: due.days });
        return {
          card,
          due,
          dueLabel,
          recent,
          hasTags: Boolean(due || recent),
        };
      });
    },
    paneEmbedded() {
      return Boolean(this.inspectedCard && this.inspectorCanShow && this.setInspectorOpen);
    },
    viewerEmbedded() {
      return this.paneEmbedded && !this.viewerExpanded;
    },
    viewerTitle() {
      const folder = folderById(this.deckFolders, this.inspectedCard?.subdeckId);
      if (folder && (folder.depth > 0 || this.isMultiRoot)) return folder.title;
      return this.deck?.name || '';
    },
    viewerHasMore() {
      return !this.$route.meta.preview && this.cards.length < this.cardTotal;
    },
    viewerPositionTotal() {
      if (this.hasActiveFilters || this.browseQuery.query) return this.$route.meta.preview ? this.visibleCards.length : this.cardTotal;
      if (this.activeFolder) {
        const count = folderCardCount(this.deckFolders, this.activeFolder, this.subdeckCounts);
        return Math.max(count, this.visibleCards.length);
      }
      if (this.viewerHasMore) return Math.max(this.cardTotal || 0, this.visibleCards.length);
      return this.visibleCards.length;
    },
    settingsEmbedded() {
      return Boolean(this.settingsOpen && this.deck?.canManage && this.inspectorCanShow && this.setInspectorOpen);
    },
    canAnalyzeDuplicates() {
      return Boolean(
        !this.$route.meta.preview
        && this.deck?.canStudy
        && this.deck?.canEdit
        && (this.deck?.cardCount || 0) >= 2,
      );
    },
    showMobileDuplicatesFab() {
      return Boolean(
        this.canAnalyzeDuplicates
        && !this.checkboxMode
        && !this.duplicatesMode
        && !this.showFilteredStudyButton,
      );
    },
    duplicatesLoading() {
      return Boolean(this.duplicatesMode && this.duplicatesScan?.status === 'running');
    },
    duplicateGroups() {
      return Array.isArray(this.duplicatesScan?.groups) ? this.duplicatesScan.groups : [];
    },
    duplicateExactCount() {
      return this.duplicateGroups.filter((g) => g.kind === 'exact').length;
    },
    duplicateSimilarCount() {
      return this.duplicateGroups.filter((g) => g.kind !== 'exact').length;
    },
    duplicateExactDeleteIds() {
      const ids = [];
      const seen = new Set();
      for (const group of this.duplicateGroups) {
        if (group.kind !== 'exact') continue;
        for (const card of group.cards) {
          if (!card.recommendedKeep && !seen.has(card.cardId)) {
            seen.add(card.cardId);
            ids.push(card.cardId);
          }
        }
      }
      return ids;
    },
    duplicateSimilarDeleteIds() {
      const exactSet = new Set(this.duplicateExactDeleteIds);
      const ids = [];
      const seen = new Set();
      for (const group of this.duplicateGroups) {
        if (group.kind === 'exact') continue;
        for (const card of group.cards) {
          if (!card.recommendedKeep && !exactSet.has(card.cardId) && !seen.has(card.cardId)) {
            seen.add(card.cardId);
            ids.push(card.cardId);
          }
        }
      }
      return ids;
    },
    duplicateSimilarOnlyDeleteCount() {
      return this.duplicateSimilarDeleteIds.length;
    },
    duplicateAllDeleteIds() {
      return [...this.duplicateExactDeleteIds, ...this.duplicateSimilarDeleteIds];
    },
    duplicatesDismissedCount() {
      return Number(this.duplicatesScan?.dismissedCount || 0);
    },
    visibleDuplicateGroups() {
      const q = this.searchText.trim().toLowerCase();
      return this.duplicateGroups.filter((group) => {
        if (this.duplicatesFilter === 'exact' && group.kind !== 'exact') return false;
        if (this.duplicatesFilter === 'similar' && group.kind === 'exact') return false;
        if (!q) return true;
        return group.cards.some((card) =>
          (card.question || '').toLowerCase().includes(q)
          || (card.answer || '').toLowerCase().includes(q),
        );
      });
    },
    selectedDuplicateGroup() {
      if (!this.duplicatesMode || !this.selectedDuplicateGroupId) return null;
      return this.duplicateGroups.find((g) => g.id === this.selectedDuplicateGroupId) || null;
    },
    duplicatesInspectorOpen() {
      return Boolean(this.duplicatesMode && this.selectedDuplicateGroup && !this.duplicatesLoading);
    },
    duplicatesInspectorEmbedded() {
      return Boolean(this.duplicatesInspectorOpen && this.inspectorCanShow && this.setInspectorOpen);
    },
    showInspectorColumn() {
      return this.paneEmbedded || this.settingsEmbedded || this.duplicatesInspectorEmbedded;
    },
    viewerOpen() {
      return Boolean(this.inspectedCard && this.inspectorMode === 'view' && !this.addingCard);
    },
    editorCard() {
      return this.addingCard ? null : this.inspectedCard;
    },
    editorOpen() {
      return this.addingCard || Boolean(this.inspectedCard && this.inspectorMode === 'edit' && !this.addingCard);
    },
    editorEmbedded() {
      return Boolean(this.paneEmbedded && this.inspectorMode === 'edit' && !this.addingCard);
    },
    actionCurrentFolder() {
      const cards = this.actionCards;
      if (!cards.length || !this.actionFolders.length) return null;
      const first = folderById(this.actionFolders, cards[0]?.subdeckId);
      if (!first) return null;
      const allSame = cards.every((card) => {
        const resolved = folderById(this.actionFolders, card?.subdeckId);
        return resolved && resolved.id === first.id;
      });
      return allSame ? first : null;
    },
    actionCurrentFolderId() {
      return this.actionCurrentFolder?.id ?? null;
    },
    actionFolderFromPath() {
      return this.actionCurrentFolder?.fullPath || '';
    },
    actionFolderCountBadge() {
      const count = this.actionCards.length;
      return count > 1 ? this.$t('decks.cards', { count }) : '';
    },
    actionMovingLabel() {
      const count = this.actionCards.length;
      return count > 1
        ? this.$t('study.pickerMovingMany', { count })
        : this.$t('study.pickerMoving');
    },
    actionFolderItems() {
      return this.actionFolders.map((folder) => ({
        ...folder,
        count: folderCardCount(this.deckFolders, folder, this.subdeckCounts),
      }));
    },
    actionFolderSubtitle() {
      if (this.actionFolderFromPath) return '';
      if (this.actionCards.length > 1) {
        return this.$t('study.pickerMultipleFolders');
      }
      const folder = folderById(this.actionFolders, this.actionCard?.subdeckId);
      const name = folder?.fullPath || this.deck?.name || '';
      return name ? this.$t('study.moveCardSubtitle', { folder: name.replace(/::/g, ' → ') }) : '';
    },
    cardsHeading() {
      if (this.selectionCount) return this.$t('deck.nSelected', { count: this.selectionCount });
      if (this.hasActiveFilters || this.browseQuery.query) {
        return this.$t('deck.allCards', { count: this.$route.meta.preview ? this.visibleCards.length : this.cardTotal });
      }
      const folder = this.activeFolder;
      if (folder) {
        const count = folderCardCount(this.deckFolders, folder, this.subdeckCounts);
        return this.$t('deck.allCards', { count });
      }
      return this.$t('deck.allCards', { count: this.deck ? this.deck.cardCount : '—' });
    },
    selectionCount() {
      return Object.keys(this.selectedIds).length;
    },
    selectionMode() {
      return this.checkboxMode && this.selectionCount > 0;
    },
    selectedCards() {
      return this.visibleCards.filter((card) => this.selectedIds[card.id]);
    },
    allLoadedSelected() {
      const cards = this.visibleCards;
      if (!cards.length || !cards.every((card) => this.selectedIds[card.id])) return false;
      if (this.cards.length >= this.cardTotal) return true;
      if (!this.activeFolder) return false;
      const expected = folderCardCount(this.deckFolders, this.activeFolder, this.subdeckCounts);
      return expected > 0 && cards.length >= expected;
    },
    deleteConfirmMessage() {
      const count = this.actionCards.length;
      if (count > 1) return this.$t('deck.deleteMany', { count });
      return this.$t('study.deleteMessage');
    },
    reverseConfirmTitle() {
      return this.actionCards.length > 1 ? this.$t('deck.reverseManyTitle') : this.$t('deck.reverseTitle');
    },
    reverseConfirmMessage() {
      const count = this.actionCards.length;
      return count > 1
        ? this.$t('deck.reverseManyMessage', { count })
        : this.$t('deck.reverseMessage');
    },
    actionDeckItems() {
      return this.otherDecks.map((deck) => ({
        id: deck.id,
        title: deck.name,
        detail: this.$t('decks.cards', { count: deck.cardCount || 0 }),
        icon: deck.topic?.imageName ? `/topics/${deck.topic.imageName}.svg` : '',
      }));
    },
  },
  methods: {
    openGeneratedDeck() {
      dismissGenerationJob(this.$route.params.deckId);
    },
    reloadAll(deckId) {
      ++this.loadGen;
      this.cardsRequestId += 1;
      clearTimeout(this.searchTimer);
      this.error = '';
      this.deckPending = true;
      this.statsPending = true;
      this.timePending = true;
      this.gradePending = true;
      this.gradeAvailable = false;
      this.gradeSyncing = false;
      this.histogram = { counts: { AGAIN: 0, HARD: 0, GOOD: 0, EASY: 0 }, total: 0, grade: 0 };
      this.seenPending = true;
      this.unsubscribeGradeSync?.();
      this.reviewSync = deckReviewSync({
        userId: getCurrentUser()?.supabaseUid,
        deckId,
        submit: submitReview,
        currentUserId: () => getCurrentUser()?.supabaseUid,
      });
      this.unsubscribeGradeSync = this.reviewSync.subscribe((state) => {
        const wasSyncing = this.gradeSyncing;
        this.gradeSyncing = state.pending > 0;
        if (wasSyncing && !this.gradeSyncing) {
          this.loadGrade(deckId);
          this.loadSeen(deckId);
        }
      });
      this.cardsReady = false;
      this.cardsLoading = false;
      this.cards = [];
      this.cardTotal = 0;
      this.searchText = '';
      this.browseQuery = defaultCardBrowseQuery();
      this.addingCard = false;
      this.inspectedCard = null;
      this.viewerExpanded = false;
      this.viewerPaging = false;
      this.settingsOpen = false;
      this.filtersOpen = false;
      this.quizOpen = false;
      this.studySheetOpen = false;
      this.studySheetInitialFocus = null;
      this.limitOpen = false;
      this.exitDuplicatesMode();
      this.exitCheckboxMode();
      this.time = null;
      this.seenCount = null;
      this.studiedToday = 0;
      this.subdeckCounts = {};
      this.deck = cachedDeck(deckId);
      this.listStats = cachedDeckStats(deckId);
      this.loadDeck(deckId);
      this.loadListStats(deckId);
      this.loadTime(deckId);
      this.loadGrade(deckId);
      this.loadSeen(deckId);
    },
    stopDuplicatesPolling() {
      clearTimeout(this.duplicatesPollTimer);
      this.duplicatesPollTimer = 0;
    },
    exitDuplicatesMode() {
      this.stopDuplicatesPolling();
      this.duplicatesMode = false;
      this.duplicatesError = '';
      this.selectedDuplicateGroupId = null;
      this.duplicatesFilter = 'all';
    },
    async onDuplicatesButtonClick() {
      if (!this.canAnalyzeDuplicates || this.duplicatesCheckingTier) return;
      if (this.duplicatesMode) {
        this.exitDuplicatesMode();
        return;
      }
      this.duplicatesCheckingTier = true;
      try {
        const profile = await fetchUserProfile();
        if (!isProfilePremium(profile)) {
          this.$router.push('/pricing');
          return;
        }
      } catch {
        this.$router.push('/pricing');
        return;
      } finally {
        this.duplicatesCheckingTier = false;
      }
      this.closeInspector();
      this.settingsOpen = false;
      this.duplicatesMode = true;
      this.duplicatesError = '';
      await this.runDuplicateScan(false);
    },
    async runDuplicateScan(force = false) {
      if (!this.deck?.id) return;
      this.stopDuplicatesPolling();
      this.duplicatesError = '';
      this.duplicatesScan = { ...(this.duplicatesScan || {}), status: 'running' };
      try {
        const scan = await startDeckDuplicateScan(this.deck.id, { force });
        this.applyDuplicateScanResult(scan);
      } catch (err) {
        if (err?.code === 'premium_required') {
          this.exitDuplicatesMode();
          this.$router.push('/pricing');
          return;
        }
        this.duplicatesScan = { status: 'failed', groups: [] };
        this.duplicatesError = err?.message || this.$t('duplicates.failedTitle');
      }
    },
    applyDuplicateScanResult(scan) {
      if (!scan) return;
      this.duplicatesScan = scan;
      if (scan.status === 'running') {
        this.scheduleDuplicatesPoll();
        return;
      }
      this.stopDuplicatesPolling();
      if (scan.status === 'failed') {
        this.duplicatesError = scan.errorMessage || this.$t('duplicates.failedTitle');
        return;
      }
      const groups = Array.isArray(scan.groups) ? scan.groups : [];
      if (this.inspectorCanShow && groups.length > 0) {
        const stillExists = groups.some((g) => g.id === this.selectedDuplicateGroupId);
        this.selectedDuplicateGroupId = stillExists ? this.selectedDuplicateGroupId : groups[0].id;
      } else if (!groups.some((g) => g.id === this.selectedDuplicateGroupId)) {
        this.selectedDuplicateGroupId = null;
      }
    },
    scheduleDuplicatesPoll() {
      this.stopDuplicatesPolling();
      const deckId = this.deck?.id;
      if (!deckId || !this.duplicatesMode) return;
      this.duplicatesPollTimer = window.setTimeout(async () => {
        if (!this.duplicatesMode || this.deck?.id !== deckId) return;
        try {
          const scan = await getDeckDuplicateScanStatus(deckId);
          if (!this.duplicatesMode || this.deck?.id !== deckId) return;
          this.applyDuplicateScanResult(scan);
        } catch {
          if (this.duplicatesMode && this.deck?.id === deckId) {
            this.scheduleDuplicatesPoll();
          }
        }
      }, 2500);
    },
    selectDuplicateGroup(group) {
      if (group?.id) {
        this.settingsOpen = false;
        this.addingCard = false;
        this.closeInspector();
      }
      this.selectedDuplicateGroupId = group?.id || null;
    },
    async deleteDuplicateCardIds(cardIds, bulkAction = null) {
      if (!this.deck || !Array.isArray(cardIds) || cardIds.length === 0 || this.duplicatesActionBusy) return;
      const groupsBefore = this.duplicateGroups.length;
      this.duplicatesActionBusy = true;
      this.duplicatesActiveBulkAction = bulkAction;
      try {
        const cardsToDelete = cardIds.map((id) => ({ id }));
        await deleteDeckCards(this.deck, cardsToDelete);
        this.removeListedCards(cardIds);
        const updatedScan = await resolveDeckDuplicateCards(this.deck.id, cardIds);
        if (updatedScan) this.applyDuplicateScanResult(updatedScan);
        const cleanedGroups = Math.max(0, groupsBefore - this.duplicateGroups.length);
        if (cleanedGroups > 0) {
          this.showActionToast(
            cleanedGroups === 1
              ? this.$t('duplicates.cleanedGroupsOne')
              : this.$t('duplicates.cleanedGroupsMany', { count: cleanedGroups }),
          );
        } else {
          this.showActionToast(
            cardIds.length === 1
              ? this.$t('duplicates.deletedOne')
              : this.$t('duplicates.deletedMany', { count: cardIds.length }),
          );
        }
      } catch (err) {
        this.showActionToast(err?.message || this.$t('study.actionError'));
      } finally {
        this.duplicatesActionBusy = false;
        this.duplicatesActiveBulkAction = null;
      }
    },
    async cleanAllExactDuplicates() {
      const ids = this.duplicateExactDeleteIds;
      if (ids.length > 0) await this.deleteDuplicateCardIds(ids, 'exact');
    },
    async cleanAllDuplicates() {
      const ids = this.duplicateAllDeleteIds;
      if (ids.length === 0 || this.duplicatesActionBusy) return;
      const confirmed = window.confirm(
        this.$t('duplicates.cleanAllConfirm', {
          count: this.duplicateGroups.length,
          exact: this.duplicateExactCount,
          similar: this.duplicateSimilarCount,
        }),
      );
      if (!confirmed) return;
      await this.deleteDuplicateCardIds(ids, 'all');
    },
    async dismissSelectedDuplicateGroup(group) {
      if (!this.deck || !group?.cards?.length || this.duplicatesActionBusy) return;
      this.duplicatesActionBusy = true;
      try {
        const updatedScan = await dismissDeckDuplicateGroup(this.deck.id, group.cards);
        if (updatedScan) this.applyDuplicateScanResult(updatedScan);
        this.showActionToast(this.$t('duplicates.dismissedToast'));
      } catch (err) {
        this.showActionToast(err?.message || this.$t('study.actionError'));
      } finally {
        this.duplicatesActionBusy = false;
      }
    },
    async restoreDismissedDuplicates() {
      if (!this.deck || this.duplicatesActionBusy) return;
      this.duplicatesActionBusy = true;
      try {
        await clearDeckDuplicateDismissals(this.deck.id);
        await this.runDuplicateScan(true);
      } catch (err) {
        this.showActionToast(err?.message || this.$t('study.actionError'));
      } finally {
        this.duplicatesActionBusy = false;
      }
    },
    applyLayoutPreview() {
      const now = Date.now();
      this.deck = {
        id: 'preview',
        name: 'UK Prime Ministers',
        cardCount: 53,
        canStudy: true,
        canEdit: true,
        canManage: true,
        topic: { color: '#0A7AFF', backgroundColor: '#E0F2FE', imageName: 'history' },
        decks: {
          1: { id: 1, name: 'UK Prime Ministers', conf: 1, desc: '' },
          2: { id: 2, name: 'UK Prime Ministers::18th century', conf: 1, desc: '' },
          3: { id: 3, name: 'UK Prime Ministers::20th century', conf: 1, desc: '' },
          4: { id: 4, name: 'UK Prime Ministers::20th century::Wartime', conf: 1, desc: '' },
        },
      };
      this.listStats = {
        statsAvailable: true,
        cardsForToday: 52,
        newRemainingToday: 13,
        reviewDueToday: 39,
      };
      this.seenCount = 40;
      this.studiedToday = 1;
      const gradePreview = this.$route.query.grade;
      const previewCounts = gradePreview === 'empty' || gradePreview === 'loading'
        ? { AGAIN: 0, HARD: 0, GOOD: 0, EASY: 0 }
        : { AGAIN: 10, HARD: 1, GOOD: 1, EASY: 0 };
      const previewTotal = previewCounts.AGAIN + previewCounts.HARD + previewCounts.GOOD + previewCounts.EASY;
      this.histogram = {
        counts: previewCounts,
        total: previewTotal,
        grade: deckGradeFromCounts(previewCounts, previewTotal),
      };
      this.time = {
        todayMilliseconds: 3000,
        totalMilliseconds: 1285000,
        activeDays: 4,
        firstStudiedAt: '2026-08-26T10:00:00Z',
      };
      const samples = [
        ['Who was the first Prime Minister of the United Kingdom?', 'Robert Walpole (1721–1742)'],
        ['Which PM led Britain through most of World War II?', 'Winston Churchill'],
        ['Who was the first female Prime Minister?', 'Margaret Thatcher (1979)'],
        ['Who oversaw the creation of the NHS?', 'Clement Attlee'],
        ['Who succeeded Tony Blair in 2007?', 'Gordon Brown'],
        ['Which PM served the longest in the 20th century?', 'Margaret Thatcher'],
        ['Who was Prime Minister during the Suez Crisis?', 'Anthony Eden'],
        ['Who led the coalition government from 2010?', 'David Cameron'],
        ['Who became Prime Minister in 2022 after Liz Truss?', 'Rishi Sunak'],
        ['Who was the first Labour Prime Minister?', 'Ramsay MacDonald'],
      ];
      const grades = ['GOOD', 'EASY', 'HARD', 'AGAIN', 'GOOD', '', 'GOOD', 'EASY', 'HARD', 'GOOD'];
      this.cards = samples.map(([question, answer], index) => ({
        id: String(index + 1),
        position: index + 1,
        question,
        answer,
        noteFields: [question, answer],
        subdeckId: [2, 2, 2, 3, 3, 3, 4, 4, 1, 1][index],
        dueDate: new Date(now + index * 86400000).toISOString(),
        reviewCount: grades[index] ? index + 1 : 0,
        state: grades[index] ? 'REVIEW' : 'NEW',
        lastAnswerGiven: grades[index] || null,
        flagIDs: index % 3 === 0 ? ['starter-important'] : index % 3 === 1 ? ['starter-confusing'] : [],
        lastReviewedAt: grades[index] ? new Date(now - (index + 1) * 86400000).toISOString() : null,
        updatedAt: now - index * 3600000,
        hasImage: index === 1,
        hasAudio: index === 2,
      }));
      this.cardTotal = 53;
      this.deckPending = false;
      this.statsPending = false;
      this.timePending = false;
      this.gradePending = gradePreview === 'loading';
      this.gradeAvailable = gradePreview !== 'loading' && gradePreview !== 'error';
      this.gradeSyncing = gradePreview === 'loading' || gradePreview === 'syncing';
      this.seenPending = false;
      this.cardsReady = true;
      this.subdeckCounts = { 1: 22, 2: 12, 3: 11, 4: 8 };
    },
    async loadDeck(deckId) {
      const gen = this.loadGen;
      try {
        const deck = await fetchDeck(deckId);
        if (gen !== this.loadGen) return;
        this.deck = deck;
      } catch (error) {
        if (gen !== this.loadGen) return;
        this.error = error.message || this.$t('deck.loadError');
        return;
      } finally {
        if (gen === this.loadGen) this.deckPending = false;
      }
      if (this.deck.canStudy) {
        await this.loadMoreCards();
        if (gen === this.loadGen) {
          this.loadFolderCounts(deckId);
          const initialMedia = this.cards.slice(0, 10).flatMap((card) => extractMediaFilenames(card));
          if (initialMedia.length) {
            prefetchMediaUrlsForFiles(deckId, initialMedia);
          }
        }
      }
      if (gen === this.loadGen) this.cardsReady = true;
    },
    async loadListStats(deckId) {
      const gen = this.loadGen;
      try {
        const deck = (this.deck?.id === deckId && this.deck.config)
          ? this.deck
          : await fetchDeck(deckId);
        if (gen !== this.loadGen) return;
        if (!this.deck) this.deck = deck;
        const stats = await fetchDeckTodayStats(deck);
        if (gen === this.loadGen) this.listStats = stats;
      } catch {
        // The dashboard falls back to em dashes when stats are unavailable.
      } finally {
        if (gen === this.loadGen) this.statsPending = false;
      }
    },
    async loadTime(deckId) {
      const gen = this.loadGen;
      try {
        const time = await fetchStudyTimeSummary(deckId);
        if (gen !== this.loadGen) return;
        this.time = time;
      } catch {
        // Keep the last confirmed summary, if any.
      } finally {
        if (gen === this.loadGen) this.timePending = false;
      }
    },
    retryGradeSync() {
      this.reviewSync?.retry();
      if (!this.reviewSync?.pendingCount()) this.loadGrade(this.$route.params.deckId);
    },
    async loadGrade(deckId) {
      const gen = this.loadGen;
      const keepVisibleGrade = this.gradeAvailable && this.histogram.total > 0;
      if (!keepVisibleGrade) this.gradePending = true;
      try {
        const histogram = await fetchAnswerHistogram(deckId);
        if (gen !== this.loadGen) return;
        this.histogram = histogram;
        this.gradeAvailable = true;
      } catch {
        if (gen === this.loadGen && !this.reviewSync?.pendingCount()) this.gradeAvailable = false;
      } finally {
        if (gen === this.loadGen) this.gradePending = false;
      }
    },
    async loadSeen(deckId) {
      const gen = this.loadGen;
      try {
        const counts = await fetchDeckProgressCounts(deckId);
        if (gen !== this.loadGen) return;
        this.seenCount = counts.seen;
        this.studiedToday = counts.studiedToday;
      } catch {
        // Keep the last confirmed progress, if any.
      } finally {
        if (gen === this.loadGen) this.seenPending = false;
      }
    },
    preview(text) {
      return cardPreviewText(text, { occlusionLabel: this.$t('deck.occlusionLabel') });
    },
    startCustomStudy(id) {
      this.customStudyOpen = false;
      this.$router.push({ path: `/decks/${this.deck.id}/study`, query: { custom: id } });
    },
    startFilteredStudy(id) {
      this.filteredStudyOpen = false;
      this.$router.push({ path: `/decks/${this.deck.id}/study`, query: { custom: id } });
    },
    hasBlockingDeckSubscreen() {
      return Boolean(
        this.inspectedCard
        || this.editorOpen
        || this.settingsOpen
        || this.filtersOpen
        || this.studySheetOpen
        || this.quizOpen
        || this.customStudyOpen
        || this.filteredStudyOpen
        || this.limitOpen
        || this.folderPickerOpen
        || this.deckPickerOpen
        || this.targetFolderOpen
        || this.reverseOpen
        || this.deleteOpen
        || this.checkboxMode
        || this.menuCardId != null
      );
    },
    openStudySheet() {
      if (!this.deck?.canStudy || this.startingStudy) return;
      this.studySheetInitialFocus = null;
      this.studySheetOpen = true;
    },
    openStudySheetFromControl() {
      if (!this.deck?.canStudy || this.startingStudy || this.hasBlockingDeckSubscreen()) return false;
      this.studySheetInitialFocus = 'study';
      this.studySheetOpen = true;
      return true;
    },
    onStudyChosen() {
      this.studySheetOpen = false;
      this.studySheetInitialFocus = null;
      this.startStudy();
    },
    onQuizChosen() {
      this.studySheetOpen = false;
      this.studySheetInitialFocus = null;
      this.quizOpen = true;
    },
    async startStudy() {
      if (!this.deck?.canStudy || this.startingStudy) return;
      this.startingStudy = true;
      try {
        const studyDay = ankiDayString();
        const quota = await fetchFreeStudyQuota(studyDay).catch(() => null);
        if (isDailyLimitReached(quota, studyDay)) {
          this.limitOpen = true;
          return;
        }
        await this.$router.push(`/decks/${this.deck.id}/study`);
      } catch (error) {
        this.error = error.message || this.$t('deck.startError');
      } finally {
        this.startingStudy = false;
      }
    },
    async resetAndLoadCards() {
      if (this.$route.meta.preview) return;
      ++this.cardsRequestId;
      this.cardsLoading = false;
      this.exitCheckboxMode();
      this.closeInspector();
      this.cards = [];
      this.cardTotal = 0;
      await this.loadMoreCards();
    },
    async refreshCommittedGeneration(deckId, stamp) {
      if (!deckId || this.sharedRefreshing || this.cardsLoading || stamp === this.sharedRefreshStamp) return;
      this.sharedRefreshing = true;
      const gen = this.loadGen;
      const query = { ...this.effectiveBrowseQuery };
      try {
        const deck = await fetchDeck(deckId);
        const cards = [];
        const wanted = Math.max(20, this.cards.length);
        let total = 0;
        do {
          const page = await fetchCardsPage(deckId, cards.length, cardBrowsePageLimit(cards.length), query);
          total = page.total;
          cards.push(...page.cards);
          if (!page.cards.length) break;
        } while (cards.length < Math.min(wanted, total));
        if (gen !== this.loadGen || JSON.stringify(query) !== JSON.stringify(this.effectiveBrowseQuery)) return;
        this.deck = deck;
        this.cards = cards;
        this.cardTotal = total;
        this.sharedRefreshStamp = stamp;
        this.loadFolderCounts(deckId);
        this.loadListStats(deckId);
        // Inspector drafts, selected cards, filters and scroll stay intact.
      } catch { /* The next job observation retries the committed revision. */ }
      finally { this.sharedRefreshing = false; }
    },
    onGenerationCommitted(job) {
      this.refreshCommittedGeneration(this.$route.params.deckId, `${job.id}:${job.revision}`);
    },
    onBrowseFolderChange(folderId) {
      this.$router.replace({ query: { ...this.$route.query, folder: folderId || undefined } });
    },
    onBrowseFiltersUpdate(query) {
      this.browseQuery = normalizeCardBrowseQuery({
        ...query,
        query: this.searchText.trim(),
      });
      this.resetAndLoadCards();
    },
    needsMoreFolderCards() {
      if (this.$route.meta.preview || !this.activeFolder || !this.deck) return false;
      if (this.cardTotal && this.cards.length >= this.cardTotal) return false;
      return this.visibleCards.length < 20;
    },
    async loadMoreCards() {
      if (this.$route.meta.preview || !this.deck?.id || this.cardsLoading) return;
      const requestId = ++this.cardsRequestId;
      this.cardsLoading = true;
      try {
        let guard = 0;
        do {
          const offset = this.cards.length;
          const page = await fetchCardsPage(
            this.deck.id,
            offset,
            cardBrowsePageLimit(offset),
            this.effectiveBrowseQuery,
          );
          if (requestId !== this.cardsRequestId) return;
          if (page.cards.length || offset === 0) {
            this.cardTotal = page.total;
          }
          if (!page.cards.length) break;
          this.cards = this.cards.concat(page.cards);
          guard += 1;
        } while (this.needsMoreFolderCards() && guard < 50);
      } catch (error) {
        if (requestId !== this.cardsRequestId) return;
        this.error = error.message || this.$t('deck.cardsError');
      } finally {
        if (requestId === this.cardsRequestId) this.cardsLoading = false;
      }
    },
    syncInspectorWidth() {
      this.inspectorCanShow = canShowInspectorColumn(window.innerWidth);
    },
    setInspectorMode(mode) {
      this.inspectorMode = mode === 'edit' && this.deck?.canEdit ? 'edit' : 'view';
      if (this.inspectorMode === 'edit') this.viewerExpanded = false;
    },
    openSettings() {
      if (!this.deck?.canManage) return;
      this.exitDuplicatesMode();
      this.closeInspector();
      this.addingCard = false;
      this.settingsOpen = true;
    },
    openCard(card) {
      if (!card) return;
      this.exitDuplicatesMode();
      this.settingsOpen = false;
      this.addingCard = false;
      this.menuCardId = null;
      this.inspectedCard = card;
      if (this.inspectorMode === 'edit' && !this.deck?.canEdit) {
        this.inspectorMode = 'view';
      }
    },
    closeInspector() {
      this.inspectedCard = null;
      this.viewerExpanded = false;
    },
    async showViewerOffset(offset) {
      if (!this.inspectedCard || this.viewerPaging) return;
      const move = () => {
        const list = this.visibleCards;
        const index = list.findIndex((card) => card.id === this.inspectedCard?.id);
        if (index < 0) return 'missing';
        const target = index + offset;
        if (target >= 0 && target < list.length) {
          this.inspectedCard = list[target];
          this.$nextTick(this.scrollInspectedRow);
          return 'moved';
        }
        return 'edge';
      };
      if (move() !== 'edge' || offset < 0 || !this.viewerHasMore) return;
      this.viewerPaging = true;
      try {
        let guard = 0;
        while (guard < 8 && this.viewerHasMore) {
          const before = this.cards.length;
          await this.loadMoreCards();
          if (this.cards.length <= before) break;
          if (move() === 'moved') break;
          guard += 1;
        }
      } finally {
        this.viewerPaging = false;
      }
    },
    scrollInspectedRow() {
      this.$el?.querySelector?.('.card-row.selected')?.scrollIntoView?.({ block: 'nearest' });
    },
    openAddCard() {
      this.exitDuplicatesMode();
      this.settingsOpen = false;
      this.closeInspector();
      this.addingCard = true;
    },
    startQuiz(config) {
      this.quizOpen = false;
      this.$router.push({
        path: `/decks/${this.deck.id}/quiz`,
        query: {
          source: config.source,
          count: String(config.count),
          multi: config.multi ? '1' : '0',
          tf: config.trueFalse ? '1' : '0',
          difficulty: config.difficulty,
        },
      });
    },
    closeEditor() {
      this.addingCard = false;
      if (this.inspectorMode === 'edit') this.closeInspector();
    },
    onSettingsSaved({ extraConfig, config, name, topic, personalTopicKey, legacyTopic }) {
      this.deck = cacheDeck({
        ...this.deck,
        extraConfig,
        config,
        name,
        topic,
        personalTopicKey,
        legacyTopic,
      });
      this.settingsOpen = false;
      this.statsPending = true;
      this.loadListStats(this.deck.id);
      this.refreshAppSplit?.();
    },
    onDeckDeleted() {
      this.suppressGenerationReload = true;
      dismissGenerationJob(this.$route.params.deckId);
      this.settingsOpen = false;
      this.refreshAppSplit?.();
      this.$router.replace(this.listTo);
    },
    onProgressReset() {
      this.settingsOpen = false;
      this.statsPending = true;
      this.timePending = true;
      this.gradePending = true;
      this.seenPending = true;
      this.loadListStats(this.deck.id);
      this.loadTime(this.deck.id);
      this.loadGrade(this.deck.id);
      this.loadSeen(this.deck.id);
      this.resetAndLoadCards();
      this.refreshAppSplit?.();
    },
    onMagicImported() {
      this.statsPending = true;
      this.gradePending = true;
      this.seenPending = true;
      this.loadListStats(this.deck.id);
      this.loadGrade(this.deck.id);
      this.loadSeen(this.deck.id);
      this.resetAndLoadCards();
      this.refreshAppSplit?.();
    },
    async loadFolderCounts(deckId) {
      if (!deckId || this.$route.meta.preview) return;
      try {
        this.subdeckCounts = await fetchSubdeckCardCounts(deckId);
      } catch {
        this.subdeckCounts = {};
      }
    },
    openFolder(folder) {
      this.$router.push({ query: { ...this.$route.query, folder: String(folder.id) } });
    },
    leaveFolder() {
      const parent = parentOf(this.deckFolders, this.activeFolder);
      const query = { ...this.$route.query };
      if (!parent || (parent.depth === 0 && !this.isMultiRoot)) delete query.folder;
      else query.folder = String(parent.id);
      this.$router.push({ query });
    },
    folderErrorText(error) {
      const keys = {
        empty: 'deck.folderNameEmpty',
        invalid: 'deck.folderNameInvalid',
        exists: 'deck.folderAlreadyExists',
        path: 'deck.folderPathNotFound',
        content: 'deck.folderHasContent',
        depth: 'deck.folderTooDeep',
      };
      const key = error instanceof FolderEditError ? keys[error.code] : '';
      return key ? this.$t(key) : (error?.message || this.$t('study.actionError'));
    },
    async persistFolders(decks) {
      if (this.$route.meta.preview) {
        this.deck = { ...this.deck, decks };
        return;
      }
      this.foldersBusy = true;
      try {
        this.deck = await saveDeckFolders(this.deck, decks);
      } finally {
        this.foldersBusy = false;
      }
    },
    async createFolder({ parent, name }) {
      if (!this.deck || this.foldersBusy) return;
      try {
        const next = addFolder(this.deck.decks, parent?.fullPath ?? null, name, this.deck.name);
        await this.persistFolders(next);
      } catch (error) {
        this.showActionToast(this.folderErrorText(error));
      }
    },
    async renameListedFolder({ folder, name }) {
      if (!this.deck || this.foldersBusy) return;
      try {
        const next = renameFolder(this.deck.decks, folder.id, name, this.deck.name, this.subdeckCounts);
        await this.persistFolders(next);
      } catch (error) {
        this.showActionToast(this.folderErrorText(error));
      }
    },
    async removeFolder(folder) {
      if (!this.deck || this.foldersBusy) return;
      try {
        const next = deleteFolder(this.deck.decks, folder.id, this.subdeckCounts, this.deck.name);
        await this.persistFolders(next);
        if (this.activeFolder && (
          this.activeFolder.id === folder.id
          || this.activeFolder.fullPath.startsWith(`${folder.fullPath}::`)
        )) {
          this.leaveFolder();
        }
      } catch (error) {
        this.showActionToast(this.folderErrorText(error));
      }
    },
    toggleCardMenu(cardId) {
      this.menuCardId = this.menuCardId === cardId ? null : cardId;
    },
    startCheckboxMode(card) {
      this.menuCardId = null;
      this.checkboxMode = true;
      this.selectedIds = card?.id ? { [card.id]: true } : {};
      this.selectionMoreOpen = false;
    },
    exitCheckboxMode() {
      this.checkboxMode = false;
      this.selectedIds = {};
      this.selectionMoreOpen = false;
      this.selectionFlagsOpen = false;
      this.menuCardId = null;
      this.bulkAction = false;
    },
    onCardRowClick(card) {
      if (this.checkboxMode) {
        this.toggleCardSelected(card);
        return;
      }
      this.openCard(card);
    },
    toggleCardSelected(card) {
      const next = { ...this.selectedIds };
      if (next[card.id]) delete next[card.id];
      else next[card.id] = true;
      this.selectedIds = next;
    },
    async selectAllCards() {
      if (this.actionBusy) return;
      while (this.cards.length < this.cardTotal) {
        const before = this.cards.length;
        await this.loadMoreCards();
        if (this.cards.length <= before) break;
      }
      const next = {};
      for (const card of this.visibleCards) next[card.id] = true;
      this.selectedIds = next;
    },
    positionSelectionBar() {
      const page = this.$el;
      if (!page || !page.getBoundingClientRect) return;
      const rect = page.getBoundingClientRect();
      this.selectionBarStyle = {
        left: `${Math.max(0, rect.left)}px`,
        width: `${Math.max(0, rect.width)}px`,
      };
    },
    runSelectionAction(name) {
      this.selectionMoreOpen = false;
      this.selectionFlagsOpen = false;
      if (name === 'move') this.openFolderPicker(null, { bulk: true });
      else if (name === 'move-to-deck') this.openDeckPicker(null, { bulk: true });
      else if (name === 'copy') this.copySelectedCards();
      else if (name === 'reverse') this.openReverse(null, { bulk: true });
    },
    selectionFlagColor(color) {
      return personalFlagColor(color, document.documentElement.dataset.theme === 'dark');
    },
    selectionFlagState(flagId) {
      const cardIds = this.selectedCards.map((card) => String(card.id));
      if (!cardIds.length) return 'none';
      let count = 0;
      for (const id of cardIds) {
        if ((this.selectionFlagsByCard[id] || []).includes(flagId)) count += 1;
      }
      if (count === 0) return 'none';
      return count === cardIds.length ? 'all' : 'partial';
    },
    selectionFlagAriaChecked(flagId) {
      const state = this.selectionFlagState(flagId);
      if (state === 'all') return 'true';
      if (state === 'partial') return 'mixed';
      return 'false';
    },
    async toggleSelectionFlags() {
      this.selectionMoreOpen = false;
      if (this.selectionFlagsOpen) {
        this.selectionFlagsOpen = false;
        return;
      }
      const cardIds = this.selectedCards.map((card) => String(card.id));
      if (!cardIds.length || !this.deck?.id) return;
      this.selectionFlagsOpen = true;
      this.selectionFlagsLoading = true;
      this.selectionFlagsError = '';
      try {
        const [catalog, byCard] = await Promise.all([
          fetchPersonalFlags(),
          fetchCardsFlags(this.deck.id, cardIds),
        ]);
        this.selectionFlagsCatalog = catalog;
        this.selectionFlagsByCard = Object.fromEntries(
          cardIds.map((id) => [id, (byCard[id] || []).map((flag) => flag.flag_id)]),
        );
      } catch (error) {
        this.selectionFlagsError = error.message || this.$t('study.actionError');
      } finally {
        this.selectionFlagsLoading = false;
      }
    },
    async toggleSelectionFlag(flag) {
      if (this.selectionFlagsBusy || !this.deck?.id) return;
      const cardIds = this.selectedCards.map((card) => String(card.id));
      if (!cardIds.length) return;
      const enabled = this.selectionFlagState(flag.flag_id) !== 'all';
      this.selectionFlagsBusy = true;
      this.selectionFlagsError = '';
      try {
        await saveCardsFlag(this.deck.id, cardIds, flag, enabled);
        const next = { ...this.selectionFlagsByCard };
        for (const id of cardIds) {
          const current = new Set(next[id] || []);
          if (enabled) current.add(flag.flag_id);
          else current.delete(flag.flag_id);
          next[id] = [...current];
        }
        this.selectionFlagsByCard = next;
      } catch (error) {
        this.selectionFlagsError = error.message || this.$t('study.actionError');
      } finally {
        this.selectionFlagsBusy = false;
      }
    },
    selectionTooLarge(kind) {
      const count = this.selectedCards.length;
      if (count <= 100) return false;
      this.showActionToast(this.$t(kind === 'copy' ? 'deck.copyLimit' : 'deck.reverseLimit', { count }));
      return true;
    },
    editableSelection(cards) {
      if (cards.some((card) => !cardEditableOnWeb(card))) {
        this.showActionToast(this.$t('editor.lockedOcclusion'));
        return null;
      }
      return cards;
    },
    beginCardAction(card) {
      this.menuCardId = null;
      this.actionCard = card;
      this.actionError = '';
    },
    showActionToast(text) {
      this.clearActionToast();
      this.actionToast = text;
      this.actionToastTimer = window.setTimeout(() => {
        this.actionToast = '';
        this.actionToastTimer = 0;
      }, 2200);
    },
    clearActionToast() {
      if (this.actionToastTimer) clearTimeout(this.actionToastTimer);
      this.actionToastTimer = 0;
      this.actionToast = '';
    },
    editListedCard(card) {
      this.beginCardAction(card);
      if (!cardEditableOnWeb(card)) {
        this.showActionToast(this.$t('study.editLocked'));
        return;
      }
      this.settingsOpen = false;
      this.addingCard = false;
      this.viewerExpanded = false;
      this.inspectedCard = card;
      this.inspectorMode = 'edit';
    },
    openFolderPicker(card, { bulk = false } = {}) {
      if (!this.deck) return;
      const cards = bulk ? this.selectedCards : [card];
      if (!cards.length) return;
      this.bulkAction = bulk;
      this.actionCards = cards;
      this.beginCardAction(cards[0]);
      this.actionFolders = visibleFolders(
        parseDeckFolders(this.deck.decks, this.deck.name),
        this.subdeckCounts,
        cards.map((item) => item.subdeckId),
      );
      const current = this.actionCurrentFolder;
      this.folderSelectedId = current
        ? null
        : (rootFolderId(this.actionFolders, this.subdeckCounts) ?? null);
      this.folderPickerOpen = true;
    },
    async createFolderFromPicker({ parent, name }) {
      if (!this.deck || this.foldersBusy || this.actionBusy) return;
      this.actionError = '';
      try {
        const beforeIds = new Set(parseDeckFolders(this.deck.decks, this.deck.name).map((f) => String(f.id)));
        const next = addFolder(this.deck.decks, parent?.fullPath ?? null, name, this.deck.name);
        await this.persistFolders(next);
        this.actionFolders = visibleFolders(
          parseDeckFolders(this.deck.decks, this.deck.name),
          this.subdeckCounts,
          this.actionCards.map((item) => item.subdeckId),
        );
        const created = this.actionFolders.find((f) => !beforeIds.has(String(f.id)));
        if (created) this.folderSelectedId = created.id;
      } catch (error) {
        this.actionError = this.folderErrorText(error);
      }
    },
    async confirmMoveToFolder() {
      const cards = this.actionCards;
      if (!cards.length || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        await moveCardsToSubdeck(this.deck, cards, this.folderSelectedId);
        const subdeckId = Number(this.folderSelectedId) || 0;
        const ids = new Set(cards.map((card) => card.id));
        this.cards = this.cards.map((row) => (ids.has(row.id) ? { ...row, subdeckId } : row));
        if (this.inspectedCard && ids.has(this.inspectedCard.id)) {
          this.inspectedCard = { ...this.inspectedCard, subdeckId };
        }
        this.folderPickerOpen = false;
        if (this.bulkAction) this.exitCheckboxMode();
        this.showActionToast(cards.length > 1 ? this.$t('deck.movedMany') : this.$t('study.moved'));
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
      } finally {
        this.actionBusy = false;
      }
    },
    async openDeckPicker(card, { bulk = false } = {}) {
      if (!this.deck) return;
      const cards = bulk ? this.selectedCards : [card];
      if (!cards.length) return;
      this.bulkAction = bulk;
      this.actionCards = cards;
      this.beginCardAction(cards[0]);
      let decks = cachedDeckList();
      if (!decks) {
        try {
          decks = await fetchDeckList();
        } catch (error) {
          this.actionError = error.message || this.$t('study.actionError');
          this.otherDecks = [];
          this.deckPickerOpen = true;
          return;
        }
      }
      this.otherDecks = (decks || []).filter((deck) => (
        deck.id !== this.deck.id && deck.canStudy && deck.canEdit !== false
      ));
      this.deckPickerOpen = true;
    },
    async chooseTargetDeck(item) {
      const deck = this.otherDecks.find((row) => row.id === item.id);
      if (!deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        const full = await fetchDeck(deck.id);
        if (!full.canEdit) {
          this.actionError = this.$t('study.actionError');
          this.actionBusy = false;
          return;
        }
        const folders = visibleFolders(parseDeckFolders(full.decks, full.name));
        this.targetDeck = full;
        this.targetFolders = folders;
        this.targetFolderSelectedId = rootFolderId(folders);
        this.deckPickerOpen = false;
        this.actionBusy = false;
        if (folderHasChildren(folders)) {
          this.targetFolderOpen = true;
          return;
        }
        await this.performMoveToDeck(full, this.targetFolderSelectedId);
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
        this.actionBusy = false;
      }
    },
    async confirmMoveToDeck() {
      if (!this.targetDeck) return;
      await this.performMoveToDeck(this.targetDeck, this.targetFolderSelectedId);
    },
    async performMoveToDeck(targetDeck, subdeckId) {
      const cards = this.actionCards.length ? this.actionCards : (this.actionCard ? [this.actionCard] : []);
      if (!cards.length || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      const moved = [];
      try {
        for (const card of cards) {
          await moveCardToAnotherDeck(this.deck, card, targetDeck, subdeckId);
          moved.push(card.id);
        }
        this.removeListedCards(moved);
        this.deckPickerOpen = false;
        this.targetFolderOpen = false;
        if (this.bulkAction) this.exitCheckboxMode();
        this.showActionToast(cards.length > 1 ? this.$t('deck.movedMany') : this.$t('study.moved'));
      } catch (error) {
        if (moved.length) this.removeListedCards(moved);
        this.actionError = error.message || this.$t('study.actionError');
        if (!this.targetFolderOpen && !this.deckPickerOpen) {
          this.showActionToast(this.actionError);
        }
      } finally {
        this.actionBusy = false;
      }
    },
    async copySelectedCards() {
      const cards = this.editableSelection(this.selectedCards);
      if (!cards || !this.deck || this.actionBusy || this.selectionTooLarge('copy')) return;
      this.actionBusy = true;
      try {
        const copies = [];
        for (const card of cards) copies.push(await copyDeckCard(this.deck, card));
        this.noteCreatedCards(copies);
        this.exitCheckboxMode();
        this.showActionToast(cards.length > 1 ? this.$t('deck.copiedMany') : this.$t('deck.copied'));
      } catch (error) {
        this.showActionToast(error.message || this.$t('study.actionError'));
      } finally {
        this.actionBusy = false;
      }
    },
    async copyListedCard(card) {
      if (!this.deck || this.actionBusy) return;
      this.beginCardAction(card);
      if (!cardEditableOnWeb(card)) {
        this.showActionToast(this.$t('editor.lockedOcclusion'));
        return;
      }
      this.actionBusy = true;
      try {
        const copy = await copyDeckCard(this.deck, card);
        this.noteCreatedCards([copy]);
        this.showActionToast(this.$t('deck.copied'));
      } catch (error) {
        this.showActionToast(error.message || this.$t('study.actionError'));
      } finally {
        this.actionBusy = false;
      }
    },
    openReverse(card, { bulk = false } = {}) {
      const cards = bulk ? this.selectedCards : [card];
      if (!this.editableSelection(cards)) return;
      if (bulk && this.selectionTooLarge('reverse')) return;
      for (const row of cards) {
        const fields = reversedCardFields(row);
        if (!fields) {
          this.showActionToast(this.$t('deck.reverseUnavailable'));
          return;
        }
        if (containsClozeMarkup(fields[1])) {
          this.showActionToast(this.$t('editor.clozeFrontOnly'));
          return;
        }
      }
      this.bulkAction = bulk;
      this.actionCards = cards;
      this.beginCardAction(cards[0]);
      this.reverseOpen = true;
    },
    async confirmReverse() {
      const cards = this.actionCards;
      if (!cards.length || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        const reversed = [];
        for (const card of cards) reversed.push(await reverseDeckCard(this.deck, card));
        this.noteCreatedCards(reversed);
        this.reverseOpen = false;
        if (this.bulkAction) this.exitCheckboxMode();
        this.showActionToast(cards.length > 1 ? this.$t('deck.reversedMany') : this.$t('deck.reversed'));
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
      } finally {
        this.actionBusy = false;
      }
    },
    openDelete(card) {
      this.bulkAction = false;
      this.actionCards = [card];
      this.beginCardAction(card);
      this.deleteOpen = true;
    },
    openSelectionDelete() {
      const cards = this.selectedCards;
      if (!cards.length) return;
      this.bulkAction = true;
      this.actionCards = cards;
      this.beginCardAction(cards[0]);
      this.selectionMoreOpen = false;
      this.deleteOpen = true;
    },
    async confirmDelete() {
      const cards = this.actionCards;
      if (!cards.length || !this.deck || this.actionBusy) return;
      this.actionBusy = true;
      this.actionError = '';
      try {
        await deleteDeckCards(this.deck, cards);
        this.removeListedCards(cards.map((card) => card.id));
        this.deleteOpen = false;
        if (this.bulkAction) this.exitCheckboxMode();
        this.showActionToast(cards.length > 1 ? this.$t('deck.deletedMany') : this.$t('study.deleted'));
      } catch (error) {
        this.actionError = error.message || this.$t('study.actionError');
      } finally {
        this.actionBusy = false;
      }
    },
    noteCreatedCards(created) {
      const add = created.length;
      if (!add || !this.deck) return;
      this.deck = cacheDeck({ ...this.deck, cardCount: (this.deck.cardCount || 0) + add });
      if (isDefaultCardBrowseQuery(this.effectiveBrowseQuery)) {
        this.cards = created.concat(this.cards);
        this.cardTotal += add;
      } else {
        this.resetAndLoadCards();
      }
      this.statsPending = true;
      this.loadListStats(this.deck.id);
      this.refreshAppSplit?.();
    },
    removeListedCard(cardId) {
      this.removeListedCards([cardId]);
    },
    removeListedCards(cardIds) {
      const ids = new Set(cardIds);
      const replacement = replacementAfterRemoval(this.visibleCards, ids, this.inspectedCard?.id);
      const removed = this.cards.filter((row) => ids.has(row.id)).length;
      this.cards = this.cards.filter((row) => !ids.has(row.id));
      if (removed && this.deck) {
        this.cardTotal = Math.max(0, this.cardTotal - removed);
        this.deck = cacheDeck({
          ...this.deck,
          cardCount: Math.max(0, (this.deck.cardCount || 0) - removed),
        });
      }
      if (replacement === null) this.closeInspector();
      else if (replacement) this.inspectedCard = replacement;
      if (Object.keys(this.selectedIds).some((id) => ids.has(id))) {
        const next = { ...this.selectedIds };
        for (const id of ids) delete next[id];
        this.selectedIds = next;
      }
      this.statsPending = true;
      this.loadListStats(this.deck?.id);
      this.refreshAppSplit?.();
    },
    onCardSaved({ card, extra, created, keepOpen, imported }) {
      if (imported?.length) {
        const add = imported.length;
        this.deck = cacheDeck({ ...this.deck, cardCount: (this.deck.cardCount || 0) + add });
        if (isDefaultCardBrowseQuery(this.effectiveBrowseQuery)) {
          this.cards = imported.concat(this.cards);
          this.cardTotal += add;
        } else {
          this.resetAndLoadCards();
        }
        this.statsPending = true;
        this.loadListStats(this.deck.id);
        this.refreshAppSplit?.();
        return;
      }
      if (created) {
        const add = extra ? 2 : 1;
        this.deck = cacheDeck({ ...this.deck, cardCount: (this.deck.cardCount || 0) + add });
        if (isDefaultCardBrowseQuery(this.effectiveBrowseQuery)) {
          const prepend = extra ? [extra, card] : [card];
          this.cards = prepend.concat(this.cards);
          this.cardTotal += add;
        } else {
          this.resetAndLoadCards();
        }
      } else {
        this.cards = this.cards.map((row) => (row.id === card.id ? { ...row, ...card } : row));
        if (this.inspectedCard?.id === card.id) this.inspectedCard = { ...this.inspectedCard, ...card };
      }
      if (!keepOpen) {
        this.addingCard = false;
        if (!this.paneEmbedded) this.closeInspector();
      }
      this.statsPending = true;
      this.loadListStats(this.deck.id);
      this.refreshAppSplit?.();
    },
  },
};
</script>

<style scoped>
.detail-page {
  text-align: left;
  min-height: 100%;
  padding: 12px 28px 48px;
  background-color: var(--page-bg);
  background-image: none;
}
.detail-page.selecting { padding-bottom: 112px; }
.detail { text-align: left; }
.generation-hold {
  min-height: calc(100dvh - 24px);
  display: flex;
  flex-direction: column;
}
.generation-copy {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12px;
  padding: 48px 24px;
}
.generation-copy h1 {
  margin: 0;
  max-width: 36rem;
  font-size: 1.5rem;
  font-weight: 650;
  line-height: 1.25;
}
.generation-copy p {
  margin: 0;
  max-width: 28rem;
  color: var(--text-secondary);
  line-height: 1.45;
}
.generation-copy .error { color: var(--error); }
.generation-spin {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 3px solid color-mix(in srgb, var(--blue-button) 25%, transparent);
  border-top-color: var(--blue-button);
  animation: generation-spin 0.8s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .generation-spin { animation: none; }
}
@keyframes generation-spin { to { transform: rotate(360deg); } }
.topbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 8px;
}
.back {
  display: none;
  align-items: center;
  gap: 2px;
  margin-right: auto;
  color: var(--blue-button);
  text-decoration: none;
  font-weight: 600;
}
.back svg { width: 18px; height: 18px; display: block; }
.tools { display: flex; align-items: center; gap: 8px; }
.tool {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 36px;
  height: 36px;
  padding: 0 10px;
  border: 0;
  border-radius: 18px;
  background: var(--card-bg);
  color: var(--blue-button);
  cursor: pointer;
  box-shadow: 0 0 0 1px var(--card-list-border);
}
.tool svg { width: 18px; height: 18px; display: block; }
.tool.add { color: var(--title); }
.add-label {
  font-size: 0.95rem;
  font-weight: 600;
  white-space: nowrap;
}
.hero { margin: 18px 0 0; }
h1 {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: var(--title);
  margin: 0 0 8px;
}
.title-line { margin-bottom: 10px; }
.sub { margin: 0; font-size: 1rem; color: var(--text-secondary); }
.study-wrap { padding-top: 0; }
.folder-back {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 18px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.folder-back svg { width: 18px; height: 18px; display: block; }
.study-btn {
  width: 100%;
  height: 64px;
  border-radius: 20px !important;
  font-size: 1.125rem !important;
  letter-spacing: 0 !important;
  font-weight: 600 !important;
  padding: 0 !important;
  background: var(--blue-button) !important;
  color: var(--button-text) !important;
  border: none !important;
}
.apple-study-notice {
  margin: 0;
  padding: 16px 18px;
  border: 1px solid var(--stat-card-border);
  border-radius: 24px;
  background: var(--card-bg);
  color: var(--text);
}
.cta { color: var(--text-secondary); margin: 28px 0 0; font-size: 0.9rem; }
.cta a { color: var(--blue-button); }
.cards { margin-top: 6px; padding-top: 0; padding-bottom: 8px; }
.browse-sticky {
  position: sticky;
  top: 0;
  z-index: 6;
  margin: 0 -28px 12px;
  padding: 12px 28px 0;
  background-color: var(--page-bg);
  background-image: none;
  box-shadow: 0 12px 18px -14px rgba(15, 23, 42, 0.28);
}
.cards-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.cards-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.browse-cancel {
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  padding: 6px 4px;
}
.cards h2 {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  color: var(--title);
}
.mode-tabs {
  display: inline-flex;
  flex: 0 0 auto;
  padding: 3px;
  border-radius: 10px;
  background: var(--inset-bg);
}
.mode-tabs button {
  border: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
}
.mode-tabs button.on {
  background: var(--card-bg);
  color: var(--title);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.browse-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0 0 12px;
  background: transparent;
}
.browse-bar.locked { opacity: 0.5; }
.browse-search {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
}
.browse-filters {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 0 0 auto;
  height: 48px;
  border: 1px solid var(--search-border);
  border-radius: 999px;
  background: var(--search-bg);
  color: var(--title);
  box-shadow: 0 2px 2px var(--search-shadow);
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  padding: 0 16px;
  white-space: nowrap;
}
.browse-filters.active {
  border-color: var(--blue-button);
  background: var(--blue-button);
  color: var(--button-text);
}
.browse-filters:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 3px;
}
.browse-filters:disabled { cursor: default; }
.browse-duplicates {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  flex: 0 0 auto;
  height: 48px;
  border: 0;
  border-radius: 999px;
  background: var(--violet-button);
  color: var(--violet-button-text);
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0 18px;
  white-space: nowrap;
  box-shadow: 0 6px 18px color-mix(in srgb, var(--violet-button) 30%, transparent);
}
.browse-duplicates:hover:not(:disabled) {
  background: var(--violet-button-hover);
}
.browse-duplicates.active {
  background: var(--secondary-btn-bg);
  color: var(--secondary-btn-text);
  box-shadow: none;
}
.browse-duplicates:disabled {
  opacity: 0.55;
  cursor: default;
}
.browse-duplicates:focus-visible {
  outline: 2px solid var(--violet-button);
  outline-offset: 3px;
}
.dup-mode-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.dup-summary-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-radius: 16px;
  background: var(--card-bg);
  border: 1px solid var(--card-list-border, var(--card-border));
}
.dup-summary-bar strong {
  display: block;
  font-size: 0.96rem;
  color: var(--title);
}
.dup-summary-bar span {
  font-size: 0.84rem;
  color: var(--text-secondary);
}
.dup-summary-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.dup-link-btn {
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
.dup-link-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.dup-link-btn-danger {
  color: var(--error);
}
.dup-filter-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.dup-chip {
  border: 1px solid var(--search-border);
  background: var(--card-bg);
  color: var(--text);
  border-radius: 999px;
  padding: 6px 12px;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}
.dup-chip.on {
  background: var(--blue-button);
  border-color: var(--blue-button);
  color: var(--button-text);
}
.dup-kind-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 700;
}
.dup-kind-tag.exact {
  background: color-mix(in srgb, var(--error) 14%, transparent);
  color: var(--error);
}
.dup-kind-tag.similar {
  background: color-mix(in srgb, var(--blue-button) 14%, transparent);
  color: var(--blue-button);
}
.dup-group-row.selected {
  border-color: var(--blue-button);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--blue-button) 22%, transparent);
}
.dup-state-card {
  text-align: center;
  padding: 32px 20px;
  border-radius: 20px;
  background: var(--card-bg);
  border: 1px solid var(--card-list-border, var(--card-border));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.dup-state-card h3 {
  margin: 0;
  font-size: 1.08rem;
  color: var(--title);
}
.dup-state-card p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text);
}
.dup-state-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 4px;
}
.dup-dismissed-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
  color: var(--text-secondary);
}
.show-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin-top: 8px;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}
.show-more svg { width: 12px; height: 12px; }
.show-more:disabled { opacity: 0.55; }
.card-rows { display: grid; gap: 18px; }
.card-row {
  position: relative;
  display: block;
  width: 100%;
  text-align: left;
  border: 1px solid var(--card-list-border);
  background: var(--card-bg);
  border-radius: 20px;
  padding: 0;
  box-shadow: none;
  color: inherit;
  font: inherit;
  overflow: hidden;
}
.card-open {
  display: block;
  width: 100%;
  text-align: left;
  border: 0;
  background: transparent;
  padding: 16px;
  box-shadow: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.card-row.has-menu .q,
.card-row.has-menu .card-tags {
  padding-right: 28px;
}
.card-row.selected,
.card-row.checked {
  border-color: var(--blue-button);
  box-shadow: 0 0 0 1px var(--blue-button);
}
.select-hit {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.select-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  border: 1.5px solid color-mix(in srgb, var(--text) 40%, transparent);
  background: color-mix(in srgb, var(--card-bg) 88%, transparent);
  color: var(--button-text);
}
.select-box.on {
  background: var(--blue-button);
  border-color: var(--blue-button);
}
.select-box svg { width: 14px; height: 14px; display: block; }
.selection-backdrop {
  position: fixed;
  inset: 0;
  z-index: 39;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: default;
}
.selection-root {
  position: fixed;
  bottom: 0;
  z-index: 40;
}
.filtered-study-fab-wrap {
  position: sticky;
  bottom: max(18px, env(safe-area-inset-bottom));
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  pointer-events: none;
  z-index: 25;
}
.filtered-study-fab-wrap.mobile-only-fab-wrap {
  display: none;
}
.duplicates-fab {
  display: none;
  background: var(--violet-button);
  color: var(--violet-button-text);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--violet-button) 34%, transparent);
}
.duplicates-fab:hover:not(:disabled) {
  background: var(--violet-button-hover);
}
@media (max-width: 767px) {
  .browse-duplicates {
    display: none;
  }
  .filtered-study-fab-wrap.mobile-only-fab-wrap {
    display: flex;
  }
  .duplicates-fab {
    display: inline-flex;
  }
  .filtered-study-fab-wrap.has-left-fab {
    justify-content: flex-start;
  }
}
.filtered-study-fab {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 12px 20px;
  border: 0;
  border-radius: 999px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--blue-button) 34%, transparent);
  transition: transform 0.12s ease, opacity 0.15s ease;
}
.filtered-study-fab svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.filtered-study-fab:active:not(:disabled) {
  transform: scale(0.98);
}
.filtered-study-fab:disabled {
  opacity: 0.55;
  cursor: default;
}
.filtered-study-fab:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 3px;
}
.selection-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 6px 12px calc(6px + env(safe-area-inset-bottom));
  background: var(--card-bg);
  border-top: 0.5px solid color-mix(in srgb, var(--text) 14%, transparent);
  box-shadow: 0 -8px 24px rgba(15, 23, 42, 0.08);
}
.bar-icon,
.bar-text {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 1.05rem;
  font-weight: 500;
  cursor: pointer;
}
.bar-icon :deep(.tabler-icon) { width: 24px; height: 24px; }
.bar-icon.danger,
.bar-icon.danger :deep(.tabler-icon) { color: #ff3b30; }
.bar-icon:disabled,
.bar-text:disabled { opacity: 0.4; cursor: default; }
.selection-trailing { display: inline-flex; align-items: center; gap: 4px; }
.selection-status { margin: 4px 10px; font-size: 0.9rem; color: var(--secondary-text); }
.selection-status.danger { color: #ff3b30; }
.selection-flag-lead { display: inline-flex; align-items: center; gap: 10px; }
.selection-flag-emoji { font-size: 1.05rem; line-height: 1; }
.selection-flag-on { color: var(--blue-button) !important; }
.selection-flag-partial { font-weight: 700; color: var(--secondary-text); }
.selection-menu {
  position: absolute;
  right: 8px;
  bottom: calc(100% + 8px);
  width: min(280px, calc(100% - 16px));
  padding: 6px;
  background: color-mix(in srgb, var(--card-bg) 88%, transparent);
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  border: 0.5px solid color-mix(in srgb, var(--text) 12%, transparent);
  border-radius: 14px;
  box-shadow: 0 10px 40px rgba(15, 23, 42, 0.22);
}
.selection-item {
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 8px 12px !important;
  border: 0 !important;
  border-radius: 8px !important;
  background: transparent !important;
  color: var(--title) !important;
  font: inherit !important;
  font-size: 1.0625rem !important;
  font-weight: 400 !important;
  text-align: left;
  cursor: pointer;
}
.selection-item :deep(.tabler-icon) { color: var(--text); }
.selection-item:hover { background: color-mix(in srgb, var(--text) 8%, transparent) !important; }
.skeleton-row { padding: 16px; }
.action-toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  z-index: 95;
  transform: translateX(-50%);
  padding: 10px 16px;
  border-radius: 12px;
  background: #0f172a;
  color: #fff;
  font-size: 0.92rem;
  font-weight: 650;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.28);
  pointer-events: none;
}
:global(html[data-theme='dark']) .action-toast {
  background: #f8fafc;
  color: #0f172a;
}
.skeleton-row .q-line { margin-top: 10px; }
.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.card-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
}
.card-tag.today { color: var(--tag-today-fg); background: var(--tag-today-bg); }
.card-tag.tomorrow { color: var(--tag-tomorrow-fg); background: var(--tag-tomorrow-bg); }
.card-tag.inDays { color: var(--tag-later-fg); background: var(--tag-later-bg); }
.card-tag.recent {
  color: var(--tag-recent-fg);
  background: var(--tag-recent-bg);
  font-weight: 800;
  letter-spacing: 0.02em;
}
.tag-icon { width: 12px; height: 12px; flex: 0 0 auto; }
.q {
  font-size: 1rem;
  font-weight: 500;
  color: var(--title);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-rule {
  height: 1px;
  margin: 16px -16px;
  background-image: repeating-linear-gradient(
    to right,
    var(--card-dash) 0 3px,
    transparent 3px 6px
  );
}
.a {
  font-size: 1rem;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-media {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  color: var(--text-secondary);
}
.media-icon { width: 20px; height: 20px; display: block; }
.error { color: var(--error); }
.empty { color: var(--text-secondary); }
@media (max-width: 899px) {
  .back { display: inline-flex; }
  .detail-page { padding: 8px 16px 40px; }
  .browse-sticky {
    margin-left: -16px;
    margin-right: -16px;
    padding-left: 16px;
    padding-right: 16px;
  }
}
@media (max-width: 599px) {
  .add-label { display: none; }
  .tool.add { padding: 0; }
}
</style>
