<template>
  <span
    class="folder-tile"
    :class="[`size-${size}`, { elevated, 'is-prism': isPrism, 'is-drop': dropTarget }]"
    :style="tileStyle"
    aria-hidden="true"
  >
    <svg v-if="dropTarget" class="tile-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5V18a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18Z"/>
      <path d="M12 11v5M9.5 13.5h5"/>
    </svg>
    <svg v-else-if="variant === 'root'" class="tile-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
      <path d="M4 13h4l1.5 2.5h5L16 13h4"/>
      <path d="M5.5 6h13l1.5 7v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5Z"/>
    </svg>
    <svg v-else-if="automatic" class="tile-prism-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6-5.6-1.9 5.6-1.9L12 2.5Z"/>
      <path d="M18.5 15.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z" opacity="0.82"/>
    </svg>
    <span v-else-if="pending" class="tile-spinner"></span>
    <span v-else class="tile-emoji">{{ emoji || '📁' }}</span>
  </span>
</template>

<script>
import { libraryColorHex } from '../study/libraryOrganization';

export default {
  name: 'LibraryFolderIcon',
  props: {
    emoji: { type: String, default: null },
    color: { type: String, default: null },
    pending: { type: Boolean, default: false },
    automatic: { type: Boolean, default: false },
    dropTarget: { type: Boolean, default: false },
    variant: { type: String, default: 'folder' }, // 'folder' | 'root'
    size: { type: String, default: 'row' }, // 'sm' | 'row' | 'hero'
    elevated: { type: Boolean, default: false },
  },
  computed: {
    isPrism() {
      return !this.dropTarget && this.variant === 'folder' && (this.automatic || this.pending);
    },
    tileStyle() {
      if (this.isPrism) return {};
      if (this.dropTarget || this.variant === 'root') {
        return { background: '#F2F7D9', color: 'var(--blue-button)' };
      }
      return { background: libraryColorHex(this.color) };
    },
  },
};
</script>

<style scoped>
.folder-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border: 0.5px solid rgba(15, 23, 42, 0.08);
  position: relative;
  overflow: hidden;
  user-select: none;
}
.size-sm { width: 26px; height: 26px; border-radius: 7px; font-size: 15px; }
.size-row { width: 38px; height: 38px; border-radius: 11px; font-size: 22px; }
.size-hero { width: 88px; height: 88px; border-radius: 24px; font-size: 46px; }
.elevated { box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12); }

.is-prism {
  background: linear-gradient(135deg, #E0F2FE 0%, #E7CBF5 26%, #FEE3B8 52%, #CCFBF1 78%, #FCE7F3 100%);
  background-size: 240% 240%;
  animation: library-prism-flow 4.5s ease-in-out infinite alternate;
  color: #1E293B;
}
@media (prefers-reduced-motion: reduce) {
  .is-prism { animation: none; background-position: 50% 50%; }
}
@keyframes library-prism-flow {
  from { background-position: 0% 0%; }
  to { background-position: 100% 100%; }
}

.tile-emoji { line-height: 1; }
.tile-svg { width: 54%; height: 54%; }
.tile-prism-icon { width: 48%; height: 48%; color: rgba(30, 41, 59, 0.72); }
.tile-spinner {
  width: 44%;
  height: 44%;
  border-radius: 50%;
  border: 2px solid rgba(15, 23, 42, 0.45);
  border-right-color: transparent;
  animation: library-tile-spin 0.8s linear infinite;
}
@keyframes library-tile-spin {
  to { transform: rotate(360deg); }
}
</style>
