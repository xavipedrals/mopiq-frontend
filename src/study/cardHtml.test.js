import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CARD_THEME,
  backHtml,
  cardDocument,
  cardPlainText,
  cardPreviewText,
  frontHtml,
  renderClozeHtml,
  usesPrerenderedAnkiHtml,
} from './cardHtml.js';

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
    assert.equal(renderClozeHtml('The {{c1::powerhouse}}', { reveal: false }), 'The <span class="cloze">[...]</span>');
    assert.equal(renderClozeHtml('The {{c1::powerhouse}}', { reveal: true }), 'The <span class="cloze">powerhouse</span>');
    assert.match(frontHtml(card, {}), /\[&hellip;\]|\[\.\.\.\]/);
    assert.match(backHtml(card, {}), /powerhouse/);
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
    assert.equal(front, 'Give the equation: <span class="cloze">[...]</span>');
    assert.equal(front.includes('{{c1::'), false);
    assert.equal(front.includes('eq.png'), false);
    assert.equal(back, 'Give the equation: <span class="cloze"><img src="https://cdn.example/eq.png"></span><br>Extra note');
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
    assert.match(wFront, /<span class="cloze">\[hint text\]<\/span>/);
    assert.equal(wFront.includes('Tension within one status'), false);
    assert.equal((wBack.match(/What is Role Strain\?/g) || []).length, 1);
    assert.match(wBack, /<span class="cloze">Tension within one status<\/span>/);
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
    assert.equal(f, '<span class="cloze">[...]</span>');
    assert.equal(b.includes('{{c'), false);
    assert.equal(b.includes('}}'), false);
    assert.match(b, /Niels Bohr proposed/);
    assert.match(b, /the Bohr model/);
    assert.match(b, /in 1913/);
  });
});
