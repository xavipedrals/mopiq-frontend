<template>
  <div class="split-root" :class="{ 'is-list': isListRoute, 'is-detail': !isListRoute, 'has-inspector': inspectorOpen }">
    <aside class="sidebar" :aria-label="$t('decks.title')">
      <div class="sidebar-top">
        <template v-if="scopedFolder">
          <div class="folder-scope-bar" data-testid="library-folder-header">
            <button
              type="button"
              class="folder-back-btn"
              data-testid="library-folder-back"
              @click="openFolder(null)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>{{ $t('decks.title') }}</span>
            </button>
            <div class="folder-scope-title">
              <LibraryFolderIcon
                :emoji="scopedFolder.emoji"
                :color="scopedFolder.backgroundColor"
                :pending="scopedFolder.emojiPending || scopedFolder.backgroundColorPending"
                size="sm"
              />
              <span class="folder-scope-name">{{ scopedFolder.name }}</span>
            </div>
            <button
              type="button"
              class="row-menu-btn"
              :aria-label="$t('deck.folderActions')"
              data-testid="library-scoped-folder-actions"
              :disabled="libraryBusy"
              @click.stop="openFolderMenu(scopedFolder, $event)"
            >
              <StudyMenuIcon name="dotsVertical" />
            </button>
          </div>
        </template>
        <template v-else>
          <div class="profile-and-streak">
          <router-link
            :to="profileTo"
            class="profile-card"
            :class="{ selected: isProfile }"
          >
            <img
              class="avatar"
              :src="avatarSrc"
              alt=""
              @error="onAvatarError"
            >
            <div class="profile-copy">
              <div class="profile-name">{{ profileName }}</div>
              <div class="profile-level">{{ $t('profile.level', { level: profileLevel }) }}</div>
            </div>
          </router-link>
          <StudyStreakPanel v-if="!isPreview" />
          </div>
          <a
            class="download-row"
            :href="storeUrl"
            target="_blank"
            rel="noopener"
          >
            <svg class="download-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="7" y="2.5" width="10" height="19" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/>
              <path d="M12 7.5v6.2M9.6 11.4L12 13.8l2.4-2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M10 18.2h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <span>{{ $t('common.downloadApp') }}</span>
          </a>
        </template>
        <label v-if="!isEmptyLibrary" class="search ios-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="M16 16l4.2 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <input
            v-model="searchText"
            type="search"
            data-testid="library-search-input"
            :placeholder="hasFolders ? $t('library.searchPlaceholder') : $t('decks.search')"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
          >
          <button
            v-if="searchText"
            type="button"
            class="search-clear"
            data-testid="library-search-clear"
            :aria-label="$t('common.clear')"
            @click="searchText = ''"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
            </svg>
          </button>
        </label>
      </div>
      <div class="sidebar-list">
        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="libraryError" class="library-banner-error" role="alert">{{ libraryError }}</p>
        <div v-if="showSkeleton" class="deck-rows" aria-busy="true">
          <div v-for="n in 5" :key="n" class="deck-row skeleton">
            <SkeletonBlock class="topic-icon" w="36px" h="36px" radius="10px" />
            <div class="deck-copy">
              <SkeletonBlock w="72%" h="1.05rem" radius="6px" />
              <SkeletonBlock w="54%" h="0.9rem" radius="5px" />
            </div>
          </div>
        </div>
        <DeckPlaceholder v-else-if="isEmptyLibrary && !wideSplit" />
        <p v-else-if="isEmptyLibrary" class="empty">{{ $t('decks.emptyTitle') }}</p>
        <div
          v-else-if="visibleFolders.length === 0 && visibleDecks.length === 0"
          class="library-empty-state"
          data-testid="library-empty-state"
        >
          <template v-if="isSearching">
            <p class="empty">{{ $t('library.noResults') }}</p>
          </template>
          <template v-else-if="scopedFolder">
            <div class="empty-folder-card">
              <div class="empty-folder-glyph" aria-hidden="true">
                <StudyMenuIcon name="folder" />
              </div>
              <p class="empty-folder-title">{{ $t('library.emptyFolder') }}</p>
              <p class="empty-folder-sub">{{ $t('library.emptyFolderSubtitle', { folder: scopedFolder.name }) }}</p>
              <button
                type="button"
                class="empty-folder-primary"
                data-testid="library-empty-create-deck"
                :disabled="libraryBusy"
                @click="openAddDeckInFolder"
              >
                {{ $t('library.createDeck') }}
              </button>
              <button
                v-if="decksOutsideScopedFolder.length > 0"
                type="button"
                class="empty-folder-secondary"
                data-testid="library-empty-add-existing"
                :disabled="libraryBusy"
                @click="openPickDecksForScopedFolder"
              >
                {{ $t('library.addExisting') }}
              </button>
            </div>
          </template>
          <p v-else class="empty">{{ $t('decks.emptyTitle') }}</p>
        </div>
        <div v-else class="deck-rows">
          <template v-if="visibleFolders.length > 0">
            <div class="library-section-head">
              <span class="library-section-title">{{ $t('library.folders') }}</span>
              <div v-if="!scopedFolder && !isSearching" class="library-section-actions">
                <button
                  type="button"
                  class="folder-sort-pill"
                  data-testid="library-folder-sort-menu"
                  :aria-label="$t('library.sortAccessibility')"
                  :aria-expanded="contextMenu?.kind === 'folderSort' ? 'true' : 'false'"
                  aria-haspopup="menu"
                  @click.stop="openFolderSortMenu($event)"
                >
                  <StudyMenuIcon name="arrowsSort" />
                  <span>{{ folderSortPillTitle }}</span>
                  <StudyMenuIcon name="chevronDown" class="sort-pill-chevron" />
                </button>
                <button
                  type="button"
                  class="library-section-action"
                  data-testid="library-section-new-folder"
                  :title="$t('library.newFolder')"
                  :aria-label="$t('library.newFolder')"
                  :disabled="libraryBusy"
                  @click="openCreateFolder()"
                >
                  + {{ $t('library.newFolder') }}
                </button>
              </div>
            </div>
            <div
              v-for="folder in visibleFolders"
              :key="`folder:${folder.id}`"
              class="library-folder-row"
              :class="{
                'is-drop-target': dropFolderId === folder.id,
                'is-drop-before': folderDropTargetId === folder.id && folderDropEdge === 'top',
                'is-drop-after': folderDropTargetId === folder.id && folderDropEdge === 'bottom',
                'is-folder-dragging': dragFolderId === folder.id,
                'is-nav-focused': focusedNavItem === `folder:${folder.id}`,
              }"
              :data-nav-key="`folder:${folder.id}`"
              :data-testid="`library-folder-${folder.id}`"
              :data-folder-name="folder.name"
              :data-pinned="isCustomFolderOrderingActive && isFolderPinned(folder.id) ? 'true' : 'false'"
              @contextmenu.prevent="openFolderMenu(folder, $event)"
              @dragover.prevent="onFolderDragOver(folder, $event)"
              @dragleave="onFolderDragLeave(folder, $event)"
              @drop.prevent="onFolderDrop(folder, $event)"
            >
              <div
                v-if="folderDropTargetId === folder.id && folderDropEdge === 'top'"
                class="folder-drop-indicator is-top"
                aria-hidden="true"
              >
                <span class="folder-drop-dot"></span>
                <span class="folder-drop-line"></span>
              </div>
              <button
                type="button"
                class="library-folder-main"
                @click="openFolder(folder.id)"
              >
                <LibraryFolderIcon
                  :emoji="folder.emoji"
                  :color="folder.backgroundColor"
                  :pending="folder.emojiPending || folder.backgroundColorPending"
                  :drop-target="dropFolderId === folder.id"
                  size="row"
                />
                <span class="deck-copy">
                  <span class="folder-title-row">
                    <span class="folder-name">{{ folder.name }}</span>
                    <span
                      v-if="isCustomFolderOrderingActive && isFolderPinned(folder.id)"
                      class="folder-pinned-badge"
                      :data-testid="`library-folder-pinned-badge-${folder.id}`"
                    >
                      <StudyMenuIcon name="pinFilled" />
                      <span>{{ $t('library.pinned') }}</span>
                    </span>
                  </span>
                  <span class="deck-sub"><span class="deck-sub-text">{{ folderSubtitle(folder) }}</span></span>
                </span>
              </button>
              <template v-if="isCustomFolderOrderingActive">
                <button
                  type="button"
                  class="folder-pin-btn"
                  :class="{ pinned: isFolderPinned(folder.id) }"
                  :aria-label="isFolderPinned(folder.id) ? $t('library.unpinFolder') : $t('library.pinFolder')"
                  :aria-pressed="isFolderPinned(folder.id) ? 'true' : 'false'"
                  :title="isFolderPinned(folder.id) ? $t('library.unpinFolder') : $t('library.pinFolder')"
                  :data-testid="`library-folder-pin-${folder.id}`"
                  :disabled="libraryBusy"
                  @click.stop="togglePinFolder(folder)"
                >
                  <StudyMenuIcon :name="isFolderPinned(folder.id) ? 'pinFilled' : 'pin'" />
                </button>
                <span
                  class="folder-drag-handle"
                  :draggable="!libraryBusy"
                  :data-testid="`library-folder-drag-${folder.id}`"
                  aria-hidden="true"
                  @dragstart="onFolderDragStart(folder, $event)"
                  @dragend="onFolderDragEnd"
                >
                  <StudyMenuIcon name="menuBars" />
                </span>
              </template>
              <button
                type="button"
                class="row-menu-btn"
                :aria-label="$t('deck.folderActions')"
                :data-testid="`library-folder-menu-${folder.id}`"
                :disabled="libraryBusy"
                @click.stop="openFolderMenu(folder, $event)"
              >
                <StudyMenuIcon name="dotsVertical" />
              </button>
              <span
                v-if="!isCustomFolderOrderingActive"
                class="folder-chevron"
                aria-hidden="true"
                @click="openFolder(folder.id)"
              >
                <StudyMenuIcon name="chevronRight" />
              </span>
              <div
                v-if="folderDropTargetId === folder.id && folderDropEdge === 'bottom'"
                class="folder-drop-indicator is-bottom"
                aria-hidden="true"
              >
                <span class="folder-drop-dot"></span>
                <span class="folder-drop-line"></span>
              </div>
            </div>
          </template>

          <template v-if="visibleDecks.length > 0">
            <div v-if="showDeckSectionHeading" class="library-section-head">
              <span class="library-section-title">{{ deckSectionHeading }}</span>
            </div>
            <div
              v-for="deck in visibleDecks"
              :key="deck.id"
              class="deck-row-wrap"
            >
              <div
                v-if="isSearching && deckParentFolder(deck)"
                class="deck-parent-folder-tag"
                :data-testid="`library-deck-folder-tag-${deck.id}`"
              >
                <StudyMenuIcon name="folder" />
                <span>{{ deckParentFolder(deck).name }}</span>
              </div>
              <div
                class="deck-row-shell"
                :class="{
                  selected: selectedDeckId === deck.id,
                  dragging: dragDeckId === deck.id,
                  'is-nav-focused': focusedNavItem === `deck:${deck.id}`,
                }"
                :data-nav-key="`deck:${deck.id}`"
                :draggable="hasFolders && !libraryBusy"
                :data-testid="`library-deck-${deck.id}`"
                @dragstart="onDeckDragStart(deck, $event)"
                @dragend="onDeckDragEnd"
                @contextmenu.prevent="openDeckMenu(deck, $event)"
              >
                <router-link
                  :to="deckTo(deck.id)"
                  class="deck-row"
                  :class="{ selected: selectedDeckId === deck.id, generating: deck.generationPhase === 'active' }"
                  :aria-busy="deck.generationPhase === 'active' ? 'true' : undefined"
                  @click="clearNavFocus"
                >
                  <div
                    class="topic-icon"
                    :class="{ bordered: selectedDeckId === deck.id }"
                    :style="topicIconStyle(deck)"
                  >
                    <span class="topic-glyph" aria-hidden="true" />
                  </div>
                  <div class="deck-copy">
                    <div class="deck-name">{{ deck.name }}</div>
                    <div
                      class="deck-sub"
                      :class="{ generating: deck.generationPhase === 'active', failed: deck.generationPhase === 'failed' }"
                    >
                      <span v-if="deck.generationPhase === 'active'" class="gen-spin" aria-hidden="true"></span>
                      <span class="deck-sub-text">{{ deckSubtitle(deck) }}</span>
                    </div>
                  </div>
                </router-link>
                <button
                  v-if="hasFolders"
                  type="button"
                  class="row-menu-btn deck-menu-btn"
                  :aria-label="$t('library.moveToFolder')"
                  :data-testid="`library-deck-menu-${deck.id}`"
                  :disabled="libraryBusy"
                  @click.stop="openDeckMenu(deck, $event)"
                >
                  <StudyMenuIcon name="dotsVertical" />
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
      <div v-if="!((isEmptyLibrary || showSkeleton) && isListRoute)" class="sidebar-add">
        <button type="button" class="add-btn" data-testid="library-add-deck" @click="openAddDeckInFolder">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
          {{ $t('decks.addADeck') }}
        </button>
        <button
          v-if="!scopedFolder && !isPreview"
          type="button"
          class="new-folder-btn"
          data-testid="library-new-folder"
          :title="$t('library.newFolder')"
          :aria-label="$t('library.newFolder')"
          :disabled="libraryBusy"
          @click="openCreateFolder()"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5V18a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M12 11v5M9.5 13.5h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </aside>
    <main class="detail-pane">
      <router-view v-if="showDetailPane" :key="detailReloadKey" />
    </main>
    <aside
      id="browse-inspector"
      class="inspector-pane"
      :class="{ open: inspectorOpen }"
      :aria-hidden="inspectorOpen ? 'false' : 'true'"
    ></aside>
    <CreateDeckSheet
      :open="addOpen"
      :is-premium="isPlusUser"
      @dismiss="onAddDeckDismiss"
      @created="onDeckCreated"
      @queued="onDeckQueued"
      @background="onDeckBackground"
    />
    <LibraryFolderSheet
      :open="folderSheetOpen"
      :folder="editingFolder"
      :snapshot="librarySnapshot"
      :saving="libraryBusy"
      :server-error="folderSheetError"
      @dismiss="closeFolderSheet"
      @save="saveFolderSheet"
    />
    <LibraryMoveSheet
      :open="moveSheetOpen"
      :mode="moveSheetMode"
      :decks-to-move="moveTargetDecks"
      :available-decks="decksOutsideScopedFolder"
      :folders="activeFolders"
      :current-folder-id="moveCurrentFolderId"
      :allows-new-folder="!scopedFolder"
      :saving="libraryBusy"
      :error="moveSheetError"
      @dismiss="closeMoveSheet"
      @choose-destination="onChooseMoveDestination"
      @create-folder-for-decks="onCreateFolderForMoveDecks"
      @confirm-pick-decks="onConfirmPickDecks"
    />
    <StudyConfirmSheet
      :open="Boolean(pendingDeleteFolder)"
      :title="$t('library.deleteFolder')"
      :message="$t('library.deleteFolderMessage')"
      :confirm-label="$t('library.deleteFolder')"
      :busy="libraryBusy"
      :error="deleteFolderError"
      @dismiss="closeDeleteFolder"
      @confirm="confirmDeleteFolder"
    />
    <Teleport to="body">
      <div v-if="contextMenu" class="lib-menu-root">
        <button type="button" class="lib-menu-backdrop" :aria-label="$t('common.close')" @click="contextMenu = null"></button>
        <section class="lib-menu-panel" role="menu" :style="contextMenu.style">
          <template v-if="contextMenu.kind === 'folder'">
            <template v-if="isCustomFolderOrderingActive && !scopedFolder">
              <button
                type="button"
                class="lib-menu-item"
                role="menuitem"
                data-testid="library-menu-pin"
                @click="togglePinFolder(contextMenu.folder); contextMenu = null"
              >
                <span>{{ isFolderPinned(contextMenu.folder.id) ? $t('library.unpinFolder') : $t('library.pinFolder') }}</span>
                <StudyMenuIcon :name="isFolderPinned(contextMenu.folder.id) ? 'pinOff' : 'pinFilled'" />
              </button>
              <button
                v-if="canMoveFolder(contextMenu.folder.id, -1)"
                type="button"
                class="lib-menu-item"
                role="menuitem"
                data-testid="library-menu-move-up"
                @click="moveFolderOffset(contextMenu.folder, -1); contextMenu = null"
              >
                <span>{{ $t('library.moveUp') }}</span>
                <StudyMenuIcon name="arrowUp" />
              </button>
              <button
                v-if="canMoveFolder(contextMenu.folder.id, 1)"
                type="button"
                class="lib-menu-item"
                role="menuitem"
                data-testid="library-menu-move-down"
                @click="moveFolderOffset(contextMenu.folder, 1); contextMenu = null"
              >
                <span>{{ $t('library.moveDown') }}</span>
                <StudyMenuIcon name="arrowDown" />
              </button>
              <div class="lib-menu-rule"></div>
            </template>
            <button type="button" class="lib-menu-item" role="menuitem" @click="startRenameFolder(contextMenu.folder)">
              <span>{{ $t('library.renameFolder') }}</span>
              <StudyMenuIcon name="edit" />
            </button>
            <div class="lib-menu-rule"></div>
            <button type="button" class="lib-menu-item danger" role="menuitem" @click="askDeleteFolder(contextMenu.folder)">
              <span>{{ $t('library.deleteFolder') }}</span>
              <StudyMenuIcon name="trash" />
            </button>
          </template>
          <template v-else-if="contextMenu.kind === 'folderSort'">
            <button
              v-for="option in folderSortOptions"
              :key="option.id"
              type="button"
              class="lib-menu-item"
              :class="{ active: folderOrderingPrefs.sortMode === option.id }"
              role="menuitemradio"
              :aria-checked="folderOrderingPrefs.sortMode === option.id ? 'true' : 'false'"
              :data-testid="`library-folder-sort-option-${option.id}`"
              @click="selectFolderSortMode(option.id)"
            >
              <span>{{ $t(option.menuKey) }}</span>
              <StudyMenuIcon :name="folderOrderingPrefs.sortMode === option.id ? 'checkSimple' : option.icon" />
            </button>
          </template>
          <template v-else-if="contextMenu.kind === 'deck'">
            <button type="button" class="lib-menu-item" role="menuitem" @click="openMoveForDeck(contextMenu.deck)">
              <span>{{ $t('library.moveToFolder') }}</span>
              <StudyMenuIcon name="folder" />
            </button>
          </template>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<script>
