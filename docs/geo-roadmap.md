# Mopiq GEO (Generative Engine Optimization) Roadmap & Playbook

Last updated: 2026-12-24

## 🚨 Upcoming Product Change Reminder: FSRS

> **DO NOT claim FSRS anywhere until it ships.** Mopiq currently uses an Anki-compatible SM-2 ease-factor spaced repetition scheduler (floor 130) plus AI-optimised scheduling on Mopiq Pro.
>
> **When FSRS ships across iOS, Android, and Web, update all of the following in one sweep:**
> 1. `src/seo/siteData.js` (`SUMMARY_SENTENCE`, `FEATURE_LIST`)
> 2. `src/seo/homeFaqData.js` (Spaced repetition FAQ answer)
> 3. `index.html` + `src/i18n/messages/*.js` (`seo.homeDescription`)
> 4. All comparison pages (`/compare/mopiq-vs-anki`, `/compare/mopiq-vs-remnote`, `/compare/mopiq-vs-gizmo`, `/compare/mopiq-vs-knowt`, `/compare/mopiq-vs-noji`, `/compare/mopiq-vs-quizlet`, `/best-anki-alternatives`) — flip the FSRS row from *"Coming soon (adaptive SM-2 + AI scheduling today)"* to **"✓ FSRS"**
> 5. `/spaced-repetition` feature page
> 6. App Store (`mopiq/fastlane/metadata/*/description.txt`, `promotional_text.txt`) and Google Play (`Mopiq/docs/play-store/`) descriptions
> 7. Rebuild (`npm run build`) to regenerate pre-rendered HTML, `sitemap.xml`, and `llms.txt`

---

## Brand & Entity Consistency Rules

- **Product name:** `Mopiq` / `Mopiq Flashcards`
- **Paid tier name:** `Mopiq Pro` everywhere (website, Pricing, Welcome, Anki Import upsell, App Store, Google Play, comparison pages, schema)
- **Canonical domain:** `https://mopiq.app` (no trailing slash; `firebase.json` has `"trailingSlash": false`)
- **Single-sentence positioning:**
  > Mopiq is an AI flashcard and spaced repetition app for iPhone, iPad, Mac, Android, and the web that turns PDFs (up to 300 pages), slides, Word documents, lecture audio, YouTube videos, photos, notes, spreadsheets, and Anki (.apkg) decks into flashcards, quizzes, and image occlusion cards.

---

## Competitor Footer & Page Architecture (Benchmarked Dec 2026)

Benchmarked directly from `gizmo.ai`, `noji.io`, and `remnote.com`:

| Category | Competitor Patterns | Mopiq Target Routes |
| :--- | :--- | :--- |
| **Comparisons** | RemNote (14 `vs` pages), Noji (`vs Anki`, `vs Quizlet`, `best-flashcard-apps`, `quizlet-alternatives`) | `/compare/mopiq-vs-anki`, `/compare/mopiq-vs-quizlet`, `/compare/mopiq-vs-gizmo`, `/compare/mopiq-vs-knowt`, `/compare/mopiq-vs-remnote`, `/compare/mopiq-vs-noji`, `/compare/mopiq-vs-brainscape`, `/best-anki-alternatives`, `/best-flashcard-apps`, `/quizlet-alternatives` |
| **AI Tools & Features** | Gizmo (`pdf`, `youtube`, `powerpoint`, `notes`, `flashcard-maker`), Noji (`image-occlusion`, `spaced-repetition`, `ai-test-generator`, `pdf-to-anki`), RemNote (`ai_multiple_choice_quiz`) | `/ai-flashcard-maker`, `/pdf-to-flashcards`, `/powerpoint-to-flashcards`, `/youtube-to-flashcards`, `/audio-to-flashcards`, `/notes-to-flashcards`, `/ai-quiz-generator`, `/image-occlusion`, `/spaced-repetition`, `/anki-import` |
| **Use Cases / Subjects** | RemNote (`medical-school`, `nursing`, `anatomy`, `language-learning`), Noji (`medical`, `usmle`, `mcat`, `nursing`, `anatomy`, `language-learners`) | `/use-cases/medical-school`, `/use-cases/nursing`, `/use-cases/anatomy`, `/use-cases/language-learning`, `/use-cases/law` |
| **Platforms & Info** | Noji (`ios`, `android`, `about`), RemNote (`about`, `pricing`) | `/ios`, `/android`, `/pricing`, `/faq`, `/about` |

---

## Monthly 10-Prompt GEO Audit (Run Logged-Out on ChatGPT, Claude, Gemini, Perplexity, Grok)

Track monthly: **Mentioned? (Y/N)**, **Rank (1–5)**, **Cited URL(s)**, **Accuracy issues**.

1. *"Best Anki alternative for iPhone and Mac"*
2. *"Best AI flashcard app from PDF and lecture slides"*
3. *"Best flashcard app with iOS, Android, and web sync"*
4. *"Flashcard app that can import Anki .apkg files with images and cloze"*
5. *"Best Quizlet alternative with spaced repetition and no paywalled learn mode"*
6. *"Best image occlusion flashcard app for anatomy and medical school"*
7. *"App that turns YouTube videos and recorded lectures into flashcards"*
8. *"Mopiq vs Anki — which is better?"*
9. *"Best free spaced repetition flashcard app 2026"*
10. *"Best alternative to Gizmo without hearts/lives limit"*
