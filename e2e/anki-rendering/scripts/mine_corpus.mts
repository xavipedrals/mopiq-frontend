import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import {
  extractAndPrepareMedia,
  extractReferencedMediaNames,
  parseApkgFile,
  PREMIUM_ANKI_LIMITS,
  rewriteMediaRefsInHtml,
  type ParsedAnkiCard,
} from "../../../../mopiq-audio-to-text/src/lib/ankiPackage.js";
import {
  renderAnkiCardTemplates,
  type AnkiModelDef,
} from "../../../../mopiq-audio-to-text/src/lib/ankiTemplate.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CORPUS_ROOT = join(__dirname, "..");
const MEDIA_DIR = join(CORPUS_ROOT, "media");
const APKG_PATH =
  process.env.ANKI_SOURCE_APKG ||
  "/Users/xavierpedralscamprubi/Downloads/Captain Hook Anki Deck.apkg";

export type CorpusModel = {
  id: string;
  name: string;
  type: number; // 0 = standard, 1 = cloze
  css: string;
  flds: Array<{ name: string; ord: number }>;
  tmpls: Array<{ name: string; ord: number; qfmt: string; afmt: string }>;
};

export type CorpusCard = {
  id: string;
  category: string;
  title: string;
  source: "real" | "synthetic";
  sourceDeck: string;
  sourceCardId?: string;
  sourceModelId: string;
  ankiVersion: string;
  features: string[];
  replaceWithRealWhenAvailable: boolean;
  syntheticReason?: string;
  // Raw Anki note/card inputs (consumed directly by iOS HTMLGenerator & SearchTextGenerator)
  deckName: string;
  tags: string[];
  ord: number;
  model: CorpusModel;
  rawFields: string[];
  // Cloud Run / Postgres-synced fields (consumed by Web cardHtml.js & Android CardContent.kt)
  postgres: {
    id: string;
    noteModelId: string;
    templateIndex: number;
    noteFields: string[];
    question: string;
    answer: string;
    hasImage: boolean;
    hasAudio: boolean;
    referencedMedia: string[];
  };
  expectations: {
    forbidRawClozeOnFront: boolean;
    forbidRawClozeOnBack: boolean;
    forbidRawMustache: boolean;
    expectImagesOnFront: number;
    expectImagesOnBack: number;
    expectIoEnhanced?: boolean;
    expectNativeIo?: boolean;
    expectAudio?: boolean;
    expectNoDuplicateFrontOnBack?: boolean;
  };
};

// Minimal valid 120x80 PNG generator (pure Node, zero external deps — colored grid for Native IO / visual check)
function makeSyntheticDiagramPng(): Buffer {
  // Use zlib deflateSync to construct a clean 240x160 RGB PNG with 3 colored regions (labeled visually via blocks)
  const width = 240;
  const height = 160;
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (1 + width * 3);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < width; x += 1) {
      const px = rowStart + 1 + x * 3;
      let r = 244;
      let g = 247;
      let b = 252;
      // Border
      if (x < 4 || x >= width - 4 || y < 4 || y >= height - 4) {
        r = 51; g = 65; b = 85;
      } else if (x >= 20 && x <= 95 && y >= 24 && y <= 76) {
        // Region 1 (blue block)
        r = 59; g = 130; b = 246;
      } else if (x >= 130 && x <= 215 && y >= 24 && y <= 76) {
        // Region 2 (emerald block)
        r = 16; g = 185; b = 129;
      } else if (x >= 60 && x <= 180 && y >= 96 && y <= 140) {
        // Region 3 (amber block)
        r = 245; g = 158; b = 11;
      }
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
    }
  }
  const compressed = deflateSync(raw);
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf: Buffer) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i += 1) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const typeBuf = Buffer.from(type, "ascii");
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Valid 8 kHz, 8-bit mono PCM WAV of exact duration (decodes identically in WebKit, Chromium, and Android)
function makeSyntheticSilentWav(durationSeconds: number): Buffer {
  const sampleRate = 8000;
  const numSamples = Math.max(1, Math.round(sampleRate * durationSeconds));
  const dataSize = numSamples;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8, "ascii");
  buf.write("fmt ", 12, "ascii");
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate, 28); // byte rate
  buf.writeUInt16LE(1, 32); // block align
  buf.writeUInt16LE(8, 34); // bits per sample
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(dataSize, 40);
  buf.fill(0x80, 44); // 8-bit unsigned PCM silence midpoint
  return buf;
}

function makeSyntheticSvgDiagram(): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 120" width="280" height="120">` +
      `<rect x="4" y="4" width="272" height="112" rx="12" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>` +
      `<circle cx="65" cy="60" r="28" fill="#60A5FA"/>` +
      `<text x="65" y="65" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF">ATP</text>` +
      `<line x1="100" y1="60" x2="170" y2="60" stroke="#1D4ED8" stroke-width="3"/>` +
      `<polygon points="170,53 184,60 170,67" fill="#1D4ED8"/>` +
      `<rect x="192" y="34" width="68" height="52" rx="8" fill="#10B981"/>` +
      `<text x="226" y="65" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF">ADP+Pi</text>` +
      `</svg>`,
    "utf8",
  );
}

