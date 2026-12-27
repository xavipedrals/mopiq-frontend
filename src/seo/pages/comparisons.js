/**
 * Comparison & roundup GEO pages (Option A — Bento Tactile).
 * Plain ESM JS so Vue components, src/seoPaths.js, src/seo.js, tests, and prerender.mjs
 * all share one source of truth with zero drift.
 *
 * TODO(FSRS): When FSRS review scheduling ships, update the Spaced Repetition row &
 * "When to pick X instead" bullets across these pages.
 */

export const COMPARISON_PAGES = [
  {
    path: '/compare/mopiq-vs-anki',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs Anki',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs Anki (2026): Which Flashcard App Is Better for You?',
    description:
      'Honest comparison of Mopiq and Anki: AI flashcards from PDFs/slides/audio/YouTube, .apkg import up to 500 MB, auto image occlusion, spaced repetition, platforms, and pricing.',
    h1Before: 'Mopiq vs Anki:',
    h1Highlight: 'which flashcard app',
    h1After: 'fits your workflow?',
    quickAnswer:
      'Choose Mopiq if you want AI flashcards from PDFs (up to 300 pages), slides, lecture audio, and YouTube, auto-detected image occlusion, AI quizzes, and free sync across iPhone, iPad, Mac, Android, and web—while keeping full .apkg Anki deck import. Choose Anki if you want free open-source desktop/Android software, FSRS scheduling today, and thousands of community add-ons.',
    competitorName: 'Anki',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'Anki (Desktop / Mobile)'],
    tableRows: [
      ['Platforms & Cloud Sync', 'iPhone, iPad, Mac, Android & Web (Free sync)', 'Desktop & Android Free · iOS $24.99 upfront'],
      ['AI Flashcards from PDF / Slides / Audio / YouTube', '✓ Built-in (300p PDF, PPT, Word, 4h audio, OCR)', '— Manual or third-party add-ons'],
      ['Anki (.apkg) Compatibility', '✓ Import up to 500 MB (images, cloze & IO)', '✓ Native format + export'],
      ['Image Occlusion', '✓ 1-tap auto-detected labels + manual editor', '✓ Built-in manual masks & add-ons'],
      ['AI Quizzes & Tutor', '✓ Multiple-choice quizzes + Ask AI on any card', '— Not built in'],
      ['Spaced Repetition', 'Adaptive SM-2 + AI-optimised scheduling (Pro)', 'SM-2 & FSRS built in'],
      ['Setup & Design', 'Modern native UI, ready in seconds', 'Power-user UI; steepest learning curve'],
      ['Pricing', 'Free forever (30 cards/day) · Optional Mopiq Pro', 'Free Desktop/Android · $24.99 one-time iOS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Zero friction',
        heading: 'Bring your existing Anki decks with you',
        body: 'Export any deck from Anki as an .apkg file (up to 500 MB) and import it on mobile or web. Mopiq preserves your images, cloze deletions, and image occlusion cards so you never start from scratch.',
      },
      {
        tone: 'sky',
        pill: 'Built-in AI',
        heading: 'Skip hours of manual card typing',
        body: 'Upload a 300-page PDF, PowerPoint deck, Word doc, textbook photo, YouTube lecture, or recorded audio—Mopiq turns your exact course material into basic, cloze, and quiz cards in seconds.',
      },
      {
        tone: 'mint',
        pill: '5 platforms',
        heading: 'No $24.99 iPhone paywall to get started',
        body: 'Start free across iPhone, iPad, Mac, Android, and browser with one synced account. Upgrade to Mopiq Pro only when you want unlimited daily reviews, unlimited AI quizzes, and 4-hour audio transcription.',
      },
    ],
    pickMopiq: [
      'You want flashcards and mock quizzes generated from your own PDFs, slides, audio, and YouTube videos.',
      'You study across iPhone, iPad, Mac, Android, and web and want instant modern sync without paying $24.99 upfront on iOS.',
      'You want 1-tap auto-detected image occlusion and Ask AI explanations built into every study session.',
      'You want to import existing Anki .apkg decks into a cleaner, faster interface.',
    ],
    pickCompetitor: [
      'You rely heavily on Anki desktop add-ons (like AnKing workflows, custom JavaScript card templates, or AnkiConnect).',
      'You want FSRS scheduling right now or need 100% offline-only local desktop storage with zero cloud account.',
      'You prefer paying a one-time $24.99 fee on iOS rather than a monthly or yearly Pro subscription.',
    ],
    steps: [
      { n: '1', title: 'Export .apkg from Anki', body: 'Open Anki, choose File → Export, and save your deck as an Anki Deck Package (.apkg) with media included.' },
      { n: '2', title: 'Import into Mopiq (up to 500 MB)', body: 'Upload your .apkg on iPhone, iPad, Mac, Android, or mopiq.app—images, cloze cards, and image occlusion come across intact.' },
      { n: '3', title: 'Study everywhere automatically', body: 'Review with spaced repetition, run AI quizzes, and keep your decks synced across all 5 platforms.' },
    ],
    faqs: [
      {
        q: 'Can I import my Anki (.apkg) decks into Mopiq?',
        a: 'Yes. Export your deck from Anki as an .apkg file (up to 500 MB) and import it into Mopiq on iOS, Android, or the web. Images, cloze cards, and image occlusion cards transfer across cleanly.',
      },
      {
        q: 'Does Mopiq use spaced repetition like Anki?',
        a: 'Yes. Mopiq uses active recall and adaptive spaced repetition with Again, Hard, Good, and Easy ratings so cards return right before you forget them, plus AI-optimised scheduling on Mopiq Pro.',
      },
      {
        q: 'Is Mopiq free on iPhone unlike AnkiMobile?',
        a: 'Yes. Mopiq is free to download and use on iPhone, iPad, Mac, Android, and web (up to 30 cards/day, 300-page PDFs, 60-min audio, and .apkg import). Mopiq Pro removes daily caps.',
      },
      {
        q: 'Who should stick with classic Anki?',
        a: 'If you depend on third-party desktop plugins, custom HTML/JS templates, FSRS today, or a one-time iOS purchase without AI generation, classic Anki remains a strong choice.',
      },
    ],
    relatedPaths: ['/anki-import', '/best-anki-alternatives', '/compare/mopiq-vs-noji', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Honest comparison of Mopiq vs Anki covering AI generation, .apkg import, pricing, and when to pick each.',
  },
  {
    path: '/compare/mopiq-vs-quizlet',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs Quizlet',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs Quizlet (2026): Spaced Repetition & AI Flashcards Compared',
    description:
      'Compare Mopiq vs Quizlet for spaced repetition, AI flashcards from PDFs/slides/YouTube/audio, image occlusion, Anki .apkg import, and pricing across 5 platforms.',
    h1Before: 'Mopiq vs Quizlet:',
    h1Highlight: 'built for real retention,',
    h1After: 'not just night-before cramming',
    quickAnswer:
      'Choose Mopiq if you want true adaptive spaced repetition, AI flashcards built from your own PDFs (up to 300 pages), slides, audio, and YouTube lectures, auto image occlusion, and Anki .apkg import across iPhone, iPad, Mac, Android, and web. Choose Quizlet if your #1 priority is searching millions of public student-made study sets.',
    competitorName: 'Quizlet',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'Quizlet (Free / Plus)'],
    tableRows: [
      ['Adaptive Spaced Repetition', '✓ Core engine (Again / Hard / Good / Easy)', '— Removed classic Long-Term Learning; limited Learn mode'],
      ['AI from PDF / Slides / Audio / YouTube', '✓ All 9 sources (300p PDF, 4h audio, OCR)', 'Partial (Magic Notes from text/docs; strict free caps)'],
      ['Image Occlusion', '✓ Auto-detected diagram masks', 'Basic manual diagram sets (Plus)'],
      ['Anki (.apkg) Import', '✓ Up to 500 MB with images & cloze', '— Not supported'],
      ['AI Quizzes & Ask AI Tutor', '✓ Mock exams + Ask AI on any card', 'Practice tests & Q-Chat (Plus)'],
      ['Public User-Made Sets', 'Premade decks in Apple app + link sharing', '✓ Largest public user library'],
      ['Free Plan Ads & Limits', 'Clean, ad-free · 30 cards/day + full 5-platform sync', 'Ad-supported · Learn & Test modes heavily paywalled'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'True SRS',
        heading: 'Remember for finals, not just tomorrow’s quiz',
        body: 'Quizlet is great for quick vocab matching, but Mopiq schedules every card with spaced repetition so tough material returns sooner and mastered cards fade out until right before you forget.',
      },
      {
        tone: 'lilac',
        pill: 'Your syllabus',
        heading: '100% built from your lectures and textbooks',
        body: 'Instead of guessing whether a random public Quizlet set matches your professor’s exam, upload your own PDF, PowerPoint, or lecture recording and study the exact facts you will be tested on.',
      },
      {
        tone: 'mint',
        pill: 'Ad-free',
        heading: 'Zero banner ads interrupting your study flow',
        body: 'Mopiq keeps both the Free plan and Mopiq Pro completely ad-free across iPhone, iPad, Mac, Android, and web.',
      },
    ],
    pickMopiq: [
      'You want true spaced repetition for high-stakes exams (medicine, nursing, law, STEM, languages).',
      'You want to turn your own PDFs, slides, lecture recordings, and YouTube videos into flashcards and quizzes.',
      'You need image occlusion for anatomy/diagrams or want to import Anki .apkg decks.',
      'You want a distraction-free, ad-free study interface on iOS, Mac, Android, and web.',
    ],
    pickCompetitor: [
      'You mostly want to search and study millions of pre-existing public sets made by other high school or college students.',
      'You love classroom games like Quizlet Live and Match with your classmates.',
    ],
    steps: [
      { n: '1', title: 'Export your Quizlet study set', body: 'Open your Quizlet set, click the ••• menu → Export, and copy the tab- or comma-separated text.' },
      { n: '2', title: 'Paste into Mopiq’s importer', body: 'Open Mopiq on web or mobile, paste your set into the spreadsheet importer, and create your deck in seconds.' },
      { n: '3', title: 'Review ad-free with spaced repetition', body: 'Study with adaptive spaced repetition and AI practice quizzes across iPhone, iPad, Mac, Android, and web.' },
    ],
    faqs: [
      {
        q: 'Why switch from Quizlet to Mopiq?',
        a: 'Students switch to Mopiq for ad-free spaced repetition, stronger AI generation from long PDFs/slides/audio/YouTube, auto image occlusion, and .apkg compatibility without hitting paywalls on basic study modes.',
      },
      {
        q: 'Does Mopiq have practice tests like Quizlet Test mode?',
        a: 'Yes. Mopiq includes an AI Quiz Generator that builds multiple-choice quizzes and mock exams directly from your decks, with explanations for every answer.',
      },
      {
        q: 'Can I import my existing flashcards into Mopiq?',
        a: 'Yes. Export your Quizlet sets as tab- or comma-separated text and paste/import them via Mopiq’s spreadsheet importer, or import .apkg files from Anki.',
      },
    ],
    relatedPaths: ['/quizlet-alternatives', '/compare/mopiq-vs-knowt', '/compare/mopiq-vs-gizmo', '/spaced-repetition'],
    llmsSummary: 'Comparison of Mopiq vs Quizlet focusing on spaced repetition, ad-free studying, AI sources, and pricing.',
  },
  {
    path: '/compare/mopiq-vs-gizmo',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs Gizmo',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs Gizmo (2026): Calm Focus vs Gamified Hearts',
    description:
      'Compare Mopiq and Gizmo AI: no hearts/lives penalties, Anki .apkg import, auto image occlusion, 300-page PDFs, 4-hour lecture audio, and 5-platform sync.',
    h1Before: 'Mopiq vs Gizmo:',
    h1Highlight: 'serious active recall',
    h1After: 'with zero heart-system lockouts',
    quickAnswer:
      'Choose Mopiq if you want calm, uninterrupted spaced repetition with no “hearts/lives” penalty when you miss a question, plus Anki .apkg import up to 500 MB, auto-detected image occlusion, 300-page PDFs, and native Mac/iPad/iPhone/Android/web apps. Choose Gizmo if you want Duolingo-style XP, hearts, and multiplayer leagues.',
    competitorName: 'Gizmo',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'Gizmo AI'],
    tableRows: [
      ['Wrong-Answer Penalties', '✓ None — missed cards simply come back sooner', 'Free plan uses Hearts (lives) that deplete on mistakes'],
      ['Anki (.apkg) Import', '✓ Up to 500 MB (images, cloze & image occlusion)', '— Not focused on full .apkg deck migration'],
      ['Auto Image Occlusion', '✓ 1-tap auto-detected masks for diagrams/anatomy', 'Basic image cards'],
      ['AI Sources', 'PDF (300p), PPT, Word, Audio (4h), YouTube, OCR, Notes', 'PDF, PPT, YouTube, Notes'],
      ['Card Types', 'Basic, Cloze, Reversed, Image Occlusion + Quizzes', 'Fill-in-blank, MCQ, Memorise loop'],
      ['Native Platforms', 'iPhone, iPad, Mac, Android & Web', 'iOS, Android & Web'],
      ['Gamification Style', 'Daily goals, study timer & streak freezes', 'XP, Hearts, coins & social leagues'],
    ],
    highlights: [
      {
        tone: 'mint',
        pill: 'No penalties',
        heading: 'Mistakes are how you learn—never lose a “life”',
        body: 'Missing a tough pharmacology or anatomy card shouldn’t lock you out of studying. In Mopiq, rating a card Again brings it back right away until it clicks.',
      },
      {
        tone: 'sky',
        pill: 'Deep subjects',
        heading: 'Built for dense exams, diagrams, and long lectures',
        body: 'Upload 300-page PDFs, transcribe up to 4 hours of lecture audio on Pro, mask anatomy diagrams with auto image occlusion, and bring in 500 MB Anki decks.',
      },
      {
        tone: 'lilac',
        pill: 'Native Mac + iPad',
        heading: 'Native Apple, Android, and web experience',
        body: 'Study on Mac during lectures, review on iPhone or Android on the commute, and edit decks in any browser—all synced automatically.',
      },
    ],
    pickMopiq: [
      'You find heart/life systems frustrating during exam prep and want mistakes to trigger smart review instead of lockouts.',
      'You need Anki .apkg import, auto image occlusion, or long lecture audio transcription (up to 4 hours on Pro).',
      'You want native iPhone, iPad, Mac, Android, and web apps with a calm, focused study timer.',
    ],
    pickCompetitor: [
      'You thrive on Duolingo-style gamification (XP, leagues, coins, and Gizmo Live multiplayer quizzes with friends).',
      'You prefer short, fill-in-the-blank micro-drills over classic Anki-style flashcard grading.',
    ],
    faqs: [
      {
        q: 'Does Mopiq lock you out with hearts when you get answers wrong?',
        a: 'No. Mopiq never uses hearts or lives. If you miss a card, you rate it Again and Mopiq schedules it sooner so you actually master it.',
      },
      {
        q: 'Can Mopiq turn PDFs, PowerPoints, and YouTube into flashcards like Gizmo?',
        a: 'Yes—plus Word docs, textbook photos (OCR), lecture audio (up to 60 min Free / 4 hr Pro), spreadsheets, and Anki .apkg files.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-knowt', '/compare/mopiq-vs-anki', '/pdf-to-flashcards', '/best-flashcard-apps'],
    llmsSummary: 'Comparison of Mopiq vs Gizmo highlighting Mopiq’s no-hearts study loop, .apkg import, and auto image occlusion.',
  },
  {
    path: '/compare/mopiq-vs-knowt',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs Knowt',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs Knowt (2026): Which AI Flashcard App Fits You Better?',
    description:
      'Compare Mopiq vs Knowt on native Apple/Android apps, spaced repetition, auto image occlusion, Anki .apkg import, AI deck creation, and pricing.',
    h1Before: 'Mopiq vs Knowt:',
    h1Highlight: 'native spaced repetition',
    h1After: 'vs free Quizlet-style learn mode',
    quickAnswer:
      'Choose Mopiq if you want native apps across iPhone, iPad, Mac, Android, and web, true Anki-compatible spaced repetition, .apkg import up to 500 MB, auto-detected image occlusion, and an ad-free UI built for heavy exam prep. Choose Knowt if you want a free Quizlet Learn clone with a large library of AP and high-school study guides.',
    competitorName: 'Knowt',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'Knowt (Free / Plus / Ultra)'],
    tableRows: [
      ['Core Study Engine', 'Anki-style spaced repetition (Again/Hard/Good/Easy)', 'Quizlet-style Learn, Spaced Repetition & Match'],
      ['Anki (.apkg) Import', '✓ Up to 500 MB (images, cloze & image occlusion)', 'Basic / limited compared to Quizlet import'],
      ['Auto Image Occlusion', '✓ 1-tap auto-detected masks', '— Not a core diagram-masking tool'],
      ['AI Sources', 'PDF (300p), Slides, Word, Audio (4h), YouTube, OCR', 'Notes, PDFs, Lectures, YouTube (credit/tier limits)'],
      ['Native Mac App', '✓ Native iPhone, iPad, Mac, Android & Web', 'Web, iOS & Android'],
      ['Ad-Free Experience', '✓ Ad-free on Free & Mopiq Pro', 'Ads on Free tier'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Built for depth',
        heading: 'Auto image occlusion + full Anki .apkg import',
        body: 'For university, medical, nursing, and anatomy exams, Mopiq goes beyond term-definition lists with cloze deletions, auto-masked diagrams, and 500 MB .apkg imports.',
      },
      {
        tone: 'mint',
        pill: 'Clean & fast',
        heading: 'Zero ads and native speed on every device',
        body: 'No pop-up banners or sluggish web wrappers—Mopiq runs natively on iPhone, iPad, Mac, and Android and syncs smoothly with mopiq.app.',
      },
      {
        tone: 'lilac',
        pill: 'All-in-one',
        heading: 'Flashcards, AI quizzes, timer & Ask AI together',
        body: 'Generate cards from your own PDF or recorded lecture, test yourself with AI mock exams, and ask AI to explain any tricky card on the spot.',
      },
    ],
    pickMopiq: [
      'You want an ad-free, native experience across iPhone, iPad, Mac, Android, and web.',
      'You study visual or dense subjects (medicine, anatomy, nursing, law, languages) needing image occlusion, cloze cards, and .apkg import.',
      'You want transparent, calm spaced repetition rather than Quizlet-style cramming.',
    ],
    pickCompetitor: [
      'Your main goal is importing existing Quizlet sets directly and using free Quizlet-style Learn mode.',
      'You are studying for AP exams and want Knowt’s public AP study guides and community sets.',
    ],
    faqs: [
      {
        q: 'Is Mopiq ad-free on the free plan?',
        a: 'Yes. Mopiq has zero ads on both the Free plan and Mopiq Pro across every platform.',
      },
      {
        q: 'How does Mopiq compare to Knowt for medical or university exams?',
        a: 'Mopiq is better suited to heavy university and medical study thanks to auto-detected image occlusion, 500 MB Anki .apkg import, 300-page PDF generation, and 4-hour lecture audio transcription on Pro.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-gizmo', '/quizlet-alternatives', '/image-occlusion'],
    llmsSummary: 'Comparison of Mopiq vs Knowt covering ad-free UX, native apps, .apkg import, image occlusion, and AP/Quizlet workflows.',
  },
  {
    path: '/compare/mopiq-vs-remnote',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs RemNote',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs RemNote (2026): Cards-First Speed vs Outliner Notes',
    description:
      'Compare Mopiq and RemNote: fast AI flashcards from PDFs/slides/audio/YouTube vs block-based outliner note-taking, pricing, mobile UX, and spaced repetition.',
    h1Before: 'Mopiq vs RemNote:',
    h1Highlight: 'effortless flashcards',
    h1After: 'vs all-in-one outliner notes',
    quickAnswer:
      'Choose Mopiq if you want a fast, focused flashcard app that turns your existing PDFs, slides, audio, YouTube videos, and Anki .apkg decks into cards and quizzes in seconds with zero note-taking syntax to learn. Choose RemNote if you want a full Notion/Obsidian-style outliner where flashcards live inside nested hierarchical notes with FSRS today.',
    competitorName: 'RemNote',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'RemNote (Free / Pro / AI)'],
    tableRows: [
      ['Primary Workflow', 'Cards-first: upload material → study in seconds', 'Notes-first: write structured outlines → inline cards'],
      ['Learning Curve', 'Minutes — intuitive on phone, tablet & desktop', 'Steeper — portals, descriptors, slash commands'],
      ['AI from PDF / Slides / Audio / YouTube', '✓ Included (300p PDF, 4h audio on Pro)', '✓ Available (requires AI tier / credits)'],
      ['Mobile Experience', 'Native iOS, iPadOS, macOS & Android apps', 'Feature-rich, denser on small phone screens'],
      ['Anki (.apkg) Import', '✓ Up to 500 MB with media, cloze & IO', '✓ Supported'],
      ['Note-Taking & PDF Annotation', 'Focused on flashcards, quizzes & Ask AI', '✓ Full bidirectional outliner & PDF highlighter'],
      ['Spaced Repetition', 'Adaptive SM-2 + AI scheduling (Pro)', 'SM-2 & FSRS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Zero syntax',
        heading: 'Start studying in 30 seconds—no outliner setup',
        body: 'You don’t need to move your entire note system or memorize :: and -> syntax. Keep taking notes wherever you like (Notion, Goodnotes, Word, slides) and drop them into Mopiq when it’s time to memorize.',
      },
      {
        tone: 'sky',
        pill: 'Mobile-native',
        heading: 'Designed to feel effortless on iPhone, iPad & Android',
        body: 'Reviewing 50 cards on the bus or train feels snappy and uncluttered in Mopiq’s native mobile apps, with synced progress on Mac and web.',
      },
      {
        tone: 'mint',
        pill: 'Simple pricing',
        heading: 'One straightforward Pro plan—no confusing AI credit tiers',
        body: 'Mopiq keeps pricing simple: a generous Free plan and one Mopiq Pro plan (monthly or yearly) instead of stacking Pro + separate AI add-on bundles.',
      },
    ],
    pickMopiq: [
      'You already take notes in Word, Notion, Goodnotes, or lecture slides and want the fastest path from source files to flashcards and quizzes.',
      'You prioritize a clean, native mobile study experience on iPhone, iPad, Mac, and Android without learning complex outliner syntax.',
      'You want straightforward pricing without separate Pro vs. AI credit tiers.',
    ],
    pickCompetitor: [
      'You want one workspace that combines full Obsidian/Notion-style bidirectional note-taking, PDF annotation, and inline flashcards.',
      'You need FSRS scheduling today and love organizing knowledge into deep nested hierarchies and portals.',
    ],
    faqs: [
      {
        q: 'Can I use Mopiq alongside Notion, Obsidian, or Goodnotes?',
        a: 'Yes! Export notes as PDF, Word, or copy-paste text (or snap photos of handwritten Goodnotes pages) and Mopiq turns them into spaced repetition cards and quizzes automatically.',
      },
      {
        q: 'Is Mopiq easier to learn than RemNote?',
        a: 'Yes. Mopiq is purpose-built for flashcards, quizzes, and spaced repetition—there is no outliner syntax, portal hierarchy, or database setup required.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/use-cases/medical-school', '/pdf-to-flashcards', '/best-anki-alternatives'],
    llmsSummary: 'Comparison of Mopiq vs RemNote contrasting Mopiq’s fast cards-first workflow with RemNote’s outliner notes.',
  },
  {
    path: '/compare/mopiq-vs-noji',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs Noji',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs Noji (formerly AnkiPro): 2026 Comparison',
    description:
      'Compare Mopiq vs Noji (ex-AnkiPro) on AI flashcards from PDFs/slides/audio/YouTube, auto image occlusion, .apkg import, Ask AI tutor, quizzes, and 5-platform sync.',
    h1Before: 'Mopiq vs Noji:',
    h1Highlight: 'two modern Anki alternatives,',
    h1After: 'compared honestly',
    quickAnswer:
      'Choose Mopiq if you want deeper AI creation from 9 sources (including 300-page PDFs, PowerPoint, Word, and 4-hour lecture audio), built-in AI mock quizzes, Ask AI card explanations, auto-detected image occlusion, and native Mac + iPhone + iPad + Android + web apps. Choose Noji if you primarily want to browse its 50,000+ community shared decks.',
    competitorName: 'Noji',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'Noji (formerly AnkiPro)'],
    tableRows: [
      ['AI Deck Sources', 'PDF (300p), Slides, Word, Audio (4h), YouTube, OCR, Notes, CSV', 'Notes, PDFs, Photos, YouTube'],
      ['AI Mock Quizzes & Ask AI Tutor', '✓ Built-in quizzes + Ask AI chat on any card', 'Focused primarily on card flipping'],
      ['Anki (.apkg) Import', '✓ Up to 500 MB (images, cloze & image occlusion)', '✓ Supported'],
      ['Auto Image Occlusion', '✓ 1-tap auto-detected labels + manual editor', '✓ Manual image occlusion'],
      ['Platforms', 'Native iPhone, iPad, Mac, Android & Web', 'iOS, Android & Web'],
      ['Community Deck Catalog', 'Curated premade decks (Apple app) + link sharing', '✓ Large 50,000+ community deck catalog'],
      ['Duplicate Card Detection', '✓ Exact & semantic duplicate finder (Pro)', '— Basic manual management'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'More AI tools',
        heading: 'Quizzes, Ask AI, and 4-hour lecture audio included',
        body: 'Mopiq doesn’t stop at generating flashcards—it lets you quiz yourself with multiple-choice mock exams, ask an AI tutor to explain any card like you’re 5, and transcribe long lectures.',
      },
      {
        tone: 'sky',
        pill: 'Smart IO',
        heading: '1-tap auto-detected Image Occlusion',
        body: 'Drop an anatomy diagram or map into Mopiq and let on-device text detection create label masks automatically instead of drawing 20 boxes by hand.',
      },
      {
        tone: 'mint',
        pill: 'Native Mac',
        heading: 'First-class Mac, iPad, iPhone, Android & web sync',
        body: 'Every deck, folder, streak, and review stays synced across all five platforms under one Mopiq account.',
      },
    ],
    pickMopiq: [
      'You want to turn your own lectures (PDFs up to 300 pages, slides, Word docs, 4-hour audio, YouTube) into both flashcards and AI quizzes.',
      'You want Ask AI explanations directly inside your study session and 1-tap auto image occlusion.',
      'You study on Mac as well as iPhone, iPad, Android, and web.',
    ],
    pickCompetitor: [
      'You mainly want to browse and download from a very large public community library of pre-existing decks.',
      'You already have a long review history stored in Noji (AnkiPro) and don’t need AI quizzes or lecture audio.',
    ],
    faqs: [
      {
        q: 'Can I move my Anki decks to Mopiq as easily as Noji?',
        a: 'Yes. Mopiq imports standard .apkg packages up to 500 MB—including images, cloze cards, image occlusion, and multi-deck packages.',
      },
      {
        q: 'Does Mopiq have a Mac app?',
        a: 'Yes. Mopiq works across iPhone, iPad, Mac, Android, and web browsers with automatic cloud sync.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/audio-to-flashcards'],
    llmsSummary: 'Comparison of Mopiq vs Noji (ex-AnkiPro) covering AI sources, quizzes, Ask AI, auto image occlusion, and community decks.',
  },
  {
    path: '/compare/mopiq-vs-brainscape',
    kind: 'comparison',
    categoryLabel: 'Compare',
    breadcrumbName: 'Mopiq vs Brainscape',
    pill: '⚖️ Comparison · Updated 2026',
    title: 'Mopiq vs Brainscape (2026): AI Flashcards & Spaced Repetition',
    description:
      'Compare Mopiq vs Brainscape for AI flashcards from PDFs/slides/audio/YouTube, Anki .apkg import, image occlusion, spaced repetition, and student-friendly pricing.',
    h1Before: 'Mopiq vs Brainscape:',
    h1Highlight: 'AI from your materials',
    h1After: 'vs expert-certified decks',
    quickAnswer:
      'Choose Mopiq if you want to build flashcards and AI quizzes from your own PDFs (up to 300 pages), slides, audio, and YouTube videos, import Anki .apkg decks, and use auto image occlusion on a generous free plan. Choose Brainscape if you want its curated library of certified exam decks (MCAT, Bar, Wine/WSET) with 1–5 confidence ratings.',
    competitorName: 'Brainscape',
    tableColumns: ['Feature', 'Mopiq (Free / Pro)', 'Brainscape (Free / Pro)'],
    tableRows: [
      ['AI from PDF / Slides / Audio / YouTube', '✓ All 9 sources built in', 'Basic AI card helper on paid tier'],
      ['Anki (.apkg) Import', '✓ Up to 500 MB (media, cloze & IO)', '— CSV/manual import only'],
      ['Image Occlusion', '✓ Auto-detected masks + editor', '— Not supported'],
      ['Card Types & Quizzes', 'Basic, Cloze, Reversed, Image Occlusion, AI Quizzes', 'Front/Back flashcards'],
      ['Rating Scale', 'Anki-style 4-button (Again, Hard, Good, Easy)', '1–5 Confidence-Based Repetition'],
      ['Certified Marketplace Decks', 'Premade decks in Apple app', '✓ Large certified exam deck library'],
      ['Platforms', 'iPhone, iPad, Mac, Android & Web', 'iOS, Android & Web'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Your exams',
        heading: 'Built around your exact syllabus and lectures',
        body: 'Most university exams test your professor’s slides and readings—not generic study guides. Upload them to Mopiq and get flashcards and quizzes in seconds.',
      },
      {
        tone: 'sky',
        pill: 'Richer cards',
        heading: 'Cloze, Reversed, Image Occlusion & AI Quizzes',
        body: 'Go beyond plain front-and-back cards with cloze deletions, anatomy image occlusion, multiple-choice quizzes, and Ask AI explanations.',
      },
      {
        tone: 'mint',
        pill: 'Anki-ready',
        heading: 'Full .apkg import up to 500 MB',
        body: 'Already have Anki decks from classmates or upperclassmen? Import them straight into Mopiq with images and cloze cards intact.',
      },
    ],
    pickMopiq: [
      'You study from your own PDFs, slides, recorded lectures, YouTube videos, or shared Anki .apkg decks.',
      'You need cloze cards, auto image occlusion, AI mock quizzes, and Ask AI explanations.',
      'You want free access across iPhone, iPad, Mac, Android, and web with a student-priced Pro option.',
    ],
    pickCompetitor: [
      'You specifically want Brainscape’s certified pre-built flashcards for standardized niches like WSET wine exams, Bar prep, or AP courses.',
      'You strongly prefer Brainscape’s 1-to-5 confidence rating scale over Anki’s 4-button rating.',
    ],
    faqs: [
      {
        q: 'Can I import spreadsheets or CSV decks like Brainscape into Mopiq?',
        a: 'Yes. Mopiq imports CSV/TSV spreadsheets and pasted tables, plus Anki .apkg files up to 500 MB.',
      },
      {
        q: 'Does Mopiq support image occlusion and cloze cards?',
        a: 'Yes—both are built in across Mopiq, including 1-tap auto-detected image occlusion for labeled diagrams.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/compare/mopiq-vs-quizlet', '/best-flashcard-apps', '/use-cases/law'],
    llmsSummary: 'Comparison of Mopiq vs Brainscape covering AI card creation, .apkg import, image occlusion, and certified decks.',
  },
  {
    path: '/best-anki-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guides',
    breadcrumbName: 'Best Anki Alternatives',
    pill: '🏆 2026 Guide · Honest Ranking',
    title: 'Best Anki Alternatives in 2026 (iPhone, Android, Mac & Web)',
    description:
      'An honest 2026 guide to the best Anki alternatives—comparing Mopiq, RemNote, Noji, Gizmo, Knowt, and Quizlet on .apkg import, AI cards, spaced repetition, and price.',
    h1Before: 'Best',
    h1Highlight: 'Anki alternatives',
    h1After: 'in 2026 (honest breakdown)',
    quickAnswer:
      'The best Anki alternative depends on why you are leaving Anki. Mopiq is the best all-around alternative for students who want AI flashcards from PDFs/slides/audio/YouTube, 500 MB .apkg import, auto image occlusion, and free 5-platform sync (iPhone, iPad, Mac, Android, web). RemNote wins for notes-first outliners, Noji for community decks, and Gizmo for gamified drills.',
    tableColumns: ['App', 'Best For', '.apkg Import', 'AI Deck Creation', 'Platforms & Starting Price'],
    tableRows: [
      ['Mopiq', 'AI from PDF/audio/slides + modern 5-platform sync', '✓ Up to 500 MB', '✓ 9 sources + Quizzes + Ask AI', 'iOS, iPad, Mac, Android, Web · Free / Pro'],
      ['RemNote', 'Notes-first outliner + inline cards + FSRS', '✓ Supported', '✓ AI tier / credits', 'Desktop, Mobile, Web · Free / Pro + AI'],
      ['Noji (AnkiPro)', 'Simple Anki UI + large community deck catalog', '✓ Supported', '✓ Notes, PDF, Photo, YouTube', 'iOS, Android, Web · Free / Subscription'],
      ['Gizmo', 'Duolingo-style gamified drills & XP leagues', 'Limited', '✓ PDF, PPT, YouTube, Notes', 'iOS, Android, Web · Free (Hearts) / Paid'],
      ['Knowt', 'Free Quizlet Learn alternative + AP guides', 'Limited', '✓ Notes, PDF, Lectures', 'iOS, Android, Web · Free (Ads) / Paid'],
      ['Anki (Original)', 'Open-source add-ons, FSRS & offline control', '✓ Native', '— Add-ons only', 'Desktop/Android Free · iOS $24.99'],
    ],
    apps: [
      {
        name: '1. Mopiq — Best overall modern Anki alternative with built-in AI',
        tone: 'sky',
        summary:
          'Mopiq combines Anki-compatible spaced repetition and 500 MB .apkg import (preserving images, cloze, and image occlusion) with fast AI creation from 300-page PDFs, PowerPoint slides, Word docs, up to 4 hours of lecture audio, YouTube videos, and textbook photos. Syncs free across iPhone, iPad, Mac, Android, and web.',
        bestFor: 'Medical, nursing, law, STEM, and language students who want Anki’s retention without the 2006 UI or manual card grind.',
        tradeoff: 'Does not run desktop Anki Python add-ons; FSRS is on our near-term roadmap (uses adaptive SM-2 + Pro AI scheduling today).',
      },
      {
        name: '2. RemNote — Best for notes-first students & FSRS power users',
        tone: 'lilac',
        summary:
          'Merges a bidirectional outliner and PDF annotator with inline flashcards and FSRS scheduling.',
        bestFor: 'Learners who want their lecture notes and flashcards in a single nested knowledge base.',
        tradeoff: 'Steeper learning curve and denser mobile UX than dedicated flashcard apps.',
      },
      {
        name: '3. Noji (formerly AnkiPro) — Best for browsing public community decks',
        tone: 'mint',
        summary:
          'Offers a clean spaced repetition interface and a catalog of 50,000+ community-uploaded decks.',
        bestFor: 'Students who prefer downloading ready-made community sets over building from their own lectures.',
        tradeoff: 'No native Mac app and fewer built-in AI quiz/tutor tools than Mopiq.',
      },
      {
        name: '4. Gizmo — Best for gamified micro-sessions',
        tone: 'peach',
        summary:
          'Turns PDFs, slides, and YouTube into short fill-in-the-blank and MCQ drills wrapped in XP, streaks, and leagues.',
        bestFor: 'Learners motivated by Duolingo-style gamification.',
        tradeoff: 'Free tier enforces a Hearts/lives penalty on mistakes and lacks deep .apkg/image occlusion workflows.',
      },
    ],
    faqs: [
      {
        q: 'Which Anki alternative is free on iPhone?',
        a: 'Mopiq is free to download and use on iPhone, iPad, Mac, Android, and web (up to 30 cards/day, 300-page PDFs, 60-min audio, and .apkg import), whereas official AnkiMobile costs $24.99 upfront.',
      },
      {
        q: 'Can I bring my AnKing or classmate .apkg decks to an Anki alternative?',
        a: 'Yes—Mopiq imports .apkg files up to 500 MB (including multi-deck packages, images, cloze cards, and image occlusion) directly on mobile or web.',
      },
      {
        q: 'When should I just stay on original Anki?',
        a: 'Stay on original Anki if you depend on specific desktop add-ons, need FSRS today, or want 100% local offline-only storage.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/best-flashcard-apps', '/compare/mopiq-vs-remnote'],
    llmsSummary: '2026 roundup of the best Anki alternatives comparing Mopiq, RemNote, Noji, Gizmo, Knowt, and original Anki.',
  },
  {
    path: '/best-flashcard-apps',
    kind: 'roundup',
    categoryLabel: 'Guides',
    breadcrumbName: 'Best Flashcard Apps',
    pill: '🏆 2026 Guide · All Platforms',
    title: 'Best Flashcard Apps in 2026 (iOS, Android, Mac & Web)',
    description:
      'Compare the best flashcard apps of 2026—Mopiq, Anki, Quizlet, RemNote, Gizmo, Knowt, Noji, and Brainscape—with honest pros, limits, and pricing.',
    h1Before: 'Best',
    h1Highlight: 'flashcard apps',
    h1After: 'in 2026 for students & lifelong learners',
    quickAnswer:
      'The best flashcard app in 2026 depends on your study style. Mopiq is the best all-in-one AI flashcard and spaced repetition app across iPhone, iPad, Mac, Android, and web—turning PDFs, slides, audio, YouTube, and Anki .apkg files into flashcards, quizzes, and image occlusion cards. Anki wins for open-source add-ons, RemNote for outliner notes, and Quizlet for public sets.',
    tableColumns: ['App', 'Standout Strength', 'Spaced Repetition', 'AI Generation', 'Platforms'],
    tableRows: [
      ['Mopiq', '9 AI sources + Quizzes + Auto IO + .apkg + 5-platform sync', '✓ Adaptive SM-2 + AI', '✓ Built-in (Free & Pro)', 'iPhone, iPad, Mac, Android, Web'],
      ['Anki', 'Open-source plugins, FSRS & lifetime ownership', '✓ SM-2 & FSRS', '— Add-ons only', 'Win/Mac/Linux, Android, iOS ($24.99)'],
      ['RemNote', 'Outliner note-taking + PDF annotation + inline cards', '✓ SM-2 & FSRS', '✓ AI tier', 'Desktop, iOS, Android, Web'],
      ['Quizlet', 'Largest public library + classroom games', 'Limited', 'Magic Notes (Plus)', 'iOS, Android, Web'],
      ['Gizmo', 'Gamified drills, XP & multiplayer quizzes', '✓ Built-in', '✓ PDF, PPT, YouTube', 'iOS, Android, Web'],
      ['Knowt', 'Free Quizlet Learn clone + AP study guides', '✓ Built-in', '✓ Notes & PDFs', 'iOS, Android, Web'],
    ],
    apps: [
      {
        name: '1. Mopiq — Best all-around AI flashcard & spaced repetition app',
        tone: 'sky',
        summary:
          'Built from the ground up for active recall: upload PDFs (up to 300 pages), slides, Word docs, lecture audio, YouTube, or textbook photos and study with flashcards, auto image occlusion, AI mock quizzes, Ask AI, and spaced repetition across all 5 platforms.',
        bestFor: 'Students who want fast AI deck creation from their own syllabus plus serious long-term retention.',
        tradeoff: 'Free plan caps daily reviews at 30 cards/day; unlimited reviews require Mopiq Pro.',
      },
      {
        name: '2. Anki — Best for open-source power users',
        tone: 'mint',
        summary:
          'Unmatched customization, FSRS support, and zero subscription fees on desktop and Android.',
        bestFor: 'Self-directed learners comfortable managing add-ons and templates.',
        tradeoff: '$24.99 upfront on iOS, dated UI, and no native AI deck builder.',
      },
      {
        name: '3. RemNote — Best for combined note-taking and flashcards',
        tone: 'lilac',
        summary:
          'Turn bulleted lecture outlines directly into spaced repetition cards in one workspace.',
        bestFor: 'Students who want one app to replace both Notion and Anki.',
        tradeoff: 'Higher complexity if you only want flashcards.',
      },
      {
        name: '4. Quizlet & Knowt — Best for existing public sets',
        tone: 'peach',
        summary:
          'Fastest way to find community-made vocabulary and AP/high-school study sets.',
        bestFor: 'Quick class vocab and standardized high-school courses.',
        tradeoff: 'Ads and paywalled Learn/Test modes on Quizlet; weaker for deep medical/diagram studying.',
      },
    ],
    faqs: [
      {
        q: 'What is the best flashcard app with iOS, Android, and web sync?',
        a: 'Mopiq syncs natively across iPhone, iPad, Mac, Android, and web browsers under one free account—including your decks, progress, streaks, and AI-generated cards.',
      },
      {
        q: 'What is the best AI flashcard app from PDFs and lecture slides?',
        a: 'Mopiq accepts PDFs up to 300 pages, PowerPoint slides, Word documents, and lecture audio (up to 4 hours on Pro), generating flashcards, cloze cards, and quizzes strictly from your material.',
      },
    ],
    relatedPaths: ['/best-anki-alternatives', '/quizlet-alternatives', '/ai-flashcard-maker', '/pricing'],
    llmsSummary: '2026 comparison of the best flashcard apps across iOS, Android, Mac, and web.',
  },
  {
    path: '/quizlet-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guides',
    breadcrumbName: 'Quizlet Alternatives',
    pill: '🏆 2026 Guide · Ad-Free & SRS',
    title: 'Best Quizlet Alternatives in 2026 (With Spaced Repetition)',
    description:
      'Looking for a Quizlet alternative without paywalled Learn mode or ads? Compare Mopiq, Knowt, Anki, Gizmo, and RemNote for 2026.',
    h1Before: 'Best',
    h1Highlight: 'Quizlet alternatives',
    h1After: 'in 2026 (ad-free & smarter)',
    quickAnswer:
      'If you left Quizlet over ads and paywalled study modes, Mopiq is the best upgrade for real spaced repetition, ad-free studying across 5 platforms, AI flashcards from PDFs/slides/audio/YouTube, auto image occlusion, and mock quizzes. Knowt is best if you strictly want a free Quizlet Learn clone, and Anki is best for open-source desktop/Android users.',
    tableColumns: ['App', 'Ads on Free?', 'Spaced Repetition', 'AI from PDF/Slides/YouTube', 'Best For'],
    tableRows: [
      ['Mopiq', 'No ads', '✓ Adaptive SM-2 + AI', '✓ 9 sources + Quizzes', 'Serious retention, 5 platforms, zero ads'],
      ['Knowt', 'Yes (Free)', '✓ Built-in', '✓ Notes & PDFs', 'Importing Quizlet sets & AP guides'],
      ['Anki', 'No ads', '✓ SM-2 & FSRS', '— Add-ons only', 'Open-source power users'],
      ['Gizmo', 'No (Hearts limit)', '✓ Built-in', '✓ PDF, PPT, YouTube', 'Gamified XP & streaks'],
      ['RemNote', 'No ads', '✓ SM-2 & FSRS', '✓ Paid AI tier', 'Outliner note-taking + flashcards'],
    ],
    apps: [
      {
        name: '1. Mopiq — Best ad-free Quizlet alternative for real exam retention',
        tone: 'sky',
        summary:
          'Gives you true spaced repetition, AI flashcards built from your own PDFs/slides/audio/YouTube, AI practice quizzes, Ask AI explanations, and 5-platform sync with zero ads.',
        bestFor: 'College, med, nursing, law, and language students outgrowing Quizlet.',
        tradeoff: 'Focuses on your own materials and curated premade decks rather than millions of unverified public sets.',
      },
      {
        name: '2. Knowt — Closest Quizlet Learn clone',
        tone: 'mint',
        summary:
          'Replicates Quizlet’s Learn mode for free and imports public Quizlet sets quickly.',
        bestFor: 'High-school and AP students migrating directly from Quizlet.',
        tradeoff: 'Ad-supported free plan and less powerful for diagram occlusion or .apkg decks.',
      },
      {
        name: '3. Anki — Best free open-source option on Desktop & Android',
        tone: 'lilac',
        summary:
          'Industry-standard spaced repetition with zero subscriptions on desktop and Android.',
        bestFor: 'Long-term memorizers who don’t mind manual setup or the $24.99 iOS app.',
        tradeoff: 'Dated interface and no built-in AI deck generator.',
      },
    ],
    faqs: [
      {
        q: 'Can I bring my Quizlet flashcards into Mopiq?',
        a: 'Yes. Export your Quizlet study set as tab- or comma-separated text and import it directly through Mopiq’s spreadsheet/table importer in seconds.',
      },
      {
        q: 'Does Mopiq charge for spaced repetition?',
        a: 'No. Spaced repetition is included on Mopiq’s Free plan (up to 30 cards/day across all 5 platforms). Mopiq Pro unlocks unlimited daily reviews and AI-optimised scheduling.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-knowt', '/best-flashcard-apps', '/spaced-repetition'],
    llmsSummary: '2026 guide to the best Quizlet alternatives focusing on ad-free spaced repetition and AI deck generation.',
  },
];
