import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

/**
 * Production Quizlet Import E2E (Web) — all 4 real 50-card Spanish cardiology exports.
 *
 * Covers the complete text-only Quizlet Magic Import flow against live production
 * Firebase + Supabase (no mocks, disposable account always deleted in `finally`):
 *   1. Export 1 (Tab + Newline, 50 cards) -> New deck via Add a deck -> Magic import -> Quizlet:
 *      - Verifies text-only UI (no file input) and expandable 4-step "How to export from Quizlet".
 *      - Verifies live Auto-detect preview (`50 cards`) and picks topic `Medicine` -> `Quizlet deck`.
 *   2. Export 2 (Comma + Semicolon, 50 cards) -> Existing deck via Card Editor -> Add multiple cards -> Quizlet:
 *      - Exercises inline `Format: Auto-detect` -> manual `Comma · Semicolon` -> `Use Auto-detect` reset.
 *      - Imports 50 cards into `Quizlet deck` (total 100).
 *   3. Export 3 (Tab + Semicolon, 50 cards) -> Existing deck -> imports 50 cards (total 150).
 *   4. Export 4 (Comma + Newline, 50 cards) -> Existing deck -> imports 50 cards (total 200).
 *   5. Reloads and verifies 200 active cards, `from-quizlet` tags on all 200 cards, and verbatim
 *      comma-containing definitions (`0,1 mV.`, `II, III y aVF.`, `En la aurícula derecha, cerca de...`,
 *      V1/V2 answers) preserved 4× in prod Supabase (`get_user_deck_list_with_meta`, `cards_static`).
 */

