<template>
  <div class="footer-bar">
    <p class="copyright">{{ $t('common.copyright', { year }) }}</p>
    <ul class="footer-links">
      <li><router-link to="/privacy">{{ $t('common.privacy') }}</router-link></li>
      <li><router-link to="/terms">{{ $t('common.terms') }}</router-link></li>
      <li><router-link to="/refund">{{ $t('common.refund') }}</router-link></li>
      <li><router-link :to="supportPath">{{ $t('common.support') }}</router-link></li>
    </ul>
  </div>
</template>

<style scoped>
.footer-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 8px 0 24px;
}
.copyright {
  font-size: 0.9em;
  color: #64748b;
  margin: 0;
}
.footer-links {
  display: flex;
  gap: 16px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.footer-links a {
  font-size: 0.9em;
  color: #475569;
  text-decoration: none;
  font-weight: 600;
}
.footer-links a:hover { color: #0A7AFF; }
</style>

<script>
import { buildSupportPath } from '../seo/supportData.js';

export default {
  name: 'FooterComponent',
  computed: {
    year() {
      return new Date().getFullYear();
    },
    supportPath() {
      return buildSupportPath(this.$i18n?.locale || 'en');
    },
  },
};
</script>
