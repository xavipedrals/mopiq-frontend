/**
 * Subject / Use-Case pages, Platform pages (/ios, /android), and Info pages (/about, /faq).
 * Plain ESM JS — shared across Vue components, seoPaths.js, seo.js, tests, and prerender.mjs.
 */

export const USE_CASE_AND_PLATFORM_PAGES = [
  {
    path: '/use-cases/medical-school',
    kind: 'feature',
    categoryLabel: 'Use Cases',
    breadcrumbName: 'Medical School & USMLE',
    pill: '🩺 Medicine · USMLE · MCAT',
    title: 'AI Flashcards for Medical School, USMLE & MCAT | Mopiq',
    description:
      'Study medicine faster with Mopiq: turn 300-page lecture PDFs and 4-hour lectures into flashcards, import Anki .apkg decks, mask anatomy diagrams, and sync across 5 platforms.',
    h1Before: 'Built for',
    h1Highlight: 'medical school,',
    h1After: 'USMLE & MCAT retention',
    quickAnswer:
      'Medical and pre-med students use Mopiq to turn dense lecture PDFs (up to 300 pages), PowerPoint decks, and recorded lectures (up to 4 hours on Pro) into spaced repetition flashcards, 1-tap auto-detected anatomy image occlusion, and board-style multiple-choice quizzes—while importing existing Anki .apkg decks across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Anatomy & pathology',
        heading: '1-tap auto-detected Image Occlusion',
        body: 'Mask arteries, nerves, histology slides, and metabolic pathways automatically instead of spending hours drawing manual boxes.',
      },
      {
        tone: 'sky',
        pill: 'Anki compatible',
        heading: 'Bring your upperclassmen .apkg decks',
        body: 'Import .apkg decks up to 500 MB with cloze deletions, images, and image occlusion intact—plus clean out duplicate cards with Mopiq Pro.',
      },
      {
        tone: 'lilac',
        pill: 'Board-style practice',
        heading: 'AI quizzes + Ask AI mechanism breakdowns',
        body: 'Drill pharmacology and pathology with AI multiple-choice quizzes and ask Mopiq to explain tricky mechanisms or compare two drugs on any card.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload block lectures or .apkg decks', body: 'Drop your lecture PDFs, PowerPoint slides, recorded lectures, or shared Anki packages.' },
      { n: '2', title: 'Review due cards every morning', body: 'Stay on top of pharmacology, microbiology, and anatomy with fast mobile & desktop spaced repetition.' },
      { n: '3', title: 'Simulate exam day with AI Quizzes', body: 'Run multiple-choice quizzes on weak units and let Ask AI clarify any missed concept.' },
    ],
    limitsSummary: {
      free: 'Free plan: 30 cards/day, 300-page PDFs, 60-min audio, image occlusion, and 5-platform sync.',
      pro: 'Mopiq Pro: unlimited daily card reviews for heavy exam blocks, unlimited AI quizzes, 4-hour audio, 500 MB .apkg imports, and duplicate cleanup.',
    },
    faqs: [
      {
        q: 'Can I import large medical Anki decks into Mopiq?',
        a: 'Yes. Mopiq imports .apkg packages up to 500 MB, preserving cloze cards, images, audio, and image occlusion masks.',
      },
      {
        q: 'Does Mopiq help with anatomy diagrams and pathways?',
        a: 'Yes. Mopiq’s Image Occlusion automatically detects text labels on anatomy diagrams and charts so you can turn any figure into cards in seconds.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/nursing', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'How medical, USMLE, and MCAT students use Mopiq for PDF/slide cards, .apkg import, image occlusion, and quizzes.',
  },
  {
    path: '/use-cases/nursing',
    kind: 'feature',
    categoryLabel: 'Use Cases',
    breadcrumbName: 'Nursing School',
    pill: '🏥 Nursing · NCLEX Prep',
    title: 'AI Flashcards for Nursing School & NCLEX Prep | Mopiq',
    description:
      'Turn nursing lecture slides, pharmacology PDFs, and clinical study guides into spaced repetition flashcards and NCLEX-style multiple-choice quizzes with Mopiq.',
    h1Before: 'Master',
    h1Highlight: 'nursing school',
    h1After: '& NCLEX concepts without burnout',
    quickAnswer:
      'Nursing students use Mopiq to turn pharmacology PDFs, lecture PowerPoints, and recorded classes into active recall flashcards and NCLEX-style multiple-choice quizzes—complete with Ask AI rationales and synced mobile/web review during clinical downtime.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Pharmacology',
        heading: 'Lock in drug classes, side effects & lab values',
        body: 'Spaced repetition keeps critical lab ranges, antidotes, and nursing interventions fresh across every semester through the NCLEX.',
      },
      {
        tone: 'sky',
        pill: 'NCLEX practice',
        heading: 'Multiple-choice quizzes with clear rationales',
        body: 'Practice clinical judgment with AI quizzes generated directly from your course slides and textbook chapters.',
      },
      {
        tone: 'lilac',
        pill: 'Between shifts',
        heading: '5-minute sessions on iPhone or Android',
        body: 'Squeeze in high-yield reviews between clinicals and sync effortlessly back to your iPad, Mac, or laptop.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload nursing slides or textbook PDFs', body: 'Drop med-surg, pharm, or peds PDFs (up to 300 pages) or PowerPoint decks into Mopiq.' },
      { n: '2', title: 'Quiz & ask for plain-language rationales', body: 'Use AI Quiz Mode and Ask AI to understand the “why” behind every intervention.' },
      { n: '3', title: 'Keep a streak without stress', body: 'Automatic streak freezes protect your study rhythm during busy clinical weeks.' },
    ],
    limitsSummary: {
      free: 'Free forever: 30 cards/day, 300-page PDFs, 60-min audio, 1 streak freeze slot, and 5-platform sync.',
      pro: 'Mopiq Pro: unlimited daily reviews, unlimited AI quizzes, 4-hour lecture audio, and 2 streak freeze slots.',
    },
    faqs: [
      {
        q: 'Can Mopiq turn nursing PowerPoint slides and textbook chapters into NCLEX-style quizzes?',
        a: 'Yes. Upload your .pptx or PDF chapter to generate flashcards, then launch AI Quiz Mode to drill multiple-choice questions with explanations.',
      },
      {
        q: 'Does Mopiq work on both iPhone and Android?',
        a: 'Yes—plus iPad, Mac, and web browsers under one synced account.',
      },
    ],
    relatedPaths: ['/use-cases/medical-school', '/use-cases/anatomy', '/ai-quiz-generator', '/powerpoint-to-flashcards'],
    llmsSummary: 'How nursing and NCLEX students use Mopiq for pharmacology, med-surg slides, AI quizzes, and spaced repetition.',
  },
  {
    path: '/use-cases/anatomy',
    kind: 'feature',
    categoryLabel: 'Use Cases',
    breadcrumbName: 'Anatomy & Diagrams',
    pill: '🫁 Auto Image Occlusion · Visual Memory',
    title: 'Anatomy Flashcards & Auto Image Occlusion | Mopiq',
    description:
      'Turn labeled anatomy plates, radiology scans, and lab diagrams into auto-masked image occlusion flashcards in one tap on iPhone, iPad, Mac, Android, and web.',
    h1Before: 'Memorize',
    h1Highlight: 'anatomy & diagrams',
    h1After: 'in half the time',
    quickAnswer:
      'Mopiq makes anatomy studying fast with 1-tap auto-detected Image Occlusion: upload any labeled textbook plate, muscle/nerve chart, or lab diagram and Mopiq masks every label automatically. Review each structure with spaced repetition or import existing Anki anatomy .apkg decks across all 5 platforms.',
    highlights: [
      {
        tone: 'peach',
        pill: '1-tap masks',
        heading: '20+ labels masked automatically in seconds',
        body: 'No dragging tiny rectangles for an hour before you even start studying. Auto-detect labels, refine if needed, and start drilling immediately.',
      },
      {
        tone: 'sky',
        pill: 'Origins & actions',
        heading: 'Combine visual occlusion with cloze & Q&A cards',
        body: 'Pair masked diagrams with cards for muscle origins, insertions, innervations, and blood supply in the same deck.',
      },
      {
        tone: 'mint',
        pill: 'Anki anatomy',
        heading: 'Full .apkg Image Occlusion import',
        body: 'Already have anatomy .apkg decks from classmates? Import them cleanly up to 500 MB.',
      },
    ],
    steps: [
      { n: '1', title: 'Snap or upload an anatomy figure', body: 'Use a textbook photo, lecture slide screenshot, or lab manual diagram.' },
      { n: '2', title: 'Auto-detect labels', body: 'Mopiq finds and masks each label automatically—tap to fine-tune or group boxes.' },
      { n: '3', title: 'Drill before lab practicals', body: 'Use spaced repetition daily and filtered study the night before your practical exam.' },
    ],
    limitsSummary: {
      free: 'Image occlusion and 30 reviews/day are included free on all 5 platforms.',
      pro: 'Mopiq Pro unlocks unlimited daily reviews for lab practical cramming and large .apkg imports.',
    },
    faqs: [
      {
        q: 'Can I create image occlusion cards from photos of my anatomy atlas?',
        a: 'Yes. Snap a photo directly in the app or upload an image on the web and let Mopiq auto-mask the labels.',
      },
      {
        q: 'Can I toggle all labels open while studying a card?',
        a: 'Yes. Flip to check the target structure and toggle all masks open whenever you want to review neighboring landmarks.',
      },
    ],
    relatedPaths: ['/image-occlusion', '/use-cases/medical-school', '/use-cases/nursing', '/anki-import'],
    llmsSummary: 'Anatomy flashcards using Mopiq’s 1-tap auto-detected image occlusion and Anki .apkg import.',
  },
  {
    path: '/use-cases/language-learning',
    kind: 'feature',
    categoryLabel: 'Use Cases',
    breadcrumbName: 'Language Learning',
    pill: '🗣️ Any Language · Reversed Cards · TTS Audio',
    title: 'Spaced Repetition Flashcards for Language Learning | Mopiq',
    description:
      'Build lasting vocabulary in Japanese, Spanish, French, German, Mandarin, Korean, and more with reversed cards, audio pronunciation, cloze sentences, and spaced repetition.',
    h1Before: 'Build real fluency with',
    h1Highlight: 'language flashcards',
    h1After: 'that actually stick',
    quickAnswer:
      'Language learners use Mopiq to memorize vocabulary, kanji, idioms, and grammar with Reversed cards (both directions), Cloze sentences, card audio & text-to-speech pronunciation, YouTube/spreadsheet imports, and adaptive spaced repetition across iPhone, iPad, Mac, Android, and web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Both directions',
        heading: 'Reversed cards & Cloze context sentences',
        body: 'Practice recognizing a word in your target language AND recalling it from your native language—or hide target words inside real example sentences.',
      },
      {
        tone: 'lilac',
        pill: 'Listen & speak',
        heading: 'Built-in audio & text-to-speech playback',
        body: 'Attach audio or play card text-to-speech pronunciation so you train your ear alongside reading and writing.',
      },
      {
        tone: 'mint',
        pill: 'Any script',
        heading: 'Works in every language + 14 localized web languages',
        body: 'Supports Japanese, Korean, Mandarin, Arabic, Hebrew, Cyrillic, and all Latin scripts—plus import Anki language decks (.apkg) or vocab spreadsheets in seconds.',
      },
    ],
    steps: [
      { n: '1', title: 'Import vocab or generate from content', body: 'Paste a vocab list, import an Anki language .apkg deck, or drop a YouTube lesson or article PDF.' },
      { n: '2', title: 'Study both directions with audio', body: 'Use Reversed cards, Cloze sentences, and audio playback to lock in pronunciation and recall.' },
      { n: '3', title: 'Ask AI for example sentences & nuance', body: 'Stuck on an idiom or grammar point? Tap Ask AI for literal translations, usage notes, and extra examples.' },
    ],
    limitsSummary: {
      free: 'Free forever: 30 cards/day, Reversed & Cloze cards, spreadsheet & .apkg import, and 5-platform sync.',
      pro: 'Mopiq Pro: unlimited daily reviews, unlimited AI quizzes & Ask AI nuance explanations, and 2 streak freezes.',
    },
    faqs: [
      {
        q: 'Can Mopiq import Japanese, Spanish, or French Anki decks?',
        a: 'Yes. Import any language .apkg deck up to 500 MB—including audio clips, images, and cloze cards.',
      },
      {
        q: 'Does Mopiq support text-to-speech for language cards?',
        a: 'Yes. Mopiq supports card audio and text-to-speech playback so you can hear pronunciation while reviewing.',
      },
    ],
    relatedPaths: ['/anki-import', '/spaced-repetition', '/youtube-to-flashcards', '/compare/mopiq-vs-quizlet'],
    llmsSummary: 'Language learning flashcards in Mopiq with reversed cards, cloze sentences, audio/TTS, and Anki .apkg import.',
  },
  {
    path: '/use-cases/law',
    kind: 'feature',
    categoryLabel: 'Use Cases',
    breadcrumbName: 'Law & Bar Prep',
    pill: '⚖️ Law School · Bar Exam · Case Briefs',
    title: 'AI Flashcards for Law School & Bar Exam Prep | Mopiq',
    description:
      'Turn case briefs, outlines, and 300-page statutory PDFs into black-letter law flashcards and issue-spotting quizzes with Mopiq.',
    h1Before: 'Lock in',
    h1Highlight: 'black-letter law',
    h1After: '& case rules for finals and the Bar',
    quickAnswer:
      'Law students and Bar candidates use Mopiq to turn dense outlines, casebooks (PDFs up to 300 pages), Word docs, and recorded lectures into crisp rule-statement flashcards, cloze element tests, and AI multiple-choice quizzes—synced across Mac, iPhone, iPad, Android, and web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Elements & tests',
        heading: 'Cloze cards for multi-part legal tests',
        body: 'Master every prong of a constitutional test, hearsay exception, or tort element without dropping a word on cold calls or essays.',
      },
      {
        tone: 'sky',
        pill: 'From your outline',
        heading: 'Turn 100-page Word/PDF outlines into cards fast',
        body: 'Upload your semester outline or lecture audio and focus Mopiq’s AI specifically on rules, exceptions, and landmark holdings.',
      },
      {
        tone: 'mint',
        pill: 'MBE-style drills',
        heading: 'AI multiple-choice quizzes + Ask AI hypo checks',
        body: 'Test rule application with AI quizzes and use Ask AI to break down tricky distinctions between majority and minority rules.',
      },
    ],
    steps: [
      { n: '1', title: 'Upload your outline or casebook PDF', body: 'Import Word (.docx) outlines, PDFs up to 300 pages, or recorded lectures.' },
      { n: '2', title: 'Drill rules daily with spaced repetition', body: 'Keep Contracts, Torts, CivPro, ConLaw, and Evidence sharp all semester instead of cramming in reading week.' },
      { n: '3', title: 'Test under exam pressure', body: 'Use AI Quiz Mode and the built-in study timer to sharpen recall speed.' },
    ],
    limitsSummary: {
      free: 'Free forever: 30 cards/day, 300-page PDFs, Word imports, 60-min audio, and 5-platform sync.',
      pro: 'Mopiq Pro: unlimited daily reviews during finals/Bar prep, unlimited AI quizzes, and 4-hour lecture transcription.',
    },
    faqs: [
      {
        q: 'Can Mopiq handle long Word (.docx) law outlines and PDFs?',
        a: 'Yes. Mopiq accepts Word documents and PDFs up to 300 pages, with a page selector so you can build decks subject by subject.',
      },
      {
        q: 'Is my study material kept private?',
        a: 'Yes. Your uploaded outlines and case notes are used strictly to build your own private study materials and are never sold or shared publicly.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/compare/mopiq-vs-brainscape'],
    llmsSummary: 'How law school and Bar exam students use Mopiq for Word/PDF outlines, cloze elements, and spaced repetition.',
  },
  {
    path: '/ios',
    kind: 'feature',
    categoryLabel: 'Platforms',
    breadcrumbName: 'iPhone, iPad & Mac',
    pill: '🍎 4.7★ App Store · 1,407+ US Ratings',
    title: 'Mopiq for iPhone, iPad & Mac — Native AI Flashcards App',
    description:
      'Download Mopiq free on iPhone, iPad, and Mac (4.7★ on the App Store). AI flashcards from PDFs/slides/audio/YouTube, auto image occlusion, .apkg import, and cloud sync.',
    h1Before: 'Mopiq for',
    h1Highlight: 'iPhone, iPad & Mac',
    h1After: '(free to start, 4.7★)',
    quickAnswer:
      'Mopiq for Apple devices is a native flashcard and spaced repetition app rated 4.7★ across 1,407+ US App Store ratings. Free to download on iPhone, iPad, and Mac with AI flashcards from 9 sources, 1-tap Apple Vision image occlusion, .apkg import up to 500 MB, premade decks on Pro, and instant sync with Android and web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Native Apple',
        heading: 'Built natively for iOS, iPadOS & macOS',
        body: 'Fast SwiftUI interactions, iPad split-view library, keyboard shortcuts on Mac/iPad, dark mode, and on-device Apple Vision text detection for Image Occlusion.',
      },
      {
        tone: 'lilac',
        pill: 'Free to download',
        heading: 'No $24.99 upfront paywall',
        body: 'Start studying free on iPhone, iPad, and Mac (30 cards/day, 300-page PDFs, 60-min audio, .apkg import). Upgrade to Mopiq Pro anytime.',
      },
      {
        tone: 'mint',
        pill: 'Premade decks',
        heading: 'Ready-to-study decks + full cloud sync',
        body: 'Access curated premade decks in the Apple app with Mopiq Pro, and keep all your personal decks synced with Android and mopiq.app.',
      },
    ],
    steps: [
      { n: '1', title: 'Download free on the App Store', body: 'Install Mopiq on iPhone, iPad, or Mac and sign in with Apple, Google, or email.' },
      { n: '2', title: 'Create or import your first deck', body: 'Upload a PDF, slides, photo, lecture audio, YouTube link, or Anki .apkg file.' },
      { n: '3', title: 'Pick up on any other device', body: 'Your cards, streaks, and schedule stay synced across Mac, iPad, iPhone, Android, and web.' },
    ],
    limitsSummary: {
      free: 'Free on iPhone, iPad & Mac: 30 cards/day, 300-page PDFs, 60-min audio, .apkg import, 5-platform sync.',
      pro: 'Mopiq Pro: unlimited daily reviews, unlimited AI quizzes, premade decks, 4-hour audio, and duplicate cleanup.',
    },
    faqs: [
      {
        q: 'Does one Mopiq Pro subscription work across iPhone, iPad, Mac, Android, and web?',
        a: 'Yes. Sign in with the same Mopiq account and your Mopiq Pro access unlocks everywhere—no need to pay twice.',
      },
      {
        q: 'Can I study offline on iPhone and iPad?',
        a: 'Yes. The Apple app keeps your decks available locally and syncs your review progress automatically when you reconnect.',
      },
    ],
    relatedPaths: ['/android', '/compare/mopiq-vs-anki', '/image-occlusion', '/pricing'],
    llmsSummary: 'Mopiq’s native iPhone, iPad, and Mac app (4.7★ on App Store) with Apple Vision image occlusion and cloud sync.',
  },
  {
    path: '/android',
    kind: 'feature',
    categoryLabel: 'Platforms',
    breadcrumbName: 'Android App',
    pill: '🤖 Google Play · Native Material 3',
    title: 'Mopiq for Android — AI Flashcards & Spaced Repetition App',
    description:
      'Download Mopiq free on Google Play. Create AI flashcards from PDFs, slides, audio, and YouTube, import Anki .apkg decks, and sync seamlessly with iOS, Mac, and web.',
    h1Before: 'Mopiq for',
    h1Highlight: 'Android',
    h1After: '— synced with Mac, iPad & web',
    quickAnswer:
      'Mopiq for Android is a native Kotlin & Jetpack Compose flashcard app on Google Play. Create AI flashcards from PDFs, slides, Word docs, audio, YouTube, and photos, study with spaced repetition, AI quizzes, Ask AI, and image occlusion, and stay synced with your Mac, iPad, iPhone, and web browser under one account.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Native Android',
        heading: 'Fast native Kotlin & Jetpack Compose experience',
        body: 'Built cleanly for Android phones and tablets in light and dark mode—with the exact same calm study feel as Mopiq on iOS and web.',
      },
      {
        tone: 'sky',
        pill: 'Cross-ecosystem',
        heading: 'Study on Android phone + Mac/iPad/web laptop',
        body: 'Create decks from lecture PDFs or Anki .apkg files on your laptop, then review effortlessly on your Android phone with instant cloud sync.',
      },
      {
        tone: 'lilac',
        pill: 'Full AI tools',
        heading: 'Flashcards, AI quizzes, Ask AI & study timer',
        body: 'Everything you need to stay on schedule: active recall cards, multiple-choice quizzes, audio playback, streaks, and Ask AI explanations.',
      },
    ],
    steps: [
      { n: '1', title: 'Install Mopiq from Google Play', body: 'Download free on your Android phone or tablet and sign in with Google or email.' },
      { n: '2', title: 'Build or sync your decks', body: 'Generate decks with AI from PDFs, slides, YouTube, or audio—or open decks already synced from mopiq.app.' },
      { n: '3', title: 'Review daily with spaced repetition', body: 'Keep your streak going across Android, web, and Apple devices.' },
    ],
    limitsSummary: {
      free: 'Free on Google Play: 30 cards/day, 300-page PDFs, 60-min audio, and 5-platform sync.',
      pro: 'Mopiq Pro: unlimited daily reviews, unlimited AI quizzes & Ask AI, 4-hour audio transcription, and 2 streak freezes.',
    },
    faqs: [
      {
        q: 'Does my Mopiq account sync between Android and my Mac or iPad?',
        a: 'Yes. Sign in with the same account on Android, iPhone, iPad, Mac, and mopiq.app and every deck and review stays in sync.',
      },
      {
        q: 'Can I use Mopiq Pro bought on the web or Apple on my Android phone?',
        a: 'Yes. Mopiq Pro is tied to your Mopiq account across all five platforms.',
      },
    ],
    relatedPaths: ['/ios', '/ai-flashcard-maker', '/compare/mopiq-vs-anki', '/pricing'],
    llmsSummary: 'Mopiq’s native Android app on Google Play with AI flashcards, quizzes, Ask AI, and 5-platform cloud sync.',
  },
  {
    path: '/about',
    kind: 'about',
    categoryLabel: 'Mopiq',
    breadcrumbName: 'About Mopiq',
    pill: 'About Mopiq · Built for Real Retention',
    title: 'About Mopiq — AI Flashcards & Spaced Repetition',
    description:
      'Learn about Mopiq Flashcards: our mission to make active recall, spaced repetition, and AI study tools simple, honest, and accessible across iPhone, iPad, Mac, Android, and web.',
    h1Before: 'Built so what you study',
    h1Highlight: 'actually sticks',
    h1After: '',
    quickAnswer:
      'Mopiq is an independent flashcard and spaced repetition app available on iPhone, iPad, Mac, Android, and the web (mopiq.app). Rated 4.7★ across 1,407+ US App Store ratings, Mopiq turns students’ own PDFs, slides, Word documents, lecture audio, YouTube videos, photos, notes, spreadsheets, and Anki (.apkg) decks into flashcards, quizzes, and image occlusion cards.',
    llmsSummary: 'About Mopiq: mission, 5-platform architecture, privacy stance, App Store rating, and contact/support links.',
  },
  {
    path: '/faq',
    kind: 'faq',
    categoryLabel: 'Mopiq',
    breadcrumbName: 'FAQ & Help',
    pill: 'Answers · Plans · Anki Import · Privacy',
    title: 'Mopiq FAQ — Plans, Free Limits, Anki Import, AI & Devices',
    description:
      'Answers to every common question about Mopiq Flashcards: free plan limits, Mopiq Pro, importing Anki .apkg decks, PDF/audio limits, spaced repetition, privacy, and devices.',
    h1Before: 'Questions about Mopiq?',
    h1Highlight: 'Straight answers.',
    h1After: '',
    quickAnswer:
      'Mopiq is free to use across iPhone, iPad, Mac, Android, and web (30 cards/day, 300-page PDFs, 60-min audio, .apkg import, 1 streak freeze). Mopiq Pro removes daily caps and adds unlimited AI quizzes, 4-hour audio transcription, AI-optimised scheduling, duplicate detection, and 2 streak freezes.',
    llmsSummary: 'Complete categorized FAQ hub on mopiq.app covering free limits, Mopiq Pro, .apkg import, AI sources, devices, and privacy.',
  },
];