const firebaseSource = readFileSync(new URL('../src/firebaseInit.js', import.meta.url), 'utf8');
const supabaseSource = readFileSync(new URL('../src/supabaseInit.js', import.meta.url), 'utf8');
function requiredMatch(source: string, pattern: RegExp): string {
  const value = source.match(pattern)?.[1];
  if (!value) throw new Error('Could not read public app configuration');
  return value;
}
const FIREBASE_API_KEY = requiredMatch(firebaseSource, /apiKey:\s*["']([^"']+)/);
const FIREBASE_PROJECT_ID = requiredMatch(firebaseSource, /projectId:\s*["']([^"']+)/);
const SUPABASE_URL = requiredMatch(supabaseSource, /supabaseUrl\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/).replace(/\/$/, '');
const SUPABASE_ANON_KEY = requiredMatch(supabaseSource, /supabaseAnonKey\s*=\s*(?:[^'"\n]*\?\?\s*)?["']([^"']+)/);

const CARDIOLOGY_50_PAIRS: Array<[string, string]> = [
  ['¿Qué cavidad recibe la sangre de las venas cavas?', 'La aurícula derecha.'],
  ['¿Qué válvula separa la aurícula derecha del ventrículo derecho?', 'La tricúspide.'],
  ['¿Qué cavidad impulsa la sangre hacia el tronco pulmonar?', 'El ventrículo derecho.'],
  ['¿Qué válvula impide el retorno de sangre del tronco pulmonar al ventrículo derecho?', 'La válvula pulmonar.'],
  ['¿Qué vasos llevan la sangre oxigenada de los pulmones a la aurícula izquierda?', 'Las venas pulmonares.'],
  ['¿Qué válvula comunica la aurícula izquierda con el ventrículo izquierdo?', 'La mitral.'],
  ['¿Qué cavidad impulsa la sangre hacia la aorta?', 'El ventrículo izquierdo.'],
  ['¿Qué válvula impide el retorno de sangre de la aorta al ventrículo izquierdo?', 'La válvula aórtica.'],
  ['¿Qué estructura muscular separa los dos ventrículos en la mayor parte de su extensión?', 'La porción muscular del tabique interventricular.'],
  ['¿Qué capa de la pared cardíaca genera la fuerza de contracción?', 'El miocardio.'],
  ['¿Qué capa recubre el interior de las cavidades cardíacas?', 'El endocardio.'],
  ['¿Qué saco envuelve el corazón?', 'El pericardio.'],
  ['¿Qué estructuras unen los músculos papilares con las valvas mitrales y tricuspídeas?', 'Las cuerdas tendinosas.'],
  ['¿Qué función cumplen los músculos papilares durante la sístole?', 'Tensan las cuerdas tendinosas para evitar el prolapso de las valvas auriculoventriculares.'],
  ['¿Dónde nacen las arterias coronarias derecha e izquierda?', 'En los senos aórticos derecho e izquierdo de la raíz aórtica.'],
  ['¿Cuáles son las dos ramas principales del tronco coronario izquierdo?', 'La descendente anterior y la circunfleja.'],
  ['¿Qué arteria recorre el surco interventricular anterior?', 'La descendente anterior.'],
  ['¿Qué arteria recorre el surco auriculoventricular izquierdo?', 'La circunfleja.'],
  ['¿Qué determina la dominancia coronaria?', 'La arteria de la que nace la descendente posterior.'],
  ['¿En qué cavidad desemboca el seno coronario?', 'En la aurícula derecha.'],
  ['¿Qué estructura actúa como marcapasos fisiológico del corazón?', 'El nodo sinusal.'],
  ['¿Dónde se localiza el nodo sinusal?', 'En la aurícula derecha, cerca de la desembocadura de la vena cava superior.'],
  ['¿Qué estructura retrasa el impulso eléctrico entre aurículas y ventrículos?', 'El nodo auriculoventricular.'],
  ['¿Qué haz conduce el impulso desde el nodo auriculoventricular hacia las ramas derecha e izquierda?', 'El haz de His.'],
  ['¿Qué fibras distribuyen rápidamente el impulso eléctrico por el miocardio ventricular?', 'Las fibras de Purkinje.'],
  ['¿Qué representa la onda P en el ECG?', 'La despolarización auricular.'],
  ['¿Qué representa el complejo QRS?', 'La despolarización ventricular.'],
  ['¿Qué representa la onda T?', 'La repolarización ventricular.'],
  ['¿Desde dónde hasta dónde se mide el intervalo PR?', 'Desde el inicio de la onda P hasta el inicio del QRS.'],
  ['¿Desde dónde hasta dónde se mide el intervalo QT?', 'Desde el inicio del QRS hasta el final de la onda T.'],
  ['¿Qué significa QTc?', 'Intervalo QT corregido por la frecuencia cardíaca.'],
  ['¿Qué dos puntos delimitan el segmento ST?', 'El punto J y el inicio de la onda T.'],
  ['¿Qué es el punto J del ECG?', 'La unión entre el final del QRS y el inicio del segmento ST.'],
  ['¿Cuánto tiempo representa un cuadro pequeño del ECG a 25 mm/s?', '40 ms.'],
  ['¿Cuánto tiempo representa un cuadro grande del ECG a 25 mm/s?', '200 ms.'],
  ['¿Qué voltaje representa 1 mm vertical con una calibración de 10 mm/mV?', '0,1 mV.'],
  ['¿Qué derivaciones del ECG exploran la cara inferior?', 'II, III y aVF.'],
  ['¿Qué derivaciones exploran la cara lateral alta?', 'I y aVL.'],
  ['¿Dónde se coloca el electrodo V1?', 'En el cuarto espacio intercostal, junto al borde esternal derecho.'],
  ['¿Dónde se coloca el electrodo V2?', 'En el cuarto espacio intercostal, junto al borde esternal izquierdo.'],
  ['¿Cómo se calcula el gasto cardíaco?', 'Frecuencia cardíaca × volumen sistólico.'],
  ['¿Cómo se calcula el volumen sistólico?', 'Volumen telediastólico menos volumen telesistólico.'],
  ['¿Cómo se calcula la fracción de eyección en porcentaje?', 'Volumen sistólico dividido por volumen telediastólico y multiplicado por 100.'],
  ['¿Cómo se calcula el índice cardíaco?', 'Gasto cardíaco dividido por superficie corporal.'],
  ['¿Qué es el volumen telediastólico?', 'El volumen de sangre en un ventrículo al final del llenado.'],
  ['¿Qué es el volumen telesistólico?', 'El volumen de sangre que queda en un ventrículo al final de la contracción.'],
  ['¿Qué válvulas se cierran al producirse el primer ruido cardíaco?', 'La mitral y la tricúspide.'],
  ['¿Qué válvulas se cierran al producirse el segundo ruido cardíaco?', 'La aórtica y la pulmonar.'],
  ['¿Qué ocurre con la presión ventricular durante la contracción isovolumétrica?', 'Aumenta con todas las válvulas cerradas y sin cambio de volumen.'],
  ['¿Qué ocurre con la presión ventricular durante la relajación isovolumétrica?', 'Disminuye con todas las válvulas cerradas y sin cambio de volumen.'],
];

const EXPORT_1_TAB_NEWLINE = CARDIOLOGY_50_PAIRS.map(([q, a]) => `${q}\t${a}`).join('\n');
const EXPORT_2_COMMA_SEMICOLON = `${CARDIOLOGY_50_PAIRS.map(([q, a]) => `${q},${a}`).join(';')};`;
const EXPORT_3_TAB_SEMICOLON = `${CARDIOLOGY_50_PAIRS.map(([q, a]) => `${q}\t${a}`).join(';')};`;
const EXPORT_4_COMMA_NEWLINE = CARDIOLOGY_50_PAIRS.map(([q, a]) => `${q},${a}`).join('\n');

async function createDisposableProdUser() {
  const email = `mopiq-e2e-quizlet-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Quizlet E2E Web';

  const fbRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const fb = (await fbRes.json()) as { localId?: string; idToken?: string; error?: { message?: string } };
  if (!fbRes.ok || !fb.localId || !fb.idToken) {
    throw new Error(`Firebase signUp failed: ${fb.error?.message || fbRes.status}`);
  }

  const bridgeRes = await fetch(`https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/getSupabaseTokensV1`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${fb.idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: {} }),
  });
  const bridge = (await bridgeRes.json()) as {
    result?: { access_token?: string; supabase_uid?: string };
    data?: { access_token?: string; supabase_uid?: string };
  };
  const session = bridge.result || bridge.data;
  if (!bridgeRes.ok || !session?.access_token || !session?.supabase_uid) {
    throw new Error(`getSupabaseTokensV1 failed (${bridgeRes.status})`);
  }

  const sbHeaders = {
    Authorization: `Bearer ${session.access_token}`,
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };

  const metaRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: 'PUT',
    headers: sbHeaders,
    body: JSON.stringify({ data: { mopiq_onboarding_completed: true, name } }),
  });
  if (!metaRes.ok) throw new Error(`Failed to mark onboarding completed (${metaRes.status})`);

  const nowIso = new Date().toISOString();
  const syncRes = await fetch(`${SUPABASE_URL}/functions/v1/profile-sync`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      name,
      imageStoragePath: null,
      experience: 0,
      level: 1,
      secondsStudied: 0,
      daysUsingApp: 1,
      cardsStudied: 0,
      avatarNumber: 0,
      dailyTimeObjective: 'study15minutesPerDay',
      joinedDate: nowIso,
      lastUsed: nowIso,
      isPremium: false,
      lastDailyBonusClaimed: null,
      locale: 'en',
    }),
  });
  if (!syncRes.ok && syncRes.status !== 409) {
    throw new Error(`profile-sync failed (${syncRes.status}): ${await syncRes.text()}`);
  }

  return {
    email,
    password,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    sbHeaders,
  };
}

async function fetchUserDecks(sbHeaders: Record<string, string>) {
  const now = new Date();
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0)).toISOString();
  const dayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)).toISOString();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_user_deck_list_with_meta`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      p_limit: 50,
      p_study_day_start: dayStart,
      p_study_day_end_exclusive: dayEnd,
      p_offset: 0,
    }),
  });
  if (!res.ok) throw new Error(`get_user_deck_list_with_meta failed (${res.status}): ${await res.text()}`);
  return (await res.json()) as Array<{
    deck_id?: string;
    id?: string;
    name?: string;
    topic?: string;
    card_count?: number;
  }>;
}

async function deleteDisposableProdUser(user: Awaited<ReturnType<typeof createDisposableProdUser>>) {
  try {
    const decks = await fetchUserDecks(user.sbHeaders).catch(() => []);
    const ops = decks.map((d, idx) => ({
      id: idx + 1,
      entity: 'deck',
      operation: 'delete',
      deck_id: d.deck_id || d.id,
      record_id: d.deck_id || d.id,
      payload: '{}',
    }));
    if (ops.length > 0) {
      await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
        method: 'POST',
        headers: user.sbHeaders,
        body: JSON.stringify({ operations: ops }),
      }).catch(() => {});
    }
    await fetch(`${SUPABASE_URL}/functions/v1/delete_current_account_v1`, {
      method: 'POST',
      headers: user.sbHeaders,
      body: JSON.stringify({}),
    }).catch(() => {});
  } finally {
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: user.firebaseIdToken }),
    }).catch(() => {});
  }
}