import { ANALYTICS_CONSENT_EVENT, trackProductEvent } from '../analytics';
import CreateDeckSheet from './Decks.vue';
import DeckPlaceholder from './DeckPlaceholder.vue';
import LibraryFolderIcon from './LibraryFolderIcon.vue';
import LibraryFolderSheet from './LibraryFolderSheet.vue';
import LibraryMoveSheet from './LibraryMoveSheet.vue';
import SkeletonBlock from './SkeletonBlock.vue';
import StudyConfirmSheet from './StudyConfirmSheet.vue';
import StudyMenuIcon from './StudyMenuIcon.vue';
import StudyStreakPanel from './StudyStreakPanel.vue';
import { listSharedGenerationJobs } from '../api/aiGeneration';
import { mapImportJob } from '../study/magicImport';
import { fetchDeckList, fetchMagicImportJob, fetchUserProfile } from '../api/mopiq';
import { cachedDeckList } from '../api/deckCache';
import {
  createLibraryFolder,
  deleteLibraryFolder,
  getCachedLibraryOrganization,
  loadLibraryOrganization,
  moveLibraryDecks,
  renameLibraryFolder,
  resolveLibraryFolderAppearances,
} from '../api/libraryOrganization';
import {
  LibraryMutationError,
  deckMatchesLibraryFilter,
  folderForDeck,
  foldersMatchingLibraryFilter,
} from '../study/libraryOrganization';
import {
  canMoveLibraryFolder,
  computeFolderLastUpdatedMap,
  defaultLibraryFolderOrderingPreferences,
  loadLibraryFolderOrderingPreferences,
  moveLibraryFolder,
  moveLibraryFolderByOffset,
  removeLibraryFolderOrdering,
  saveLibraryFolderOrderingPreferences,
  setLibraryFolderSortMode,
  sortLibraryFolders,
  toggleLibraryFolderPin,
  touchLibraryFolder,
} from '../study/libraryFolderOrdering';
import { getCurrentUser } from '../auth/session';
import {
  bindGenerationUser,
  generationForDeck,
  generationPhase,
  startGenerationPolling,
  subscribeGenerationJobs,
  trackGenerationJob,
} from '../study/generationJobs';
import { getAvatarImageName, sidebarTablerIconUrl } from '../utils';
import { getLevelAndPercentage } from '../profile/experience';
import { isProfilePremium } from '../pricing/entitlements';
import { APP_STORE_URL } from '../constants';
import { isCardViewerTypingTarget } from '../study/cardViewer';
import { registerGamepadNavigationHandler } from '../study/gamepadService';
import {
  DECK_NAV_ACTIONS,
  deckNavGamepadActionForButton,
  matchActionInBindings,
  readStudyControls,
  stepDeckNavFocus,
  subscribeStudyControls,
} from '../study/studyControls';

