import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const DEFAULT_SUPPORT_ENV_PATH = '/Users/xavierpedralscamprubi/iosProjects/mopiq/customScripts/mopiq_support_tools/.env';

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

const QUIZ_QUESTION_COUNT = Number(process.env.E2E_QUIZ_COUNT || 100);
const SEED_CARD_COUNT = Math.max(150, QUIZ_QUESTION_COUNT + 50);
const DECK_NAME = 'Quiz 100 Mastery';

// 150 distinct factual flashcards across science, anatomy, geography, and history
// so all 10 quiz generation batches (15 source cards each) have unique non-overlapping cards.
const FACT_PAIRS: Array<[string, string]> = [
  ['Organelle that generates most cellular ATP via oxidative phosphorylation', 'Mitochondrion'],
  ['Phase of mitosis where chromosomes align along the metaphase plate', 'Metaphase'],
  ['Cellular structure that translates mRNA into polypeptide chains', 'Ribosome'],
  ['Double-stranded nucleic acid storing hereditary genetic information', 'DNA'],
  ['Cell division yielding two genetically identical diploid daughter cells', 'Mitosis'],
  ['Plant cell organelle where photosynthesis converts light into chemical energy', 'Chloroplast'],
  ['Phospholipid bilayer regulating passage of substances in and out of a cell', 'Plasma membrane'],
  ['Organelle that modifies, sorts, and packages secreted proteins into vesicles', 'Golgi apparatus'],
  ['Acidic organelle containing hydrolytic enzymes that digest cellular waste', 'Lysosome'],
  ['Rigid cellulose layer surrounding plant cells outside the plasma membrane', 'Cell wall'],
  ['Process by which water moves across a semipermeable membrane toward higher solute concentration', 'Osmosis'],
  ['Protein catalyst that lowers activation energy without being consumed in a reaction', 'Enzyme'],
  ['Three-nucleotide sequence on mRNA specifying a single amino acid', 'Codon'],
  ['Three-nucleotide sequence on tRNA complementary to an mRNA codon', 'Anticodon'],
  ['Site of ribosomal RNA synthesis inside the cell nucleus', 'Nucleolus'],
  ['Cell division producing four haploid gametes with genetic recombination', 'Meiosis'],
  ['Oxygen-carrying metalloprotein found in red blood cells', 'Hemoglobin'],
  ['Largest artery in the human body carrying oxygenated blood from the left ventricle', 'Aorta'],
  ['Heart chamber that pumps deoxygenated blood to the lungs via the pulmonary artery', 'Right ventricle'],
  ['Functional filtration unit of the kidney consisting of a glomerulus and tubule', 'Nephron'],
  ['Hormone secreted by pancreatic beta cells that lowers blood glucose levels', 'Insulin'],
  ['Hormone secreted by pancreatic alpha cells that raises blood glucose levels', 'Glucagon'],
  ['Brain region coordinating voluntary motor balance and posture', 'Cerebellum'],
  ['Part of the brainstem regulating autonomic breathing and heart rate', 'Medulla oblongata'],
  ['Gap between two neurons where neurotransmitters transmit signals', 'Synapse'],
  ['Insulating lipid sheath surrounding axons that speeds action potential conduction', 'Myelin sheath'],
  ['Longest and strongest bone in the human body', 'Femur'],
  ['Three tiny ossicles in the middle ear transmitting vibrations to the cochlea', 'Malleus, incus, and stapes'],
  ['Pigment-rich light-sensitive tissue lining the back of the eye', 'Retina'],
  ['Muscular tube transporting food from the pharynx to the stomach via peristalsis', 'Esophagus'],
  ['Tiny air sacs in the lungs where oxygen and carbon dioxide diffuse across capillaries', 'Alveoli'],
  ['Domed skeletal muscle separating the thoracic and abdominal cavities that drives inhalation', 'Diaphragm'],
  ['Largest internal organ responsible for detoxification and bile production', 'Liver'],
  ['Organ storing and concentrating bile produced by the liver', 'Gallbladder'],
  ['White blood cells that differentiate into plasma cells producing antibodies', 'B lymphocytes'],
  ['Blood component fragments essential for clotting at sites of vascular injury', 'Platelets'],
  ['Chemical element with atomic number 1 and lightest atomic mass', 'Hydrogen'],
  ['Chemical element with atomic number 6 forming the backbone of organic molecules', 'Carbon'],
  ['Chemical element with atomic number 7 making up roughly 78 percent of Earth atmosphere', 'Nitrogen'],
  ['Chemical element with atomic number 8 essential for aerobic respiration', 'Oxygen'],
  ['Chemical element with atomic number 11 reacting vigorously with water', 'Sodium'],
  ['Chemical element with atomic number 26 giving blood hemoglobin its iron core', 'Iron'],
  ['Chemical element with atomic number 79 prized for malleability and electrical conductivity', 'Gold'],
  ['Chemical element with atomic number 80 that is liquid at standard room temperature', 'Mercury'],
  ['Noble gas with atomic number 2 used in cryogenics and lighter-than-air balloons', 'Helium'],
  ['Subatomic particle carrying a positive electrical charge in the atomic nucleus', 'Proton'],
  ['Subatomic particle carrying no net electric charge in the atomic nucleus', 'Neutron'],
  ['Negatively charged subatomic particle occupying atomic orbitals around the nucleus', 'Electron'],
  ['Chemical bond formed when two atoms share one or more pairs of electrons', 'Covalent bond'],
  ['Chemical bond formed by electrostatic attraction between oppositely charged ions', 'Ionic bond'],
  ['Measure of hydrogen ion concentration expressing acidity or alkalinity on a 0 to 14 scale', 'pH scale'],
  ['Reaction between an acid and a base yielding a salt and water', 'Neutralization'],
  ['Phase transition in which a solid changes directly into a gas without melting', 'Sublimation'],
  ['Phase transition in which a gas changes directly into a solid', 'Deposition'],
  ['Number of particles in one mole of a substance, approximately 6.022e23', 'Avogadro constant'],
  ['SI unit of electrical resistance equal to one volt per ampere', 'Ohm'],
  ['SI unit of mechanical force equal to one kilogram meter per second squared', 'Newton'],
  ['SI unit of energy equal to one newton meter', 'Joule'],
  ['SI unit of power equal to one joule per second', 'Watt'],
  ['SI unit of frequency equal to one cycle per second', 'Hertz'],
  ['SI unit of pressure equal to one newton per square meter', 'Pascal'],
  ['SI unit of electric current representing charge flow per second', 'Ampere'],
  ['SI unit of electric potential difference between two points', 'Volt'],
  ['Law stating that force equals mass multiplied by acceleration', 'Newton second law'],
  ['Law stating that every action has an equal and opposite reaction', 'Newton third law'],
  ['Tendency of an object to resist changes in its state of motion', 'Inertia'],
  ['Apparent shift in wave frequency due to relative motion between source and observer', 'Doppler effect'],
  ['Bending of light as it passes obliquely between media of different refractive indices', 'Refraction'],
  ['Bending and spreading of waves around obstacles or through narrow apertures', 'Diffraction'],
  ['Quantum packet of electromagnetic radiation', 'Photon'],
  ['Speed of light in a vacuum, approximately 299,792 kilometers per second', 'Constant c'],
  ['Thermodynamic measure of disorder or unavailable energy in a system', 'Entropy'],
  ['Closest planet to the Sun in the Solar System', 'Mercury'],
  ['Hottest planet in the Solar System due to its dense carbon dioxide greenhouse atmosphere', 'Venus'],
  ['Fourth planet from the Sun known for iron oxide surface dust', 'Mars'],
  ['Largest planet in the Solar System featuring the Great Red Spot storm', 'Jupiter'],
  ['Gas giant renowned for its prominent icy ring system', 'Saturn'],
  ['Ice giant whose rotational axis is tilted roughly 98 degrees on its side', 'Uranus'],
  ['Farthest major planet from the Sun with supersonic winds', 'Neptune'],
  ['Largest moon of Saturn possessing a dense nitrogen atmosphere and liquid methane lakes', 'Titan'],
  ['Volcanically active moon of Jupiter heated by tidal flexing', 'Io'],
  ['Icy moon of Jupiter harboring a subsurface saltwater ocean beneath its crust', 'Europa'],
  ['Nearest spiral galaxy to the Milky Way', 'Andromeda Galaxy'],
  ['Boundary around a black hole beyond which not even light can escape', 'Event horizon'],
  ['Distance light travels in one Julian year, roughly 9.46 trillion kilometers', 'Light-year'],
  ['Innermost layer of Earth composed primarily of solid iron and nickel', 'Inner core'],
  ['Molten rock beneath Earth surface before erupting as lava', 'Magma'],
  ['Rock type formed by cooling and solidification of magma or lava', 'Igneous rock'],
  ['Rock type formed by accumulation and cementation of mineral or organic sediments', 'Sedimentary rock'],
  ['Rock type transformed from existing rock by intense heat and pressure', 'Metamorphic rock'],
  ['Instrument that measures and records seismic waves from earthquakes', 'Seismograph'],
  ['Deepest known oceanic trench located in the western Pacific Ocean', 'Mariana Trench'],
  ['Longest river in Africa flowing northward into the Mediterranean Sea', 'Nile River'],
  ['Largest river by discharge volume flowing through South America', 'Amazon River'],
  ['Highest mountain above sea level located in the Himalayas', 'Mount Everest'],
  ['Largest hot desert in the world spanning North Africa', 'Sahara Desert'],
  ['Largest coral reef system located off the northeast coast of Australia', 'Great Barrier Reef'],
  ['Capital city of Japan located on the island of Honshu', 'Tokyo'],
  ['Capital city of Australia situated between Sydney and Melbourne', 'Canberra'],
  ['Capital city of Canada located in eastern Ontario', 'Ottawa'],
  ['Capital city of Brazil designed as a planned modernist city in the central highlands', 'Brasilia'],
  ['Capital city of Iceland and the northernmost sovereign capital on Earth', 'Reykjavik'],
  ['Capital city of Egypt standing near the Nile Delta', 'Cairo'],
  ['Capital city of Peru founded on the Pacific coastal desert', 'Lima'],
  ['Capital city of Kenya known for its adjacent national wildlife park', 'Nairobi'],
  ['Capital city of New Zealand at the southern tip of the North Island', 'Wellington'],
  ['Capital city of Norway at the head of the Oslofjord', 'Oslo'],
  ['Capital city of Portugal located at the mouth of the Tagus River', 'Lisbon'],
  ['Capital city of Greece dominated by the ancient Acropolis', 'Athens'],
  ['Capital city of South Korea bisected by the Han River', 'Seoul'],
  ['Ancient Mesopotamian writing system using wedge-shaped impressions on clay tablets', 'Cuneiform'],
  ['Ancient Egyptian stone slab inscribed in three scripts that unlocked hieroglyphs', 'Rosetta Stone'],
  ['Greek mathematician who authored Elements, the foundational textbook of geometry', 'Euclid'],
  ['Greek thinker who discovered the principle of buoyancy while measuring crown volume', 'Archimedes'],
  ['1215 English charter limiting royal authority and establishing due process principles', 'Magna Carta'],
  ['German inventor who introduced movable-type mechanical printing to Europe around 1440', 'Johannes Gutenberg'],
  ['Polish astronomer who formulated the heliocentric model placing the Sun near the center', 'Nicolaus Copernicus'],
  ['Italian physicist who improved the telescope and observed Jupiter four largest moons', 'Galileo Galilei'],
  ['English naturalist who proposed evolution by natural selection in On the Origin of Species', 'Charles Darwin'],
  ['Austrian friar whose pea plant crosses established the laws of Mendelian inheritance', 'Gregor Mendel'],
  ['French microbiologist who developed rabies vaccination and germ theory pasteurization', 'Louis Pasteur'],
  ['Scottish physician who discovered penicillin in 1928', 'Alexander Fleming'],
  ['Physicist and chemist who won Nobel Prizes in both Physics and Chemistry for radioactivity', 'Marie Curie'],
  ['Chemist whose X-ray diffraction Photo 51 revealed the helical structure of DNA', 'Rosalind Franklin'],
  ['English mathematician who formalized universal computation with the Turing machine', 'Alan Turing'],
  ['19th-century mathematician credited with writing the first algorithm for the Analytical Engine', 'Ada Lovelace'],
  ['Computer scientist who led development of the first compiler and influenced COBOL', 'Grace Hopper'],
  ['Data structure operating on a Last-In, First-Out ordering principle', 'Stack'],
  ['Data structure operating on a First-In, First-Out ordering principle', 'Queue'],
  ['Tree data structure where each node has at most two children and left keys are smaller', 'Binary search tree'],
  ['Graph traversal algorithm exploring all neighbors at the current depth before moving deeper', 'Breadth-first search'],
  ['Graph traversal algorithm exploring as far as possible along each branch before backtracking', 'Depth-first search'],
  ['Shortest-path algorithm for weighted graphs with non-negative edge weights', 'Dijkstra algorithm'],
  ['Divide-and-conquer sorting algorithm guaranteeing O(n log n) worst-case time complexity', 'Merge sort'],
  ['Cryptographic property ensuring a tiny input change produces an unpredictable digest change', 'Avalanche effect'],
  ['Network protocol translating human-readable domain names into IP addresses', 'DNS'],
  ['Transport layer protocol providing reliable ordered byte streams with congestion control', 'TCP'],
  ['Connectionless transport layer protocol favoring low latency over guaranteed delivery', 'UDP'],
  ['Application layer protocol governing encrypted web traffic over TLS', 'HTTPS'],
  ['Database property ensuring transactions are Atomic, Consistent, Isolated, and Durable', 'ACID'],
  ['Plant vascular tissue transporting water and dissolved minerals upward from roots', 'Xylem'],
  ['Plant vascular tissue transporting photosynthetic sugars throughout the plant', 'Phloem'],
  ['Microscopic leaf pores flanked by guard cells that regulate gas exchange', 'Stomata'],
  ['Process by which legumes and soil bacteria convert atmospheric nitrogen into ammonia', 'Nitrogen fixation'],
  ['Atmospheric layer containing the ozone layer that absorbs harmful ultraviolet radiation', 'Stratosphere'],
  ['Lowest atmospheric layer where almost all Earth weather phenomena occur', 'Troposphere'],
  ['Large-scale ocean current warming Western Europe from the Gulf of Mexico', 'Gulf Stream'],
  ['Seasonal reversal of prevailing winds bringing heavy summer rains to South Asia', 'Monsoon'],
  ['Branch of mathematics studying continuous rates of change and accumulation', 'Calculus'],
  ['Mathematical constant equal to the ratio of a circle circumference to its diameter', 'Pi'],
];

