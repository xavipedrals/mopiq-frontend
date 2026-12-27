<template>
  <MarketingShell>
    <article class="da-wrap" lang="en">
      <nav class="da-crumb" aria-label="Breadcrumb">
        <router-link to="/">Home</router-link>
        <span aria-hidden="true">/</span>
        <router-link to="/support">Help Center</router-link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Delete account</span>
      </nav>

      <span class="da-pill">🔒 Account &amp; Privacy</span>
      <h1 class="da-h1">
        Delete your <span class="da-hl">Mopiq Flashcards</span> account
      </h1>

      <section class="da-card da-sky da-lead">
        <p>
          You can delete your account from your web profile or ask us to delete it by email. Both options work without the app.
        </p>
        <p>
          To keep your account, <router-link to="/delete-data">request deletion of specific data</router-link> instead.
        </p>
      </section>

      <div class="da-options">
        <section class="da-card da-lilac da-option" aria-labelledby="delete-online">
          <h2 id="delete-online">🌐 Delete online</h2>
          <p>
            Sign in with the same account you use in Mopiq. In your profile, open <strong>Settings</strong>, select the row with your name or email, then choose <strong>Delete account</strong> and confirm. You may be asked to sign in again for security.
          </p>
          <router-link to="/profile" class="da-cta primary">Open web profile</router-link>
        </section>

        <section class="da-card da-mint da-option" aria-labelledby="delete-by-email">
          <h2 id="delete-by-email">✉️ Request deletion by email</h2>
          <p>
            Email <strong>support@mopiq.app</strong> and include the address you use to sign in. We’ll verify ownership through the email address already on the account before deleting it. If you can’t access that inbox, tell us so we can help you verify ownership another way.
          </p>
          <a :href="requestEmail" class="da-cta">Email a deletion request</a>
        </section>
      </div>

      <section class="da-card da-s1 da-section" aria-labelledby="deletion-data">
        <h2 id="deletion-data">📋 What happens to your data</h2>
        <ul class="da-list">
          <li><strong>Deleted.</strong> Your Mopiq account and profile, saved decks and flashcards, associated uploads, and study progress.</li>
          <li><strong>Kept for a limited time.</strong> Backup copies expire on their scheduled rotation. Billing and tax records may be kept for the required statutory period. Security or dispute records may be kept for the applicable claim period or while a legal hold is in effect.</li>
          <li><strong>May remain.</strong> Irreversibly anonymized statistics and copies of decks that other users independently imported.</li>
        </ul>
        <p class="da-note">
          If you email us, we normally respond within one month and will let you know when deletion is complete. See the <router-link to="/privacy">Privacy Policy</router-link> for more about retention and deletion.
        </p>
      </section>

      <section class="da-card da-peach da-section" aria-labelledby="deletion-subscription">
        <h2 id="deletion-subscription">💳 If you have a subscription</h2>
        <p>
          Cancel it separately to stop future charges. Follow the <a href="https://support.google.com/googleplay/answer/7018481" target="_blank" rel="noopener">Google Play cancellation instructions</a> or the <router-link to="/refund">App Store and web cancellation instructions</router-link>.
        </p>
      </section>
    </article>
  </MarketingShell>
</template>

<script setup>
import MarketingShell from './marketing/MarketingShell.vue';

const subject = encodeURIComponent('Mopiq Flashcards account deletion request');
const body = encodeURIComponent('Please delete my Mopiq Flashcards account and associated data.\n\nEmail I use to sign in: ');
const requestEmail = `mailto:support@mopiq.app?subject=${subject}&body=${body}`;
</script>

<style scoped>
.da-wrap {
  max-width: 980px;
  margin: 0 auto;
  padding: 40px 24px 20px;
}
.da-crumb {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 14px;
}
.da-crumb a { color: inherit; text-decoration: none; }
.da-crumb a:hover { color: var(--blue); }

.da-pill {
  display: inline-flex;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--lilac);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 14px;
}
.da-h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(32px, 5vw, 48px);
  line-height: 1.08;
  font-weight: 800;
  margin: 0 0 22px;
}
.da-hl {
  background: var(--sun);
  color: #18213a;
  padding: 0 10px;
  border-radius: 12px;
  display: inline-block;
}
.da-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
  padding: 24px;
}
.da-sky { background: var(--sky); }
.da-lilac { background: var(--lilac); }
.da-mint { background: var(--mint); }
.da-peach { background: var(--peach); }
.da-s1 { background: var(--s1); }

.da-lead {
  display: grid;
  gap: 10px;
}
.da-lead p,
.da-option p,
.da-section p {
  margin: 0;
  font-size: 16px;
  line-height: 1.6;
}
.da-lead a,
.da-section a {
  color: var(--blue);
  font-weight: 700;
  text-decoration: none;
}

.da-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 24px;
}
@media (max-width: 720px) {
  .da-options { grid-template-columns: 1fr; }
}
.da-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}
.da-option h2,
.da-section h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 22px;
  font-weight: 800;
  margin: 0;
}
.da-option .da-cta {
  margin-top: auto;
}
.da-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--s1);
  color: var(--ink);
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.12s ease;
}
.da-cta:hover { transform: translateY(-1px); }
.da-cta.primary {
  background: var(--blue);
  color: #ffffff;
}

.da-section {
  margin-top: 24px;
  display: grid;
  gap: 12px;
}
.da-list {
  margin: 0;
  padding-left: 20px;
  display: grid;
  gap: 10px;
  font-size: 15.5px;
  line-height: 1.6;
}
.da-note {
  color: var(--muted);
  font-size: 15px;
}
</style>
