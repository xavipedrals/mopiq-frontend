<template>
  <MarketingShell>
    <article class="dd-wrap" lang="en">
      <nav class="dd-crumb" aria-label="Breadcrumb">
        <router-link to="/">Home</router-link>
        <span aria-hidden="true">/</span>
        <router-link to="/support">Help Center</router-link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Delete selected data</span>
      </nav>

      <span class="dd-pill">🔒 Data Privacy</span>
      <h1 class="dd-h1">
        Delete selected <span class="dd-hl">Mopiq Flashcards</span> data
      </h1>

      <section class="dd-card dd-sky">
        <p>
          You can request deletion of specific data while keeping your Mopiq account active. You can start by email even if you no longer have the app.
        </p>
      </section>

      <section class="dd-card dd-mint dd-section" aria-labelledby="request-data-deletion">
        <h2 id="request-data-deletion">✉️ Request deletion by email</h2>
        <ol class="dd-list">
          <li>Email <strong>support@mopiq.app</strong> and include the email address you use to sign in.</li>
          <li>Describe what you want erased. A file name, deck name, or approximate date can help us find it.</li>
          <li>Confirm ownership through the email address already on your account. Tell us if you’ve lost access to that inbox.</li>
        </ol>
        <div>
          <a :href="requestEmail" class="dd-cta primary">Email a data deletion request</a>
        </div>
      </section>

      <div class="dd-grid">
        <section class="dd-card dd-lilac dd-box" aria-labelledby="what-can-be-erased">
          <h2 id="what-can-be-erased">🧹 What you can ask us to erase</h2>
          <p>
            You can request deletion of an uploaded file, such as a source file you submitted for import. You can also ask us to review specific saved decks, flashcards, or study records for erasure. We normally respond within one month. After verification, we’ll confirm what we can erase and let you know when the request is complete.
          </p>
          <p>
            Removing a deck or card from your library can leave stored copies behind. Use the email option if you want us to review those copies for erasure.
          </p>
        </section>

        <section class="dd-card dd-peach dd-box" aria-labelledby="what-may-be-kept">
          <h2 id="what-may-be-kept">📋 What may be kept</h2>
          <p>
            Your sign-in details and data outside the request stay with your account. Backup copies expire on their scheduled rotation. Billing, tax, security, and dispute records may be kept for the applicable statutory or claim period, or while a legal hold is in effect. Irreversibly anonymized statistics and independent copies imported by other users may remain.
          </p>
          <p>
            See the <router-link to="/privacy">Privacy Policy</router-link> for details. To close your account, use the <router-link to="/delete-account">account deletion page</router-link>.
          </p>
        </section>
      </div>
    </article>
  </MarketingShell>
</template>

<script setup>
import MarketingShell from './marketing/MarketingShell.vue';

const subject = encodeURIComponent('Mopiq Flashcards data deletion request');
const body = encodeURIComponent([
  'Please erase the data listed below and keep my Mopiq Flashcards account active.',
  '',
  'Email I use to sign in: ',
  'Data I want erased: ',
  'Details to help find it: ',
].join('\r\n'));
const requestEmail = `mailto:support@mopiq.app?subject=${subject}&body=${body}`;
</script>

<style scoped>
.dd-wrap {
  max-width: 980px;
  margin: 0 auto;
  padding: 40px 24px 20px;
}
.dd-crumb {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 14px;
}
.dd-crumb a { color: inherit; text-decoration: none; }
.dd-crumb a:hover { color: var(--blue); }

.dd-pill {
  display: inline-flex;
  padding: 5px 14px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: var(--lilac);
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 14px;
}
.dd-h1 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: clamp(32px, 5vw, 48px);
  line-height: 1.08;
  font-weight: 800;
  margin: 0 0 22px;
}
.dd-hl {
  background: var(--sun);
  color: #18213a;
  padding: 0 10px;
  border-radius: 12px;
  display: inline-block;
}
.dd-card {
  background: var(--s1);
  border: 2px solid var(--ink);
  box-shadow: var(--hard);
  border-radius: 20px;
  padding: 24px;
}
.dd-sky { background: var(--sky); }
.dd-lilac { background: var(--lilac); }
.dd-mint { background: var(--mint); }
.dd-peach { background: var(--peach); }

.dd-wrap p {
  margin: 0;
  font-size: 16px;
  line-height: 1.6;
}
.dd-wrap a:not(.dd-cta) {
  color: var(--blue);
  font-weight: 700;
  text-decoration: none;
}

.dd-section {
  margin-top: 24px;
  display: grid;
  gap: 14px;
}
.dd-section h2,
.dd-box h2 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", -apple-system, sans-serif;
  font-size: 22px;
  font-weight: 800;
  margin: 0;
}
.dd-list {
  margin: 0;
  padding-left: 20px;
  display: grid;
  gap: 8px;
  font-size: 15.5px;
  line-height: 1.6;
}
.dd-cta {
  display: inline-flex;
  align-items: center;
  padding: 12px 22px;
  border-radius: 999px;
  border: 2px solid var(--ink);
  box-shadow: 0 3px 0 var(--ink);
  background: var(--blue);
  color: #ffffff;
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
}

.dd-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 24px;
}
@media (max-width: 720px) {
  .dd-grid { grid-template-columns: 1fr; }
}
.dd-box {
  display: grid;
  gap: 12px;
  align-content: start;
}
</style>