const WIDE_SPLIT_QUERY = '(min-width: 900px)';

export default {
  name: 'AppSplit',
  components: {
    CreateDeckSheet,
    DeckPlaceholder,
    LibraryFolderIcon,
    LibraryFolderSheet,
    LibraryMoveSheet,
    SkeletonBlock,
    StudyConfirmSheet,
    StudyMenuIcon,
    StudyStreakPanel,
  },
  provide() {
    return {
      refreshAppSplit: () => this.refreshDecks(),
      refreshAppProfile: () => this.loadProfile(),
      setInspectorOpen: (open) => { this.inspectorOpen = Boolean(open); },
      openCreateDeck: () => { this.openAddDeckInFolder(); },
      registerDeckDetailNav: (controller) => {
        this.activeDeckDetailNav = controller;
        return () => {
          if (this.activeDeckDetailNav === controller) {
            this.activeDeckDetailNav = null;
          }
        };
      },
    };
  },
  data() {
    return {
      pending: true,
      error: '',
      decks: cachedDeckList() || [],
      searchText: '',
      addOpen: false,
      addTargetFolderId: null,
      detailReloadKey: 0,
      avatarFailed: false,
      profile: null,
      storeUrl: APP_STORE_URL,
      inspectorOpen: false,
      generationJobs: [],
      wideSplit: window.matchMedia(WIDE_SPLIT_QUERY).matches,
      librarySnapshot: getCachedLibraryOrganization(),
      libraryBusy: false,
      libraryError: '',
      scopedFolderId: null,
      folderSheetOpen: false,
      editingFolder: null,
      folderSheetError: '',
      folderSheetPendingDecks: [],
      moveSheetOpen: false,
      moveSheetMode: 'move',
      moveTargetDecks: [],
      moveSheetError: '',
      pendingDeleteFolder: null,
      deleteFolderError: '',
      contextMenu: null,
      dragDeckId: null,
      dropFolderId: null,
      dragFolderId: null,
      folderDropTargetId: null,
      folderDropEdge: null,
      folderOrderingAccount: 'guest',
      folderOrderingPrefs: defaultLibraryFolderOrderingPreferences(),
      focusedNavItem: null,
      controls: readStudyControls(),
      lastNavActionAt: 0,
      activeDeckDetailNav: null,
    };
  },
  computed: {
    isPreview() {
      return Boolean(this.$route.meta.preview);
    },
    isListRoute() {
      return this.$route.name === 'decks' || this.$route.path === '/dev/split';
    },
    isProfile() {
      return this.$route.name === 'profile' || this.$route.path === '/dev/split/profile';
    },
    profileTo() {
      return this.isPreview ? '/dev/split/profile' : '/profile';
    },
    selectedDeckId() {
      return this.$route.params.deckId || '';
    },
    activeFolders() {
      return this.librarySnapshot?.activeFolders || [];
    },
    hasFolders() {
      return this.activeFolders.length > 0;
    },
    scopedFolder() {
      if (!this.scopedFolderId) return null;
      return this.activeFolders.find(f => f.id === this.scopedFolderId) || null;
    },
    isSearching() {
      return this.searchText.trim().length > 0;
    },
    showSkeleton() {
      return this.pending && this.decks.length === 0 && this.activeFolders.length === 0;
    },
    isEmptyLibrary() {
      return !this.pending && !this.error && this.decks.length === 0 && this.activeFolders.length === 0;
    },
    isCustomFolderOrderingActive() {
      return !this.isSearching && !this.scopedFolder && this.folderOrderingPrefs.sortMode === 'custom';
    },
    folderSortOptions() {
      return [
        { id: 'custom', menuKey: 'library.sortCustom', pillKey: 'library.sortCustom', icon: 'menuBars' },
        { id: 'name', menuKey: 'library.sortName', pillKey: 'library.sortNameShort', icon: 'sortAZ' },
        { id: 'lastUpdated', menuKey: 'library.sortLastUpdated', pillKey: 'library.sortLastUpdated', icon: 'history' },
        { id: 'created', menuKey: 'library.sortCreated', pillKey: 'library.sortCreatedShort', icon: 'calendar' },
      ];
    },
    folderSortPillTitle() {
      const current = this.folderSortOptions.find(opt => opt.id === this.folderOrderingPrefs.sortMode)
        || this.folderSortOptions[0];
      return this.$t(current.pillKey);
    },
    folderLastUpdatedMap() {
      return computeFolderLastUpdatedMap(this.decks, this.librarySnapshot, folderForDeck);
    },
    visibleFolders() {
      if (!this.hasFolders) return [];
      const filtered = foldersMatchingLibraryFilter(
        this.librarySnapshot,
        this.scopedFolder?.id || null,
        this.searchText,
      );
      return sortLibraryFolders(filtered, this.folderOrderingPrefs, this.folderLastUpdatedMap);
    },
    visibleDecks() {
      const decks = this.hasFolders || this.scopedFolder
        ? this.decks.filter(deck => deckMatchesLibraryFilter(
          this.librarySnapshot,
          deck,
          this.scopedFolder?.id || null,
          this.searchText,
        ))
        : (this.isSearching
          ? this.decks.filter(deck => (deck.name || '').toLowerCase().includes(this.searchText.trim().toLowerCase()))
          : this.decks);
      return decks.map(deck => ({
        ...deck,
        generationPhase: generationPhase(generationForDeck(this.generationJobs, deck.id)),
      }));
    },
    showDeckSectionHeading() {
      return this.isSearching || this.hasFolders || Boolean(this.scopedFolder);
    },
    deckSectionHeading() {
      if (this.isSearching) return this.$t('library.searchResults');
      if (this.scopedFolder) return this.$t('library.decks');
      return this.$t('library.notInFolder');
    },
    decksOutsideScopedFolder() {
      if (!this.scopedFolder) return this.decks;
      return this.decks.filter(deck => folderForDeck(this.librarySnapshot, deck)?.id !== this.scopedFolder.id);
    },
    moveCurrentFolderId() {
      if (this.moveTargetDecks.length === 0) return null;
      const firstId = folderForDeck(this.librarySnapshot, this.moveTargetDecks[0])?.id || null;
      const allSame = this.moveTargetDecks.every(
        deck => (folderForDeck(this.librarySnapshot, deck)?.id || null) === firstId,
      );
      return allSame ? firstId : undefined;
    },
    profileName() {
      return this.profile?.name || this.$t('nav.profile');
    },
    isPlusUser() {
      return isProfilePremium(this.profile);
    },
    profileLevel() {
      return getLevelAndPercentage(this.profile?.experience || 0).level;
    },
    avatarSrc() {
      if (this.avatarFailed) return getAvatarImageName(this.profile?.avatarNumber || 0);
      return this.profile?.avatarUrl || getAvatarImageName(this.profile?.avatarNumber || 0);
    },
    rootLibraryVisible() {
      return !this.isPreview && (this.isListRoute || this.wideSplit);
    },
    showDetailPane() {
      if (!this.isListRoute) return true;
      if (!this.wideSplit) return false;
      if ((this.pending || this.error) && this.decks.length === 0) return false;
      return this.visibleDecks.length === 0 && this.decks.length === 0;
    },
    visibleNavItems() {
      return [
        ...this.visibleFolders.map((folder) => `folder:${folder.id}`),
        ...this.visibleDecks.map((deck) => `deck:${deck.id}`),
      ];
    },
    isSidebarNavVisible() {
      return !this.isProfile && (this.wideSplit || this.isListRoute);
    },
    isDetailOnlyNavActive() {
      return !this.wideSplit && !this.isListRoute && !this.isProfile && Boolean(this.selectedDeckId);
    },
  },
  watch: {
    rootLibraryVisible(visible) {
      if (visible) this.trackHome();
    },
    visibleNavItems(items) {
      if (this.focusedNavItem && !items.includes(this.focusedNavItem)) {
        this.focusedNavItem = null;
      }
    },
    isProfile(value) {
      if (value) this.focusedNavItem = null;
    },
    selectedDeckId() {
      this.inspectorOpen = false;
    },
    isListRoute(isList) {
      if (!isList) return;
      this.inspectorOpen = false;
      this.openFirstDeck();
    },
    decks() {
      this.openFirstDeck();
    },
    wideSplit(wide) {
      if (wide) this.openFirstDeck();
    },
  },
  async created() {
    this.syncFolderOrderingAccount();
    if (!this.isPreview) this.watchGenerations();
    if (this.isPreview) {
      this.applyPreview();
      return;
    }
    this.loadProfile();
    await Promise.all([this.refreshDecks(), this.refreshLibraryOrganization()]);
  },
  mounted() {
    window.addEventListener(ANALYTICS_CONSENT_EVENT, this.trackHome);
    this.trackHome();
    this.wideMedia = window.matchMedia(WIDE_SPLIT_QUERY);
    this.onWideChange = (event) => {
      this.wideSplit = event.matches;
    };
    this.wideMedia.addEventListener('change', this.onWideChange);
    this.unsubscribeControls = subscribeStudyControls((next) => {
      this.controls = next;
    });
    this.onDeckNavKeyBound = (event) => this.onDeckNavKey(event);
    window.addEventListener('keydown', this.onDeckNavKeyBound);
    this.unregisterGamepadNav = registerGamepadNavigationHandler((buttonId, pressed) => (
      this.onDeckNavGamepad(buttonId, pressed)
    ));
    this.openFirstDeck();
  },
  beforeUnmount() {
    window.removeEventListener(ANALYTICS_CONSENT_EVENT, this.trackHome);
    this.wideMedia?.removeEventListener('change', this.onWideChange);
    if (this.onDeckNavKeyBound) {
      window.removeEventListener('keydown', this.onDeckNavKeyBound);
      this.onDeckNavKeyBound = null;
    }
    this.unregisterGamepadNav?.();
    this.unregisterGamepadNav = null;
    this.unsubscribeControls?.();
    this.unsubscribeGenerations?.();
    this.stopGenerationPolling?.();
  },
  methods: {
    trackHome() {
      if (this.rootLibraryVisible) void trackProductEvent('home_viewed');
    },
    openFirstDeck() {
      if (!this.wideSplit || !this.isListRoute || this.addOpen) return;
      const first = this.visibleDecks[0] || this.decks[0];
      if (!first?.id) return;
      if (String(this.$route.params.deckId || '') === String(first.id)) return;
      this.$router.replace(this.deckTo(first.id)).catch(() => {});
    },
    topicIconStyle(deck) {
      return {
        background: deck.topic?.backgroundColor,
        '--topic-tint': deck.topic?.color,
        '--tabler-src': `url("${sidebarTablerIconUrl(deck.topic?.imageName)}")`,
      };
    },
    deckTo(id) {
      return this.isPreview ? `/dev/split/${id}` : `/decks/${id}`;
    },
    applyPreview() {
      this.pending = false;
      this.profile = { name: 'Alex', experience: 4200, avatarNumber: 3, avatarUrl: getAvatarImageName(3) };
      if (this.$route.query.empty === '1') {
        this.decks = [];
        return;
      }
      this.decks = [
        {
          id: 'preview',
          name: 'UK Prime Ministers',
          cardCount: 53,
          statsAvailable: true,
          cardsForToday: 12,
          topic: { color: '#D97706', backgroundColor: '#FEF3C7', imageName: 'history' },
        },
        {
          id: 'spanish',
          name: 'Spanish verbs',
          cardCount: 180,
          statsAvailable: true,
          cardsForToday: 24,
          topic: { color: '#D97706', backgroundColor: '#FEF3C7', imageName: 'languages' },
        },
        {
          id: 'anatomy',
          name: 'Anatomy',
          cardCount: 640,
          statsAvailable: true,
          cardsForToday: 40,
          topic: { color: '#65A30D', backgroundColor: '#ECFCCB', imageName: 'anatomy' },
        },
      ];
    },
    deckSubtitle(deck) {
      if (deck.generationPhase === 'active') return this.$t('decks.generatingSubtitle');
      if (deck.generationPhase === 'failed') return this.$t('decks.generatingFailedSubtitle');
      const count = deck.cardCount || 0;
      if (deck.statsAvailable) {
        const due = count > 0 ? Math.min(deck.cardsForToday || 0, count) : (deck.cardsForToday || 0);
        return this.$t('decks.cardsAndDue', { count, due });
      }
      return this.$t('decks.cards', { count });
    },
    syncFromCache() {
      const cached = cachedDeckList();
      if (cached) this.decks = cached;
    },
    async refreshDecks() {
      this.syncFromCache();
      try {
        this.decks = await fetchDeckList();
        this.error = '';
      } catch (error) {
        if (this.decks.length === 0) this.error = error.message || this.$t('decks.loadError');
      } finally {
        this.pending = false;
      }
    },
    async loadProfile() {
      try {
        this.profile = await fetchUserProfile();
      } catch {
        this.profile = null;
      }
    },
    onAvatarError() {
      this.avatarFailed = true;
    },
    onDeckQueued() {
      this.syncFromCache();
    },
    onDeckBackground(job) {
      trackGenerationJob(job);
      this.addOpen = false;
      this.syncFromCache();
    },
    watchGenerations() {
      bindGenerationUser(getCurrentUser()?.supabaseUid || '');
      this.unsubscribeGenerations = subscribeGenerationJobs((next) => {
        this.generationJobs = next;
      });
      this.stopGenerationPolling = startGenerationPolling({
        fetchJob: fetchMagicImportJob,
        fetchJobs: async () => (await listSharedGenerationJobs()).map(j => ({ ...mapImportJob(j), deckId: j.deck_version_id })),
        onSettled: () => this.refreshDecks(),
      });
    },
    async onDeckCreated(deck) {
      const targetFolderId = this.addTargetFolderId;
      this.addOpen = false;
      this.addTargetFolderId = null;
      this.syncFromCache();
      if (targetFolderId && deck?.id && !this.isPreview) {
        try {
          this.librarySnapshot = await moveLibraryDecks([deck], targetFolderId);
          this.touchFolderOrdering(targetFolderId);
        } catch {
          // Deck creation already succeeded; keep it at root if folder assignment fails.
        }
      }
      const alreadyOnDeck = String(this.$route.params.deckId || '') === String(deck.id);
      await this.$router.push(`/decks/${deck.id}`);
      if (alreadyOnDeck) {
        this.detailReloadKey += 1;
      }
      await Promise.all([this.refreshDecks(), this.refreshLibraryOrganization()]);
    },
    onAddDeckDismiss() {
      this.addOpen = false;
      this.addTargetFolderId = null;
    },
    openAddDeckInFolder() {
      this.addTargetFolderId = this.scopedFolder?.id || null;
      this.addOpen = true;
    },
    async refreshLibraryOrganization() {
      this.syncFolderOrderingAccount();
      if (this.isPreview) return;
      try {
        const snapshot = await loadLibraryOrganization({ refresh: true });
        if (snapshot) {
          this.librarySnapshot = snapshot;
          if (this.scopedFolderId && !snapshot.activeFolders.some(f => f.id === this.scopedFolderId)) {
            this.scopedFolderId = null;
          }
          resolveLibraryFolderAppearances((updated) => {
            this.librarySnapshot = updated;
          });
        }
        this.libraryError = '';
      } catch {
        // Keep cached snapshot usable if organization refresh fails transiently.
      }
    },
    deckParentFolder(deck) {
      return folderForDeck(this.librarySnapshot, deck);
    },
    folderSubtitle(folder) {
      const members = this.decks.filter(d => folderForDeck(this.librarySnapshot, d)?.id === folder.id);
      const count = members.length;
      const countLabel = count === 1
        ? this.$t('library.oneDeck', { count })
        : this.$t('library.folderDeckCount', { count });
      if (count === 0) return countLabel;
      const allStats = members.every(d => d.statsAvailable);
      if (!allStats) return `${countLabel} · ${this.$t('library.dueUpdating')}`;
      const due = members.reduce((sum, d) => {
        const total = d.cardCount || 0;
        const dDue = total > 0 ? Math.min(d.cardsForToday || 0, total) : (d.cardsForToday || 0);
        return sum + dDue;
      }, 0);
      return `${countLabel} · ${this.$t('library.dueToday', { count: due })}`;
    },
    openFolder(folderId) {
      this.contextMenu = null;
      this.focusedNavItem = null;
      this.scopedFolderId = folderId || null;
      if (folderId) this.searchText = '';
    },
    clearNavFocus() {
      this.focusedNavItem = null;
    },
    hasBlockingModalOrOverlay() {
      return Boolean(
        this.addOpen
        || this.folderSheetOpen
        || this.moveSheetOpen
        || this.pendingDeleteFolder
        || this.contextMenu
        || this.inspectorOpen
        || this.activeDeckDetailNav?.hasBlockingSubscreen?.()
        || document.querySelector('[aria-modal="true"]')
      );
    },
    onDeckNavKey(event) {
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229
          || isCardViewerTypingTarget(event.target)) {
        return;
      }
      if (this.isProfile || this.hasBlockingModalOrOverlay()) return;
      if (!this.isSidebarNavVisible && !this.isDetailOnlyNavActive) return;
      const action = matchActionInBindings(event, this.controls.deckNavigationKeyboard, DECK_NAV_ACTIONS);
      if (!action) return;
      if (action === 'openOrStudy') {
        const target = event.target;
        const isSidebarRow = Boolean(target?.closest?.('.deck-row, .library-folder-main'));
        const isOtherInteractive = !isSidebarRow
          && Boolean(target?.closest?.('button, a, [role="button"], [role="menuitem"], summary'));
        if (isOtherInteractive) return;
      }
      if (event.repeat && (action === 'openOrStudy' || action === 'back')) {
        event.preventDefault();
        return;
      }
      if (this.dispatchDeckNavAction(action, 80)) {
        event.preventDefault();
      }
    },
    onDeckNavGamepad(buttonId, pressed) {
      if (!pressed || this.isProfile || this.hasBlockingModalOrOverlay()) return false;
      if (!this.isSidebarNavVisible && !this.isDetailOnlyNavActive) return false;
      const action = deckNavGamepadActionForButton(
        this.controls.deckNavigationGamepad,
        this.controls.gamepad?.isEnabled,
        buttonId,
      );
      if (!action) return false;
      return this.dispatchDeckNavAction(action, 150);
    },
    dispatchDeckNavAction(action, minInterval) {
      const now = Date.now();
      if (now - this.lastNavActionAt < minInterval) return true;
      if (this.isDetailOnlyNavActive) {
        if (action === 'openOrStudy') {
          this.lastNavActionAt = now;
          return Boolean(this.activeDeckDetailNav?.openStudyFromControl?.());
        }
        if (action === 'back') {
          this.lastNavActionAt = now;
          this.$router.push(this.isPreview ? '/dev/split' : '/decks').catch(() => {});
          return true;
        }
        return false;
      }
      if (!this.isSidebarNavVisible) return false;
      if (action === 'previousDeck' || action === 'nextDeck') {
        if (this.visibleNavItems.length === 0) return false;
        this.lastNavActionAt = now;
        const next = stepDeckNavFocus(
          action === 'nextDeck' ? 'next' : 'previous',
          this.visibleNavItems,
          this.focusedNavItem,
          this.wideSplit ? String(this.selectedDeckId || '') || null : null,
        );
        this.focusedNavItem = next;
        this.scrollNavItemIntoView(next);
        return true;
      }
      if (action === 'openOrStudy') {
        this.lastNavActionAt = now;
        return this.handleNavOpenOrStudy();
      }
      if (action === 'back') {
        this.lastNavActionAt = now;
        return this.handleNavBack();
      }
      return false;
    },
    handleNavOpenOrStudy() {
      if (this.focusedNavItem) {
        if (this.focusedNavItem.startsWith('folder:')) {
          this.openFolder(this.focusedNavItem.slice('folder:'.length));
          return true;
        }
        if (this.focusedNavItem.startsWith('deck:')) {
          const deckId = this.focusedNavItem.slice('deck:'.length);
          if (this.wideSplit && String(this.selectedDeckId) === deckId && this.activeDeckDetailNav) {
            return Boolean(this.activeDeckDetailNav.openStudyFromControl());
          }
          this.$router.push(this.deckTo(deckId)).catch(() => {});
          return true;
        }
      }
      if (this.wideSplit && this.selectedDeckId && this.activeDeckDetailNav) {
        return Boolean(this.activeDeckDetailNav.openStudyFromControl());
      }
      if (this.visibleNavItems.length > 0) {
        this.focusedNavItem = this.visibleNavItems[0];
        this.scrollNavItemIntoView(this.focusedNavItem);
        return true;
      }
      return false;
    },
    handleNavBack() {
      if (this.focusedNavItem) {
        this.focusedNavItem = null;
        return true;
      }
      if (this.scopedFolderId) {
        this.openFolder(null);
        return true;
      }
      return false;
    },
    scrollNavItemIntoView(key) {
      if (!key) return;
      this.$nextTick(() => {
        const rows = this.$el?.querySelectorAll?.('[data-nav-key]');
        if (!rows) return;
        for (const el of rows) {
          if (el.getAttribute('data-nav-key') === key) {
            el.scrollIntoView?.({ block: 'nearest' });
            break;
          }
        }
      });
    },
    computeMenuStyle(event) {
      const rect = event?.currentTarget?.getBoundingClientRect?.()
        || { right: Math.min(380, window.innerWidth - 20), bottom: 160 };
      const width = Math.min(240, window.innerWidth - 20);
      const top = Math.min(rect.bottom + 6, window.innerHeight - 140);
      const left = Math.max(10, Math.min(rect.right - width, window.innerWidth - width - 10));
      return {
        top: `${Math.max(10, top)}px`,
        left: `${left}px`,
        width: `${width}px`,
      };
    },
    currentFolderOrderingAccount() {
      if (this.isPreview) return 'preview';
      const user = getCurrentUser();
      return user?.supabaseUid || user?.firebaseUid || 'guest';
    },
    syncFolderOrderingAccount() {
      const nextAccount = this.currentFolderOrderingAccount();
      if (nextAccount === this.folderOrderingAccount && this._folderOrderingLoaded) return;
      this.folderOrderingAccount = nextAccount;
      this.folderOrderingPrefs = loadLibraryFolderOrderingPreferences(nextAccount);
      this._folderOrderingLoaded = true;
    },
    commitFolderOrdering(nextPrefs) {
      this.folderOrderingPrefs = nextPrefs;
      saveLibraryFolderOrderingPreferences(this.folderOrderingAccount, nextPrefs);
    },
    isFolderPinned(folderId) {
      return this.folderOrderingPrefs.pinnedIds.includes(folderId);
    },
    canMoveFolder(folderId, offset) {
      return canMoveLibraryFolder(folderId, offset, this.visibleFolders, this.folderOrderingPrefs.pinnedIds);
    },
    openFolderSortMenu(event) {
      if (this.contextMenu?.kind === 'folderSort') {
        this.contextMenu = null;
        return;
      }
      this.contextMenu = {
        kind: 'folderSort',
        style: this.computeMenuStyle(event),
      };
    },
    selectFolderSortMode(mode) {
      this.contextMenu = null;
      const { preferences, changed } = setLibraryFolderSortMode(mode, this.folderOrderingPrefs);
      if (changed) this.commitFolderOrdering(preferences);
    },
    togglePinFolder(folder) {
      if (!folder?.id) return;
      const { preferences, changed } = toggleLibraryFolderPin(
        folder.id,
        this.activeFolders,
        this.folderOrderingPrefs,
      );
      if (changed) this.commitFolderOrdering(preferences);
    },
    moveFolderOffset(folder, offset) {
      if (!folder?.id) return;
      const { preferences, changed } = moveLibraryFolderByOffset(
        folder.id,
        offset,
        this.activeFolders,
        this.folderOrderingPrefs,
      );
      if (changed) this.commitFolderOrdering(preferences);
    },
    moveFolderByDrag(sourceId, targetId, insertAfter) {
      if (!this.isCustomFolderOrderingActive) return false;
      const { preferences, changed } = moveLibraryFolder(
        sourceId,
        targetId,
        insertAfter,
        this.activeFolders,
        this.folderOrderingPrefs,
      );
      if (changed) this.commitFolderOrdering(preferences);
      return changed;
    },
    touchFolderOrdering(folderId) {
      if (!folderId) return;
      const { preferences, changed } = touchLibraryFolder(folderId, this.folderOrderingPrefs);
      if (changed) this.commitFolderOrdering(preferences);
    },
    removeFolderOrdering(folderId) {
      if (!folderId) return;
      const { preferences, changed } = removeLibraryFolderOrdering(folderId, this.folderOrderingPrefs);
      if (changed) this.commitFolderOrdering(preferences);
    },
    openFolderMenu(folder, event) {
      if (this.libraryBusy) return;
      this.contextMenu = {
        kind: 'folder',
        folder,
        style: this.computeMenuStyle(event),
      };
    },
    openDeckMenu(deck, event) {
      if (this.libraryBusy || !this.hasFolders) return;
      this.contextMenu = {
        kind: 'deck',
        deck,
        style: this.computeMenuStyle(event),
      };
    },
    openCreateFolder(pendingDecks = []) {
      this.contextMenu = null;
      this.editingFolder = null;
      this.folderSheetError = '';
      this.folderSheetPendingDecks = pendingDecks;
      this.folderSheetOpen = true;
    },
    startRenameFolder(folder) {
      this.contextMenu = null;
      this.editingFolder = folder;
      this.folderSheetError = '';
      this.folderSheetPendingDecks = [];
      this.folderSheetOpen = true;
    },
    closeFolderSheet() {
      if (this.libraryBusy) return;
      this.folderSheetOpen = false;
      this.editingFolder = null;
      this.folderSheetError = '';
      this.folderSheetPendingDecks = [];
    },
    async saveFolderSheet(payload) {
      this.libraryBusy = true;
      this.folderSheetError = '';
      this.libraryError = '';
      try {
        if (this.editingFolder) {
          const editedId = this.editingFolder.id;
          const result = await renameLibraryFolder(this.editingFolder, payload);
          this.librarySnapshot = result.snapshot;
          this.touchFolderOrdering(editedId);
        } else {
          const result = await createLibraryFolder({
            ...payload,
            decks: this.folderSheetPendingDecks,
          });
          this.librarySnapshot = result.snapshot;
        }
        this.folderSheetOpen = false;
        this.editingFolder = null;
        this.folderSheetPendingDecks = [];
        resolveLibraryFolderAppearances((updated) => {
          this.librarySnapshot = updated;
        });
      } catch (err) {
        if (err instanceof LibraryMutationError && err.snapshot) {
          this.librarySnapshot = err.snapshot;
        }
        this.folderSheetError = err instanceof LibraryMutationError && err.code === 'name_conflict'
          ? this.$t('library.duplicateName')
          : (err?.message || this.$t('library.saveError'));
      } finally {
        this.libraryBusy = false;
      }
    },
    askDeleteFolder(folder) {
      this.contextMenu = null;
      this.pendingDeleteFolder = folder;
      this.deleteFolderError = '';
    },
    closeDeleteFolder() {
      if (this.libraryBusy) return;
      this.pendingDeleteFolder = null;
      this.deleteFolderError = '';
    },
    async confirmDeleteFolder() {
      if (!this.pendingDeleteFolder) return;
      const target = this.pendingDeleteFolder;
      this.libraryBusy = true;
      this.deleteFolderError = '';
      try {
        this.librarySnapshot = await deleteLibraryFolder(target);
        this.removeFolderOrdering(target.id);
        if (this.scopedFolderId === target.id) this.scopedFolderId = null;
        this.pendingDeleteFolder = null;
      } catch (err) {
        if (err instanceof LibraryMutationError && err.snapshot) {
          this.librarySnapshot = err.snapshot;
        }
        this.deleteFolderError = err?.message || this.$t('library.saveError');
      } finally {
        this.libraryBusy = false;
      }
    },
    openMoveForDeck(deck) {
      this.contextMenu = null;
      this.moveSheetMode = 'move';
      this.moveTargetDecks = [deck];
      this.moveSheetError = '';
      this.moveSheetOpen = true;
    },
    openPickDecksForScopedFolder() {
      if (!this.scopedFolder) return;
      this.contextMenu = null;
      this.moveSheetMode = 'pickDecks';
      this.moveTargetDecks = [];
      this.moveSheetError = '';
      this.moveSheetOpen = true;
    },
    closeMoveSheet() {
      if (this.libraryBusy) return;
      this.moveSheetOpen = false;
      this.moveTargetDecks = [];
      this.moveSheetError = '';
    },
    onCreateFolderForMoveDecks() {
      const decks = [...this.moveTargetDecks];
      this.moveSheetOpen = false;
      this.moveTargetDecks = [];
      this.moveSheetError = '';
      this.openCreateFolder(decks);
    },
    async onChooseMoveDestination(destinationFolderId) {
      if (this.moveTargetDecks.length === 0) return;
      this.libraryBusy = true;
      this.moveSheetError = '';
      this.libraryError = '';
      try {
        this.librarySnapshot = await moveLibraryDecks(this.moveTargetDecks, destinationFolderId);
        if (destinationFolderId) this.touchFolderOrdering(destinationFolderId);
        this.moveSheetOpen = false;
        this.moveTargetDecks = [];
      } catch (err) {
        if (err instanceof LibraryMutationError && err.snapshot) {
          this.librarySnapshot = err.snapshot;
        }
        this.moveSheetError = err instanceof LibraryMutationError && err.code === 'folder_deleted'
          ? this.$t('library.deletedDestination')
          : (err?.message || this.$t('library.saveError'));
      } finally {
        this.libraryBusy = false;
      }
    },
    async onConfirmPickDecks(decks) {
      if (!this.scopedFolder || decks.length === 0) return;
      this.libraryBusy = true;
      this.moveSheetError = '';
      try {
        this.librarySnapshot = await moveLibraryDecks(decks, this.scopedFolder.id);
        this.touchFolderOrdering(this.scopedFolder.id);
        this.moveSheetOpen = false;
      } catch (err) {
        if (err instanceof LibraryMutationError && err.snapshot) {
          this.librarySnapshot = err.snapshot;
        }
        this.moveSheetError = err?.message || this.$t('library.saveError');
      } finally {
        this.libraryBusy = false;
      }
    },
    onDeckDragStart(deck, event) {
      if (!this.hasFolders || this.libraryBusy) return;
      this.dragFolderId = null;
      this.folderDropTargetId = null;
      this.folderDropEdge = null;
      this.dragDeckId = deck.id;
      event.dataTransfer?.setData('text/plain', String(deck.id));
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    },
    onDeckDragEnd() {
      this.dragDeckId = null;
      this.dropFolderId = null;
    },
    onFolderDragStart(folder, event) {
      if (!this.isCustomFolderOrderingActive || this.libraryBusy) {
        event.preventDefault();
        return;
      }
      this.dragDeckId = null;
      this.dropFolderId = null;
      this.dragFolderId = folder.id;
      event.dataTransfer?.setData('application/x-mopiq-library-folder', String(folder.id));
      event.dataTransfer?.setData('text/plain', String(folder.id));
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    },
    onFolderDragEnd() {
      this.dragFolderId = null;
      this.folderDropTargetId = null;
      this.folderDropEdge = null;
    },
    isBottomHalfOfRow(event) {
      const rect = event?.currentTarget?.getBoundingClientRect?.();
      if (!rect || rect.height <= 0) return false;
      return event.clientY > rect.top + rect.height * 0.5;
    },
    onFolderDragOver(folder, event) {
      if (this.libraryBusy) return;
      if (this.dragFolderId) {
        if (!this.isCustomFolderOrderingActive || this.dragFolderId === folder.id) {
          if (this.folderDropTargetId === folder.id) {
            this.folderDropTargetId = null;
            this.folderDropEdge = null;
          }
          return;
        }
        this.dropFolderId = null;
        this.folderDropTargetId = folder.id;
        this.folderDropEdge = this.isBottomHalfOfRow(event) ? 'bottom' : 'top';
        if (event?.dataTransfer) event.dataTransfer.dropEffect = 'move';
        return;
      }
      if (!this.dragDeckId) return;
      this.dropFolderId = folder.id;
    },
    onFolderDragLeave(folder, event) {
      if (event?.currentTarget && event?.relatedTarget && event.currentTarget.contains(event.relatedTarget)) {
        return;
      }
      if (this.dropFolderId === folder.id) this.dropFolderId = null;
      if (this.folderDropTargetId === folder.id) {
        this.folderDropTargetId = null;
        this.folderDropEdge = null;
      }
    },
    async onFolderDrop(folder, event) {
      if (this.dragFolderId) {
        const sourceId = this.dragFolderId;
        const insertAfter = event?.currentTarget
          ? this.isBottomHalfOfRow(event)
          : this.folderDropEdge === 'bottom';
        this.dragFolderId = null;
        this.folderDropTargetId = null;
        this.folderDropEdge = null;
        if (!this.libraryBusy && this.isCustomFolderOrderingActive && sourceId !== folder.id) {
          this.moveFolderByDrag(sourceId, folder.id, insertAfter);
        }
        return;
      }
      const deckId = this.dragDeckId;
      this.dragDeckId = null;
      this.dropFolderId = null;
      if (!deckId || this.libraryBusy) return;
      const deck = this.decks.find(d => String(d.id) === String(deckId));
      if (!deck) return;
      if (folderForDeck(this.librarySnapshot, deck)?.id === folder.id) return;
      this.libraryBusy = true;
      this.libraryError = '';
      try {
        this.librarySnapshot = await moveLibraryDecks([deck], folder.id);
        this.touchFolderOrdering(folder.id);
      } catch (err) {
        if (err instanceof LibraryMutationError && err.snapshot) {
          this.librarySnapshot = err.snapshot;
        }
        this.libraryError = err?.message || this.$t('library.saveError');
      } finally {
        this.libraryBusy = false;
      }
    },
  },
};
</script>

