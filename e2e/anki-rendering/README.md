# Cross-Platform Anki Rendering Test Corpus (iOS · Android · Web)

This is Mopiq's **living, repeatable Anki HTML rendering benchmark** across:
- **Cloud Run** (`mopiq-audio-to-text/src/lib/ankiTemplate.ts` + `ankiPackage.ts`)
- **Web** (`anki-frontend/src/study/cardHtml.js`, real Chromium sandboxed `<iframe>`)
- **iOS** (`mopiq/AnkiTests/AnkiRenderingCorpusTests.swift`, real Simulator `WKWebView` + `HTMLGenerator` + `SearchHtmlGenerator`)
- **Android** (`Mopiq/app/src/androidTest/java/com/mopiq/app/AnkiRenderingCorpusUiTest.kt`, real Emulator `WebView` + `CardContent.document()` + `BrowseCard` previews)

---

## What Is Stored Here

| Path | Description |
| :--- | :--- |
| `Mopiq-Anki-Rendering-Corpus.apkg` | **Ready-to-import Anki package** containing all **49 corpus cards** (48 notes, 16 note models, category subdecks, and all 37 media files). Drop it straight into Mopiq (iOS, Android, or Web) or Anki Desktop to study and test every card interactively. |
| `corpus.json` | Canonical JSON fixture of all **49 cards** (25 real + 24 synthetic), including raw note fields, Anki templates, model CSS, pre-rendered Cloud Run HTML, tags, deck paths, and feature metadata. |
| `media/` | All **37 local media files** (PNG, JPG, GIF, SVG, WAV, MP3) referenced by the corpus cards. |
| `scripts/mine_corpus.mts` | Recreates `corpus.json` and `media/` by mining 25 real cards from a source `.apkg` (default `Captain Hook Anki Deck.apkg`) and generating the 24 synthetic cards + synthetic media assets. |
| `scripts/export_apkg.py` | Packages `corpus.json` + `media/` into `Mopiq-Anki-Rendering-Corpus.apkg` (canonical `collection.anki21` + `collection.anki2` + `media` map + numbered zip entries, zero third-party dependencies). |
| `web-anki-rendering.spec.ts` | Playwright harness that renders all 49 cards (Q/A × light/dark = 196 views) in Chromium sandboxed iframes and writes `report/web/`. |
| `scripts/build_gallery.mts` | Combines `corpus.json` with `report/{ios,android,web}/` screenshots & metadata into the interactive 3-column HTML report at `report/index.html`. |
| `report/index.html` | Interactive side-by-side comparison gallery (iOS vs. Android vs. Web, with Light/Dark and Question/Answer toggles and category/source filters). |

Every card in `corpus.json` is tagged with:
- `"source": "real"` (mined from a real `.apkg`, with `sourceDeck`, `sourceCardId`, `sourceModelId`)
- `"source": "synthetic"` (`"replaceWithRealWhenAvailable": true`, with `syntheticReason` and `ankiVersion` so we know what to swap out when a real `.apkg` with that feature arrives)

---

## Quick Start: Drop & Play the `.apkg`

Import `e2e/anki-rendering/Mopiq-Anki-Rendering-Corpus.apkg` directly into Mopiq (iOS, Android, or Web) or Anki Desktop. Cards are organized into subdecks by category (`Mopiq Anki Rendering Corpus::01 Basic` through `::09 Complex Combos`, plus `Mopiq Anki Rendering Corpus::Languages::Spanish::Verbs` for the `{{Deck}}`/`{{Subdeck}}` test card).

To regenerate `Mopiq-Anki-Rendering-Corpus.apkg` after editing `corpus.json` or `media/`:

```bash
cd /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
npm run anki-rendering:apkg
```

---

## How to Recreate All Flashcards & Regenerate the Report

### 0. (Optional) Re-mine `corpus.json` & `media/` from scratch