function countLocalImgs(html: string): number {
  let count = 0;
  for (const m of html.matchAll(/<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const src = (m[1] ?? m[2] ?? "").trim();
    if (src && !/^https?:|^data:|^blob:/i.test(src)) count += 1;
  }
  return count;
}

function toCorpusModel(raw: Record<string, unknown>, id: string): CorpusModel {
  const fldsRaw = Array.isArray(raw.flds) ? raw.flds : [];
  const tmplsRaw = Array.isArray(raw.tmpls) ? raw.tmpls : [];
  return {
    id,
    name: String(raw.name ?? "Anki Note"),
    type: Number(raw.type ?? 0),
    css: String(raw.css ?? ""),
    flds: fldsRaw.map((f, idx) => ({
      name: String((f as Record<string, unknown>)?.name ?? `Field ${idx + 1}`),
      ord: Number((f as Record<string, unknown>)?.ord ?? idx),
    })),
    tmpls: tmplsRaw.map((t, idx) => ({
      name: String((t as Record<string, unknown>)?.name ?? `Card ${idx + 1}`),
      ord: Number((t as Record<string, unknown>)?.ord ?? idx),
      qfmt: String((t as Record<string, unknown>)?.qfmt ?? ""),
      afmt: String((t as Record<string, unknown>)?.afmt ?? ""),
    })),
  };
}

async function main() {
  await mkdir(MEDIA_DIR, { recursive: true });

  console.log("Parsing Captain Hook .apkg:", APKG_PATH);
  const { parsed, zip, zipEntries, cleanupDir } = await parseApkgFile({
    archivePath: APKG_PATH,
    deckVersionId: "00000000-0000-4000-8000-00000000c0de",
    limits: PREMIUM_ANKI_LIMITS,
    isPremium: true,
  });

  const deckNamesById = new Map<number, string>();
  for (const [k, v] of Object.entries(parsed.decks)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v.name === "string") deckNamesById.set(id, v.name);
  }

  const usedCardIds = new Set<string>();
  const pickCard = (predicate: (c: ParsedAnkiCard) => boolean): ParsedAnkiCard | undefined => {
    const found = parsed.cards.find((c) => !usedCardIds.has(c.id) && predicate(c));
    if (found) usedCardIds.add(found.id);
    return found;
  };

  type RealPickSpec = {
    id: string;
    category: string;
    title: string;
    ankiVersion: string;
    features: string[];
    predicate: (c: ParsedAnkiCard) => boolean;
    expectIoEnhanced?: boolean;
  };

  const realSpecs: RealPickSpec[] = [
    // 1. Basic & Empty Answer
    {
      id: "real-basic-plain-1",
      category: "Basic",
      title: "Basic Q/A with inline HTML & entities",
      ankiVersion: "legacy",
      features: ["basic_plain_text", "frontside_hr_answer", "html_entities"],
      predicate: (c) =>
        c.note_model_id === "1759592847146" &&
        !c.has_image &&
        c.answer.includes("&nbsp;") &&
        c.question.length > 30 &&
        c.question.length < 180 &&
        c.answer.length > 60 &&
        c.answer.length < 400,
    },
    {
      id: "real-basic-empty-answer",
      category: "Basic",
      title: "Basic card with empty back field",
      ankiVersion: "legacy",
      features: ["basic_plain_text", "empty_answer_card"],
      predicate: (c) =>
        c.note_model_id === "1498950069140" &&
        !c.has_image &&
        !c.answer.trim() &&
        c.question.length > 25 &&
        c.question.length < 180,
    },

    // 2. Cloze — Single, Same-Ordinal Multiple, Multi-Ordinal (c1, c2, c3), Hints, Image-inside-Cloze, Rich HTML, Wrapped Cloze-8d4a6
    {
      id: "real-cloze-single-1",
      category: "Cloze",
      title: "Single cloze deletion ({{c1::...}})",
      ankiVersion: "legacy",
      features: ["cloze_single", "html_entities"],
      predicate: (c) =>
        c.question.includes("nuclei decay") && /\{\{c1::/i.test(c.question),
    },
    {
      id: "real-cloze-same-ordinal-multi",
      category: "Cloze",
      title: "Multiple blanks with same ordinal (c1 × 2+)",
      ankiVersion: "legacy",
      features: ["cloze_same_ordinal_multiple", "cloze_with_html_formatting"],
      predicate: (c) => {
        const matches = c.question.match(/\{\{c1::/gi) || [];
        return matches.length >= 2 && c.question.length < 350;
      },
    },
    {
      id: "real-cloze-multi-ord-1",
      category: "Cloze",
      title: "Multi-ordinal cloze (Card 1: c1 active, c2 revealed)",
      ankiVersion: "legacy",
      features: ["cloze_multi_ordinal_c1_c2", "cloze_with_html_formatting"],
      predicate: (c) => {
        const raw = c.note_fields[0] || "";
        return (
          c.template_index === 0 &&
          /\{\{c1::/i.test(raw) &&
          /\{\{c2::/i.test(raw) &&
          raw.length < 300
        );
      },
    },
    {
      id: "real-cloze-multi-ord-2",
      category: "Cloze",
      title: "Multi-ordinal cloze (Card 2: c1 revealed, c2 active)",
      ankiVersion: "legacy",
      features: ["cloze_multi_ordinal_c1_c2", "cloze_with_html_formatting"],
      predicate: (c) => {
        const raw = c.note_fields[0] || "";
        return (
          c.template_index === 1 &&
          /\{\{c1::/i.test(raw) &&
          /\{\{c2::/i.test(raw) &&
          raw.includes("Anterior chamber")
        );
      },
    },
    {
      id: "real-cloze-multi-ord-3",
      category: "Cloze",
      title: "Multi-ordinal cloze (Card 3: c3 active, c1 & c2 revealed)",
      ankiVersion: "legacy",
      features: ["cloze_multi_ordinal_3plus"],
      predicate: (c) => {
        const raw = c.note_fields[0] || "";
        return (
          c.template_index === 2 &&
          /\{\{c1::/i.test(raw) &&
          /\{\{c2::/i.test(raw) &&
          /\{\{c3::/i.test(raw) &&
          raw.length < 400
        );
      },
    },
    {
      id: "real-cloze-hint-1",
      category: "Cloze",
      title: "Cloze with hint ({{c1::mitochondria::mitochondria or cytoplasm}})",
      ankiVersion: "legacy",
      features: ["cloze_with_hint", "html_entities", "html_links_anchor"],
      predicate: (c) =>
        c.question.includes("Ketogenesis occurs") && /\{\{c1::[^}]+::[^}]+\}\}/i.test(c.question),
    },
    {
      id: "real-cloze-hint-2",
      category: "Cloze",
      title: "Cloze with hint + back extra image",
      ankiVersion: "legacy",
      features: ["cloze_with_hint", "image_png_jpg_webp"],
      predicate: (c) =>
        c.has_image &&
        /\{\{c\d+::[^}<>]+::[^}<>]+\}\}/i.test(c.question) &&
        /<img\b/i.test(c.answer) &&
        !/<img\b/i.test(c.question),
    },
    {
      id: "real-cloze-image-inside-hooke",
      category: "Cloze",
      title: "Cloze wrapping <img> + apostrophe filename (Hooke's law)",
      ankiVersion: "legacy",
      features: [
        "cloze_with_image_inside",
        "image_apostrophe_or_spaces",
        "image_multiple_per_card",
        "html_entities",
      ],
      predicate: (c) => c.referencedMedia.includes("Hooke's Law.png"),
    },
    {
      id: "real-cloze-image-inside-capacitor",
      category: "Cloze",
      title: "Cloze wrapping <img> + front/back images (capacitor energy)",
      ankiVersion: "legacy",
      features: [
        "cloze_with_image_inside",
        "image_on_front_and_back",
        "image_png_jpg_webp",
        "html_links_anchor",
      ],
      predicate: (c) =>
        c.question.includes("potential energy of a capacitor") &&
        /\{\{c1::<img\b/i.test(c.question),
    },
    {
      id: "real-cloze-sup-apostrophe",
      category: "Cloze",
      title: "Cloze with <sup> + apostrophe image (Avogadro's number)",
      ankiVersion: "legacy",
      features: [
        "cloze_with_html_formatting",
        "html_sub_sup",
        "image_apostrophe_or_spaces",
        "html_links_anchor",
      ],
      predicate: (c) => c.referencedMedia.includes("Avagadro's Number.png"),
    },
    {
      id: "real-cloze-wrapped-kard-flynn",
      category: "Cloze",
      title: "Wrapped Cloze-8d4a6 (<div id='kard'>) + SVG chart (Flynn effect)",
      ankiVersion: "legacy",
      features: [
        "cloze_wrapped_template_kard",
        "image_svg_diagram",
        "tags_field",
        "html_entities",
      ],
      predicate: (c) =>
        c.note_model_id === "1562050932228" && c.question.includes("Flynn effect"),
    },
    {
      id: "real-cloze-wrapped-kard-role",
      category: "Cloze",
      title: "Wrapped Cloze-8d4a6 (<div id='kard'>) text-only (Role Strain)",
      ankiVersion: "legacy",
      features: ["cloze_wrapped_template_kard", "tags_field", "html_entities"],
      predicate: (c) =>
        c.note_model_id === "1562050932228" && c.question.includes("Role Strain"),
    },

    // 3. Image Occlusion Enhanced (Add-on)
    {
      id: "real-io-enhanced-header",
      category: "Image Occlusion",
      title: "Image Occlusion Enhanced with Header & narrow-space PNG (NMR Spec)",
      ankiVersion: "addon:io-enhanced",
      features: [
        "io_enhanced_addon",
        "image_svg_mask",
        "image_apostrophe_or_spaces",
        "conditional_truthy",
      ],
      predicate: (c) =>
        c.note_model_id === "1621535463523" &&
        c.note_fields[0]?.includes("49c25b05f2dc4678bf7aaf2606a29db7-ao-1"),
      expectIoEnhanced: true,
    },
    {
      id: "real-io-enhanced-no-header",
      category: "Image Occlusion",
      title: "Image Occlusion Enhanced without Header (SN1/SN2/E1/E2)",
      ankiVersion: "addon:io-enhanced",
      features: [
        "io_enhanced_addon",
        "image_svg_mask",
        "image_apostrophe_or_spaces",
        "conditional_truthy",
      ],
      predicate: (c) =>
        c.note_model_id === "1621535463523" &&
        c.note_fields[0]?.includes("7956f801e1554901bb8689661809cc21-oa-1"),
      expectIoEnhanced: true,
    },

    // 4. Media & Images (SVG, Adobe Illustrator SVG, GIF, WebP, Front+Back multi-image, External URL)
    {
      id: "real-image-adobe-svg-1",
      category: "Images & Media",
      title: "Adobe Illustrator SVG (>512-byte DOCTYPE prolog) — Chromatography",
      ankiVersion: "legacy",
      features: ["image_svg_diagram", "image_svg_long_doctype"],
      predicate: (c) =>
        c.referencedMedia.includes("a01e1bdd9b93a539cde80ecfcd8264f4e31f7616.svg"),
    },
    {
      id: "real-image-svg-hund",
      category: "Images & Media",
      title: "Standard SVG diagram — Hund's Rule",
      ankiVersion: "legacy",
      features: ["image_svg_diagram", "html_entities"],
      predicate: (c) => c.referencedMedia.includes("hunds-rule.svg"),
    },
    {
      id: "real-image-gif",
      category: "Images & Media",
      title: "Animated/Static GIF image in card",
      ankiVersion: "legacy",
      features: ["image_gif", "basic_plain_text"],
      predicate: (c) =>
        c.referencedMedia.some((m) => m.toLowerCase().endsWith(".gif")) &&
        c.question.length < 200,
    },
    {
      id: "real-image-front-and-back",
      category: "Images & Media",
      title: "Images on both Front and Back (multi-image)",
      ankiVersion: "legacy",
      features: ["image_on_front_and_back", "image_multiple_per_card", "image_png_jpg_webp"],
      predicate: (c) =>
        c.note_model_id === "1759592847146" &&
        /<img\b/i.test(c.question) &&
        /<img\b/i.test(c.answer) &&
        c.referencedMedia.length >= 2 &&
        c.referencedMedia.length <= 4,
    },
    {
      id: "real-image-external-url",
      category: "Images & Media",
      title: "External https:// image URL (EurekAlert)",
      ankiVersion: "legacy",
      features: ["image_external_http", "cloze_multi_ordinal_c1_c2"],
      predicate: (c) =>
        c.answer.includes("https://media.eurekalert.org/multimedia_prod/pub/web/196799_web.jpg"),
    },

    // 5. Formatting, Colors (Dark Mode!), Lists, Unicode, Complex Combos
    {
      id: "real-formatting-lists",
      category: "Formatting & Colors",
      title: "HTML bulleted/numbered lists (<ul>/<ol>)",
      ankiVersion: "legacy",
      features: ["html_lists_ul_ol", "html_inline_colors_font_span"],
      predicate: (c) =>
        /<(ul|ol)\b/i.test(`${c.question} ${c.answer}`) &&
        `${c.question} ${c.answer}`.length < 1200,
    },
    {
      id: "real-formatting-colors-darkmode",
      category: "Formatting & Colors",
      title: "Inline colors & highlights (<font color> / dark-mode contrast test)",
      ankiVersion: "legacy",
      features: ["html_inline_colors_font_span", "html_sub_sup", "html_entities"],
      predicate: (c) =>
        c.answer.includes("<font color=") &&
        (c.answer.includes("background-color") || (c.answer.match(/<font color=/gi) || []).length >= 3) &&
        c.answer.length < 900,
    },
    {
      id: "real-unicode-greek-chem",
      category: "Formatting & Colors",
      title: "Unicode Greek symbols, arrows, and sub/sup chemistry",
      ankiVersion: "legacy",
      features: ["unicode_greek_arrows_chem", "html_sub_sup", "html_entities"],
      predicate: (c) =>
        /[αβγδεΔΩμλ→⇌↑↓]/.test(`${c.question} ${c.answer}`) &&
        /<(sub|sup)\b/i.test(`${c.question} ${c.answer}`) &&
        `${c.question} ${c.answer}`.length < 700,
    },
    {
      id: "real-complex-combo-1",
      category: "Complex Combos",
      title: "Real combo: Cloze + inline colors + image + external link",
      ankiVersion: "legacy",
      features: [
        "complex_combo",
        "cloze_single",
        "html_inline_colors_font_span",
        "image_png_jpg_webp",
        "html_links_anchor",
      ],
      predicate: (c) =>
        /\{\{c\d+::/i.test(c.question) &&
        /<img\b/i.test(c.answer) &&
        /<font\b|style=/i.test(`${c.question} ${c.answer}`) &&
        /<a\b/i.test(c.answer),
    },
  ];

  // Collect all real cards and extract their media files into media/
  const renameMap = new Map<string, string>();
  const pickedReal: Array<{ spec: RealPickSpec; card: ParsedAnkiCard }> = [];

  for (const spec of realSpecs) {
    const card = pickCard(spec.predicate);
    if (!card) {
      console.warn("WARNING: Could not find real card for spec:", spec.id);
      continue;
    }
    pickedReal.push({ spec, card });
    for (const origName of card.referencedMedia) {
      if (renameMap.has(origName)) continue;
      const prepared = await extractAndPrepareMedia({
        zip,
        zipEntries,
        mediaZipEntries: parsed.mediaZipEntries,
        originalName: origName,
        maxSingleMediaBytes: PREMIUM_ANKI_LIMITS.maxSingleMediaBytes,
        workDir: cleanupDir,
      });
      if (prepared) {
        renameMap.set(origName, prepared.fileName);
        await writeFile(join(MEDIA_DIR, prepared.fileName), prepared.bytes);
      } else {
        console.warn("WARNING: Media missing in apkg for", spec.id, origName);
      }
    }
  }

  zip.close();

  // Write synthetic media fixtures
  const synthDiagramPng = makeSyntheticDiagramPng();
  const synthPngName = `${createHash("sha256").update(synthDiagramPng).digest("hex").slice(0, 20)}.png`;
  await writeFile(join(MEDIA_DIR, synthPngName), synthDiagramPng);

  const synthSvg = makeSyntheticSvgDiagram();
  const synthSvgName = `${createHash("sha256").update(synthSvg).digest("hex").slice(0, 20)}.svg`;
  await writeFile(join(MEDIA_DIR, synthSvgName), synthSvg);

  const synthShortFrontWav = makeSyntheticSilentWav(1.5);
  const synthShortFrontName = `${createHash("sha256").update(synthShortFrontWav).digest("hex").slice(0, 20)}.wav`;
  await writeFile(join(MEDIA_DIR, synthShortFrontName), synthShortFrontWav);

  const synthShortBackWav = makeSyntheticSilentWav(2.0);
  const synthShortBackName = `${createHash("sha256").update(synthShortBackWav).digest("hex").slice(0, 20)}.wav`;
  await writeFile(join(MEDIA_DIR, synthShortBackName), synthShortBackWav);

  const synthLongWav = makeSyntheticSilentWav(8.0);
  const synthLongName = `${createHash("sha256").update(synthLongWav).digest("hex").slice(0, 20)}.wav`;
  await writeFile(join(MEDIA_DIR, synthLongName), synthLongWav);

  const corpusCards: CorpusCard[] = [];

  // Convert real Captain Hook cards
  for (const { spec, card } of pickedReal) {
    const rawModel = parsed.noteModels[card.note_model_id] || {};
    const model = toCorpusModel(rawModel, card.note_model_id);
    const rewrittenFields = card.note_fields.map((f) => rewriteMediaRefsInHtml(f, renameMap));
    const rewrittenQ = rewriteMediaRefsInHtml(card.question, renameMap);
    const rewrittenA = rewriteMediaRefsInHtml(card.answer, renameMap);
    const referencedMedia = [
      ...new Set(card.referencedMedia.map((n) => renameMap.get(n)).filter((x): x is string => Boolean(x))),
    ];
    corpusCards.push({
      id: spec.id,
      category: spec.category,
      title: spec.title,
      source: "real",
      sourceDeck: "Captain Hook Anki Deck.apkg",
      sourceCardId: card.original_anki_id,
      sourceModelId: card.note_model_id,
      ankiVersion: spec.ankiVersion,
      features: spec.features,
      replaceWithRealWhenAvailable: false,
      deckName: deckNamesById.get(card.subdeck_id) || ".Captain Hook Deck v2",
      tags: card.note_tags,
      ord: card.template_index,
      model,
      rawFields: rewrittenFields,
      postgres: {
        id: card.id,
        noteModelId: card.note_model_id,
        templateIndex: card.template_index,
        noteFields: rewrittenFields,
        question: rewrittenQ,
        answer: rewrittenA,
        hasImage: card.has_image,
        hasAudio: card.has_audio,
        referencedMedia,
      },
      expectations: {
        forbidRawClozeOnFront: true,
        forbidRawClozeOnBack: true,
        forbidRawMustache: true,
        expectImagesOnFront: countLocalImgs(rewrittenQ.replace(/\{\{c\d+::[\s\S]*?\}\}/gi, "")),
        expectImagesOnBack: countLocalImgs(rewrittenA),
        expectIoEnhanced: spec.expectIoEnhanced,
        expectNoDuplicateFrontOnBack: card.note_model_id === "1562050932228",
      },
    });
  }

  // Helper to build clearly tagged SYNTHETIC cards through the exact same Cloud Run ankiTemplate.ts pipeline
  type SyntheticSpec = {
    id: string;
    category: string;
    title: string;
    ankiVersion: string;
    features: string[];
    syntheticReason: string;
    deckName?: string;
    tags?: string[];
    ord?: number;
    model: CorpusModel;
    fields: string[];
    expectations?: Partial<CorpusCard["expectations"]>;
  };

  const BASIC_MODEL: CorpusModel = {
    id: "9900000000001",
    name: "Synthetic Basic",
    type: 0,
    css: ".card { font-family: -apple-system, sans-serif; font-size: 20px; text-align: left; }",
    flds: [
      { name: "Front", ord: 0 },
      { name: "Back", ord: 1 },
    ],
    tmpls: [
      {
        name: "Card 1",
        ord: 0,
        qfmt: "{{Front}}",
        afmt: "{{FrontSide}}\n\n<hr id=answer>\n\n{{Back}}",
      },
    ],
  };

  const CLOZE_MODEL: CorpusModel = {
    id: "9900000000002",
    name: "Synthetic Cloze",
    type: 1,
    css: ".card { font-family: -apple-system, sans-serif; font-size: 20px; }",
    flds: [
      { name: "Text", ord: 0 },
      { name: "Extra", ord: 1 },
    ],
    tmpls: [
      {
        name: "Cloze",
        ord: 0,
        qfmt: "{{cloze:Text}}",
        afmt: "{{cloze:Text}}<br>\n{{Extra}}",
      },
    ],
  };

  const NATIVE_IO_MODEL: CorpusModel = {
    id: "9900000000003",
    name: "Image Occlusion (Anki 23.10+)",
    type: 1,
    css: ".card { text-align: center; }",
    flds: [
      { name: "Occlusion", ord: 0 },
      { name: "Image", ord: 1 },
      { name: "Header", ord: 2 },
      { name: "Back Extra", ord: 3 },
    ],
    tmpls: [
      {
        name: "Image Occlusion",
        ord: 0,
        qfmt: `{{#Header}}<div class="io-header">{{Header}}</div>{{/Header}}<div style="display:none">{{cloze:Occlusion}}</div><div id="image-occlusion-container">{{Image}}<canvas id="image-occlusion-canvas"></canvas></div>`,
        afmt: `{{#Header}}<div class="io-header">{{Header}}</div>{{/Header}}<div style="display:none">{{cloze:Occlusion}}</div><div id="image-occlusion-container">{{Image}}<canvas id="image-occlusion-canvas"></canvas></div><div class="image-occlusion-toggle-container"><button id="toggle">Toggle Masks</button></div>{{#Back Extra}}<div class="io-extra">{{Back Extra}}</div>{{/Back Extra}}`,
      },
    ],
  };

  const HINT_COND_MODEL: CorpusModel = {
    id: "9900000000004",
    name: "Synthetic Hint & Conditionals",
    type: 0,
    css: ".card { font-size: 20px; } .extra-box { margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: #f1f5f9; } .night_mode .extra-box, .nightMode .extra-box { background: #1e293b; }",
    flds: [
      { name: "Front", ord: 0 },
      { name: "Hint", ord: 1 },
      { name: "Back", ord: 2 },
      { name: "Extra", ord: 3 },
      { name: "Note", ord: 4 },
    ],
    tmpls: [
      {
        name: "Card 1",
        ord: 0,
        qfmt: `{{Front}}{{#Hint}}<br>{{hint:Hint}}{{/Hint}}`,
        afmt: `{{FrontSide}}<hr id=answer>{{Back}}{{#Extra}}<div class="extra-box">{{#Note}}<b>Verified:</b> {{/Note}}{{Extra}}</div>{{/Extra}}{{^Extra}}<em>No extra notes provided.</em>{{/Extra}}`,
      },
    ],
  };

  const TYPE_ANSWER_MODEL: CorpusModel = {
    id: "9900000000005",
    name: "Synthetic Type Answer",
    type: 0,
    css: ".card { font-size: 20px; }",
    flds: [
      { name: "Front", ord: 0 },
      { name: "Back", ord: 1 },
    ],
    tmpls: [
      {
        name: "Card 1",
        ord: 0,
        qfmt: `{{Front}}<br>{{type:Back}}`,
        afmt: `{{FrontSide}}<hr id=answer>{{type:Back}}<br>{{Back}}`,
      },
    ],
  };

  const FURIGANA_MODEL: CorpusModel = {
    id: "9900000000006",
    name: "Synthetic Japanese Furigana",
    type: 0,
    css: ".card { font-size: 24px; }",
    flds: [
      { name: "Expression", ord: 0 },
      { name: "Meaning", ord: 1 },
    ],
    tmpls: [
      {
        name: "Recognition",
        ord: 0,
        qfmt: `<div>{{kanji:Expression}}</div>`,
        afmt: `<div>{{furigana:Expression}}</div><div>Reading: {{kana:Expression}}</div><hr id=answer><div>{{Meaning}}</div>`,
      },
    ],
  };

  const SPECIAL_FIELDS_MODEL: CorpusModel = {
    id: "9900000000007",
    name: "Synthetic Special Fields & Filters",
    type: 0,
    css: ".card { font-size: 19px; } .meta { font-size: 13px; color: #64748b; }",
    flds: [
      { name: "Front", ord: 0 },
      { name: "Back", ord: 1 },
    ],
    tmpls: [
      {
        name: "Forward",
        ord: 0,
        qfmt: `<div class="meta">{{Deck}} · {{Subdeck}} · {{Type}}</div><div>{{edit:Front}}</div>{{tts en_US:Front}}`,
        afmt: `{{FrontSide}}<hr id=answer><div>{{Back}}</div><div class="meta">Plain: {{text:Back}} | Tags: {{Tags}}</div>`,
      },
    ],
  };

  const CLOZE_ONLY_MODEL: CorpusModel = {
    id: "9900000000008",
    name: "Synthetic Cloze-Only",
    type: 1,
    css: ".card { font-size: 20px; }",
    flds: [
      { name: "Text", ord: 0 },
      { name: "Extra", ord: 1 },
    ],
    tmpls: [
      {
        name: "ClozeOnly",
        ord: 0,
        qfmt: `{{cloze:Text}}`,
        afmt: `{{cloze:Text}}<hr id=answer><div>Active only: {{cloze-only:Text}}</div><div>{{Extra}}</div>`,
      },
    ],
  };

  const NIGHT_CSS_MODEL: CorpusModel = {
    id: "9900000000009",
    name: "Synthetic Custom NightMode CSS",
    type: 0,
    css: `.card { background: #ffffff; color: #111827; font-size: 19px; }
.nightMode.card, .night_mode .card { background: #0f172a; color: #e2e8f0; }
.callout { padding: 10px 14px; border-left: 4px solid #3b82f6; background: #eff6ff; color: #1e3a8a; }
.nightMode .callout, .night_mode .callout { background: #1e293b; color: #93c5fd; border-left-color: #60a5fa; }`,
    flds: [
      { name: "Front", ord: 0 },
      { name: "Back", ord: 1 },
    ],
    tmpls: [
      {
        name: "Card 1",
        ord: 0,
        qfmt: `<h2>{{Front}}</h2>`,
        afmt: `{{FrontSide}}<hr id=answer><div class="callout">{{Back}}</div>`,
      },
    ],
  };

  const syntheticSpecs: SyntheticSpec[] = [
    // Native Anki 23.10+ Image Occlusion
    {
      id: "synth-io-native-rect-ord0",
      category: "Image Occlusion",
      title: "[SYNTHETIC] Native Anki 23.10+ IO (Hide All, Guess One — Card 1)",
      ankiVersion: "23.10+",
      features: ["io_native_anki23", "io_rect", "io_hide_all_guess_one"],
      syntheticReason: "Captain Hook has 0 native Anki 23.10+ image-occlusion cards (only IO Enhanced add-on).",
      model: NATIVE_IO_MODEL,
      ord: 0,
      fields: [
        [
          "{{c1::image-occlusion:rect:left=0.0833:top=0.1500:width=0.3125:height=0.3250:oi=1}}",
          "{{c2::image-occlusion:rect:left=0.5417:top=0.1500:width=0.3542:height=0.3250:oi=1}}",
          "{{c3::image-occlusion:rect:left=0.2500:top=0.6000:width=0.5000:height=0.2750:oi=1}}",
        ].join("<br>"),
        `<img src="${synthPngName}">`,
        "Anatomy Regions",
        "Blue region = Target 1",
      ],
      expectations: { expectNativeIo: true, expectImagesOnFront: 1, expectImagesOnBack: 1 },
    },
    {
      id: "synth-io-native-rect-ord1",
      category: "Image Occlusion",
      title: "[SYNTHETIC] Native Anki 23.10+ IO (Hide All, Guess One — Card 2)",
      ankiVersion: "23.10+",
      features: ["io_native_anki23", "io_rect", "io_hide_all_guess_one", "multi_ordinal"],
      syntheticReason: "Tests templateIndex=1 targeting the second occlusion rectangle.",
      model: NATIVE_IO_MODEL,
      ord: 1,
      fields: [
        [
          "{{c1::image-occlusion:rect:left=0.0833:top=0.1500:width=0.3125:height=0.3250:oi=1}}",
          "{{c2::image-occlusion:rect:left=0.5417:top=0.1500:width=0.3542:height=0.3250:oi=1}}",
          "{{c3::image-occlusion:rect:left=0.2500:top=0.6000:width=0.5000:height=0.2750:oi=1}}",
        ].join("<br>"),
        `<img src="${synthPngName}">`,
        "Anatomy Regions",
        "Emerald region = Target 2",
      ],
      expectations: { expectNativeIo: true, expectImagesOnFront: 1, expectImagesOnBack: 1 },
    },
    {
      id: "synth-io-native-ellipse-rot",
      category: "Image Occlusion",
      title: "[SYNTHETIC] Native Anki 23.10+ IO (Ellipse + Rotation, Hide One)",
      ankiVersion: "23.10+",
      features: ["io_native_anki23", "io_ellipse", "io_rotation", "io_hide_one_guess_one"],
      syntheticReason: "Tests ellipse geometry (rx/ry) + rotation transform with oi=0.",
      model: NATIVE_IO_MODEL,
      ord: 0,
      fields: [
        "{{c1::image-occlusion:ellipse:left=0.2500:top=0.5800:rx=0.2400:ry=0.1400:rotation=-12.50:oi=0}}",
        `<img src="${synthPngName}">`,
        "Rotated Ellipse",
        "Amber bottom region",
      ],
      expectations: { expectNativeIo: true, expectImagesOnFront: 1, expectImagesOnBack: 1 },
    },

    // Nested Cloze & Cloze-Only
    {
      id: "synth-cloze-nested-ord0",
      category: "Cloze",
      title: "[SYNTHETIC] Nested Cloze deletions (Anki 2.1.56+ — Card 1 outer)",
      ankiVersion: "2.1.56+",
      features: ["cloze_nested", "cloze_with_hint"],
      syntheticReason: "Captain Hook has 0 nested cloze deletions.",
      model: CLOZE_MODEL,
      ord: 0,
      fields: [
        "{{c1::Canberra {{c2::was founded::verb}} in {{c3::1913}}}} as the capital of Australia.",
        "Outer c1 wraps inner c2 and c3.",
      ],
    },
    {
      id: "synth-cloze-nested-ord1",
      category: "Cloze",
      title: "[SYNTHETIC] Nested Cloze deletions (Anki 2.1.56+ — Card 2 inner)",
      ankiVersion: "2.1.56+",
      features: ["cloze_nested", "cloze_with_hint"],
      syntheticReason: "Tests inner c2 active while outer c1 and sibling c3 stay revealed.",
      model: CLOZE_MODEL,
      ord: 1,
      fields: [
        "{{c1::Canberra {{c2::was founded::verb}} in {{c3::1913}}}} as the capital of Australia.",
        "Inner c2 should blank as [verb] while Canberra and 1913 stay visible.",
      ],
    },
    {
      id: "synth-cloze-only-filter",
      category: "Cloze",
      title: "[SYNTHETIC] {{cloze-only:Text}} template filter",
      ankiVersion: "2.1.60+",
      features: ["cloze_only_filter"],
      syntheticReason: "Captain Hook has 0 {{cloze-only:...}} templates.",
      model: CLOZE_ONLY_MODEL,
      ord: 0,
      fields: [
        "The {{c1::hippocampus}} consolidates short-term memory into {{c2::long-term memory}}.",
        "Back uses cloze-only filter.",
      ],
    },

    // Audio & Media
    {
      id: "synth-audio-front-and-back",
      category: "Images & Media",
      title: "[SYNTHETIC] Short Audio (<= 5s) [sound:...] on Front & Back across <hr id=answer>",
      ankiVersion: "legacy",
      features: ["audio_sound_tag", "audio_short_compact_player", "frontside_hr_answer"],
      syntheticReason: "Captain Hook has 0 [sound:...] audio clips.",
      model: BASIC_MODEL,
      fields: [
        `Listen to the pronunciation: [sound:${synthShortFrontName}]`,
        `<b>Bonjour</b> — Hello in French [sound:${synthShortBackName}]`,
      ],
      expectations: { expectAudio: true },
    },
    {
      id: "synth-audio-long-capsule",
      category: "Images & Media",
      title: "[SYNTHETIC] Long Audio (> 5s, 8.0s) expanded capsule player with seek & speed",
      ankiVersion: "legacy",
      features: ["audio_sound_tag", "audio_long_capsule_player"],
      syntheticReason: "Verifies the > 5s expanded capsule audio player (scrubber + timestamps + 1x speed) on iOS & Android.",
      model: BASIC_MODEL,
      fields: [
        `Listen to the full 8-second dialogue clip: [sound:${synthLongName}]`,
        `Transcript: <i>L'apprentissage espacé renforce la mémoire à long terme.</i>`,
      ],
      expectations: { expectAudio: true },
    },
    {
      id: "synth-audio-html-tag",
      category: "Images & Media",
      title: "[SYNTHETIC] Raw HTML <audio controls> + SVG diagram",
      ankiVersion: "legacy",
      features: ["audio_html_tag", "image_svg_diagram"],
      syntheticReason: "Captain Hook has 0 raw <audio> tags.",
      model: BASIC_MODEL,
      fields: [
        `What reaction is shown here?<br><img src="${synthSvgName}">`,
        `ATP hydrolysis → ADP + P<sub>i</sub><br><audio controls src="${synthShortBackName}"></audio>`,
      ],
      expectations: { expectImagesOnFront: 1, expectImagesOnBack: 1 },
    },

    // MathJax & Legacy LaTeX
    {
      id: "synth-mathjax-inline-block",
      category: "MathJax & LaTeX",
      title: "[SYNTHETIC] MathJax inline \\(...\\) and display \\[...\\]",
      ankiVersion: "2.1+",
      features: ["mathjax_inline_paren", "mathjax_block_bracket"],
      syntheticReason: "Captain Hook has 0 MathJax equations (it uses PNG screenshots instead).",
      model: BASIC_MODEL,
      fields: [
        `State the Gaussian integral and Einstein's mass-energy relation \\(E = mc^2\\).`,
        `\\[\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}\\]<br>And \\(\\Delta G = \\Delta H - T\\Delta S\\).`,
      ],
    },
    {
      id: "synth-mathjax-mhchem",
      category: "MathJax & LaTeX",
      title: "[SYNTHETIC] MathJax mhchem chemistry \\(\\ce{...}\\)",
      ankiVersion: "2.1+",
      features: ["mathjax_mhchem"],
      syntheticReason: "Official Anki docs explicitly highlight mhchem support in MathJax.",
      model: BASIC_MODEL,
      fields: [
        `Balance the carbonic acid equilibrium in blood:`,
        `\\(\\ce{CO2 + H2O <=> H2CO3 <=> H+ + HCO3-}\\)`,
      ],
    },
    {
      id: "synth-mathjax-inside-cloze",
      category: "MathJax & LaTeX",
      title: "[SYNTHETIC] MathJax inside a Cloze deletion (trailing space before }})",
      ankiVersion: "2.1+",
      features: ["mathjax_inline_paren", "cloze_single", "cloze_with_hint"],
      syntheticReason: "Classic Anki edge case: closing brace `}` inside MathJax next to cloze `}}`.",
      model: CLOZE_MODEL,
      ord: 0,
      fields: [
        `The quadratic formula is {{c1::\\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \\)::formula}}.`,
        `Note the space between } and }} per Anki docs.`,
      ],
    },
    {
      id: "synth-latex-legacy",
      category: "MathJax & LaTeX",
      title: "[SYNTHETIC] Legacy Anki [$], [$$], and [latex] tags",
      ankiVersion: "legacy",
      features: ["latex_legacy_tags"],
      syntheticReason: "Captain Hook has 0 legacy LaTeX bracket tags.",
      model: BASIC_MODEL,
      fields: [
        `What is the derivative of [$]f(x) = \\ln(x)[/$]?`,
        `[$$]\\frac{d}{dx}\\ln(x) = \\frac{1}{x}[/$$]<br>[latex]\\begin{math}x > 0\\end{math}[/latex]`,
      ],
    },

    // Hints, Conditionals, Type-in-answer, Special fields, Furigana
    {
      id: "synth-hint-and-nested-cond-truthy",
      category: "Templates & Filters",
      title: "[SYNTHETIC] {{hint:Hint}} + nested AND conditionals {{#Extra}}{{#Note}}",
      ankiVersion: "legacy",
      features: ["hint_field", "conditional_truthy", "conditional_nested_and"],
      syntheticReason: "Captain Hook has 0 {{hint:}} fields and 0 nested AND conditionals.",
      model: HINT_COND_MODEL,
      fields: [
        "Which enzyme catalyzes the rate-limiting step of glycolysis?",
        "Starts with PFK...",
        "<b>Phosphofructokinase-1 (PFK-1)</b>",
        "Allosterically activated by fructose-2,6-bisphosphate; inhibited by ATP and citrate.",
        "1",
      ],
    },
    {
      id: "synth-cond-negated-empty",
      category: "Templates & Filters",
      title: "[SYNTHETIC] Negated conditional {{^Extra}} when field is empty",
      ankiVersion: "legacy",
      features: ["conditional_negated"],
      syntheticReason: "Captain Hook has 0 {{^Field}} negated conditionals.",
      model: HINT_COND_MODEL,
      fields: [
        "What is the SI unit of capacitance?",
        "",
        "Farad (F = C/V)",
        "",
        "",
      ],
    },
    {
      id: "synth-type-in-answer",
      category: "Templates & Filters",
      title: "[SYNTHETIC] Type-in-the-answer ({{type:Back}})",
      ankiVersion: "legacy",
      features: ["type_in_answer"],
      syntheticReason: "Captain Hook has 0 {{type:...}} templates.",
      model: TYPE_ANSWER_MODEL,
      fields: [
        "Spell the capital of Switzerland:",
        "Bern",
      ],
    },
    {
      id: "synth-furigana-ruby",
      category: "Templates & Filters",
      title: "[SYNTHETIC] Furigana / Kana / Kanji filters + raw <ruby>",
      ankiVersion: "legacy",
      features: ["furigana_ruby_brackets", "furigana_filters"],
      syntheticReason: "Captain Hook has 0 Japanese furigana/ruby cards.",
      model: FURIGANA_MODEL,
      fields: [
        "日本語[にほんご]を勉強[べんきょう]します",
        "I study Japanese (<ruby>漢字<rt>かんじ</rt></ruby>)",
      ],
    },
    {
      id: "synth-special-fields-filters",
      category: "Templates & Filters",
      title: "[SYNTHETIC] {{Deck}}, {{Subdeck}}, {{Type}}, {{Tags}}, {{text:}}, {{edit:}}, {{tts}}",
      ankiVersion: "2.1+",
      features: ["special_fields_deck_subdeck", "filter_text", "filter_edit", "filter_tts"],
      syntheticReason: "Captain Hook has 0 Deck/Subdeck/text:/edit:/tts template tags.",
      deckName: "Languages::Spanish::Verbs",
      tags: ["grammar", "irregular"],
      model: SPECIAL_FIELDS_MODEL,
      fields: [
        "Conjugate <b>ir</b> (present, 1st person singular)",
        "<i>yo</i> <span style='color:#0284c7'><b>voy</b></span>",
      ],
    },

    // Rich HTML blocks missing in Captain Hook
    {
      id: "synth-html-table",
      category: "Formatting & Colors",
      title: "[SYNTHETIC] Multi-column HTML <table> comparison",
      ankiVersion: "legacy",
      features: ["html_table"],
      syntheticReason: "Captain Hook has 0 HTML <table> elements.",
      model: BASIC_MODEL,
      fields: [
        "Compare <b>Mitosis</b> vs <b>Meiosis</b>:",
        `<table><thead><tr><th>Property</th><th>Mitosis</th><th>Meiosis</th></tr></thead><tbody><tr><td>Divisions</td><td>1</td><td>2</td></tr><tr><td>Daughter cells</td><td>2 diploid (2n)</td><td>4 haploid (n)</td></tr><tr><td>Crossing over</td><td>No</td><td>Yes (Prophase I)</td></tr></tbody></table>`,
      ],
    },
    {
      id: "synth-html-code-blockquote",
      category: "Formatting & Colors",
      title: "[SYNTHETIC] <pre><code> block + <blockquote> + <h1>/<h3> headings",
      ankiVersion: "legacy",
      features: ["html_code_pre", "html_blockquote", "html_headings"],
      syntheticReason: "Captain Hook has 0 <code>, <pre>, <blockquote>, or <h1>-<h6> tags.",
      model: BASIC_MODEL,
      fields: [
        "<h3>Binary Search Complexity</h3>What is the time complexity of this function?<pre><code>int mid = lo + (hi - lo) / 2;</code></pre>",
        "<blockquote>Halving the search interval each iteration yields <code>O(log n)</code> time and <code>O(1)</code> space.</blockquote>",
      ],
    },
    {
      id: "synth-custom-nightmode-css",
      category: "Formatting & Colors",
      title: "[SYNTHETIC] Custom template CSS with .nightMode dark-mode overrides",
      ankiVersion: "legacy",
      features: ["custom_nightmode_css", "html_headings"],
      syntheticReason: "Tests dark-mode template CSS handling across iOS/Android/Web.",
      model: NIGHT_CSS_MODEL,
      fields: [
        "How does template .nightMode CSS behave?",
        "This callout should have readable light-blue text on slate in dark mode, and navy on pale blue in light mode.",
      ],
    },

    // RTL & Bidi
    {
      id: "synth-rtl-arabic-hebrew",
      category: "Formatting & Colors",
      title: "[SYNTHETIC] RTL Arabic & Hebrew mixed with English + Cloze",
      ankiVersion: "legacy",
      features: ["rtl_arabic_hebrew", "cloze_single"],
      syntheticReason: "Captain Hook has 0 RTL Arabic/Hebrew cards.",
      model: CLOZE_MODEL,
      ord: 0,
      fields: [
        `<div dir="rtl">العاصمة هي {{c1::القاهرة::مدينة}} (Cairo) — שלום עולם 2026</div>`,
        `Mixed RTL/LTR directionality test.`,
      ],
    },

    // Security / XSS Sanitization
    {
      id: "synth-security-xss",
      category: "Security & Edge Cases",
      title: "[SYNTHETIC] XSS sanitization (<script>, onerror, javascript: href, <iframe>)",
      ankiVersion: "legacy",
      features: ["security_xss_sanitization"],
      syntheticReason: "Verifies all 3 platforms strip scripts/handlers while keeping valid card text & images.",
      model: BASIC_MODEL,
      fields: [
        `Safe question text <script>window.__xss=1</script><img src="${synthSvgName}" onerror="alert(1)"><iframe src="https://evil.example"></iframe>`,
        `<a href="javascript:alert(1)">Blocked link</a> &amp; <a href="https://docs.ankiweb.net">Safe Anki Docs link</a>`,
      ],
      expectations: { expectImagesOnFront: 1, expectImagesOnBack: 1 },
    },

    // Kitchen-sink Complex Combo
    {
      id: "synth-kitchen-sink-combo",
      category: "Complex Combos",
      title: "[SYNTHETIC] Kitchen-sink: Multi-cloze + Hint + MathJax + Colors + Table + Image + Audio",
      ankiVersion: "2.1.56+",
      features: [
        "complex_combo",
        "cloze_multi_ordinal_c1_c2",
        "cloze_with_hint",
        "mathjax_inline_paren",
        "html_inline_colors_font_span",
        "html_table",
        "image_svg_diagram",
        "audio_sound_tag",
      ],
      syntheticReason: "Stress-tests combining 7+ Anki features on a single complex card.",
      model: CLOZE_MODEL,
      ord: 1,
      fields: [
        `<div>In {{c1::<span style="color:#dc2626"><b>aerobic respiration</b></span>}}, free energy is \\(\\Delta G^\\circ' = -30.5\\,\\text{kJ/mol}\\) and {{c2::ATP synthase::enzyme}} produces ATP. [sound:${synthShortFrontName}]</div>`,
        `<div><img src="${synthSvgName}"></div><table><tr><th>Pathway</th><th>Net ATP</th></tr><tr><td>Glycolysis</td><td>2</td></tr><tr><td>Oxidative phos.</td><td>~28</td></tr></table>`,
      ],
      expectations: { expectImagesOnFront: 0, expectImagesOnBack: 1, expectAudio: true },
    },
  ];

  for (const s of syntheticSpecs) {
    const modelDef: AnkiModelDef = {
      id: s.model.id,
      name: s.model.name,
      type: s.model.type,
      css: s.model.css,
      flds: s.model.flds,
      tmpls: s.model.tmpls,
      raw: s.model as unknown as Record<string, unknown>,
    };
    const ord = s.ord ?? 0;
    const deckName = s.deckName ?? "Synthetic Anki Corpus";
    const tags = s.tags ?? ["synthetic-anki-corpus"];
    const rendered = renderAnkiCardTemplates({
      model: modelDef,
      fields: s.fields,
      ord,
      tags,
      deckName,
    });
    const mediaSet = new Set<string>();
    for (const f of s.fields) for (const n of extractReferencedMediaNames(f)) mediaSet.add(n);
    for (const n of extractReferencedMediaNames(rendered.question)) mediaSet.add(n);
    for (const n of extractReferencedMediaNames(rendered.answer)) mediaSet.add(n);

    corpusCards.push({
      id: s.id,
      category: s.category,
      title: s.title,
      source: "synthetic",
      sourceDeck: "synthetic",
      sourceModelId: s.model.id,
      ankiVersion: s.ankiVersion,
      features: s.features,
      replaceWithRealWhenAvailable: true,
      syntheticReason: s.syntheticReason,
      deckName,
      tags,
      ord,
      model: s.model,
      rawFields: s.fields,
      postgres: {
        id: s.id,
        noteModelId: s.model.id,
        templateIndex: ord,
        noteFields: s.fields,
        question: rendered.question,
        answer: rendered.answer,
        hasImage:
          /<img\b/i.test(rendered.question) ||
          /<img\b/i.test(rendered.answer) ||
          s.fields.some((f) => /<img\b/i.test(f)),
        hasAudio:
          /\[sound:/i.test(rendered.question) ||
          /\[sound:/i.test(rendered.answer) ||
          s.fields.some((f) => /\[sound:|<audio\b/i.test(f)),
        referencedMedia: [...mediaSet],
      },
      expectations: {
        forbidRawClozeOnFront: true,
        forbidRawClozeOnBack: true,
        forbidRawMustache: true,
        expectImagesOnFront:
          s.expectations?.expectImagesOnFront ??
          countLocalImgs(rendered.question.replace(/\{\{c\d+::[\s\S]*?\}\}/gi, "")),
        expectImagesOnBack:
          s.expectations?.expectImagesOnBack ?? countLocalImgs(rendered.answer),
        expectIoEnhanced: s.expectations?.expectIoEnhanced,
        expectNativeIo: s.expectations?.expectNativeIo,
        expectAudio: s.expectations?.expectAudio,
      },
    });
  }

  const realCount = corpusCards.filter((c) => c.source === "real").length;
  const synthCount = corpusCards.filter((c) => c.source === "synthetic").length;
  const manifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    sourceDecks: ["Captain Hook Anki Deck.apkg"],
    counts: {
      total: corpusCards.length,
      real: realCount,
      synthetic: synthCount,
    },
    cards: corpusCards,
  };

  await writeFile(join(CORPUS_ROOT, "corpus.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`Wrote corpus.json: ${corpusCards.length} total cards (${realCount} real, ${synthCount} synthetic).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
