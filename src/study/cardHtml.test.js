import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  bindCardAudioPlayers,
  cardAudioCss,
  formatAudioRate,
  formatAudioTime,
  replaceAudioTagsWithPlayers,
} from './cardAudioPlayers.js';
import {
  CARD_THEME,
  backHtml,
  cardDocument,
  cardPlainText,
  cardPreviewText,
  extractCardTtsBackOnlyClips,
  extractCardTtsClips,
  frontHtml,
  renderClozeHtml,
  revealIoEnhancedFrames,
  sanitizeModelCss,
  supportsTemplateDarkMode,
  usesPrerenderedAnkiHtml,
} from './cardHtml.js';
import {
  canRequestCardTts,
  clearCardTtsCache,
  createCardTtsCache,
  isSupportedCardTtsLanguage,
} from './cardTtsPlayer.js';

describe('cardDocument', () => {
  it('uses the light study text color by default', () => {
    const html = cardDocument('<p>Hola</p>');
    assert.equal(html.includes('night_mode'), false);
    assert.equal(html.includes('color-scheme" content="light"'), true);
    assert.equal(html.includes(CARD_THEME.light.text), true);
  });

  it('uses the iOS browse column for the card inspector', () => {
    const html = cardDocument('<p>Hola</p>', { browse: true });
    assert.equal(html.includes('width: 90%'), true);
    assert.equal(html.includes('padding-top: 30px'), true);
    assert.equal(html.includes('font-size: 14pt'), true);
  });

  it('matches iOS night_mode wrapper colors', () => {
    const html = cardDocument('<p>Hola</p>', { dark: true });
    assert.equal(html.includes('class="night_mode nightMode"'), true);
    assert.equal(html.includes('card night_mode nightMode'), true);
    assert.equal(html.includes('#020617'), true);
    assert.equal(html.includes('#cbd5e1'), true);
    assert.equal(html.includes('#f1f5f9'), true);
    assert.equal(html.includes('color-scheme" content="dark"'), true);
  });
});

describe('backHtml', () => {
  it('uses a dark separator in night mode', () => {
    const html = backHtml(
      { question: 'Q', answer: 'A', noteFields: ['Q', 'A'] },
      {},
      { dark: true },
    );
    assert.equal(html.includes(CARD_THEME.dark.hr), true);
  });
});