Only needed when adding/updating cards in `scripts/mine_corpus.mts` or swapping synthetic cards for a new `.apkg`. Set `ANKI_SOURCE_APKG` if the source deck is not at `~/Downloads/Captain Hook Anki Deck.apkg`:

```bash
ANKI_SOURCE_APKG="/Users/xavierpedralscamprubi/Downloads/Captain Hook Anki Deck.apkg" \
  /Users/xavierpedralscamprubi/iosProjects/anki-server/mopiq-audio-to-text/node_modules/.bin/tsx \
  /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/scripts/mine_corpus.mts

# Rebuild the playable .apkg from the updated corpus.json + media/
cd /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
npm run anki-rendering:apkg
```

### 1. Capture Web (Chromium sandboxed `<iframe>`, ~15–20s)

```bash
cd /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
npm run test:anki-rendering:web
```

Outputs to `e2e/anki-rendering/report/web/`.

### 2. Capture iOS (real Simulator `WKWebView`)

Use a dedicated `-derivedDataPath` to avoid conflicting with Xcode's default build DB, and pick any available iOS Simulator destination (e.g., `iPhone 17 Pro`):

```bash
cd /Users/xavierpedralscamprubi/iosProjects/mopiq
TEST_RUNNER_RUN_ANKI_RENDERING_CORPUS=1 xcodebuild \
  -workspace Anki.xcworkspace \
  -scheme Anki \
  -derivedDataPath /tmp/anki-corpus-dd \
  -destination 'platform=iOS Simulator,name=iPhone 17 Pro' \
  -only-testing:AnkiTests/AnkiRenderingCorpusTests/testRenderAnkiCorpusInSimulatorWebView \
  test
```

Outputs to `e2e/anki-rendering/report/ios/`.

### 3. Capture Android (real Emulator `WebView`)

Start an Android Emulator first, then build, install, stream `corpus.json` + `media/` into app-owned internal storage, run the instrumentation test, and pull back the screenshots:

```bash
cd /Users/xavierpedralscamprubi/AndroidStudioProjects/Mopiq
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
./gradlew :app:assembleDebug :app:assembleDebugAndroidTest

ADB=~/Library/Android/sdk/platform-tools/adb
$ADB install -r app/build/outputs/apk/debug/app-debug.apk
$ADB install -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk

# Stream corpus.json + media/ into app-owned internal storage (immune to Scoped Storage permissions)
COPYFILE_DISABLE=1 tar -C /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering -cf - corpus.json media \
  | $ADB exec-in "run-as com.mopiq.app sh -c 'rm -rf files/anki-corpus && mkdir -p files/anki-corpus && tar -xf - -C files/anki-corpus'"

$ADB shell am instrument -w -e class com.mopiq.app.AnkiRenderingCorpusUiTest com.mopiq.app.test/androidx.test.runner.AndroidJUnitRunner

# Pull screenshots, HTML, and results.json back from app-owned internal storage
rm -rf /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/report/android
mkdir -p /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/report/android
$ADB exec-out "run-as com.mopiq.app tar -cf - -C files/anki-corpus-report ." \
  | tar -xf - -C /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/report/android
```

### 4. Rebuild & Open the 3-Column Comparison Report

```bash
cd /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
npm run anki-rendering:gallery
open e2e/anki-rendering/report/index.html
```

---

## Feature Coverage Registry (Real vs. Synthetic)

