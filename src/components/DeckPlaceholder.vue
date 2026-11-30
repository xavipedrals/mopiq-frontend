<template>
  <div class="deck-placeholder" :class="{ 'is-empty': !isLibrary }">
    <template v-if="isLibrary">
      <svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <rect x="9.5" y="3.5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/>
      </svg>
      <h1>{{ $t('decks.premadeTitle') }}</h1>
      <p>{{ $t('decks.premadeBody') }}</p>
      <a
        class="store"
        :href="storeUrl"
        target="_blank"
        rel="noopener"
      >
        <button type="button" class="mopiq-btn">{{ $t('common.downloadApp') }}</button>
      </a>
      <router-link :to="listTo" class="back">{{ $t('decks.title') }}</router-link>
    </template>
    <div v-else class="no-decks-content">
      <img
        class="no-decks-art"
        src="/no-decks.png"
        alt=""
        width="318"
        height="214"
      >
      <div class="no-decks-copy">
        <h1>{{ $t('decks.emptyTitle') }}</h1>
        <p>{{ $t('decks.emptyBody') }}</p>
      </div>
      <button
        v-if="openCreateDeck"
        type="button"
        class="no-decks-cta"
        @click="openCreateDeck()"
      >
        {{ $t('decks.addADeck') }}
      </button>
    </div>
  </div>
</template>

<script>
import { APP_STORE_URL } from '../constants';

export default {
  name: 'DeckPlaceholder',
  inject: {
    openCreateDeck: { default: null },
  },
  data() {
    return { storeUrl: APP_STORE_URL };
  },
  computed: {
    isLibrary() {
      return this.$route.path === '/library' || this.$route.path.endsWith('/library');
    },
    listTo() {
      return this.$route.path.startsWith('/dev/split') ? '/dev/split' : '/decks';
    },
  },
};
</script>

<style scoped>
.deck-placeholder {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
  background: var(--page-bg);
  cursor: default;
}
.deck-placeholder.is-empty {
  background: var(--list-bg);
}
.glyph {
  width: 64px;
  height: 64px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}
h1 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--title);
}
p {
  margin: 8px 0 0;
  max-width: 28rem;
  font-size: 1rem;
  line-height: 1.45;
  color: var(--text-secondary);
}
.no-decks-content {
  width: 100%;
  max-width: 366px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.no-decks-art {
  display: block;
  width: min(318px, 100%);
  height: auto;
  margin-bottom: 32px;
  user-select: none;
  -webkit-user-drag: none;
}
.no-decks-copy {
  max-width: 300px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
}
.no-decks-copy h1 {
  font-size: 1.375rem;
  line-height: 1.28;
  font-weight: 700;
  color: var(--title);
}
.no-decks-copy p {
  margin: 0;
  max-width: none;
  font-size: 1.0625rem;
  line-height: 1.4;
  color: var(--text);
}
.no-decks-cta {
  width: min(300px, 100%);
  min-height: 56px;
  padding: 14px 24px;
  border: 0;
  border-radius: 20px;
  background: var(--blue-button);
  color: var(--button-text);
  font: inherit;
  font-size: 1.0625rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, transform 120ms ease;
}
.no-decks-cta:hover {
  background: var(--blue-button-hover);
}
.no-decks-cta:active {
  transform: scale(0.98);
}
.no-decks-cta:focus-visible {
  outline: 2px solid var(--blue-button);
  outline-offset: 3px;
}
.store { margin-top: 24px; }
.back {
  display: none;
  margin-top: 28px;
  color: var(--blue-button);
  text-decoration: none;
  font-weight: 600;
}
@media (max-width: 899px) {
  .deck-placeholder.is-empty {
    padding: 32px 24px;
  }
  .back { display: inline-flex; align-items: center; }
}
@media (prefers-reduced-motion: reduce) {
  .no-decks-cta { transition: none; }
  .no-decks-cta:active { transform: none; }
}
</style>
