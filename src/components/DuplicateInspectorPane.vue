<template>
  <Teleport v-if="open && group" :to="teleportTo">
    <div
      class="dup-inspector-root"
      :class="{ embedded, sheet: !embedded }"
      role="dialog"
      :aria-label="groupTitle"
    >
      <div v-if="!embedded" class="dup-backdrop" @click="$emit('dismiss')"></div>
      <div class="dup-panel">
        <div v-if="!embedded" class="dup-grabber" aria-hidden="true"></div>
        <div class="dup-head">
          <div>
            <h3>{{ groupTitle }}</h3>
            <p class="dup-sub">{{ $t('duplicates.tapHint') }}</p>
          </div>
          <button
            type="button"
            class="dup-close"
            :aria-label="$t('common.close')"
            @click="$emit('dismiss')"
          >
            ✕
          </button>
        </div>

        <p v-if="group.reason" class="dup-reason">{{ group.reason }}</p>

        <div class="dup-cards">
          <button
            v-for="card in group.cards"
            :key="card.cardId"
            type="button"
            class="dup-card-pick"
            :class="isKept(card.cardId) ? 'keep' : 'del'"
            :disabled="busy"
            @click="toggleKeep(card.cardId)"
          >
            <div class="dup-pick-top">
              <span class="dup-pick-status">
                {{
                  isKept(card.cardId)
                    ? (card.recommendedKeep ? $t('duplicates.keepBest') : $t('duplicates.keep'))
                    : $t('duplicates.deleteCard')
                }}
              </span>
              <span class="dup-pick-meta">{{ progressLabel(card) }}</span>
            </div>
            <div class="dup-pick-q">{{ card.question }}</div>
            <div class="dup-pick-rule" aria-hidden="true"></div>
            <div class="dup-pick-a">{{ card.answer }}</div>
          </button>
        </div>

        <div class="dup-actions">
          <button
            type="button"
            class="dup-btn-delete"
            :disabled="busy || deleteIds.length === 0"
            @click="$emit('delete-cards', deleteIds)"
          >
            {{
              busy
                ? $t('duplicates.deleting')
                : (deleteIds.length === 1
                  ? $t('duplicates.deleteOne')
                  : $t('duplicates.deleteMany', { count: deleteIds.length }))
            }}
          </button>
          <button
            type="button"
            class="dup-btn-dismiss"
            :disabled="busy"
            @click="$emit('dismiss-group', group)"
          >
            {{ $t('duplicates.notDuplicates') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script>
export default {
  name: 'DuplicateInspectorPane',
  props: {
    open: { type: Boolean, default: false },
    embedded: { type: Boolean, default: false },
    group: { type: Object, default: null },
    busy: { type: Boolean, default: false },
  },
  emits: ['dismiss', 'delete-cards', 'dismiss-group'],
  data() {
    return {
      keptMap: {},
    };
  },
  computed: {
    teleportTo() {
      return this.embedded ? '#browse-inspector' : 'body';
    },
    groupTitle() {
      if (!this.group) return '';
      const label = this.group.kind === 'exact'
        ? this.$t('duplicates.badgeExact')
        : this.$t('duplicates.badgeSimilar');
      return `${label} (${this.group.cards.length})`;
    },
    deleteIds() {
      if (!this.group?.cards) return [];
      return this.group.cards
        .filter((card) => !this.isKept(card.cardId))
        .map((card) => card.cardId);
    },
  },
  watch: {
    group: {
      immediate: true,
      handler(next) {
        const map = {};
        if (next?.cards) {
          let anyKept = false;
          for (const card of next.cards) {
            const keep = Boolean(card.recommendedKeep);
            map[card.cardId] = keep;
            if (keep) anyKept = true;
          }
          if (!anyKept && next.cards[0]) {
            map[next.cards[0].cardId] = true;
          }
        }
        this.keptMap = map;
      },
    },
  },
  methods: {
    isKept(cardId) {
      return Boolean(this.keptMap[cardId]);
    },
    toggleKeep(cardId) {
      const next = { ...this.keptMap, [cardId]: !this.keptMap[cardId] };
      const keptCount = Object.values(next).filter(Boolean).length;
      if (keptCount === 0) {
        if (this.group?.cards?.length === 2) {
          const other = this.group.cards.find((card) => card.cardId !== cardId);
          if (other) {
            this.keptMap = { [cardId]: false, [other.cardId]: true };
          }
        }
        return;
      }
      this.keptMap = next;
    },
    progressLabel(card) {
      if (!card.reviewCount) return this.$t('duplicates.newCard');
      const reviews = card.reviewCount === 1
        ? this.$t('duplicates.reviewsOne')
        : this.$t('duplicates.reviewsMany', { count: card.reviewCount });
      const days = Math.round((card.intervalSecs || 0) / 86400);
      if (days > 0) {
        return `${reviews} · ${this.$t('duplicates.intervalDays', { days })}`;
      }
      return reviews;
    },
  },
};
</script>

<style scoped>
.dup-inspector-root.embedded {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.dup-inspector-root.sheet {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.dup-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
}

.dup-panel {
  position: relative;
  z-index: 1;
  width: 100%;
  background: var(--card-bg);
  color: var(--title);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
}

.dup-inspector-root.embedded .dup-panel {
  height: 100%;
  overflow-y: auto;
}

.dup-inspector-root.sheet .dup-panel {
  max-width: 560px;
  max-height: 86dvh;
  overflow-y: auto;
  border-radius: 24px 24px 0 0;
  padding-bottom: max(20px, env(safe-area-inset-bottom));
  box-shadow: 0 -10px 32px rgba(15, 23, 42, 0.2);
}

.dup-grabber {
  width: 38px;
  height: 4px;
  border-radius: 999px;
  background: var(--search-border);
  margin: 0 auto;
}

.dup-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.dup-head h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
}

.dup-sub {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.dup-close {
  border: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--inset-bg);
  color: var(--text);
  font-size: 0.9rem;
  cursor: pointer;
  flex-shrink: 0;
}

.dup-reason {
  margin: 0;
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--inset-bg);
  color: var(--text);
  font-size: 0.86rem;
  line-height: 1.45;
}

.dup-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dup-card-pick {
  width: 100%;
  text-align: left;
  border-radius: 16px;
  padding: 12px 14px;
  border: 1.5px solid var(--search-border);
  background: var(--page-bg);
  color: var(--title);
  font: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dup-card-pick.keep {
  border-color: var(--green);
  background: color-mix(in srgb, var(--green) 8%, var(--card-bg));
}

.dup-card-pick.del {
  border-color: color-mix(in srgb, var(--error) 48%, var(--search-border));
  background: color-mix(in srgb, var(--error) 6%, var(--card-bg));
}

.dup-pick-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 700;
}

.dup-card-pick.keep .dup-pick-status { color: var(--stat-emerald, var(--green)); }
.dup-card-pick.del .dup-pick-status { color: var(--error); }

.dup-pick-meta {
  font-weight: 500;
  color: var(--text-secondary);
}

.dup-pick-q {
  font-weight: 600;
  font-size: 0.94rem;
}

.dup-pick-rule {
  border-top: 1.5px dashed var(--search-border);
}

.dup-pick-a {
  font-size: 0.88rem;
  color: var(--text);
}

.dup-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
  padding-top: 6px;
}

.dup-btn-delete {
  width: 100%;
  min-height: 46px;
  border: 0;
  border-radius: 999px;
  background: var(--error);
  color: #ffffff;
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
}

.dup-btn-delete:disabled {
  opacity: 0.5;
  cursor: default;
}

.dup-btn-dismiss {
  width: 100%;
  min-height: 42px;
  border: 1px solid var(--search-border);
  border-radius: 999px;
  background: var(--card-bg);
  color: var(--title);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
