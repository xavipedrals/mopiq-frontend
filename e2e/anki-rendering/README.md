# Cross-Platform Anki Rendering Test Corpus (iOS · Android · Web)

This is Mopiq's **living, repeatable Anki HTML rendering benchmark** across:
- **Cloud Run** (`mopiq-audio-to-text/src/lib/ankiTemplate.ts` + `ankiPackage.ts`)
- **Web** (`anki-frontend/src/study/cardHtml.js`, real Chromium sandboxed `<iframe>`)
- **iOS** (`mopiq/AnkiTests/AnkiRenderingCorpusTests.swift`, real Simulator `WKWebView` + `HTMLGenerator` + `SearchHtmlGenerator`)
- **Android** (`Mopiq/app/src/androidTest/java/com/mopiq/app/AnkiRenderingCorpusUiTest.kt`, real Emulator `WebView` + `CardContent.document()` + `BrowseCard` previews)

Every card in `corpus.json` is explicitly marked with:
- `"source": "real"` (mined from a real `.apkg`, with `sourceDeck`, `sourceCardId`, `sourceModelId`)
- `"source": "synthetic"` (`"replaceWithRealWhenAvailable": true`, with `syntheticReason` and `ankiVersion` so we know exactly what to swap out when a real `.apkg` containing that feature arrives!)

---

## Feature Coverage Registry (Real vs. Synthetic)

| Category | Real (`.apkg`) | Synthetic (`replaceWithRealWhenAvailable: true`) |
| :--- | :--- | :--- |
| **Basic** | Plain Q/A + entities (`Captain Hook`), Empty-answer card (`Captain Hook`) | — |
| **Cloze** | Single `c1`, Same-ordinal multi `c1`, Multi-ordinal `c1`/`c2`/`c3`, Hints `::hint`, Cloze wrapping `<img>`, Cloze wrapping `<sup>`/HTML, Wrapped `Cloze-8d4a6` (`<div id="kard">`) | Nested Cloze (`2.1.56+`, outer `ord=0` & inner `ord=1`), `{{cloze-only:Text}}` (`2.1.60+`) |
| **Image Occlusion** | Image Occlusion Enhanced add-on (`1621535463523`, with header & without header) | Native Anki `23.10+` IO (`rect` `oi=1` `ord=0`/`ord=1`, `ellipse` + `rotation` `oi=0`) |
| **Images & Media** | PNG/JPG/WebP, GIF, standard SVG, Adobe Illustrator SVG (>512B `DOCTYPE`), apostrophe/space/narrow-space filenames, multi-image Front+Back, external `https://` URL | `[sound:...]` Front & Back across `<hr id=answer>`, raw `<audio controls>` |
| **MathJax & LaTeX** | *(none in Captain Hook)* | Inline `\(...\)` + display `\[...\]`, `mhchem` `\(\ce{...}\)`, MathJax inside Cloze, legacy `[$]`/`[$$]`/`[latex]` |
| **Templates & Filters** | `{{FrontSide}}`, `{{Tags}}`, `{{#Field}}` | `{{hint:}}`, nested AND `{{#A}}{{#B}}`, negated `{{^Field}}`, `{{type:Back}}`, `{{furigana:}}`/`{{kana:}}`/`{{kanji:}}` + `<ruby>`, `{{Deck}}`/`{{Subdeck}}`/`{{Type}}`/`{{text:}}`/`{{edit:}}`/`{{tts}}` |
| **Formatting & Colors** | `<ul>`/`<ol>`, `<sub>`/`<sup>`, `<font color>` / inline styles, `<a href>`, `&nbsp;`/`&gt;`/`&amp;`, Greek/chem Unicode | Multi-column `<table>`, `<pre><code>` + `<blockquote>` + `<h3>`, custom `.nightMode` template CSS, RTL Arabic/Hebrew + Cloze |
| **Security & Edge Cases** | *(none)* | XSS sanitization (`<script>`, `onerror=`, `javascript:` href, `<iframe>`) |
| **Complex Combos** | Cloze + colors + image + link (`Captain Hook`) | Kitchen-sink combo (multi-cloze + hint + MathJax + colors + table + SVG + audio) |

---

## How to Re-Run Everything (Web + iOS Simulator + Android Emulator + Gallery)

### 0. (Optional) Re-mine `corpus.json` & `media/` after adding a new `.apkg`
```bash
/Users/xavierpedralscamprubi/iosProjects/anki-server/mopiq-audio-to-text/node_modules/.bin/tsx \
  /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/scripts/mine_corpus.mts
```

### 1. Run Web (Chromium sandboxed `<iframe>`, ~16s)
```bash
cd /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend
npm run test:anki-rendering:web
```

### 2. Run iOS (real Simulator `WKWebView`)
```bash
cd /Users/xavierpedralscamprubi/iosProjects/mopiq
TEST_RUNNER_RUN_ANKI_RENDERING_CORPUS=1 xcodebuild \
  -workspace Anki.xcworkspace \
  -scheme Anki \
  -destination 'platform=iOS Simulator,name=iPhone 18 Pro' \
  -only-testing:AnkiTests/AnkiRenderingCorpusTests/testRenderAnkiCorpusInSimulatorWebView \
  test
```

### 3. Run Android (real Emulator `WebView`)
```bash
cd /Users/xavierpedralscamprubi/AndroidStudioProjects/Mopiq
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

### 4. Build & Open the 3-Column Big-Scroll Gallery
```bash
/Users/xavierpedralscamprubi/iosProjects/anki-server/mopiq-audio-to-text/node_modules/.bin/tsx \
  /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/scripts/build_gallery.mts

open /Users/xavierpedralscamprubi/iosProjects/anki-server/anki-frontend/e2e/anki-rendering/report/index.html
```

---

## Replacing Synthetic Cards with Real `.apkg` Cards in the Future
1. Look for any card tagged `SYNTHETIC · REPLACE LATER` in `report/index.html` or `corpus.json` (`"replaceWithRealWhenAvailable": true`).
2. Add the new `.apkg` path + card selector predicate in `scripts/mine_corpus.mts`, switching that card's `source` to `"real"`, `sourceDeck` to the new `.apkg` filename, and `replaceWithRealWhenAvailable: false`.
3. Re-run steps 0–4 above to regenerate `corpus.json`, re-capture all 3 platforms, and visually compare before/after!