| Category | Real (`.apkg`) | Synthetic (`replaceWithRealWhenAvailable: true`) |
| :--- | :--- | :--- |
| **Basic** | Plain Q/A + entities (`Captain Hook`), Empty-answer card (`Captain Hook`) | — |
| **Cloze** | Single `c1`, Same-ordinal multi `c1`, Multi-ordinal `c1`/`c2`/`c3`, Hints `::hint`, Cloze wrapping `<img>`, Cloze wrapping `<sup>`/HTML, Wrapped `Cloze-8d4a6` (`<div id="kard">`) | Nested Cloze (`2.1.56+`, outer `ord=0` & inner `ord=1`), `{{cloze-only:Text}}` (`2.1.60+`) |
| **Image Occlusion** | Image Occlusion Enhanced add-on (`1621535463523`, with header & without header) | Native Anki `23.10+` IO (`rect` `oi=1` `ord=0`/`ord=1`, `ellipse` + `rotation` `oi=0`) |
| **Images & Media** | PNG/JPG/WebP, GIF, standard SVG, Adobe Illustrator SVG (>512B `DOCTYPE`), apostrophe/space/narrow-space filenames, multi-image Front+Back, external `https://` URL | Short (`<= 5s`) `[sound:...]` Front & Back across `<hr id=answer>`, long (`> 5s`) capsule audio player, raw `<audio controls>` |
| **MathJax & LaTeX** | *(none in Captain Hook)* | Inline `\(...\)` + display `\[...\]`, `mhchem` `\(\ce{...}\)`, MathJax inside Cloze, legacy `[$]`/`[$$]`/`[latex]` |
| **Templates & Filters** | `{{FrontSide}}`, `{{Tags}}`, `{{#Field}}` | `{{hint:}}`, nested AND `{{#A}}{{#B}}`, negated `{{^Field}}`, `{{type:Back}}`, `{{furigana:}}`/`{{kana:}}`/`{{kanji:}}` + `<ruby>`, `{{Deck}}`/`{{Subdeck}}`/`{{Type}}`/`{{text:}}`/`{{edit:}}`/`{{tts}}` |
| **Formatting & Colors** | `<ul>`/`<ol>`, `<sub>`/`<sup>`, `<font color>` / inline styles, `<a href>`, `&nbsp;`/`&gt;`/`&amp;`, Greek/chem Unicode | Multi-column `<table>`, `<pre><code>` + `<blockquote>` + `<h3>`, custom `.nightMode` template CSS, RTL Arabic/Hebrew + Cloze |
| **Security & Edge Cases** | *(none)* | XSS sanitization (`<script>`, `onerror=`, `javascript:` href, `<iframe>`) |
| **Complex Combos** | Cloze + colors + image + link (`Captain Hook`) | Kitchen-sink combo (multi-cloze + hint + MathJax + colors + table + SVG + audio) |

---

## Complete 49-Card Catalog (`corpus.json`)

