<template>
  <MarketingShell>
    <section class="nf-wrap">
      <div class="nf-card">
        <span class="nf-badge">404 · Page not found</span>
        <h1>{{ $t('notFound.title') }}</h1>
        <p>{{ $t('notFound.body') }}</p>
        <div class="nf-actions">
          <router-link to="/" class="nf-btn primary">{{ $t('notFound.home') }}</router-link>
          <router-link to="/support" class="nf-btn">Help Center</router-link>
          <router-link to="/faq" class="nf-btn">FAQ</router-link>
        </div>
      </div>
    </section>
  </MarketingShell>
</template>

<script>
import MarketingShell from './marketing/MarketingShell.vue';

export default {
  name: 'NotFound',
  components: { MarketingShell },
};
</script>

<style scoped>
.nf-wrap {
  max-width: 720px;
  margin: 0 auto;
  padding: 72px 24px 40px;
}
.nf-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 24px;
  padding: 40px 32px;
  text-align: center;
}
.nf-badge {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--peach);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 16px;
}
h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 800;
  margin: 0 0 12px;
}
p {
  color: var(--muted);
  font-size: 16.5px;
  margin: 0 0 28px;
}
.nf-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
.nf-btn {
  display: inline-flex;
  align-items: center;
  padding: 11px 22px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--s1);
  color: var(--ink);
  text-decoration: none;
  font-weight: 700;
  font-size: 15px;
}
.nf-btn.primary {
  background: var(--blue);
  color: #ffffff;
}
</style>
