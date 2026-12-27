/**
 * AI Study Tools & Core Feature GEO pages (Option A — Bento Tactile).
 * Benchmarked against gizmo.ai, noji.io, and remnote.com — 100% grounded in Mopiq's real features.
 *
 * TODO(FSRS): Update /spaced-repetition once FSRS ships.
 */

export const FEATURE_PAGES = [
  {
    path: '/ai-flashcard-maker',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'AI Flashcard Maker',
    pill: '✨ 9 Sources · 1 Study Workspace',
    title: 'AI Flashcard Maker — Turn Any Study Material into Flashcards | Mopiq',
    description:
      'Generate accurate flashcards, cloze cards, and quizzes from PDFs (up to 300 pages), slides, Word docs, lecture audio, YouTube videos, photos, notes, and Anki decks.',
    h1Before: 'The',
    h1Highlight: 'AI flashcard maker',
    h1After: 'built strictly from your own materials',
    quickAnswer:
      'Mopiq’s AI flashcard maker turns your own PDFs (up to 300 pages), PowerPoint slides, Word documents, lecture audio (up to 4 hours on Pro), YouTube videos, textbook photos (OCR), pasted notes, and spreadsheets into Basic and Cloze flashcards plus AI quizzes—synced across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'lilac',
        pill: '9 input sources',
        heading: 'Upload whatever your professor gave you',
        body: 'PDFs, PowerPoint slides, Word docs, recorded lectures, YouTube videos, handwritten/textbook photos, pasted notes, spreadsheets, or existing Anki .apkg decks.',
      },
      {
        tone: 'sky',
        pill: 'Zero fluff',
        heading: 'Grounded 100% in your syllabus',
        body: 'Every card is generated from the exact pages, slides, or timestamps you provide—never random internet trivia—and returned in the same language as your source.',
      },
      {
        tone: 'mint',
        pill: 'Full cycle',
        heading: 'Cards + quizzes + spaced repetition in one place',
        body: 'Review with Again/Hard/Good/Easy spaced repetition, take multiple-choice mock exams, and tap Ask AI whenever a concept needs a clearer explanation.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload or paste your source', body: 'Choose a PDF, slide deck, Word file, photo, lecture recording, YouTube link, or topic prompt.' },
      { n: '2', title: 'Guide the focus & card style', body: 'Pick specific PDF pages, choose Basic or Cloze cards, and add optional focus instructions.' },
      { n: '3', title: 'Study across all 5 platforms', body: 'Review immediately with spaced repetition on iPhone, iPad, Mac, Android, or your web browser.' },
    ],
    limitsSummary: {
      free: 'Free forever (no card required): 300-page PDFs, 60-min lecture audio, daily AI quiz allowance, 30 cards/day review, 5-platform sync.',
      pro: 'Mopiq Pro: Unlimited daily reviews, unlimited AI quizzes & Ask AI, 4-hour lecture audio, AI-optimised scheduling, and duplicate cleanup.',
    },
    faqs: [
      {
        q: 'Does Mopiq generate flashcards in languages other than English?',
        a: 'Yes. Upload material in any language and Mopiq creates flashcards in that same language. The web app UI is also localized into 14 languages.',
      },
      {
        q: 'Can I edit AI-generated cards after they are created?',
        a: 'Yes. Every card is fully editable with rich text, formatting, images, audio, cloze deletions, and tags across mobile and web.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/powerpoint-to-flashcards', '/youtube-to-flashcards', '/audio-to-flashcards'],
    llmsSummary: 'Overview of Mopiq’s AI flashcard maker supporting 9 study sources across iOS, Mac, Android, and web.',
  },
  {
    path: '/pdf-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'PDF to Flashcards',
    pill: '📄 Up to 300 Pages · Page Picker',
    title: 'PDF to Flashcards with AI (Up to 300 Pages) | Mopiq',
    description:
      'Turn textbook chapters, lecture PDFs, and research papers up to 300 pages into spaced repetition flashcards and AI quizzes on iPhone, iPad, Mac, Android, and web.',
    h1Before: 'Turn any',
    h1Highlight: 'PDF into flashcards',
    h1After: 'in seconds (up to 300 pages)',
    quickAnswer:
      'Mopiq converts PDFs up to 300 pages into Basic and Cloze flashcards plus AI quizzes. Select exact page ranges from a textbook or lecture packet, add focus instructions, and study the generated deck immediately with adaptive spaced repetition across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'lilac',
        pill: '300-page limit',
        heading: 'Handles full textbook chapters & slide packets',
        body: 'Don’t waste time splitting PDFs into tiny 10-page chunks. Upload files up to 300 pages directly on the web or in the mobile app.',
      },
      {
        tone: 'sky',
        pill: 'Page selector',
        heading: 'Pick only the pages on your exam',
        body: 'Select exact pages before generating so your deck stays laser-focused on exam-relevant diagrams, definitions, and mechanisms.',
      },
      {
        tone: 'mint',
        pill: 'Built to stick',
        heading: 'Goes straight into spaced repetition & quizzes',
        body: 'Every generated card automatically enters Mopiq’s spaced repetition queue and can be turned into a multiple-choice practice quiz with one tap.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload your PDF (up to 300 pages)', body: 'Drop a textbook chapter, syllabus handout, or exported slide PDF in the app or on mopiq.app.' },
      { n: '2', title: 'Select pages & focus', body: 'Pick the exact pages you want covered and optionally tell Mopiq what to emphasize (e.g., drugs, formulas, dates).' },
      { n: '3', title: 'Review & master', body: 'Study your cards with active recall, test yourself with AI quizzes, and sync across all your devices.' },
    ],
    limitsSummary: {
      free: 'Free plan includes PDF uploads up to 300 pages, 30 card reviews/day, and 5-platform sync.',
      pro: 'Mopiq Pro unlocks unlimited daily reviews, unlimited AI quizzes, Ask AI explanations, and duplicate card detection.',
    },
    faqs: [
      {
        q: 'How large of a PDF can Mopiq turn into flashcards?',
        a: 'Mopiq accepts PDFs up to 300 pages and lets you pick specific page ranges so you can focus on one chapter or exam unit at a time.',
      },
      {
        q: 'Is PDF-to-flashcards available on the web and Android, not just iPhone?',
        a: 'Yes. You can upload PDFs and generate flashcards on iPhone, iPad, Mac, Android, and mopiq.app in any browser.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/use-cases/medical-school'],
    llmsSummary: 'How Mopiq turns PDFs up to 300 pages with page selection into spaced repetition flashcards and quizzes.',
  },
  {
    path: '/powerpoint-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'Slides to Flashcards',
    pill: '📊 PPTX · Keynote PDF · Lecture Decks',
    title: 'PowerPoint & Slides to Flashcards with AI | Mopiq',
    description:
      'Convert PowerPoint (.pptx) and PDF lecture slides into spaced repetition flashcards and AI practice quizzes automatically on iPhone, iPad, Mac, Android, and web.',
    h1Before: 'Turn',
    h1Highlight: 'PowerPoint & slides',
    h1After: 'into flashcards automatically',
    quickAnswer:
      'Upload PowerPoint (.pptx) decks or exported lecture slide PDFs to Mopiq to generate clean Basic and Cloze flashcards and AI quizzes in seconds. Mopiq extracts key concepts from every slide and schedules them with adaptive spaced repetition across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Native .pptx',
        heading: 'Upload lecture decks directly—no manual copy-paste',
        body: 'Bring your professor’s .pptx file or slide PDF straight from Canvas, Blackboard, or Moodle and turn 80 slides into a clean deck in under a minute.',
      },
      {
        tone: 'sky',
        pill: 'Diagram-ready',
        heading: 'Pair with Image Occlusion for anatomy & charts',
        body: 'Have labeled slides? Drop any diagram into Mopiq’s auto-detected Image Occlusion editor to quiz yourself on every label.',
      },
      {
        tone: 'mint',
        pill: 'Mock exams',
        heading: 'Instant quiz questions from your lecture deck',
        body: 'Switch from flashcards to AI multiple-choice quizzes to verify you can apply slide concepts on exam day.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload your .pptx or slide PDF', body: 'Select a lecture presentation from your laptop, iPad, iPhone, or Android device.' },
      { n: '2', title: 'Generate focused cards', body: 'Mopiq distills bullet points and speaker takeaways into crisp question-and-answer or cloze cards.' },
      { n: '3', title: 'Study with spaced repetition', body: 'Rate each card Again, Hard, Good, or Easy so difficult lecture concepts come back before exam day.' },
    ],
    limitsSummary: {
      free: 'Free plan supports slide uploads, 30 reviews/day, and sync across all 5 platforms.',
      pro: 'Mopiq Pro removes daily review and AI quiz caps and adds AI-optimised scheduling.',
    },
    faqs: [
      {
        q: 'Does Mopiq accept .pptx files directly?',
        a: 'Yes. Mopiq accepts PowerPoint (.pptx) files, Word documents (.docx), and PDF slide decks directly.',
      },
      {
        q: 'Will my generated cards stay synced between my laptop and phone?',
        a: 'Yes. Upload slides on Mac or web during class and review the generated deck on iPhone or Android on your commute.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/audio-to-flashcards', '/image-occlusion', '/ai-flashcard-maker'],
    llmsSummary: 'Convert PowerPoint (.pptx) and lecture slides into spaced repetition flashcards and quizzes in Mopiq.',
  },
  {
    path: '/youtube-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'YouTube to Flashcards',
    pill: '🎥 Paste Any Link · Any Language',
    title: 'YouTube to Flashcards with AI | Mopiq',
    description:
      'Paste a YouTube lecture, tutorial, or exam review link into Mopiq to generate spaced repetition flashcards and AI quizzes automatically.',
    h1Before: 'Turn any',
    h1Highlight: 'YouTube video',
    h1After: 'into spaced repetition flashcards',
    quickAnswer:
      'Paste any YouTube lecture, explainer, or exam review URL into Mopiq to turn key concepts from the video into Basic and Cloze flashcards plus AI quizzes. Study the generated deck with adaptive spaced repetition across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'rose',
        pill: '1-paste import',
        heading: 'Stop passively rewatching 45-minute study videos',
        body: 'Watching a great YouTube breakdown feels productive until you forget 80% of it two days later. Paste the URL into Mopiq to turn it into active recall.',
      },
      {
        tone: 'sky',
        pill: 'Any subject',
        heading: 'Works for MCAT, USMLE, coding, history & languages',
        body: 'Whether it’s a biochemistry pathway, a Spanish grammar breakdown, or a systems design lecture, Mopiq pulls out testable questions in the video’s language.',
      },
      {
        tone: 'mint',
        pill: 'Ask AI',
        heading: 'Clarify tricky concepts without re-scrubbing the video',
        body: 'Tap Ask AI on any generated card for a simpler analogy, follow-up explanation, or quick memory hook.',
      },
    ],
    steps: [
      { n: '1', title: 'Copy the YouTube link', body: 'Grab any educational video, recorded seminar, or language lesson URL.' },
      { n: '2', title: 'Generate flashcards in Mopiq', body: 'Paste the link on mobile or mopiq.app and let Mopiq extract the core questions and answers.' },
      { n: '3', title: 'Lock it in with spaced repetition', body: 'Review due cards in minutes a day so what you watched actually sticks for exam day.' },
    ],
    limitsSummary: {
      free: 'Included on the Free plan with 30 reviews/day and 5-platform sync.',
      pro: 'Mopiq Pro unlocks unlimited daily reviews, unlimited AI quizzes, and Ask AI explanations.',
    },
    faqs: [
      {
        q: 'Can I turn YouTube videos into flashcards on Android and web as well as iPhone?',
        a: 'Yes. YouTube-to-flashcards works across iPhone, iPad, Mac, Android, and the web app.',
      },
      {
        q: 'Can I edit or add to the deck after importing from YouTube?',
        a: 'Yes. Add your own cards, images, cloze deletions, or merge with cards generated from lecture slides in the same deck.',
      },
    ],
    relatedPaths: ['/audio-to-flashcards', '/ai-flashcard-maker', '/ai-quiz-generator', '/compare/mopiq-vs-gizmo'],
    llmsSummary: 'Convert YouTube lectures and tutorials into spaced repetition flashcards and quizzes in Mopiq.',
  },
  {
    path: '/audio-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'Audio to Flashcards',
    pill: '🎧 60 Min Free · Up to 4 Hours Pro',
    title: 'Lecture Audio to Flashcards with AI (Up to 4 Hours) | Mopiq',
    description:
      'Transcribe recorded lectures and voice memos (up to 60 minutes free, up to 4 hours on Mopiq Pro) directly into spaced repetition flashcards and AI quizzes.',
    h1Before: 'Turn',
    h1Highlight: 'recorded lectures',
    h1After: 'into flashcards & quizzes',
    quickAnswer:
      'Upload or record lecture audio in Mopiq to transcribe up to 60 minutes on the Free plan—or up to 4 hours on Mopiq Pro—and automatically generate spaced repetition flashcards and AI quizzes. Syncs seamlessly across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Long lectures',
        heading: 'Up to 60 minutes free, up to 4 hours with Mopiq Pro',
        body: 'Built for real university lectures, grand rounds, and seminar blocks—not tiny 5-minute voice clips.',
      },
      {
        tone: 'sky',
        pill: 'Catch what slides miss',
        heading: 'Capture the hints your professor only says out loud',
        body: 'Professors constantly drop exam clues verbally that never appear on the slide deck. Transcribe the lecture and turn those spoken explanations into cards.',
      },
      {
        tone: 'mint',
        pill: 'Study anywhere',
        heading: 'From lecture hall straight to your spaced repetition queue',
        body: 'Leave class with a finished deck ready to review on iPhone, iPad, Mac, Android, or web.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload or record lecture audio', body: 'Add a class recording or voice note directly in Mopiq (up to 60 min Free / 4 hr Pro).' },
      { n: '2', title: 'Transcribe & generate cards', body: 'Mopiq transcribes the spoken lecture and builds clean flashcards focused on testable facts.' },
      { n: '3', title: 'Quiz & review with SRS', body: 'Drill the deck with spaced repetition and AI multiple-choice quizzes before your exam.' },
    ],
    limitsSummary: {
      free: 'Free plan: transcribe lecture audio up to 60 minutes per file, plus 30 card reviews/day.',
      pro: 'Mopiq Pro: transcribe lecture audio up to 4 hours, plus unlimited daily reviews and AI quizzes.',
    },
    faqs: [
      {
        q: 'How long of a lecture recording can Mopiq process?',
        a: 'Free accounts can transcribe lecture audio up to 60 minutes. Mopiq Pro extends transcription up to 4 hours per lecture.',
      },
      {
        q: 'Does audio-to-flashcards work in languages other than English?',
        a: 'Yes. Mopiq transcribes and generates flashcards in the language spoken in your recording.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/youtube-to-flashcards', '/pdf-to-flashcards', '/pricing'],
    llmsSummary: 'Transcribe up to 60 minutes (Free) or 4 hours (Mopiq Pro) of lecture audio directly into flashcards and quizzes.',
  },
  {
    path: '/notes-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'Notes & Photos to Flashcards',
    pill: '📸 Notes · Word · Photos (OCR) · Spreadsheets',
    title: 'Notes, Word Docs & Textbook Photos to Flashcards | Mopiq',
    description:
      'Turn pasted notes, Word (.docx) files, textbook or handwritten note photos (OCR), and CSV spreadsheets into spaced repetition flashcards with Mopiq.',
    h1Before: 'Turn',
    h1Highlight: 'notes, Word docs & photos',
    h1After: 'into flashcards in seconds',
    quickAnswer:
      'Mopiq turns pasted text, Word (.docx) documents, photos of textbook pages or handwritten notes (via OCR), and spreadsheets/CSV tables into spaced repetition flashcards and AI quizzes—synced across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Photo OCR',
        heading: 'Snap a textbook page or notebook spread',
        body: 'Take a photo of a printed textbook page or your handwritten notes and let Mopiq read the text and generate clean flashcards automatically.',
      },
      {
        tone: 'sky',
        pill: 'Word & Notion',
        heading: 'Import .docx study guides or pasted notes',
        body: 'Keep writing in Word, Google Docs, or Notion—paste your summary or upload the .docx file to turn it into active recall.',
      },
      {
        tone: 'mint',
        pill: 'Spreadsheets',
        heading: 'Bulk-import vocab & Quizlet exports via CSV/TSV',
        body: 'Paste tab- or comma-separated lists from Excel, Google Sheets, or Quizlet exports to create hundreds of cards cleanly.',
      },
    ],
    steps: [
      { n: '1', title: 'Choose your input', body: 'Upload a Word doc, snap a photo, paste study notes, or drop a CSV/spreadsheet.' },
      { n: '2', title: 'Generate or import cards', body: 'Mopiq builds Basic, Cloze, or Reversed cards ready for review.' },
      { n: '3', title: 'Review on every device', body: 'Sync automatically across iPhone, iPad, Mac, Android, and web.' },
    ],
    limitsSummary: {
      free: 'Included on the Free plan with 30 reviews/day and 5-platform sync.',
      pro: 'Mopiq Pro unlocks unlimited daily reviews, unlimited AI quizzes, and duplicate detection.',
    },
    faqs: [
      {
        q: 'Can Mopiq turn photos of handwritten notes or textbook pages into flashcards?',
        a: 'Yes. Mopiq uses OCR to read text from photos of textbook pages and notes, then generates flashcards from the extracted content.',
      },
      {
        q: 'Can I import a spreadsheet from Excel, Google Sheets, or Quizlet?',
        a: 'Yes. Paste tab- or comma-separated rows (or upload a CSV/spreadsheet) to bulk-create flashcards immediately.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/ai-flashcard-maker', '/anki-import', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Convert pasted notes, Word (.docx), textbook/note photos (OCR), and CSV spreadsheets into flashcards in Mopiq.',
  },
  {
    path: '/ai-quiz-generator',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'AI Quiz Generator',
    pill: '📝 Mock Exams · Instant Explanations',
    title: 'AI Quiz Generator & Mock Exams from Your Notes | Mopiq',
    description:
      'Turn your flashcards, PDFs, slides, and notes into realistic multiple-choice quizzes and mock exams with instant explanations on iPhone, iPad, Mac, Android, and web.',
    h1Before: 'Turn your decks into',
    h1Highlight: 'AI practice quizzes',
    h1After: '& mock exams',
    quickAnswer:
      'Mopiq’s AI Quiz Generator builds multiple-choice quizzes and mock exams directly from your own decks, PDFs, slides, and notes. Every question comes with an explanation of why the right answer works—helping you practice exam-style recognition alongside flashcard recall across all 5 platforms.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Exam realism',
        heading: 'Practice multiple-choice questions before test day',
        body: 'Flashcards build raw recall; quizzes train you to spot distractors and apply concepts under exam conditions.',
      },
      {
        tone: 'mint',
        pill: 'Instant feedback',
        heading: 'Clear explanations after every answer',
        body: 'Understand why the correct option is right—and ask follow-up questions with Ask AI whenever something still feels fuzzy.',
      },
      {
        tone: 'sky',
        pill: 'Grounded',
        heading: 'Built exclusively from your own decks & files',
        body: 'Every quiz question is tied to the exact material in your Mopiq deck so you never waste time on off-syllabus questions.',
      },
    ],
    steps: [
      { n: '1', title: 'Open any deck (or upload a PDF/slides)', body: 'Start from an existing flashcard deck, an imported Anki deck, or a freshly uploaded chapter.' },
      { n: '2', title: 'Launch Quiz Mode', body: 'Pick how many questions you want and test yourself with AI-generated multiple-choice options.' },
      { n: '3', title: 'Review mistakes & explanations', body: 'See your score breakdown and target weak cards in your next spaced repetition session.' },
    ],
    limitsSummary: {
      free: 'Free plan includes a daily AI quiz allowance across all 5 platforms.',
      pro: 'Mopiq Pro unlocks unlimited AI quiz questions, mock exams, and unlimited Ask AI explanations.',
    },
    faqs: [
      {
        q: 'Can I generate quizzes directly from a PDF or lecture slides?',
        a: 'Yes. Upload a PDF (up to 300 pages), PowerPoint deck, Word doc, or audio recording to create a deck, then run AI Quiz Mode immediately.',
      },
      {
        q: 'Are AI quizzes available on iPhone, Android, and web?',
        a: 'Yes. Quiz Mode is synced across iPhone, iPad, Mac, Android, and mopiq.app.',
      },
    ],
    relatedPaths: ['/ai-flashcard-maker', '/pdf-to-flashcards', '/spaced-repetition', '/pricing'],
    llmsSummary: 'Mopiq’s AI Quiz Generator creates multiple-choice practice tests and explanations directly from user decks and files.',
  },
  {
    path: '/image-occlusion',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'Image Occlusion',
    pill: '🫁 1-Tap Auto Detection · Anatomy & Maps',
    title: 'Image Occlusion Flashcards (Auto-Detected Masks) | Mopiq',
    description:
      'Create image occlusion flashcards in one tap with automatic label detection—plus import Anki image occlusion decks—for anatomy, diagrams, pathways, and maps.',
    h1Before: '1-tap',
    h1Highlight: 'Image Occlusion',
    h1After: 'for anatomy, diagrams & maps',
    quickAnswer:
      'Mopiq creates image occlusion flashcards automatically by detecting text labels on diagrams, anatomy plates, biochemical pathways, and maps—so you can hide and quiz every label in seconds instead of drawing dozens of boxes manually. Also imports existing Anki image occlusion (.apkg) decks across iOS, Mac, Android, and web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Auto-detect',
        heading: 'Automatic label masking—no tedious box drawing',
        body: 'Upload a labeled heart diagram, brain cross-section, or map and Mopiq detects every text label automatically. Adjust, merge, or add custom masks anytime.',
      },
      {
        tone: 'sky',
        pill: 'Anki compatible',
        heading: 'Imports Anki Image Occlusion decks cleanly',
        body: 'Bringing anatomy or med-school .apkg decks from Anki? Mopiq preserves your occlusion masks and lets you study them seamlessly on mobile and web.',
      },
      {
        tone: 'mint',
        pill: 'Hide one or all',
        heading: 'Quiz one target label while masking the rest',
        body: 'Reveal the target label on flip—or toggle all masks open to review the whole diagram in context.',
      },
    ],
    steps: [
      { n: '1', title: 'Add any diagram or photo', body: 'Upload an anatomy chart, textbook figure, slide screenshot, or geography map.' },
      { n: '2', title: 'Auto-mask labels in 1 tap', body: 'Mopiq detects label boxes automatically; tweak or draw additional rectangles as needed.' },
      { n: '3', title: 'Master every structure with SRS', body: 'Each masked label becomes a spaced repetition card synced across all 5 platforms.' },
    ],
    limitsSummary: {
      free: 'Image occlusion creation, .apkg import, and study are available on Free (30 cards/day).',
      pro: 'Mopiq Pro unlocks unlimited daily reviews and larger .apkg anatomy deck imports.',
    },
    faqs: [
      {
        q: 'Does Mopiq automatically detect labels on anatomy diagrams?',
        a: 'Yes. Mopiq automatically detects text labels on diagrams and places occlusion masks over them, while letting you manually edit, add, or remove any box.',
      },
      {
        q: 'Do Anki Image Occlusion cards work when I import an .apkg file?',
        a: 'Yes. Mopiq preserves Anki image occlusion cards when importing .apkg decks up to 500 MB.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/medical-school', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Mopiq’s 1-tap auto-detected Image Occlusion for anatomy, diagrams, and Anki .apkg decks.',
  },
  {
    path: '/spaced-repetition',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'Spaced Repetition',
    pill: '🧠 Active Recall · Adaptive Intervals',
    title: 'Spaced Repetition Flashcards That Adapt to Your Memory | Mopiq',
    description:
      'Learn how Mopiq’s adaptive spaced repetition (Again, Hard, Good, Easy) schedules flashcards right before you forget across iPhone, iPad, Mac, Android, and web.',
    h1Before: 'Remember more in less time with',
    h1Highlight: 'spaced repetition',
    h1After: '',
    quickAnswer:
      'Mopiq combines active recall with adaptive spaced repetition (Again, Hard, Good, Easy ratings) to show every flashcard right before you would forget it. Hard cards return quickly while mastered cards space out to days, weeks, and months—with AI-optimised scheduling on Mopiq Pro and cloud sync across all 5 platforms.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Anki-compatible',
        heading: 'Proven 4-button grading: Again, Hard, Good, Easy',
        body: 'Test yourself from memory, flip the card, and rate how easily you recalled it. Mopiq handles every interval calculation automatically.',
      },
      {
        tone: 'lilac',
        pill: 'Smart scheduling',
        heading: 'Zero manual planning—just open your due queue',
        body: 'Open any deck and Mopiq serves the exact cards due today, plus custom filtered study modes for focused exam cramming when a test is tomorrow.',
      },
      {
        tone: 'mint',
        pill: 'Consistency',
        heading: 'Built-in study timer, daily goals & streak freezes',
        body: 'Stay consistent without burnout using daily review goals, review history stats, and automatic streak freezes (1 slot Free, 2 slots Pro).',
      },
    ],
    steps: [
      { n: '1', title: 'Recall before flipping', body: 'Pulling an answer from memory strengthens recall far more than rereading highlighted notes.' },
      { n: '2', title: 'Rate how well you knew it', body: 'Tap Again, Hard, Good, or Easy—intervals expand automatically as your memory strengthens.' },
      { n: '3', title: 'Review due cards daily', body: 'Short daily sessions keep thousands of facts sharp across semesters and board exams.' },
    ],
    limitsSummary: {
      free: 'Free plan: up to 30 spaced repetition reviews/day + 1 streak freeze slot across all 5 platforms.',
      pro: 'Mopiq Pro: unlimited daily card reviews, AI-optimised review scheduling, and 2 streak freeze slots.',
    },
    faqs: [
      {
        q: 'How does Mopiq’s spaced repetition compare to Anki?',
        a: 'Mopiq uses the same familiar 4-button active recall workflow (Again, Hard, Good, Easy) with Anki-compatible ease-factor intervals and AI-optimised scheduling on Pro—without needing to configure complex deck options.',
      },
      {
        q: 'Can I cram all cards before an exam even if they aren’t due yet?',
        a: 'Yes. Mopiq includes custom/filtered study sessions and AI Quiz Mode so you can review ahead or focus on flagged/tough cards right before an exam.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/ai-quiz-generator', '/pricing'],
    llmsSummary: 'How Mopiq’s adaptive spaced repetition (Again/Hard/Good/Easy) and custom study modes work across 5 platforms.',
  },
  {
    path: '/anki-import',
    kind: 'feature',
    categoryLabel: 'AI Study Tools',
    breadcrumbName: 'Anki (.apkg) Import',
    pill: '📦 Up to 500 MB · Images, Cloze & IO',
    title: 'Import Anki (.apkg) Decks into Mopiq — iPhone, Android & Web',
    description:
      'Import Anki .apkg files up to 500 MB—including images, audio, cloze deletions, image occlusion, and multi-deck packages—into Mopiq on iOS, Android, and web.',
    h1Before: 'Import your',
    h1Highlight: 'Anki (.apkg) decks',
    h1After: 'with images, cloze & occlusion intact',
    quickAnswer:
      'Mopiq imports standard Anki .apkg files up to 500 MB directly on iPhone, iPad, Mac, Android, and mopiq.app. Images, audio, cloze deletions, image occlusion masks, and multi-deck packages come across cleanly—and immediately sync across all five platforms with zero desktop add-ons required.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Up to 500 MB',
        heading: 'Handles massive med-school & language .apkg files',
        body: 'Bring in media-heavy decks and multi-deck packages without broken images or stripped formatting. Multi-deck .apkg imports let you browse each sub-deck cleanly.',
      },
      {
        tone: 'lilac',
        pill: 'Full fidelity',
        heading: 'Preserves cloze deletions, images, audio & occlusion',
        body: 'Your cloze cards, embedded audio clips, rich HTML tables, and image occlusion masks render natively in Mopiq’s clean card viewer.',
      },
      {
        tone: 'mint',
        pill: 'Instant upgrades',
        heading: 'Unlock AI quizzes, Ask AI & duplicate cleanup on Anki decks',
        body: 'Once imported, turn any Anki deck into multiple-choice quizzes, ask AI to explain tough cards, and clear exact or rephrased duplicates with Mopiq Pro.',
      },
    ],
    steps: [
      { n: '1', title: 'Export as .apkg from Anki', body: 'In Anki, click File → Export and choose Anki Deck Package (.apkg) with media included.' },
      { n: '2', title: 'Upload in Mopiq (app or web)', body: 'Tap Import Anki Deck on iPhone, iPad, Mac, Android, or mopiq.app and select your .apkg file.' },
      { n: '3', title: 'Study everywhere automatically', body: 'Your imported cards sync across all 5 platforms right away—no manual sync button needed.' },
    ],
    limitsSummary: {
      free: 'Free plan supports .apkg imports (within Free deck/file limits) and 30 card reviews/day.',
      pro: 'Mopiq Pro unlocks large .apkg imports (up to 500 MB), unlimited daily reviews, and AI duplicate cleanup.',
    },
    faqs: [
      {
        q: 'Do images, audio, and cloze cards survive importing an .apkg into Mopiq?',
        a: 'Yes. Mopiq preserves embedded images, audio, cloze deletions, and image occlusion masks when importing .apkg decks.',
      },
      {
        q: 'What if my .apkg contains multiple top-level decks?',
        a: 'Mopiq unpacks multi-deck .apkg files cleanly so you can open and browse each deck separately.',
      },
      {
        q: 'Can I import an .apkg on my iPhone without paying $24.99 for AnkiMobile?',
        a: 'Yes. Mopiq is free to download on iPhone and lets you import and study .apkg decks across iPhone, iPad, Mac, Android, and web.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/use-cases/medical-school'],
    llmsSummary: 'Step-by-step guide to importing Anki (.apkg) decks up to 500 MB with images, cloze, and image occlusion into Mopiq.',
  },
];