async function signIn(page: Page, user: Awaited<ReturnType<typeof createDisposableProdUser>>) {
  await page.addInitScript(({ fbUid, sbUid }) => {
    localStorage.setItem('mopiq-language', 'en');
    localStorage.setItem('mopiq-theme', 'light');
    localStorage.setItem('mopiq-analytics-consent', 'denied');
    localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
    localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
  }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

  await page.goto('/login');
  await page.locator('input[type="email"]').fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });
}

async function importIntoExistingDeck(
  page: Page,
  exportText: string,
  opts: { exerciseFormatControls?: boolean; recordPace: boolean },
) {
  const magicBtn = page.getByRole('button', { name: /Add multiple cards/i }).first();
  await expect(magicBtn).toBeVisible({ timeout: 15_000 });
  await magicBtn.click();

  const editorDialog = page.locator('section.import-sheet[role="dialog"]');
  await expect(editorDialog).toBeVisible({ timeout: 10_000 });
  await editorDialog.getByRole('button', { name: 'Quizlet' }).click();

  const editorTextarea = editorDialog.locator('.quizlet-field textarea');
  await expect(editorTextarea).toBeVisible({ timeout: 10_000 });
  await editorTextarea.fill(exportText);
  await expect(editorDialog.locator('.quizlet-preview .preview-count')).toContainText('50', { timeout: 10_000 });

  if (opts.exerciseFormatControls) {
    const formatToggle = editorDialog.locator('.format-toggle');
    await expect(formatToggle).toContainText('Auto-detect');
    await formatToggle.click();
    if (opts.recordPace) await page.waitForTimeout(400);

    await editorDialog.locator('.format-group').nth(0).getByRole('button', { name: 'Comma' }).click();
    await editorDialog.locator('.format-group').nth(1).getByRole('button', { name: 'Semicolon' }).click();
    await expect(formatToggle).toContainText('Comma · Semicolon');
    await expect(editorDialog.locator('.quizlet-preview .preview-count')).toContainText('50');
    if (opts.recordPace) await page.waitForTimeout(450);

    await editorDialog.locator('.reset-auto-btn').click();
    await expect(formatToggle).toContainText('Auto-detect');
    await expect(editorDialog.locator('.quizlet-preview .preview-count')).toContainText('50');
  }

  if (opts.recordPace) await page.waitForTimeout(350);
  await editorDialog.locator('.quizlet-submit').click();
  await expect(editorDialog).toBeHidden({ timeout: 45_000 });
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(300_000);

test('Prod Quizlet Import: All 4 Real 50-Card Exports (200 Cards) with Format Controls (Web)', async ({ page }) => {
  test.skip(
    process.env.E2E_QUIZLET_IMPORT_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production Quizlet Import E2E only; run with E2E_QUIZLET_IMPORT_PROD=1.',
  );

  const user = await createDisposableProdUser();
  const recordPace = process.env.E2E_VIDEO !== '0';
  const reqStarts = new Map<object, number>();
  const batchTimings: Array<{ status: number; ms: number }> = [];
  page.on('request', (req) => {
    if (req.url().includes('/functions/v1/import_cards_batch_v1')) {
      reqStarts.set(req, Date.now());
    }
  });
  page.on('response', (res) => {
    if (res.url().includes('/functions/v1/import_cards_batch_v1')) {
      const started = reqStarts.get(res.request()) ?? Date.now();
      const ms = Date.now() - started;
      batchTimings.push({ status: res.status(), ms });
      console.log(`[quizlet-e2e] POST import_cards_batch_v1 -> HTTP ${res.status()} in ${ms}ms`);
    }
  });

  try {
    await signIn(page, user);

    // 1. Export 1 (Tab + Newline, 50 cards) -> New deck via Add a deck -> Magic import -> Quizlet
    const addDeckBtn = page.locator('main').getByRole('button', { name: 'Add a deck' })
      .or(page.getByRole('button', { name: 'Add a deck' }).first());
    await expect(addDeckBtn.first()).toBeVisible({ timeout: 20_000 });
    await addDeckBtn.first().click();

    const dialog = page.locator('.sheet-root[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await dialog.locator('button.option.magic').click();

    const quizletRow = dialog.getByRole('button', { name: 'Quizlet' });
    await expect(quizletRow).toBeVisible({ timeout: 10_000 });
    if (recordPace) await page.waitForTimeout(400);
    await quizletRow.click();

    await expect(dialog.locator('#add-deck-quizlet-title')).toHaveText('Import from Quizlet', { timeout: 10_000 });
    await expect(dialog.locator('input[type="file"]')).toHaveCount(0);

    // Expand and collapse "How to export from Quizlet" 4 steps
    const helpToggle = dialog.locator('.quizlet-help-toggle');
    await helpToggle.click();
    await expect(dialog.locator('.quizlet-steps li')).toHaveCount(4);
    if (recordPace) await page.waitForTimeout(500);
    await helpToggle.click();

    // Paste full 50-card Tab+Newline export -> verify preview shows 50 cards
    const textarea = dialog.locator('.quizlet-field textarea');
    await textarea.fill(EXPORT_1_TAB_NEWLINE);
    await expect(dialog.locator('.quizlet-preview .preview-count')).toContainText('50', { timeout: 10_000 });
    if (recordPace) await page.waitForTimeout(450);

    // Continue -> pick Medicine topic -> Save
    await dialog.locator('.quizlet-submit').click();
    const medicineOption = dialog.getByRole('option', { name: 'Medicine' });
    await expect(medicineOption).toBeVisible({ timeout: 10_000 });
    await medicineOption.click();
    if (recordPace) await page.waitForTimeout(300);
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog).toBeHidden({ timeout: 45_000 });
    await expect(page).toHaveURL(/\/decks\/[^/]+/, { timeout: 25_000 });
    await expect(page.getByText('Quizlet deck').first()).toBeVisible({ timeout: 15_000 });

    // Open Card Editor once and import Exports 2, 3, and 4 (50 cards each -> 200 cards total)
    const addCardsBtn = page.getByRole('button', { name: /Add cards?/i }).first();
    await expect(addCardsBtn).toBeVisible({ timeout: 15_000 });
    await addCardsBtn.click();

    // 2. Export 2 (Comma + Semicolon, 50 cards) with inline Format: Auto-detect / manual override / reset
    await importIntoExistingDeck(page, EXPORT_2_COMMA_SEMICOLON, {
      exerciseFormatControls: true,
      recordPace,
    });

    // 3. Export 3 (Tab + Semicolon, 50 cards)
    await importIntoExistingDeck(page, EXPORT_3_TAB_SEMICOLON, { recordPace });

    // 4. Export 4 (Comma + Newline, 50 cards)
    await importIntoExistingDeck(page, EXPORT_4_COMMA_NEWLINE, { recordPace });

    // Reload and verify prod Supabase persistence (200 cards, `from-quizlet` tags, commas preserved 4×)
    await page.reload();
    await expect
      .poll(async () => {
        const decks = await fetchUserDecks(user.sbHeaders);
        const quizletDeck = decks.find((d) => d.name === 'Quizlet deck');
        return quizletDeck?.card_count ?? 0;
      }, { timeout: 30_000 })
      .toBe(200);

    const decks = await fetchUserDecks(user.sbHeaders);
    const quizletDeck = decks.find((d) => d.name === 'Quizlet deck');
    expect(quizletDeck).toBeTruthy();
    expect(quizletDeck?.topic).toBe('medicine');
    const deckId = quizletDeck!.deck_id || quizletDeck!.id!;

    const cardsRes = await fetch(
      `${SUPABASE_URL}/rest/v1/cards_static?deck_version_id=eq.${encodeURIComponent(deckId)}&deleted_at=is.null&select=id,question,answer,note_fields,note_tags&limit=250`,
      { method: 'GET', headers: user.sbHeaders },
    );
    expect(cardsRes.ok, `cards_static query failed (${cardsRes.status})`).toBe(true);
    const savedCards = (await cardsRes.json()) as Array<{
      id: string;
      question?: string;
      answer?: string;
      note_fields?: string[];
      note_tags?: string[];
    }>;
    expect(savedCards).toHaveLength(200);
    for (const card of savedCards) {
      expect(card.note_tags).toContain('from-quizlet');
    }

    const answers = savedCards.map((c) => c.note_fields?.[1] || c.answer || '');
    for (const expected of [
      '0,1 mV.',
      'II, III y aVF.',
      'En la aurícula derecha, cerca de la desembocadura de la vena cava superior.',
      'En el cuarto espacio intercostal, junto al borde esternal derecho.',
      'En el cuarto espacio intercostal, junto al borde esternal izquierdo.',
      'Frecuencia cardíaca × volumen sistólico.',
      'Disminuye con todas las válvulas cerradas y sin cambio de volumen.',
    ]) {
      const count = answers.filter((a) => a.includes(expected)).length;
      expect(count, `Expected "${expected}" to be preserved in all 4 formats`).toBe(4);
    }
  } finally {
    await deleteDisposableProdUser(user);
  }
});