<style scoped>
.split-root {
  display: flex;
  height: 100vh;
  height: 100dvh;
  min-height: 100vh;
  background: var(--list-bg);
  color: var(--title);
}
.sidebar {
  flex: 0 0 400px;
  width: 400px;
  min-width: 320px;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--list-bg);
  border-right: 1px solid var(--split-rule);
}
.sidebar-top {
  flex: 0 0 auto;
  padding: 12px 0 4px;
}
.profile-and-streak { display: flex; align-items: center; padding-inline-end: 12px; }
.profile-and-streak .profile-card { flex: 1; min-width: 0; }
.profile-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 12px 6px;
  padding: 10px 12px;
  text-decoration: none;
  color: inherit;
  background: var(--card-bg);
  border-radius: 24px;
  box-shadow: 0 0 0 1px transparent;
}
.profile-card.selected {
  box-shadow: 0 0 0 1px var(--split-selected-ring);
}
.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--inset-bg);
  flex: 0 0 auto;
}
.profile-copy { min-width: 0; }
.profile-name {
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.profile-level {
  font-size: 1rem;
  color: var(--text-secondary);
  line-height: 1.25;
}
.download-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 8px 2px;
  padding: 10px 18px;
  border-radius: 16px;
  text-decoration: none;
  color: var(--blue-button);
  font-size: 1.0625rem;
  font-weight: 600;
}
.download-row:hover { background: var(--list-selected); }
.download-icon {
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
}
.deck-row.selected {
  background: var(--list-selected);
}
.search {
  margin: 8px 18px 4px;
}
.sidebar-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.deck-rows { padding: 4px 0 8px; }
.deck-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 8px;
  padding: 10px;
  border-radius: 13px;
  text-decoration: none;
  color: inherit;
}
.deck-row.skeleton { pointer-events: none; }
.topic-icon {
  width: 36px;
  height: 36px;
  margin: 4px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  box-shadow: 0 0 0 0 transparent;
}
.topic-icon.bordered {
  box-shadow: 0 0 0 2px var(--topic-tint, var(--blue-button));
}
html[data-theme="dark"] .topic-icon.bordered {
  box-shadow: none;
}
.topic-glyph {
  width: 24px;
  height: 24px;
  display: block;
  background-color: var(--topic-tint, currentColor);
  -webkit-mask-image: var(--tabler-src);
  mask-image: var(--tabler-src);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: contain;
  mask-size: contain;
}
.deck-copy {
  min-width: 0;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.deck-name {
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.deck-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 1rem;
  color: var(--text-secondary);
}
.deck-sub-text {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.deck-sub.generating { color: var(--blue-button); }
.deck-sub.failed { color: var(--error); }
.gen-spin {
  width: 12px;
  height: 12px;
  flex: 0 0 auto;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: gen-spin 0.7s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .gen-spin { animation: none; }
}
@keyframes gen-spin { to { transform: rotate(360deg); } }
.empty, .error {
  margin: 24px 22px;
  color: var(--text);
  line-height: 1.45;
  text-align: center;
}
.error { color: var(--error); }
.library-banner-error {
  margin: 8px 18px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(220, 38, 38, 0.08);
  color: var(--error);
  font-size: 0.9rem;
}
.folder-scope-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px 8px;
  border-bottom: 1px solid var(--split-rule);
  margin-bottom: 4px;
}
.folder-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  padding: 6px 8px 6px 2px;
  border-radius: 10px;
  cursor: pointer;
  flex: 0 0 auto;
}
.folder-back-btn:hover { background: var(--list-selected); }
.folder-back-btn svg { width: 18px; height: 18px; }
.folder-scope-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1 1 auto;
}
.folder-scope-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.library-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 18px 6px;
}
.library-section-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--title);
}
.library-section-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.folder-sort-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  border-radius: 999px;
  padding: 4px 10px;
  background: color-mix(in srgb, var(--blue-button) 12%, transparent);
  color: var(--blue-button);
  font: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
}
.folder-sort-pill:hover {
  background: color-mix(in srgb, var(--blue-button) 18%, transparent);
}
.folder-sort-pill :deep(svg) {
  width: 13px;
  height: 13px;
}
.folder-sort-pill .sort-pill-chevron {
  width: 11px;
  height: 11px;
}
.library-section-action {
  border: 0;
  background: transparent;
  color: var(--blue-button);
  font: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  padding: 4px 7px;
  border-radius: 8px;
  white-space: nowrap;
  cursor: pointer;
}
.library-section-action:hover { background: var(--secondary-btn-bg); }
.library-folder-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0 8px;
  padding: 6px 8px 6px 10px;
  border-radius: 14px;
  transition: background 0.12s ease, opacity 0.15s ease;
}
.library-folder-row:hover { background: var(--list-selected); }
.library-folder-row.is-folder-dragging { opacity: 0.45; }
.library-folder-row.is-nav-focused {
  background: color-mix(in srgb, var(--blue-button) 10%, transparent);
  box-shadow: inset 0 0 0 2px var(--blue-button);
}
.library-folder-row.is-drop-target {
  background: rgba(10, 122, 255, 0.12);
  outline: 2px dashed var(--blue-button);
  outline-offset: -2px;
}
.folder-drop-indicator {
  position: absolute;
  left: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  pointer-events: none;
  z-index: 2;
}
.folder-drop-indicator.is-top { top: -2px; }
.folder-drop-indicator.is-bottom { bottom: -2px; }
.folder-drop-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--blue-button);
  flex: 0 0 auto;
}
.folder-drop-line {
  height: 2.5px;
  border-radius: 999px;
  background: var(--blue-button);
  flex: 1 1 auto;
}
.library-folder-main {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  background: transparent;
  padding: 4px 0;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
}
.folder-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.folder-name {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.folder-pinned-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--blue-button) 12%, transparent);
  color: var(--blue-button);
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  flex: 0 0 auto;
}
.folder-pinned-badge :deep(svg) {
  width: 10px;
  height: 10px;
}
.folder-pin-btn {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: color-mix(in srgb, var(--title) 5%, transparent);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: 0 0 auto;
  transition: background 0.12s ease, color 0.12s ease;
}
.folder-pin-btn:hover {
  background: color-mix(in srgb, var(--title) 10%, transparent);
  color: var(--title);
}
.folder-pin-btn.pinned {
  background: color-mix(in srgb, var(--blue-button) 13%, transparent);
  color: var(--blue-button);
}
.folder-pin-btn.pinned:hover {
  background: color-mix(in srgb, var(--blue-button) 20%, transparent);
}
.folder-pin-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.folder-pin-btn :deep(svg) {
  width: 14px;
  height: 14px;
}
.folder-drag-handle {
  width: 26px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  opacity: 0.65;
  cursor: grab;
  flex: 0 0 auto;
}
.folder-drag-handle:hover {
  opacity: 1;
  color: var(--title);
}
.folder-drag-handle:active {
  cursor: grabbing;
}
.folder-drag-handle :deep(svg) {
  width: 15px;
  height: 15px;
}
.lib-menu-item.active {
  color: var(--blue-button);
  font-weight: 600;
}
.folder-chevron {
  display: inline-flex;
  align-items: center;
  color: var(--text-secondary);
  opacity: 0.65;
  cursor: pointer;
}
.folder-chevron :deep(svg) { width: 16px; height: 16px; }
.deck-row-wrap { display: flex; flex-direction: column; }
.deck-parent-folder-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 18px 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
}
.deck-parent-folder-tag :deep(svg) { width: 14px; height: 14px; }
.deck-row-shell {
  display: flex;
  align-items: center;
  margin: 0 8px;
  border-radius: 13px;
  transition: background 0.12s ease, opacity 0.15s ease;
}
.deck-row-shell:hover,
.deck-row-shell.selected { background: var(--list-selected); }
.deck-row-shell.is-nav-focused {
  box-shadow: inset 0 0 0 2px var(--blue-button);
}
.deck-row-shell.is-nav-focused:not(.selected) {
  background: color-mix(in srgb, var(--blue-button) 10%, transparent);
}
.deck-row-shell.dragging { opacity: 0.5; }
.deck-row-shell .deck-row {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  background: transparent;
}
.row-menu-btn {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: 0 0 auto;
}
.row-menu-btn:hover { background: var(--inset-bg); color: var(--title); }
.row-menu-btn:disabled { opacity: 0.4; cursor: default; }
.row-menu-btn :deep(svg) { width: 18px; height: 18px; }
.deck-menu-btn { margin-right: 4px; }
.empty-folder-card {
  margin: 28px 18px;
  padding: 24px 18px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.empty-folder-glyph {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--inset-bg);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
}
.empty-folder-glyph :deep(svg) { width: 24px; height: 24px; }
.empty-folder-title {
  margin: 4px 0 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--title);
}
.empty-folder-sub {
  margin: 0 0 6px;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.4;
}
.empty-folder-primary {
  width: 100%;
  max-width: 240px;
  min-height: 42px;
  border: 0;
  border-radius: 999px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.empty-folder-primary:hover { background: var(--blue-button-hover); }
.empty-folder-secondary {
  width: 100%;
  max-width: 240px;
  min-height: 40px;
  border: 1px solid var(--split-rule);
  border-radius: 999px;
  background: var(--secondary-btn-bg);
  color: var(--secondary-btn-text);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.sidebar-add {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border-top: 1px solid var(--split-rule);
  background: var(--list-bg);
}
.add-btn {
  flex: 1 1 auto;
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 999px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.add-btn svg { width: 18px; height: 18px; }
.add-btn:hover { background: var(--blue-button-hover); }
.new-folder-btn {
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  border: 1px solid var(--split-rule);
  border-radius: 999px;
  background: var(--secondary-btn-bg);
  color: var(--secondary-btn-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.new-folder-btn svg { width: 20px; height: 20px; }
.new-folder-btn:hover { background: var(--secondary-btn-hover); }
.new-folder-btn:disabled { opacity: 0.45; cursor: default; }
.lib-menu-root {
  position: fixed;
  inset: 0;
  z-index: 70;
}
.lib-menu-backdrop {
  position: fixed;
  inset: 0;
  border: 0;
  background: transparent;
}
.lib-menu-panel {
  position: fixed;
  background: var(--card-bg);
  border: 1px solid var(--split-rule);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.2);
  padding: 5px;
  display: flex;
  flex-direction: column;
}
.lib-menu-item {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--title);
  font: inherit;
  font-size: 0.94rem;
  font-weight: 500;
  padding: 9px 12px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  text-align: left;
}
.lib-menu-item:hover { background: var(--list-selected); }
.lib-menu-item.danger { color: var(--error); }
.lib-menu-item :deep(svg) { width: 17px; height: 17px; }
.lib-menu-rule {
  height: 1px;
  background: var(--split-rule);
  margin: 4px 8px;
}
.detail-pane {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  background-color: var(--page-bg);
  background-image: none;
}
.inspector-pane {
  display: none;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--card-bg);
  border-left: 1px solid var(--split-rule);
}
.inspector-pane.open {
  display: flex;
  flex-direction: column;
}
.inspector-pane.open > * {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
}
.split-root.has-inspector {
  display: grid;
  grid-template-columns: minmax(240px, 280px) minmax(260px, 1fr) minmax(480px, 1fr);
}
.split-root.has-inspector .sidebar {
  flex: none;
  width: auto;
  min-width: 0;
  max-width: none;
}
.split-root.has-inspector .detail-pane {
  flex: none;
}
@media (max-width: 899px) {
  .sidebar {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    max-width: none;
    border-right: 0;
  }
  .split-root.is-list .detail-pane { display: none; }
  .split-root.is-detail .sidebar { display: none; }
  .split-root.has-inspector {
    display: flex;
    grid-template-columns: none;
  }
  .inspector-pane,
  .inspector-pane.open { display: none; }
}
</style>