function loadEnvKey(keyName: string): string {
  const direct = process.env[keyName]?.trim();
  if (direct) return direct;
  const filePath = process.env[`${keyName}_FILE`]?.trim();
  if (filePath && existsSync(filePath)) return readFileSync(filePath, 'utf8').trim();
  const envPath = process.env.MOPIQ_SUPPORT_ENV_PATH || DEFAULT_SUPPORT_ENV_PATH;
  if (existsSync(envPath)) {
    for (const raw of readFileSync(envPath, 'utf8').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;
      const idx = line.indexOf('=');
      if (line.slice(0, idx).trim() === keyName) {
        return line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
  return '';
}

async function grantPremiumEntitlement(firebaseUid: string, sbHeaders: Record<string, string>) {
  const proxySecret = loadEnvKey('E2E_GRANT_TEST_PREMIUM_SECRET');
  if (proxySecret) {
    const grantRes = await fetch(`${SUPABASE_URL}/functions/v1/e2e_grant_test_premium_v1`, {
      method: 'POST',
      headers: { ...sbHeaders, 'x-e2e-grant-secret': proxySecret },
      body: JSON.stringify({}),
    });
    if (!grantRes.ok) {
      throw new Error(`e2e_grant_test_premium_v1 failed (${grantRes.status}): ${await grantRes.text()}`);
    }
    return { revoke: async () => {} };
  }

  const rcKey = loadEnvKey('REVENUECAT_SECRET_API_KEY');
  if (!rcKey) {
    throw new Error('Set E2E_GRANT_TEST_PREMIUM_SECRET or REVENUECAT_SECRET_API_KEY to grant disposable Premium');
  }
  const rcHeaders = {
    Authorization: `Bearer ${rcKey}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  let projectId = loadEnvKey('REVENUECAT_PROJECT_ID');
  if (!projectId) {
    const pRes = await fetch('https://api.revenuecat.com/v2/projects', { headers: rcHeaders });
    const pData = (await pRes.json()) as { items?: Array<{ id?: string }> };
    projectId = pData.items?.[0]?.id || '';
    if (!pRes.ok || !projectId) {
      throw new Error(`Could not resolve RevenueCat project id (${pRes.status})`);
    }
  }
  const entitlementId = loadEnvKey('REVENUECAT_ENTITLEMENT_ID') || 'entl67c77c0e29';
  const customersUrl = `https://api.revenuecat.com/v2/projects/${encodeURIComponent(projectId)}/customers`;
  const customerUrl = `${customersUrl}/${encodeURIComponent(firebaseUid)}`;
  const expiresAt = Date.now() + 60 * 60 * 1000;

  let res = await fetch(`${customerUrl}/actions/grant_entitlement`, {
    method: 'POST',
    headers: rcHeaders,
    body: JSON.stringify({ entitlement_id: entitlementId, expires_at: expiresAt }),
  });
  if (res.status === 404) {
    await fetch(customersUrl, { method: 'POST', headers: rcHeaders, body: JSON.stringify({ id: firebaseUid }) });
    res = await fetch(`${customerUrl}/actions/grant_entitlement`, {
      method: 'POST',
      headers: rcHeaders,
      body: JSON.stringify({ entitlement_id: entitlementId, expires_at: expiresAt }),
    });
  }
  if (!res.ok) {
    throw new Error(`RevenueCat grant_entitlement failed (${res.status}): ${await res.text()}`);
  }
  return {
    revoke: async () => {
      await fetch(`${customerUrl}/actions/revoke_granted_entitlement`, {
        method: 'POST',
        headers: rcHeaders,
        body: JSON.stringify({ entitlement_id: entitlementId }),
      }).catch(() => {});
    },
  };
}

async function createDisposablePremiumProdUser() {
  const email = `mopiq-e2e-quiz100-web-${Date.now()}-${randomUUID().slice(0, 8)}@example.com`;
  const password = `Pw!${randomUUID()}a9`;
  const name = 'Quiz 100 Web';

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
  if (!metaRes.ok) {
    throw new Error(`Failed to mark onboarding completed (${metaRes.status})`);
  }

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

  // Grant real anki_premium entitlement via RevenueCat v2 + wait for prod webhook -> Supabase.
  const grant = await grantPremiumEntitlement(fb.localId, sbHeaders);

  const deadline = Date.now() + 30_000;
  let paid = false;
  while (Date.now() < deadline) {
    const pRes = await fetch(`${SUPABASE_URL}/functions/v1/get_user_profile`, { method: 'GET', headers: sbHeaders });
    if (pRes.ok) {
      const profile = (await pRes.json()) as { has_paid_access?: boolean };
      if (profile.has_paid_access === true) {
        paid = true;
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
  if (!paid) {
    await grant.revoke();
    throw new Error('Timed out waiting for prod revenuecat_webhook to set has_paid_access=true');
  }

  return {
    email,
    password,
    name,
    firebaseUid: fb.localId,
    firebaseIdToken: fb.idToken,
    supabaseUid: session.supabase_uid,
    supabaseToken: session.access_token,
    sbHeaders,
    revokePremium: grant.revoke,
  };
}

async function seedQuizDeck(sbHeaders: Record<string, string>, cardCount: number) {
  const now = Date.now();
  const ankiDeckId = Math.floor(now);
  const deckFirebaseId = `01${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 24)}`;
  const deckPayload = {
    id: deckFirebaseId,
    name: DECK_NAME,
    topic: 'other',
    decks: {
      [String(ankiDeckId)]: { id: ankiDeckId, name: DECK_NAME, desc: '', conf: 1 },
    },
    noteModels: {
      '777000001': {
        id: 777000001,
        name: 'ankiFlashcardsBrandedDefault',
        type: 0,
        did: ankiDeckId,
        css: 'div{line-height:1.5;font-size:14pt;}',
        req: [],
        flds: [
          { ord: 0, font: '', name: 'Question' },
          { ord: 1, font: '', name: 'Answer' },
        ],
        tmpls: [
          {
            ord: 0,
            name: 'ankiFlashcardsBrandedDefault',
            qfmt: '{{Question}}',
            afmt: '{{FrontSide}}\n<hr id=answer>\n{{Answer}}',
            bqfmt: '',
            bafmt: '',
          },
        ],
      },
    },
    cardCount: 0,
    createdAt: new Date(now).toISOString(),
    contentMode: 'postgres',
    contentMode2: 'postgres',
    cardIdScheme: 'uuidv7',
  };

  const createRes = await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
    method: 'POST',
    headers: sbHeaders,
    body: JSON.stringify({
      operations: [
        {
          id: 1,
          entity: 'deck',
          operation: 'create',
          record_id: deckFirebaseId,
          payload: JSON.stringify(deckPayload),
        },
      ],
    }),
  });
  const createBody = (await createRes.json()) as { results?: Array<{ data?: { deckId?: string } }> };
  const deckId = createBody.results?.[0]?.data?.deckId;
  if (!createRes.ok || !deckId) {
    throw new Error(`bulk_sync deck.create failed (${createRes.status}): ${JSON.stringify(createBody)}`);
  }

  // Seed all distinct flashcards in chunks of 50 via bulk_sync (avoids save_owned_card 80/min limit).
  const chunkSize = 50;
  let opId = 1;
  for (let start = 0; start < cardCount; start += chunkSize) {
    const end = Math.min(cardCount, start + chunkSize);
    const operations = [];
    for (let i = start; i < end; i += 1) {
      const [baseQ, baseA] = FACT_PAIRS[i % FACT_PAIRS.length];
      const suffix = i >= FACT_PAIRS.length ? ` (Variant ${Math.floor(i / FACT_PAIRS.length) + 1})` : '';
      const q = `${baseQ}${suffix}`;
      const a = `${baseA}${suffix}`;
      const cardId = randomUUID();
      const noteId = randomUUID();
      operations.push({
        id: opId++,
        entity: 'card',
        operation: 'create',
        deck_id: deckId,
        record_id: cardId,
        payload: JSON.stringify({
          deckId,
          cardId,
          noteId,
          noteGuid: noteId,
          fields: [q, a],
          subdeckId: ankiDeckId,
          question: q,
          answer: a,
          hasImage: false,
          hasAudio: false,
          tags: [],
          position: i + 1,
          noteModelId: '777000001',
          templateIndex: 0,
          updatedAt: new Date(now + i).toISOString(),
        }),
      });
    }
    const batchRes = await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({ operations }),
    });
    const batchBody = (await batchRes.json()) as { results?: Array<{ success?: boolean; error?: string }> };
    if (!batchRes.ok || batchBody.results?.some((r) => r.success === false)) {
      throw new Error(`bulk_sync card batch ${start + 1}-${end} failed (${batchRes.status}): ${JSON.stringify(batchBody).slice(0, 500)}`);
    }
  }

  return { deckId };
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(15 * 60_000);

test('@CORE-020: Create and complete a 100-question custom quiz on a 150-card deck without UI hangs (Web)', async ({ page }, testInfo) => {
  test.skip(
    process.env.E2E_QUIZ_100_PROD !== '1' && process.env.E2E_RELEASE_PROD !== '1',
    'Production 100-question quiz E2E only; run `npm run test:e2e:quiz-100-prod`.',
  );

  const user = await createDisposablePremiumProdUser();
  let deckId = '';
  const recordPace = process.env.E2E_VIDEO !== '0';

  try {
    const seeded = await seedQuizDeck(user.sbHeaders, SEED_CARD_COUNT);
    deckId = seeded.deckId;

    let extraBatchesSucceeded = 0;
    const batchErrors: string[] = [];
    page.on('response', (res) => {
      const url = res.url();
      if (url.includes('/functions/v1/generate_quiz_questions')) {
        if (!res.ok()) batchErrors.push(`generate_quiz_questions HTTP ${res.status()}`);
      } else if (url.includes('/functions/v1/generate_extra_quiz_questions')) {
        if (res.ok()) extraBatchesSucceeded += 1;
        else batchErrors.push(`generate_extra_quiz_questions HTTP ${res.status()}`);
      }
    });

    await page.addInitScript(({ fbUid, sbUid }) => {
      localStorage.setItem('mopiq-language', 'en');
      localStorage.setItem('mopiq-theme', 'light');
      localStorage.setItem('mopiq-analytics-consent', 'denied');
      localStorage.setItem(`mopiq.studyTutorial.${fbUid}`, 'complete');
      localStorage.setItem(`mopiq.studyTutorial.${sbUid}`, 'complete');
      // Lightweight long-task observer to catch main-thread UI stalls (> 250ms).
      (window as unknown as Record<string, unknown>).__maxMainThreadBlockMs = 0;
      if (typeof PerformanceObserver !== 'undefined') {
        try {
          const obs = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const cur = Number((window as unknown as Record<string, unknown>).__maxMainThreadBlockMs || 0);
              if (entry.duration > cur) {
                (window as unknown as Record<string, unknown>).__maxMainThreadBlockMs = entry.duration;
              }
            }
          });
          obs.observe({ entryTypes: ['longtask'] });
        } catch {
          // ignore if longtask unsupported
        }
      }
    }, { fbUid: user.firebaseUid, sbUid: user.supabaseUid });

    await test.step('1. Sign in as disposable Premium prod user and open seeded 150-card deck', async () => {
      await page.goto('/login');
      await page.locator('input[type="email"]').fill(user.email);
      await page.locator('input[type="password"]').fill(user.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/\/decks/, { timeout: 30_000 });

      await page.goto(`/decks/${deckId}`);
      await expect(page.getByRole('heading', { name: DECK_NAME })).toBeVisible({ timeout: 25_000 });
      if (recordPace) await page.waitForTimeout(500);
    });

    await test.step(`2. Configure a ${QUIZ_QUESTION_COUNT}-question custom quiz from All flashcards and start`, async () => {
      await page.getByRole('button', { name: /^Study$/i }).click();
      const modeDialog = page.getByRole('dialog');
      await expect(modeDialog).toBeVisible({ timeout: 10_000 });
      await modeDialog.locator('button.option-wrap', { hasText: /Take a quiz|Start quiz|Quiz/i }).first().click();

      const setupDialog = page.getByRole('dialog', { name: /Quiz/i });
      await expect(setupDialog).toBeVisible({ timeout: 10_000 });

      // Ensure "All flashcards" is selected, switch count to Custom, enter 100.
      await setupDialog.locator('label.row-pick').first().click();
      await setupDialog.getByRole('button', { name: /Custom/i }).click();
      const customInput = setupDialog.locator('input[type="number"]');
      await expect(customInput).toBeVisible({ timeout: 5_000 });
      await customInput.fill(String(QUIZ_QUESTION_COUNT));
      if (recordPace) await page.waitForTimeout(600);

      await setupDialog.locator('button[type="submit"]').click();
      await expect(page).toHaveURL(new RegExp(`/decks/${deckId}/quiz`), { timeout: 20_000 });
    });

    let trackedCorrect = 0;
    let trackedIncorrect = 0;
    const seenQuestions = new Set<string>();

    await test.step(`3. Answer all ${QUIZ_QUESTION_COUNT} questions across all generated batches`, async () => {
      for (let qNum = 1; qNum <= QUIZ_QUESTION_COUNT; qNum += 1) {
        const kicker = page.locator('.q-kicker');
        await expect(kicker).toContainText(
          new RegExp(`QUESTION\\s+${qNum}\\s+OF\\s+${QUIZ_QUESTION_COUNT}`, 'i'),
          { timeout: 120_000 },
        );

        const qText = (await page.locator('.q-text').innerText()).trim();
        expect(qText.length, `Question #${qNum} text should be non-empty`).toBeGreaterThan(3);
        seenQuestions.add(qText);

        if (qNum === 1 || qNum === 50) {
          await testInfo.attach(`web-quiz-q${qNum}`, { body: await page.screenshot(), contentType: 'image/png' });
        }

        const answers = page.locator('.answers button.answer');
        const optionCount = await answers.count();
        expect(optionCount, `Question #${qNum} should have >= 2 options`).toBeGreaterThanOrEqual(2);

        // Alternate between first and second option for realistic score distribution.
        const pickIndex = (qNum - 1) % Math.min(2, optionCount);
        await answers.nth(pickIndex).click();

        const verdict = page.locator('.verdict');
        await expect(verdict).toBeVisible({ timeout: 10_000 });
        const isRight = await verdict.evaluate((el) => el.classList.contains('ok'));
        if (isRight) trackedCorrect += 1;
        else trackedIncorrect += 1;

        if (recordPace && (qNum <= 3 || qNum % 20 === 0 || qNum === QUIZ_QUESTION_COUNT)) {
          await page.waitForTimeout(350);
        }

        const continueBtn = page.locator('.sticky-bar button.pill-btn');
        await expect(continueBtn).toBeVisible({ timeout: 10_000 });
        await continueBtn.click();
      }
    });

    await test.step(`4. Verify results screen shows all ${QUIZ_QUESTION_COUNT} answered questions, accurate score, and no UI hangs`, async () => {
      const resultsSection = page.locator('section.results');
      await expect(resultsSection).toBeVisible({ timeout: 30_000 });

      const expectedPct = Math.round((trackedCorrect / QUIZ_QUESTION_COUNT) * 100);
      await expect(page.locator('.score-value')).toHaveText(`${expectedPct}%`);
      await expect(page.locator('.stat.good .stat-value')).toHaveText(String(trackedCorrect));
      await expect(page.locator('.stat.bad .stat-value')).toHaveText(String(trackedIncorrect));
      await expect(page.locator('.review-title')).toContainText(`(${QUIZ_QUESTION_COUNT})`);

      const reviewArticles = page.locator('.review-list article.review');
      await expect(reviewArticles).toHaveCount(QUIZ_QUESTION_COUNT);
      await expect(reviewArticles.last().locator('.review-kicker')).toContainText(
        new RegExp(`QUESTION\\s+${QUIZ_QUESTION_COUNT}`, 'i'),
      );

      // Scroll down to show the 100th question in the recording, then back up.
      await reviewArticles.last().scrollIntoViewIfNeeded();
      if (recordPace) await page.waitForTimeout(700);
      await testInfo.attach('web-quiz-results-q100', { body: await page.screenshot(), contentType: 'image/png' });

      await resultsSection.scrollIntoViewIfNeeded();
      if (recordPace) await page.waitForTimeout(600);
      await testInfo.attach('web-quiz-results-summary', { body: await page.screenshot(), contentType: 'image/png' });

      expect(batchErrors, `Unexpected quiz generation HTTP errors: ${batchErrors.join(', ')}`).toEqual([]);
      if (QUIZ_QUESTION_COUNT >= 20) {
        expect(extraBatchesSucceeded, 'Expected multi-batch prefetching via generate_extra_quiz_questions').toBeGreaterThanOrEqual(
          Math.floor((QUIZ_QUESTION_COUNT - 10) / 10),
        );
      }
      expect(seenQuestions.size, 'Questions should come from distinct flashcards').toBeGreaterThanOrEqual(
        Math.floor(QUIZ_QUESTION_COUNT * 0.9),
      );

      const maxBlockMs = await page.evaluate(() => Number((window as unknown as Record<string, unknown>).__maxMainThreadBlockMs || 0));
      console.log(
        `[web-quiz-100] Completed ${QUIZ_QUESTION_COUNT}/${QUIZ_QUESTION_COUNT} `
        + `(score=${expectedPct}%, correct=${trackedCorrect}, incorrect=${trackedIncorrect}, `
        + `extraBatches=${extraBatchesSucceeded}, uniqueQuestions=${seenQuestions.size}, maxLongTaskMs=${Math.round(maxBlockMs)})`,
      );
      expect(maxBlockMs, `Main thread hung for ${Math.round(maxBlockMs)}ms`).toBeLessThan(1500);

      await page.locator('.sticky-bar button.pill-btn').click();
      await expect(page).toHaveURL(new RegExp(`/decks/${deckId}$`), { timeout: 15_000 });
    });
  } finally {
    await user.revokePremium().catch(() => {});
    if (deckId) {
      await fetch(`${SUPABASE_URL}/functions/v1/bulk_sync`, {
        method: 'POST',
        headers: user.sbHeaders,
        body: JSON.stringify({
          operations: [{ id: 1, entity: 'deck', operation: 'delete', deck_id: deckId, record_id: deckId, payload: '{}' }],
        }),
      }).catch(() => {});
    }
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: user.firebaseIdToken }),
    }).catch(() => {});
    await fetch(`${SUPABASE_URL}/functions/v1/delete_current_user`, {
      method: 'DELETE',
      headers: user.sbHeaders,
    }).catch(() => {});
  }
});