describe('cloze study rendering', () => {
  it('blanks cloze on the front and reveals it on the back', () => {
    const card = {
      noteFields: ['The {{c1::powerhouse}} of the cell', 'Extra'],
      noteModelId: '777000002',
    };
    assert.equal(
      renderClozeHtml('The {{c1::powerhouse}}', { reveal: false }),
      'The <span class="cloze cloze-hidden"><span class="cloze-fill">powerhouse</span></span>',
    );
    assert.equal(
      renderClozeHtml('The {{c1::powerhouse}}', { reveal: true }),
      'The <span class="cloze cloze-revealed">powerhouse</span>',
    );
    assert.match(frontHtml(card, {}), /<span class="cloze cloze-hidden"><span class="cloze-fill">powerhouse<\/span><\/span>/);
    assert.match(backHtml(card, {}), /<span class="cloze cloze-revealed">powerhouse<\/span>/);
    assert.match(backHtml(card, {}), /Extra/);
  });

  it('draws image occlusion masks from the card template index', () => {
    const occlusion = [
      '{{c1::image-occlusion:rect:left=0.1000:top=0.1000:width=0.2000:height=0.2000:oi=1}}',
      '{{c2::image-occlusion:rect:left=0.5000:top=0.2000:width=0.2000:height=0.2000:oi=1}}',
    ].join('<br>');
    const card = {
      noteFields: [occlusion, '<img src="diagram.jpg">'],
      templateIndex: 1,
      noteModelId: '777000003',
    };
    const front = frontHtml(card, { 'diagram.jpg': 'https://cdn.example/diagram.jpg' });
    const back = backHtml(card, { 'diagram.jpg': 'https://cdn.example/diagram.jpg' });
    assert.match(front, /class="io-mask target"/);
    assert.match(front, /class="io-mask other"/);
    assert.match(front, /https:\/\/cdn\.example\/diagram\.jpg/);
    assert.equal(front.includes('image-occlusion:rect'), false);
    assert.equal(back.includes('io-mask target'), false);
    assert.match(back, /class="io-mask other"/);
    assert.match(back, /io-mask-toggle/);
    assert.ok(back.indexOf('io-frame') < back.indexOf('io-toggle'));
    const doc = cardDocument(front);
    assert.match(doc, /#A7F3D0/);
    assert.match(doc, /#FDE68A/);
    assert.match(doc, /\.io-check:checked ~ \.io-toggle \.io-hide/);
    assert.match(doc, /\.io-check:not\(:checked\) ~ \.io-frame \.io-masks/);
  });
});

describe('card flag HTML', () => {
  const flags = [
    { flag_id: 'important', name: 'Important', color: 'blue' },
    { flag_id: 'later', name: 'Review later', color: 'orange' },
  ];

  it('shows applied flags once above both question and answer content', () => {
    const card = { question: 'Question', answer: 'Answer' };
    for (const body of [frontHtml(card, {}), backHtml(card, {})]) {
      const html = cardDocument(body, { flags });
      assert.equal((html.match(/class="mopiq-flags"/g) || []).length, 1);
      assert.equal((html.match(/class="mopiq-flag"/g) || []).length, 2);
      assert.ok(html.indexOf('class="mopiq-flags"') < html.indexOf('Question'));
      assert.match(html, /color:#3b82f6;background-color:#eff6ff;border-color:#bfdbfe/);
      assert.match(html, /color:#f97316;background-color:#fff7ed;border-color:#fed7aa/);
    }
  });

  it('preserves the iOS dark palette separately from card content color conversion', () => {
    const html = cardDocument('<p>Question</p>', { dark: true, viewer: true, flags });
    assert.match(html, /color:#60a5fa;background-color:#172554;border-color:#1e40af/);
    assert.match(html, /color:#fb923c;background-color:#431407;border-color:#9a3412/);
  });

  it('escapes flag names and emoji and prevents stored colors from injecting HTML or CSS', () => {
    const html = cardDocument('Question', { flags: [{
      name: '<img src=x onerror="alert(1)"> & "quoted"',
      emoji: '<svg onload="alert(1)">',
      color: 'red; background:url(https://example.com)',
    }] });
    assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt; &amp; &quot;quoted&quot;/);
    assert.match(html, /&lt;svg onload=&quot;alert\(1\)&quot;&gt;/);
    assert.equal(html.includes('<img src=x'), false);
    assert.equal(html.includes('<svg onload='), false);
    assert.equal(html.includes('background:url'), false);
    assert.match(html, /class="mopiq-emoji"/);
    assert.match(html, /color:#334155;background-color:#f8fafc;border-color:#f1f5f9/);
    const invalidColor = cardDocument('', { flags: [{ name: 'Flag', color: 'red; background:url(https://example.com)' }] });
    assert.match(invalidColor, /color:#3b82f6;background-color:#eff6ff;border-color:#bfdbfe/);
  });

  it('supports legacy hex colors and omits removed flags and empty flag containers', () => {
    const html = cardDocument('Question', { flags: [
      { name: 'Custom', color: '#123456' },
      { name: 'Deleted', color: 'red', deleted: true },
    ] });
    assert.match(html, /color:#123456;background-color:#dee3e7;border-color:#123456/);
    assert.equal(html.includes('Deleted'), false);
    assert.equal(cardDocument('Question').includes('class="mopiq-flags"'), false);
    assert.equal(cardDocument('Question', { flags: [{ ...flags[0], deleted: true }] }).includes('class="mopiq-flags"'), false);
  });
});

describe('imported custom Anki note models', () => {
  it('renders pre-rendered Image Occlusion Enhanced HTML instead of raw ID field 0', () => {
    const card = {
      noteModelId: '1601234567890',
      noteFields: [
        'a8b9c0-aoe-1',
        'Heart Anatomy',
        '<img src="heart.webp">',
        '<img src="qmask.svg">',
      ],
      question: '<div class="io-enhanced-header">Heart Anatomy</div><div class="io-enhanced-frame"><div class="io-enhanced-base"><img src="heart.webp"></div><div class="io-enhanced-mask"><img src="qmask.svg"></div></div>',
      answer: '<div class="io-enhanced-header">Heart Anatomy</div><div class="io-enhanced-frame"><div class="io-enhanced-base"><img src="heart.webp"></div><div class="io-enhanced-mask"><img src="amask.svg"></div></div><div class="io-enhanced-extra">Left ventricle</div>',
    };
    const media = {
      'heart.webp': 'https://cdn.example/heart.webp',
      'qmask.svg': 'https://cdn.example/qmask.svg',
      'amask.svg': 'https://cdn.example/amask.svg',
    };
    assert.equal(usesPrerenderedAnkiHtml(card), true);
    assert.equal(cardPlainText(card, 0), 'Heart Anatomy');
    const front = frontHtml(card, media);
    const back = backHtml(card, media, { dark: true });
    assert.equal(front.includes('a8b9c0-aoe-1'), false);
    assert.match(front, /https:\/\/cdn\.example\/heart\.webp/);
    assert.match(front, /https:\/\/cdn\.example\/qmask\.svg/);
    assert.equal((back.match(/io-enhanced-frame/g) || []).length, 1);
    assert.match(back, /https:\/\/cdn\.example\/amask\.svg/);
    assert.match(back, /Left ventricle/);
    const darkDoc = cardDocument(front, { dark: true });
    assert.match(darkDoc, /\.io-enhanced-mask img[\s\S]*background: transparent !important/);
    assert.match(darkDoc, /class="io-enhanced-frame io-mask-pending"/);
    assert.match(darkDoc, /\.io-enhanced-frame\.io-mask-pending \.io-enhanced-base/);
  });

  it('keeps IO Enhanced frames hidden while mask URL is still pending and skips gating when mask is empty', () => {
    const card = {
      noteModelId: '1601234567890',
      noteFields: ['id', 'Header', '<img src="base.jpg">', '<img src="qmask.svg">'],
      question: '<div class="io-enhanced-frame"><div class="io-enhanced-base"><img src="base.jpg"></div><div class="io-enhanced-mask"><img src="qmask.svg"></div></div>',
      answer: '<div class="io-enhanced-frame"><div class="io-enhanced-base"><img src="base.jpg"></div><div class="io-enhanced-mask"></div></div>',
    };
    // Shared base image already cached in mediaMap while per-card mask URL is still fetching.
    const pendingFront = frontHtml(card, { 'base.jpg': 'https://cdn.example/base.jpg' }, { mediaPending: true });
    const pendingDoc = cardDocument(pendingFront);
    assert.match(pendingDoc, /class="io-enhanced-frame io-mask-pending io-mask-loading"/);

    // Unmasked answer side (empty .io-enhanced-mask) must NOT be hidden.
    const unmaskedBack = backHtml(card, { 'base.jpg': 'https://cdn.example/base.jpg' });
    const unmaskedDoc = cardDocument(unmaskedBack);
    assert.doesNotMatch(unmaskedDoc, /class="[^"]*io-mask-pending/);
  });

  it('reveals IO Enhanced frames only after mask image loads and decodes, never leaking on front error', async () => {
    function makeMockImg({ complete = false, naturalWidth = 0, decodeOk = true } = {}) {
      const listeners = new Map();
      const img = {
        complete,
        naturalWidth,
        naturalHeight: naturalWidth,
        addEventListener(type, fn) {
          listeners.set(type, fn);
        },
        removeEventListener(type) {
          listeners.delete(type);
        },
        decode() {
          return decodeOk ? Promise.resolve() : Promise.reject(new Error('decode failed'));
        },
        trigger(type, size = 400) {
          this.complete = true;
          this.naturalWidth = type === 'load' ? size : 0;
          this.naturalHeight = this.naturalWidth;
          listeners.get(type)?.();
        },
      };
      return img;
    }

    function makeMockFrame(initialClasses, maskImg, baseImg) {
      const set = new Set(initialClasses);
      return {
        isConnected: true,
        classList: {
          contains: (c) => set.has(c),
          add: (c) => set.add(c),
          remove: (c) => set.delete(c),
        },
        querySelectorAll(sel) {
          if (sel === '.io-enhanced-mask img') return maskImg ? [maskImg] : [];
          if (sel === '.io-enhanced-base img') return baseImg ? [baseImg] : [];
          return [];
        },
      };
    }

    // 1. Base already loaded, mask still downloading -> stays hidden until mask fires load.
    const base1 = makeMockImg({ complete: true, naturalWidth: 800 });
    const mask1 = makeMockImg({ complete: false, naturalWidth: 0 });
    const frame1 = makeMockFrame(['io-enhanced-frame', 'io-mask-pending'], mask1, base1);
    revealIoEnhancedFrames({ querySelectorAll: () => [frame1] }, { allowUnmaskedFallback: false });
    await Promise.resolve();
    assert.equal(frame1.classList.contains('io-mask-pending'), true);
    mask1.trigger('load', 800);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(frame1.classList.contains('io-mask-pending'), false);
    assert.equal(frame1.classList.contains('io-mask-ready'), true);

    // 2. Mask fails to load on front -> stays hidden (no answer leak).
    const base2 = makeMockImg({ complete: true, naturalWidth: 800 });
    const mask2 = makeMockImg({ complete: false, naturalWidth: 0 });
    const frame2 = makeMockFrame(['io-enhanced-frame', 'io-mask-pending'], mask2, base2);
    revealIoEnhancedFrames({ querySelectorAll: () => [frame2] }, { allowUnmaskedFallback: false });
    mask2.trigger('error');
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(frame2.classList.contains('io-mask-pending'), true);
    assert.equal(frame2.classList.contains('io-mask-error'), true);

    // 3. Mask fails on back -> allowUnmaskedFallback reveals the answer.
    const base3 = makeMockImg({ complete: true, naturalWidth: 800 });
    const mask3 = makeMockImg({ complete: false, naturalWidth: 0 });
    const frame3 = makeMockFrame(['io-enhanced-frame', 'io-mask-pending'], mask3, base3);
    revealIoEnhancedFrames({ querySelectorAll: () => [frame3] }, { allowUnmaskedFallback: true });
    mask3.trigger('error');
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(frame3.classList.contains('io-mask-pending'), false);
    assert.equal(frame3.classList.contains('io-mask-ready'), true);

    // 4. Frame still waiting for mask signed URL (io-mask-loading) stays hidden.
    const frame4 = makeMockFrame(['io-enhanced-frame', 'io-mask-pending', 'io-mask-loading'], null, base1);
    revealIoEnhancedFrames({ querySelectorAll: () => [frame4] }, { allowUnmaskedFallback: true });
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(frame4.classList.contains('io-mask-pending'), true);
  });

  it('preserves pre-rendered ordinal-aware multi-cloze HTML for custom Anki models', () => {
    const card = {
      noteModelId: '1551234567890',
      templateIndex: 1,
      noteFields: ['The {{c1::mitochondria}} makes {{c2::ATP}}.', 'Extra notes'],
      question: 'The mitochondria makes <span class="cloze">[...]</span>.',
      answer: 'The mitochondria makes <span class="cloze">ATP</span>.<hr id="answer">Extra notes',
    };
    assert.equal(usesPrerenderedAnkiHtml(card), true);
    assert.equal(frontHtml(card, {}), 'The mitochondria makes <span class="cloze">[...]</span>.');
    assert.equal(backHtml(card, {}), 'The mitochondria makes <span class="cloze">ATP</span>.<hr id="answer">Extra notes');
  });

  it('renders active {{cN::...}} clozes (including images and hints) on custom Anki models without duplicating the front on back', () => {
    const clozeWithImage = {
      noteModelId: '1759592862192',
      templateIndex: 0,
      noteFields: ['Give the equation: {{c1::<img src="eq.png">}}', 'Extra note'],
      question: 'Give the equation: {{c1::<img src="eq.png">}}',
      answer: 'Give the equation: {{c1::<img src="eq.png">}}<br>Extra note',
    };
    const media = { 'eq.png': 'https://cdn.example/eq.png' };
    const front = frontHtml(clozeWithImage, media);
    const back = backHtml(clozeWithImage, media);
    assert.equal(
      front,
      'Give the equation: <span class="cloze cloze-hidden"><span class="cloze-fill"><img src="https://cdn.example/eq.png"></span></span>',
    );
    assert.equal(front.includes('{{c1::'), false);
    assert.equal(
      back,
      'Give the equation: <span class="cloze cloze-revealed"><img src="https://cdn.example/eq.png"></span><br>Extra note',
    );
    assert.equal(back.includes('{{c1::'), false);

    // Cloze-8d4a6 style wrapped template where answer does not literally substring-match question
    const wrappedCloze = {
      noteModelId: '1562050932228',
      templateIndex: 0,
      noteFields: ['What is Role Strain? {{c1::Tension within one status::hint text}}', 'one role'],
      question: '<div id="kard">\nWhat is Role Strain? {{c1::Tension within one status::hint text}}\n</div>',
      answer: '<div id="kard">\n  What is Role Strain? {{c1::Tension within one status::hint text}}\n  <div id="extra">one role</div>\n</div>',
    };
    const wFront = frontHtml(wrappedCloze, {});
    const wBack = backHtml(wrappedCloze, {});
    assert.match(wFront, /<span class="cloze cloze-hidden cloze-hint">hint text<\/span>/);
    assert.equal(wFront.includes('Tension within one status'), false);
    assert.equal((wBack.match(/What is Role Strain\?/g) || []).length, 1);
    assert.match(wBack, /<span class="cloze cloze-revealed">Tension within one status<\/span>/);
    assert.match(wBack, /one role/);
  });

  it('rewrites filenames containing apostrophes and renders a loading placeholder while media is pending', () => {
    const card = {
      noteModelId: '1759592847146',
      noteFields: ['Law', '<img src="Hooke\'s Law.png">'],
      question: 'Law',
      answer: '<img src="Hooke\'s Law.png">',
    };
    const pendingBack = backHtml(card, {}, { mediaPending: true });
    assert.match(pendingBack, /mopiq-media-loading/);
    assert.equal(pendingBack.includes("Hooke's Law.png"), false);
    const resolvedBack = backHtml(card, { "Hooke's Law.png": 'https://cdn.example/hooke.png' }, { mediaPending: true });
    assert.match(resolvedBack, /https:\/\/cdn\.example\/hooke\.png/);
    assert.equal(resolvedBack.includes('mopiq-media-loading'), false);
  });

  it('consumes server-resolved optimized .webp URLs for original .png/.jpg logical filenames without HTML changes', () => {
    const card = {
      noteModelId: '1759592847146',
      noteFields: ['Diagram', '<img src="8ec587125b18dc294676.png">'],
      question: 'Diagram',
      answer: '<img src="8ec587125b18dc294676.png">',
    };
    const webpSignedUrl = 'https://gytvwrpkwjegeatpvyqu.supabase.co/storage/v1/object/sign/deck-media/uid/decks/deck/optimized/a1b2c3d4e5f60718293a4b5c6d7e8f90.webp?token=abc';
    const back = backHtml(card, { '8ec587125b18dc294676.png': webpSignedUrl });
    assert.equal(back.includes(webpSignedUrl), true);
    assert.equal(back.includes('8ec587125b18dc294676.png'), false);
  });

  it('formats card list previews cleanly without &nbsp;, raw cloze braces, or blank IO cards', () => {
    assert.equal(
      cardPreviewText('Ketogenesis occurs in the&nbsp;{{c1::mitochondria::mitochondria or cytoplasm}}&nbsp;&amp; liver.'),
      'Ketogenesis occurs in the mitochondria & liver.',
    );
    assert.equal(
      cardPreviewText('<div class="io-enhanced-frame"><div class="io-enhanced-base"><img src="a.png"></div></div>', { occlusionLabel: 'Image occlusion' }),
      'Image occlusion',
    );
  });

  it('handles Anki 2.1.56+ nested clozes cleanly on front, back, and previews without leaking braces', () => {
    const nested = '{{c1::Niels Bohr proposed {{c2::the Bohr model::atomic model}} in 1913}}';
    assert.equal(
      cardPreviewText(nested),
      'Niels Bohr proposed the Bohr model in 1913',
    );
    const card = {
      noteModelId: '777000002',
      noteFields: [nested, 'Quantum mechanics'],
    };
    const f = frontHtml(card, {});
    const b = backHtml(card, {});
    assert.equal(
      f,
      '<span class="cloze cloze-hidden"><span class="cloze-fill">Niels Bohr proposed the Bohr model in 1913</span></span>',
    );
    assert.equal(b.includes('{{c'), false);
    assert.equal(b.includes('}}'), false);
    assert.match(b, /Niels Bohr proposed/);
    assert.match(b, /the Bohr model/);
    assert.match(b, /in 1913/);
  });

  it('renders MathJax, legacy LaTeX, mhchem chemistry, and MathJax inside cloze as static MathML', () => {
    const mathCard = {
      noteModelId: '777000001',
      noteFields: [
        'Einstein: \\(E = mc^2\\) and \\(\\ce{CO2 + H2O <=> H2CO3}\\)',
        '\\[\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}\\] and [latex]\\frac{a}{b}[/latex]',
      ],
    };
    const doc = cardDocument(backHtml(mathCard, {}));
    assert.match(doc, /<math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML" display="inline">/);
    assert.match(doc, /<math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML" display="block">/);
    assert.match(doc, /∫/);
    assert.match(doc, /<msqrt>/);
    assert.match(doc, /⇌/);
    assert.match(doc, /<mfrac>/);
    assert.equal(doc.includes('\\(E'), false);
    assert.equal(doc.includes('[latex]'), false);

    // MathJax inside Cloze where \sqrt{...} ends in }} must NOT prematurely close {{c1::
    const clozeMath = {
      noteModelId: '777000002',
      noteFields: ['The formula is {{c1::\\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \\)::formula}}.', ''],
    };
    const cFront = frontHtml(clozeMath, {});
    const cBack = cardDocument(backHtml(clozeMath, {}));
    assert.equal(cFront, 'The formula is <span class="cloze cloze-hidden cloze-hint">formula</span>.');
    assert.match(cBack, /<span class="cloze cloze-revealed"><math /);
    assert.match(cBack, /<mfrac>/);
    assert.match(cBack, /<msqrt>/);
    assert.equal(cBack.includes('::formula}}'), false);
  });

  it('extracts anki-tts clips cleanly without leaking into previews and caches resolved audio', async () => {
    const front = '<div>Conjugate <b>ir</b></div><span class="anki-tts" data-tts-lang="en-US" data-tts-text="Conjugate ir"></span>';
    const back = `${front}<hr id=answer><div>yo voy</div><span class="anki-tts" data-tts-lang="es-ES" data-tts-text="yo voy"></span>`;
    assert.deepEqual(extractCardTtsClips(front).map(({ language, text }) => ({ language, text })), [
      { language: 'en-US', text: 'Conjugate ir' },
    ]);
    assert.deepEqual(extractCardTtsBackOnlyClips(back, front).map(({ language, text }) => ({ language, text })), [
      { language: 'es-ES', text: 'yo voy' },
    ]);
    assert.equal(cardPreviewText(front), 'Conjugate ir');
    assert.equal(isSupportedCardTtsLanguage('en_US'), true);
    assert.equal(isSupportedCardTtsLanguage('ja_JP'), true);
    assert.equal(isSupportedCardTtsLanguage('ca_ES'), true);
    assert.equal(isSupportedCardTtsLanguage('sv_SE'), true);
    assert.equal(isSupportedCardTtsLanguage('xx_YY'), false);
    assert.equal(canRequestCardTts({ language: 'en-US', text: 'hello' }), true);
    assert.equal(canRequestCardTts({ language: 'ca-ES', text: 'Bon dia!' }), true);
    assert.equal(canRequestCardTts({ language: 'en-US', text: 'a'.repeat(300) }), false);
    assert.equal(canRequestCardTts({ language: 'xx-YY', text: 'hej' }), false);

    let fetchCount = 0;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = () => `blob:test-${fetchCount}`;
    URL.revokeObjectURL = () => {};
    try {
      const persistedMap = new Map();
      const fakeStorage = {
        async open() {
          return {
            async match(url) { return persistedMap.get(url) || undefined; },
            async put(url, res) { persistedMap.set(url, res); },
            async delete(url) { persistedMap.delete(url); },
            async keys() { return Array.from(persistedMap.keys()); },
          };
        },
      };
      const cache = createCardTtsCache(async () => {
        fetchCount += 1;
        return new Blob([new Uint8Array([255, 251, 144, 0])], { type: 'audio/mpeg' });
      }, { persistentStorage: fakeStorage });
      const first = await cache.resolveAudioUrl({ language: 'es-ES', text: 'yo voy' });
      const second = await cache.resolveAudioUrl({ language: 'es_es', text: '  yo voy  ' });
      assert.equal(first, second);
      assert.equal(fetchCount, 1);
      cache.clear();

      // Fresh cache instance after reload reads from persistent Cache Storage with 0 network fetches!
      const reloaded = createCardTtsCache(async () => {
        fetchCount += 1;
        return new Blob([new Uint8Array([255, 251, 144, 0])], { type: 'audio/mpeg' });
      }, { persistentStorage: fakeStorage });
      await reloaded.resolveAudioUrl({ language: 'es-ES', text: 'yo voy' });
      assert.equal(fetchCount, 1);
      reloaded.clear();
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('renders collapsible details hints and upgrades legacy anki-hint divs', () => {
    const modern = cardDocument(
      'Question<br><details class="anki-hint"><summary class="anki-hint-toggle">Show Hint</summary><div class="anki-hint-body">Starts with PFK...</div></details>',
      { dark: false },
    );
    assert.match(modern, /<details class="anki-hint"><summary class="anki-hint-toggle">Show Hint<\/summary><div class="anki-hint-body">Starts with PFK\.\.\.<\/div><\/details>/);
    assert.match(modern, /summary\.anki-hint-toggle/);

    const legacy = cardDocument(
      'Question<br><div class="anki-hint">Starts with <b>PFK</b><div>nested</div></div>',
      { dark: true },
    );
    assert.match(legacy, /<details class="anki-hint"><summary class="anki-hint-toggle">Show hint<\/summary><div class="anki-hint-body">Starts with <b>PFK<\/b><div>nested<\/div><\/div><\/details>/);
    assert.equal(legacy.includes('<div class="anki-hint">'), false);
  });

  it('strips empty and javascript: hrefs so blocked links render as inert plain text', () => {
    const doc = cardDocument(
      '<a href="">Empty</a> &amp; <a href="javascript:alert(1)">Blocked</a> &amp; <a href="https://docs.ankiweb.net">Safe</a>',
      { dark: true },
    );
    assert.match(doc, /<a>Empty<\/a>/);
    assert.match(doc, /<a>Blocked<\/a>/);
    assert.match(doc, /<a href="https:\/\/docs\.ankiweb\.net" target="_blank" rel="noopener noreferrer">Safe<\/a>/);
    assert.match(doc, /a\[href\] \{ color: #F0F8FF; \}/);
  });

  it('opens external card links in a new tab with noopener noreferrer while keeping in-card anchors local', () => {
    const doc = cardDocument(
      '<a href="https://example.com/a?x=1&amp;y=2" target="_self" rel="opener" title="see target=_self and rel=foo">Web</a>'
      + '<a href="//en.wikipedia.org/wiki/Anki">Wiki</a>'
      + '<a href="mailto:help@example.com">Mail</a>'
      + '<a href="#footnote-1">Footnote</a>'
      + '<a name="top"></a>',
      { dark: false },
    );
    assert.match(
      doc,
      /<a href="https:\/\/example\.com\/a\?x=1&amp;y=2" title="see target=_self and rel=foo" target="_blank" rel="noopener noreferrer">Web<\/a>/,
    );
    assert.match(
      doc,
      /<a href="\/\/en\.wikipedia\.org\/wiki\/Anki" target="_blank" rel="noopener noreferrer">Wiki<\/a>/,
    );
    assert.match(
      doc,
      /<a href="mailto:help@example\.com" target="_blank" rel="noopener noreferrer">Mail<\/a>/,
    );
    assert.match(doc, /<a href="#footnote-1">Footnote<\/a>/);
    assert.match(doc, /<a name="top"><\/a>/);
  });

  it('renders iOS-matching short and long audio players for [sound:...] and <audio> tags', () => {
    const soundDoc = cardDocument(
      frontHtml({ question: 'Listen: [sound:clip.wav]', answer: '', noteFields: ['Listen: [sound:clip.wav]', ''] }, { 'clip.wav': 'https://cdn.example/clip.wav' }),
      { dark: false },
    );
    assert.match(soundDoc, /class="play-pause-btn"/);
    assert.match(soundDoc, /class="anki-audio-compact anki-audio-toggle"/);
    assert.match(soundDoc, /class="anki-audio-expanded"/);
    assert.match(soundDoc, /class="anki-audio-rate"/);
    assert.match(soundDoc, /<audio playsinline preload="metadata" src="https:\/\/cdn\.example\/clip\.wav"><\/audio>/);
    assert.equal(soundDoc.includes('<audio controls'), false);

    const rawTag = replaceAudioTagsWithPlayers('<audio controls src="https://cdn.example/raw.mp3"></audio>');
    assert.match(rawTag, /class="play-pause-btn"/);
    assert.match(rawTag, /src="https:\/\/cdn\.example\/raw\.mp3"/);

    const pendingDoc = cardDocument(
      frontHtml({ question: 'Listen: [sound:clip.wav]', answer: '', noteFields: ['Listen: [sound:clip.wav]', ''] }, {}, { mediaPending: true }),
      { dark: false },
    );
    assert.match(pendingDoc, /class="play-pause-btn is-loading"/);
    assert.match(pendingDoc, /data-audio-pending="1"/);
    assert.match(pendingDoc, /class="anki-audio-tint-arc"/);

    assert.equal(formatAudioTime(0), '0:00');
    assert.equal(formatAudioTime(8), '0:08');
    assert.equal(formatAudioTime(65), '1:05');
    assert.equal(formatAudioRate(1), '1x');
    assert.equal(formatAudioRate(1.5), '1.5x');
    assert.equal(formatAudioRate(2), '2x');
    assert.match(cardAudioCss(false), /#0A7AFF/);
    assert.match(cardAudioCss(true), /#67E8F9/);
    assert.match(soundDoc, /class="anki-audio-tint-track"/);
    assert.match(soundDoc, /class="anki-audio-tint-arc"/);
    assert.match(cardAudioCss(false), /\.play-pause-btn\.is-loading \.anki-audio-play-background/);
    assert.match(cardAudioCss(false), /rgba\(10, 122, 255, 0\.11\)/);
    assert.match(cardAudioCss(true), /rgba\(103, 232, 249, 0\.14\)/);
    assert.match(cardAudioCss(false), /@keyframes anki-audio-tint-spin/);
    assert.match(cardAudioCss(false), /@keyframes anki-audio-tint-breathe/);
  });

  it('toggles is-loading while downloading audio or generating TTS and transitions to playing', async () => {
    function makeEl(classes = [], attrs = {}) {
      const classSet = new Set(classes);
      const attrMap = new Map(Object.entries(attrs));
      const listeners = new Map();
      return {
        classList: {
          add: (...names) => names.forEach((n) => classSet.add(n)),
          remove: (...names) => names.forEach((n) => classSet.delete(n)),
          contains: (n) => classSet.has(n),
          toggle: (n, force) => {
            const next = typeof force === 'boolean' ? force : !classSet.has(n);
            if (next) classSet.add(n); else classSet.delete(n);
            return next;
          },
        },
        getAttribute: (k) => (attrMap.has(k) ? attrMap.get(k) : null),
        setAttribute: (k, v) => attrMap.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, new Set());
          listeners.get(ev).add(fn);
        },
        removeEventListener: (ev, fn) => listeners.get(ev)?.delete(fn),
        dispatch: (ev, payload = { preventDefault() {}, stopPropagation() {} }) => {
          for (const fn of listeners.get(ev) || []) fn(payload);
        },
      };
    }

    // 1. Regular downloaded audio (readyState < 3 -> loading -> playing -> waiting -> loading -> cancel)
    const audioEl = Object.assign(makeEl(), {
      readyState: 1,
      paused: true,
      ended: false,
      currentTime: 0,
      duration: 3,
      play() {
        this.paused = false;
        return Promise.resolve();
      },
      pause() {
        this.paused = true;
      },
    });
    const toggleEl = makeEl(['anki-audio-compact', 'anki-audio-toggle']);
    const downloadBtn = Object.assign(makeEl(['play-pause-btn']), {
      querySelector: (sel) => (sel === 'audio' ? audioEl : null),
      querySelectorAll: (sel) => (sel === '.anki-audio-toggle' ? [toggleEl] : []),
    });

    // 2. TTS audio (generating via ttsLoader -> loading -> playing)
    let resolveTts;
    const ttsAudio = Object.assign(makeEl(), {
      readyState: 4,
      paused: true,
      ended: false,
      currentTime: 0,
      duration: 2,
      src: '',
      play() {
        this.paused = false;
        return Promise.resolve();
      },
      pause() {
        this.paused = true;
      },
    });
    const ttsToggle = makeEl(['anki-audio-compact', 'anki-audio-toggle']);
    const ttsBtn = Object.assign(
      makeEl(['play-pause-btn', 'anki-tts-btn'], {
        'data-tts-lang': 'es-ES',
        'data-tts-text': 'la madrugada',
        'data-tts-loaded': '0',
      }),
      {
        querySelector: (sel) => (sel === 'audio' ? ttsAudio : null),
        querySelectorAll: (sel) => (sel === '.anki-audio-toggle' ? [ttsToggle] : []),
      },
    );

    const fakeDoc = {
      defaultView: null,
      querySelectorAll: (sel) => (sel === '.play-pause-btn' ? [downloadBtn, ttsBtn] : []),
      getElementById: () => null,
      querySelector: () => null,
    };

    const cleanup = bindCardAudioPlayers(fakeDoc, {
      ttsLoader: () => new Promise((resolve) => { resolveTts = resolve; }),
    });

    try {
      // Tap downloading audio when readyState < 3 -> enters is-loading
      toggleEl.dispatch('click');
      assert.equal(downloadBtn.classList.contains('is-loading'), true);
      assert.equal(downloadBtn.classList.contains('is-playing'), false);
      assert.equal(downloadBtn.getAttribute('aria-busy'), 'true');

      // Browser finishes buffering and emits playing -> exits is-loading, enters is-playing
      audioEl.readyState = 4;
      audioEl.dispatch('playing');
      assert.equal(downloadBtn.classList.contains('is-loading'), false);
      assert.equal(downloadBtn.classList.contains('is-playing'), true);

      // Network stall mid-playback -> waiting re-enters is-loading
      audioEl.dispatch('waiting');
      assert.equal(downloadBtn.classList.contains('is-loading'), true);
      assert.equal(downloadBtn.classList.contains('is-playing'), false);

      // Tapping while buffering cancels playback and clears is-loading
      toggleEl.dispatch('click');
      assert.equal(downloadBtn.classList.contains('is-loading'), false);
      assert.equal(audioEl.paused, true);

      // Tap TTS -> enters is-loading while generating
      ttsToggle.dispatch('click');
      assert.equal(ttsBtn.classList.contains('is-loading'), true);
      assert.equal(ttsBtn.getAttribute('aria-busy'), 'true');

      // TTS finishes generating -> transitions to is-playing
      resolveTts('blob:tts-ready');
      await Promise.resolve();
      await Promise.resolve();
      assert.equal(ttsBtn.classList.contains('is-loading'), false);
      assert.equal(ttsBtn.classList.contains('is-playing'), true);
      assert.equal(ttsAudio.src, 'blob:tts-ready');
    } finally {
      cleanup();
    }
  });

  it('renders inline 60px anki-tts play buttons and sanitizes note-model CSS safely', () => {
    const ttsDoc = cardDocument(
      '<div>Conjugate <b>ir</b></div><span class="anki-tts" data-tts-lang="en-US" data-tts-text="Conjugate ir"></span><hr><div>yo voy</div>',
      { dark: false },
    );
    assert.match(ttsDoc, /class="play-pause-btn anki-tts-btn"/);
    assert.match(ttsDoc, /data-tts-lang="en-US"/);
    assert.match(ttsDoc, /data-tts-text="Conjugate ir"/);
    assert.ok(ttsDoc.indexOf('anki-tts-btn') < ttsDoc.indexOf('<hr>'));

    const cleaned = sanitizeModelCss(
      '@import url("https://evil.test/x.css"); .callout { background: #eff6ff; background-image: url(https://evil.test/px.png); } </style><script>alert(1)</script> i { color: lightsalmon; }',
    );
    assert.equal(cleaned.includes('@import'), false);
    assert.equal(cleaned.includes('evil.test'), false);
    assert.equal(cleaned.includes('<script'), false);
    assert.match(cleaned, /\.callout\s*\{/);
    assert.match(cleaned, /i\s*\{\s*color:\s*lightsalmon;\s*\}/);

    const nightModel = '.callout { background: #eff6ff; color: #1e3a8a; } .nightMode .callout { background: #1e293b; color: #93c5fd; }';
    assert.equal(supportsTemplateDarkMode(nightModel), true);
    const darkNightDoc = cardDocument('<div class="callout">Note</div>', { dark: true, modelCss: nightModel });
    assert.match(darkNightDoc, /data-mopiq-model-css/);
    assert.match(darkNightDoc, /\.nightMode \.callout/);

    const lightOnlyModel = '.card { background: white; color: black; } i { color: lightsalmon; }';
    assert.equal(supportsTemplateDarkMode(lightOnlyModel), false);
    const darkSafeDoc = cardDocument('<i>5.3</i>', { dark: true, modelCss: lightOnlyModel });
    assert.match(darkSafeDoc, /i \{ color: lightsalmon; \}/);
    assert.match(darkSafeDoc, /background: #020617 !important/);
  });

  it('renders inline type-in-the-answer cards with I2 elevated pill input and 1A/E3 answer states', () => {
    const card = {
      noteModelId: '9900000000005',
      noteFields: ['the library', 'la biblioteca'],
      question: 'the library<br><input type="text" class="anki-type-box" autocomplete="off">',
      answer: '<br>la biblioteca',
    };

    const front = frontHtml(card, {}, { typeAnswerPlaceholder: 'Type your answer...' });
    assert.match(front, /class="anki-type-wrap"/);
    assert.match(front, /class="anki-type-input-wrap"/);
    assert.match(front, /class="anki-type-box anki-type-input"/);
    assert.match(front, /class="anki-type-keycap"/);

    const correctBack = backHtml(card, {}, { typedAnswer: '  LA   biblioteca ' });
    assert.match(correctBack, /anki-type-correct-pill/);
    assert.match(correctBack, /la biblioteca/);
    assert.equal(correctBack.includes('anki-type-typed-pill'), false);

    const incorrectBack = backHtml(card, {}, { typedAnswer: 'la bibliotheca' });
    assert.match(incorrectBack, /anki-type-pill-pair/);
    assert.match(incorrectBack, /anki-type-typed-pill/);
    assert.match(incorrectBack, /anki-type-connector/);
    assert.match(incorrectBack, /anki-type-expected-pill/);
    assert.match(incorrectBack, /<span class="diff-wrong">h<\/span>/);

    const emptyBack = backHtml(card, {}, { typedAnswer: '   ' });
    assert.match(emptyBack, /anki-type-memory/);
    assert.match(emptyBack, /anki-type-memory-ans">la biblioteca<\/div>/);
    assert.equal(emptyBack.includes('anki-type-typed-pill'), false);
    assert.equal(emptyBack.includes('anki-type-correct-pill'), false);
  });

  it('preserves extra back HTML, handles front <hr> + <hr id=answer>, strips leaked <input>, and localizes keycap aria-label', () => {
    const richCard = {
      noteModelId: '9900000000005',
      noteFields: ['Header<hr>the library', 'la biblioteca', 'Voy a la biblioteca.'],
      question: 'Header<hr>the library<br><input type="text" class="anki-type-box">',
      answer: 'Header<hr>the library<br><input type="text" class="anki-type-box"><hr id=answer>la biblioteca<div class="example">Voy a la biblioteca.</div><details class="anki-hint"><summary>Hint</summary>Feminine</details><a href="https://example.com">Ref</a>',
    };

    const localizedFront = frontHtml(richCard, {}, {
      typeAnswerPlaceholder: 'Escribe tu respuesta',
      typeAnswerCheckLabel: 'Mostrar respuesta',
    });
    assert.match(localizedFront, /placeholder="Escribe tu respuesta"/);
    assert.match(localizedFront, /class="anki-type-keycap" aria-label="Mostrar respuesta"/);

    const richBack = backHtml(richCard, {}, { typedAnswer: 'la biblioteca' });
    assert.match(richBack, /anki-type-correct-pill/);
    assert.match(richBack, /Header<hr>the library/);
    assert.equal(richBack.includes('<input'), false);
    assert.match(richBack, /class="example">Voy a la biblioteca\.<\/div>/);
    assert.match(richBack, /<details class="anki-hint"><summary>Hint<\/summary>Feminine<\/details>/);
    assert.match(richBack, /<a href="https:\/\/example\.com">Ref<\/a>/);

    const reversedCard = {
      noteModelId: '9900000000005',
      noteFields: ['the library', 'la biblioteca'],
      question: 'la biblioteca<br><input type="text" class="anki-type-box">',
      answer: 'la biblioteca<hr id=answer>the library<div class="note">Voy a la biblioteca.</div>',
    };
    const reversedBack = backHtml(reversedCard, {}, { typedAnswer: 'the library' });
    assert.match(reversedBack, /anki-type-correct-pill/);
    assert.match(reversedBack, /class="note">Voy a la biblioteca\.<\/div>/);
    assert.equal(reversedBack.includes('anki-type-typed-pill'), false);
  });

  it('isolates aborted TTS callers so immediate retries and sibling waiters never stick in loading', async () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    let urlSeq = 0;
    URL.createObjectURL = () => `blob:tts-iso-${++urlSeq}`;
    URL.revokeObjectURL = () => {};
    try {
      const calls = [];
      const cache = createCardTtsCache((_text, _lang, { signal }) => new Promise((resolve, reject) => {
        calls.push({ signal, resolve, reject });
        signal?.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        }, { once: true });
      }), { persistentStorage: null });

      const waitForCall = async (expectedCount) => {
        for (let i = 0; i < 20 && calls.length < expectedCount; i += 1) {
          await new Promise((r) => setTimeout(r, 0));
        }
      };

      // 1. Caller 1 reaches in-flight fetch, aborts, and Caller 2 synchronously requests the same clip.
      const c1 = new AbortController();
      const c2 = new AbortController();
      const p1 = cache.resolveAudioUrl({ language: 'es-ES', text: 'hola' }, { signal: c1.signal });
      await waitForCall(1);
      c1.abort();
      const p2 = cache.resolveAudioUrl({ language: 'es-ES', text: 'hola' }, { signal: c2.signal });

      await assert.rejects(p1, (err) => err?.name === 'AbortError');
      await waitForCall(2);
      assert.equal(calls.length, 2);
      assert.equal(calls[0].signal.aborted, true);
      assert.equal(calls[1].signal.aborted, false);
      calls[1].resolve(new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/mpeg' }));
      const url2 = await p2;
      assert.equal(url2, 'blob:tts-iso-1');

      // 2. Two concurrent waiters share one fetch; aborting one must not abort the other.
      const s1 = new AbortController();
      const s2 = new AbortController();
      const w1 = cache.resolveAudioUrl({ language: 'fr-FR', text: 'bonjour' }, { signal: s1.signal });
      const w2 = cache.resolveAudioUrl({ language: 'fr-FR', text: 'bonjour' }, { signal: s2.signal });
      await waitForCall(3);
      s1.abort();
      await assert.rejects(w1, (err) => err?.name === 'AbortError');
      assert.equal(calls.length, 3);
      assert.equal(calls[2].signal.aborted, false);
      calls[2].resolve(new Blob([new Uint8Array([4, 5, 6])], { type: 'audio/mpeg' }));
      assert.equal(await w2, 'blob:tts-iso-2');
      cache.clear();
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('omits font override by default and appends !important system font override after model CSS when enabled', () => {
    const modelCss = '.card { font-family: Apple Braille; font-size: 20px; }';
    const defaultDoc = cardDocument('<div>Test</div>', { dark: false, modelCss });
    assert.equal(defaultDoc.includes('data-mopiq-font-override'), false);

    const systemDoc = cardDocument('<div>Test</div>', { dark: false, modelCss, cardFont: 'system' });
    assert.match(systemDoc, /data-mopiq-font-override/);
    assert.ok(systemDoc.indexOf('data-mopiq-font-override') > systemDoc.indexOf('data-mopiq-model-css'));
    assert.match(systemDoc, /!important/);
    assert.match(systemDoc, /:not\(code\):not\(pre\)/);

    const serifDoc = cardDocument('<div>Test</div>', { dark: true, modelCss, cardFont: 'serif' });
    assert.match(serifDoc, /Georgia/);
  });

  it('scopes Card TTS RAM and persistent caches by account and clears both on clearCardTtsCache', async () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    let urlCounter = 0;
    const revoked = [];
    URL.createObjectURL = () => `blob:scoped-tts-${++urlCounter}`;
    URL.revokeObjectURL = (u) => { revoked.push(u); };
    try {
      const persistedMap = new Map();
      const deletedCaches = [];
      const fakeStorage = {
        async open() {
          return {
            async match(url) { return persistedMap.get(url) || undefined; },
            async put(url, res) { persistedMap.set(url, res); },
            async delete(url) { persistedMap.delete(url); },
            async keys() { return Array.from(persistedMap.keys()); },
          };
        },
        async delete(name) {
          deletedCaches.push(name);
          persistedMap.clear();
          return true;
        },
      };
      let activeUser = 'user-a';
      let fetchCount = 0;
      const cache = createCardTtsCache(async () => {
        fetchCount += 1;
        return new Blob([new Uint8Array([255, 251, 144, fetchCount])], { type: 'audio/mpeg' });
      }, { persistentStorage: fakeStorage, getAccountScope: () => activeUser });

      const urlA = await cache.resolveAudioUrl({ language: 'es-ES', text: 'hola' });
      assert.equal(fetchCount, 1);

      // Switching account must not reuse user-a's RAM or persistent cache entry.
      activeUser = 'user-b';
      const urlB = await cache.resolveAudioUrl({ language: 'es-ES', text: 'hola' });
      assert.equal(fetchCount, 2);
      assert.notEqual(urlA, urlB);
      assert.equal(persistedMap.size, 2);

      await clearCardTtsCache({ persistentStorage: fakeStorage });
      assert.equal(cache.size(), 0);
      assert.deepEqual(revoked.sort(), [urlA, urlB].sort());
      assert.deepEqual(deletedCaches, ['mopiq-card-tts-v1']);
      assert.equal(persistedMap.size, 0);

      // After clear, the same user must fetch fresh instead of hitting stale cache.
      await cache.resolveAudioUrl({ language: 'es-ES', text: 'hola' });
      assert.equal(fetchCount, 3);
      cache.dispose();
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});