| # | Card ID | Category | Source | Anki Version | Title | Features |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `real-basic-plain-1` | Basic | Real (`Captain Hook Anki Deck.apkg`) | legacy | Basic Q/A with inline HTML & entities | `basic_plain_text`, `frontside_hr_answer`, `html_entities` |
| 2 | `real-basic-empty-answer` | Basic | Real (`Captain Hook Anki Deck.apkg`) | legacy | Basic card with empty back field | `basic_plain_text`, `empty_answer_card` |
| 3 | `real-cloze-single-1` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Single cloze deletion ({{c1::...}}) | `cloze_single`, `html_entities` |
| 4 | `real-cloze-same-ordinal-multi` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Multiple blanks with same ordinal (c1 × 2+) | `cloze_same_ordinal_multiple`, `cloze_with_html_formatting` |
| 5 | `real-cloze-multi-ord-1` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Multi-ordinal cloze (Card 1: c1 active, c2 revealed) | `cloze_multi_ordinal_c1_c2`, `cloze_with_html_formatting` |
| 6 | `real-cloze-multi-ord-2` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Multi-ordinal cloze (Card 2: c1 revealed, c2 active) | `cloze_multi_ordinal_c1_c2`, `cloze_with_html_formatting` |
| 7 | `real-cloze-multi-ord-3` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Multi-ordinal cloze (Card 3: c3 active, c1 & c2 revealed) | `cloze_multi_ordinal_3plus` |
| 8 | `real-cloze-hint-1` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Cloze with hint ({{c1::mitochondria::mitochondria or cytoplasm}}) | `cloze_with_hint`, `html_entities`, `html_links_anchor` |
| 9 | `real-cloze-hint-2` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Cloze with hint + back extra image | `cloze_with_hint`, `image_png_jpg_webp` |
| 10 | `real-cloze-image-inside-hooke` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Cloze wrapping `<img>` + apostrophe filename (Hooke's law) | `cloze_with_image_inside`, `image_apostrophe_or_spaces`, `image_multiple_per_card`, `html_entities` |
| 11 | `real-cloze-image-inside-capacitor` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Cloze wrapping `<img>` + front/back images (capacitor energy) | `cloze_with_image_inside`, `image_on_front_and_back`, `image_png_jpg_webp`, `html_links_anchor` |
| 12 | `real-cloze-sup-apostrophe` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Cloze with `<sup>` + apostrophe image (Avogadro's number) | `cloze_with_html_formatting`, `html_sub_sup`, `image_apostrophe_or_spaces`, `html_links_anchor` |
| 13 | `real-cloze-wrapped-kard-flynn` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Wrapped Cloze-8d4a6 (`<div id='kard'>`) + SVG chart (Flynn effect) | `cloze_wrapped_template_kard`, `image_svg_diagram`, `tags_field`, `html_entities` |
| 14 | `real-cloze-wrapped-kard-role` | Cloze | Real (`Captain Hook Anki Deck.apkg`) | legacy | Wrapped Cloze-8d4a6 (`<div id='kard'>`) text-only (Role Strain) | `cloze_wrapped_template_kard`, `tags_field`, `html_entities` |
| 15 | `real-io-enhanced-header` | Image Occlusion | Real (`Captain Hook Anki Deck.apkg`) | addon:io-enhanced | Image Occlusion Enhanced with Header & narrow-space PNG (NMR Spec) | `io_enhanced_addon`, `image_svg_mask`, `image_apostrophe_or_spaces`, `conditional_truthy` |
| 16 | `real-io-enhanced-no-header` | Image Occlusion | Real (`Captain Hook Anki Deck.apkg`) | addon:io-enhanced | Image Occlusion Enhanced without Header (SN1/SN2/E1/E2) | `io_enhanced_addon`, `image_svg_mask`, `image_apostrophe_or_spaces`, `conditional_truthy` |
| 17 | `real-image-adobe-svg-1` | Images & Media | Real (`Captain Hook Anki Deck.apkg`) | legacy | Adobe Illustrator SVG (>512-byte DOCTYPE prolog) — Chromatography | `image_svg_diagram`, `image_svg_long_doctype` |
| 18 | `real-image-svg-hund` | Images & Media | Real (`Captain Hook Anki Deck.apkg`) | legacy | Standard SVG diagram — Hund's Rule | `image_svg_diagram`, `html_entities` |
| 19 | `real-image-gif` | Images & Media | Real (`Captain Hook Anki Deck.apkg`) | legacy | Animated/Static GIF image in card | `image_gif`, `basic_plain_text` |
| 20 | `real-image-front-and-back` | Images & Media | Real (`Captain Hook Anki Deck.apkg`) | legacy | Images on both Front and Back (multi-image) | `image_on_front_and_back`, `image_multiple_per_card`, `image_png_jpg_webp` |
| 21 | `real-image-external-url` | Images & Media | Real (`Captain Hook Anki Deck.apkg`) | legacy | External https:// image URL (EurekAlert) | `image_external_http`, `cloze_multi_ordinal_c1_c2` |
| 22 | `real-formatting-lists` | Formatting & Colors | Real (`Captain Hook Anki Deck.apkg`) | legacy | HTML bulleted/numbered lists (`<ul>`/`<ol>`) | `html_lists_ul_ol`, `html_inline_colors_font_span` |
| 23 | `real-formatting-colors-darkmode` | Formatting & Colors | Real (`Captain Hook Anki Deck.apkg`) | legacy | Inline colors & highlights (`<font color>` / dark-mode contrast test) | `html_inline_colors_font_span`, `html_sub_sup`, `html_entities` |
| 24 | `real-unicode-greek-chem` | Formatting & Colors | Real (`Captain Hook Anki Deck.apkg`) | legacy | Unicode Greek symbols, arrows, and sub/sup chemistry | `unicode_greek_arrows_chem`, `html_sub_sup`, `html_entities` |
| 25 | `real-complex-combo-1` | Complex Combos | Real (`Captain Hook Anki Deck.apkg`) | legacy | Real combo: Cloze + inline colors + image + external link | `complex_combo`, `cloze_single`, `html_inline_colors_font_span`, `image_png_jpg_webp`, `html_links_anchor` |
| 26 | `synth-io-native-rect-ord0` | Image Occlusion | Synthetic | 23.10+ | [SYNTHETIC] Native Anki 23.10+ IO (Hide All, Guess One — Card 1) | `io_native_anki23`, `io_rect`, `io_hide_all_guess_one` |
| 27 | `synth-io-native-rect-ord1` | Image Occlusion | Synthetic | 23.10+ | [SYNTHETIC] Native Anki 23.10+ IO (Hide All, Guess One — Card 2) | `io_native_anki23`, `io_rect`, `io_hide_all_guess_one`, `multi_ordinal` |
| 28 | `synth-io-native-ellipse-rot` | Image Occlusion | Synthetic | 23.10+ | [SYNTHETIC] Native Anki 23.10+ IO (Ellipse + Rotation, Hide One) | `io_native_anki23`, `io_ellipse`, `io_rotation`, `io_hide_one_guess_one` |
| 29 | `synth-cloze-nested-ord0` | Cloze | Synthetic | 2.1.56+ | [SYNTHETIC] Nested Cloze deletions (Anki 2.1.56+ — Card 1 outer) | `cloze_nested`, `cloze_with_hint` |
| 30 | `synth-cloze-nested-ord1` | Cloze | Synthetic | 2.1.56+ | [SYNTHETIC] Nested Cloze deletions (Anki 2.1.56+ — Card 2 inner) | `cloze_nested`, `cloze_with_hint` |
| 31 | `synth-cloze-only-filter` | Cloze | Synthetic | 2.1.60+ | [SYNTHETIC] `{{cloze-only:Text}}` template filter | `cloze_only_filter` |
| 32 | `synth-audio-front-and-back` | Images & Media | Synthetic | legacy | [SYNTHETIC] Short Audio (<= 5s) `[sound:...]` on Front & Back across `<hr id=answer>` | `audio_sound_tag`, `audio_short_compact_player`, `frontside_hr_answer` |
| 33 | `synth-audio-long-capsule` | Images & Media | Synthetic | legacy | [SYNTHETIC] Long Audio (> 5s, 8.0s) expanded capsule player with seek & speed | `audio_sound_tag`, `audio_long_capsule_player` |
| 34 | `synth-audio-html-tag` | Images & Media | Synthetic | legacy | [SYNTHETIC] Raw HTML `<audio controls>` + SVG diagram | `audio_html_tag`, `image_svg_diagram` |
| 35 | `synth-mathjax-inline-block` | MathJax & LaTeX | Synthetic | 2.1+ | [SYNTHETIC] MathJax inline `\(...\)` and display `\[...\]` | `mathjax_inline_paren`, `mathjax_block_bracket` |
| 36 | `synth-mathjax-mhchem` | MathJax & LaTeX | Synthetic | 2.1+ | [SYNTHETIC] MathJax mhchem chemistry `\(\ce{...}\)` | `mathjax_mhchem` |
| 37 | `synth-mathjax-inside-cloze` | MathJax & LaTeX | Synthetic | 2.1+ | [SYNTHETIC] MathJax inside a Cloze deletion (trailing space before `}}`) | `mathjax_inline_paren`, `cloze_single`, `cloze_with_hint` |
| 38 | `synth-latex-legacy` | MathJax & LaTeX | Synthetic | legacy | [SYNTHETIC] Legacy Anki `[$]`, `[$$]`, and `[latex]` tags | `latex_legacy_tags` |
| 39 | `synth-hint-and-nested-cond-truthy` | Templates & Filters | Synthetic | legacy | [SYNTHETIC] `{{hint:Hint}}` + nested AND conditionals `{{#Extra}}{{#Note}}` | `hint_field`, `conditional_truthy`, `conditional_nested_and` |
| 40 | `synth-cond-negated-empty` | Templates & Filters | Synthetic | legacy | [SYNTHETIC] Negated conditional `{{^Extra}}` when field is empty | `conditional_negated` |
| 41 | `synth-type-in-answer` | Templates & Filters | Synthetic | legacy | [SYNTHETIC] Type-in-the-answer (`{{type:Back}}`) | `type_in_answer` |
| 42 | `synth-furigana-ruby` | Templates & Filters | Synthetic | legacy | [SYNTHETIC] Furigana / Kana / Kanji filters + raw `<ruby>` | `furigana_ruby_brackets`, `furigana_filters` |
| 43 | `synth-special-fields-filters` | Templates & Filters | Synthetic | 2.1+ | [SYNTHETIC] `{{Deck}}`, `{{Subdeck}}`, `{{Type}}`, `{{Tags}}`, `{{text:}}`, `{{edit:}}`, `{{tts}}` | `special_fields_deck_subdeck`, `filter_text`, `filter_edit`, `filter_tts` |
| 44 | `synth-html-table` | Formatting & Colors | Synthetic | legacy | [SYNTHETIC] Multi-column HTML `<table>` comparison | `html_table` |
| 45 | `synth-html-code-blockquote` | Formatting & Colors | Synthetic | legacy | [SYNTHETIC] `<pre><code>` block + `<blockquote>` + `<h1>`/`<h3>` headings | `html_code_pre`, `html_blockquote`, `html_headings` |
| 46 | `synth-custom-nightmode-css` | Formatting & Colors | Synthetic | legacy | [SYNTHETIC] Custom template CSS with `.nightMode` dark-mode overrides | `custom_nightmode_css`, `html_headings` |
| 47 | `synth-rtl-arabic-hebrew` | Formatting & Colors | Synthetic | legacy | [SYNTHETIC] RTL Arabic & Hebrew mixed with English + Cloze | `rtl_arabic_hebrew`, `cloze_single` |
| 48 | `synth-security-xss` | Security & Edge Cases | Synthetic | legacy | [SYNTHETIC] XSS sanitization (`<script>`, `onerror`, `javascript:` href, `<iframe>`) | `security_xss_sanitization` |
| 49 | `synth-kitchen-sink-combo` | Complex Combos | Synthetic | 2.1.56+ | [SYNTHETIC] Kitchen-sink: Multi-cloze + Hint + MathJax + Colors + Table + Image + Audio | `complex_combo`, `cloze_multi_ordinal_c1_c2`, `cloze_with_hint`, `mathjax_inline_paren`, `html_inline_colors_font_span`, `html_table`, `image_svg_diagram`, `audio_sound_tag` |

---

## Replacing Synthetic Cards with Real `.apkg` Cards in the Future
1. Look for any card tagged `SYNTHETIC · REPLACE LATER` in `report/index.html` or `corpus.json` (`"replaceWithRealWhenAvailable": true`).
2. Add the new `.apkg` path + card selector predicate in `scripts/mine_corpus.mts`, switching that card's `source` to `"real"`, `sourceDeck` to the new `.apkg` filename, and `replaceWithRealWhenAvailable: false`.
3. Re-run steps 0–4 above to regenerate `corpus.json`, rebuild `Mopiq-Anki-Rendering-Corpus.apkg`, re-capture all 3 platforms, and visually compare before/after.
