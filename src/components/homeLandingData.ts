export interface StudyDemoCard {
  tag: string;
  q: string;
  a: string;
}

export interface StudyRate {
  id: 'again' | 'hard' | 'good' | 'easy';
  label: string;
  interval: string;
  icon: string;
}

export interface QuizDemoItem {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface HeartMask {
  n: number;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
  target?: boolean;
}

export interface AiScriptLine {
  role: 'me' | 'ai';
  text: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  initials: string;
}

export interface FaqEntry {
  q: string;
  parts: Array<
    | { type: 'text'; text: string }
    | { type: 'route'; to: string; label: string }
  >[];
}

export const LANDING_ICONS: Record<string, string> = {
  iphone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M11 18.6h2"/>',
  ipad: '<rect x="4" y="2.5" width="16" height="19" rx="2.4"/><path d="M11 18.6h2"/>',
  mac: '<rect x="4" y="4.5" width="16" height="11" rx="1.6"/><path d="M2 19h20"/>',
  android: '<path d="M5 17.5V15a7 7 0 0 1 14 0v2.5z"/><path d="M8.4 9.3 6.8 6.7M15.6 9.3l1.6-2.6"/><circle cx="9.4" cy="13.8" r=".7" fill="currentColor"/><circle cx="14.6" cy="13.8" r=".7" fill="currentColor"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
  cards: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M3.5 12h17"/>',
  quiz: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m8 12.3 2.7 2.7L16.3 9"/>',
  occlusion: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><rect x="7" y="7" width="6" height="4" rx="1"/><path d="m7 17 3.4-3.4 2.4 2.4 1.6-1.6L17 17"/>',
  repeat: '<path d="M4.5 11a7.5 7.5 0 0 1 13.4-4.2L19.5 8.5M19.5 4v4.5H15M19.5 13a7.5 7.5 0 0 1-13.4 4.2L4.5 15.5M4.5 20v-4.5H9"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M10 2.5h4M18.3 6.7l1.3-1.3"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  sparkle: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5v5M16 18h5"/>',
  star: '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="currentColor" stroke="none"/>',
  audio: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
  slides: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.4 5 2.6-5 2.6z"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};

const FACE_RING =
  'M 10 20 C 4.486 20 0 15.514 0 10 C 0 4.486 4.486 0 10 0 C 15.514 0 20 4.486 20 10 C 20 15.514 15.514 20 10 20 Z M 10 1.25 C 5.175 1.25 1.25 5.175 1.25 10 C 1.25 14.825 5.175 18.75 10 18.75 C 14.825 18.75 18.75 14.825 18.75 10 C 18.75 5.175 14.825 1.25 10 1.25 Z';
const FACE_EYES =
  'M 13.125 8.75 C 12.436 8.75 11.875 8.189 11.875 7.5 C 11.875 6.811 12.436 6.25 13.125 6.25 C 13.814 6.25 14.375 6.811 14.375 7.5 C 14.375 8.189 13.814 8.75 13.125 8.75 Z M 6.875 8.75 C 6.186 8.75 5.625 8.189 5.625 7.5 C 5.625 6.811 6.186 6.25 6.875 6.25 C 7.564 6.25 8.125 6.811 8.125 7.5 C 8.125 8.189 7.564 8.75 6.875 8.75 Z';

export const STUDY_RATES: StudyRate[] = [
  {
    id: 'again',
    label: 'Again',
    interval: '1 min',
    icon: `${FACE_RING} M 14.934 13.471 C 14.876 13.354 13.472 10.625 10 10.625 C 6.529 10.625 5.124 13.354 5.066 13.47 C 4.912 13.778 5.037 14.151 5.343 14.306 C 5.651 14.461 6.026 14.338 6.183 14.032 C 6.228 13.944 7.319 11.875 10 11.875 C 12.681 11.875 13.772 13.944 13.816 14.03 C 13.925 14.249 14.146 14.375 14.376 14.375 C 14.469 14.375 14.565 14.354 14.655 14.309 C 14.963 14.155 15.089 13.779 14.934 13.471 Z ${FACE_EYES}`,
  },
  {
    id: 'hard',
    label: 'Hard',
    interval: '5 min',
    icon: `${FACE_RING} ${FACE_EYES} M 14.375 13.125 C 14.375 12.78 14.095 12.5 13.75 12.5 L 6.25 12.5 C 5.905 12.5 5.625 12.78 5.625 13.125 C 5.625 13.47 5.905 13.75 6.25 13.75 L 13.75 13.75 C 14.095 13.75 14.375 13.47 14.375 13.125 Z`,
  },
  {
    id: 'good',
    label: 'Good',
    interval: '10 min',
    icon: `${FACE_RING} M 15.559 12.155 C 15.713 11.847 15.589 11.476 15.283 11.32 C 14.976 11.165 14.601 11.287 14.443 11.592 C 14.397 11.68 13.287 13.75 10 13.75 C 6.721 13.75 5.608 11.69 5.557 11.593 C 5.403 11.285 5.028 11.161 4.72 11.316 C 4.412 11.47 4.287 11.846 4.441 12.155 C 4.499 12.271 5.911 15 10 15 C 14.089 15 15.501 12.271 15.559 12.155 Z ${FACE_EYES}`,
  },
  {
    id: 'easy',
    label: 'Easy',
    interval: '4 days',
    icon: `${FACE_RING} M 15.559 12.155 C 15.713 11.847 15.589 11.476 15.283 11.32 C 14.976 11.165 13.287 11.32 10 11.32 C 6.721 11.32 5.028 11.161 4.72 11.316 C 4.412 11.47 4.287 11.846 4.441 12.155 C 4.499 12.271 5.911 16.45 10 16.45 C 14.089 16.45 15.501 12.271 15.559 12.155 Z ${FACE_EYES}`,
  },
];

export const STUDY_DEMO_CARDS: StudyDemoCard[] = [
  {
    tag: 'Neuroanatomy',
    q: 'Which nerve is damaged in wrist drop?',
    a: 'The radial nerve. It supplies the muscles that extend the wrist and fingers.',
  },
  {
    tag: 'Cardiology',
    q: 'Which structure is the natural pacemaker of the heart?',
    a: 'The sinoatrial (SA) node in the upper wall of the right atrium.',
  },
  {
    tag: 'Spanish · C1',
    q: 'What does “buscarle tres pies al gato” mean?',
    a: 'To overcomplicate things or look for problems that aren’t there.',
  },
];

export const QUIZ_DEMO_ITEMS: QuizDemoItem[] = [
  {
    q: 'Which electrolyte disturbance classically causes peaked T waves on an ECG?',
    options: ['Hypokalaemia', 'Hyperkalaemia', 'Hypocalcaemia', 'Hypernatraemia'],
    answer: 1,
    why: 'Raised potassium speeds up repolarisation, so T waves become tall and narrow.',
  },
  {
    q: 'Which enzyme does aspirin irreversibly inhibit?',
    options: ['Lipoxygenase', 'Phospholipase A2', 'Cyclooxygenase', 'Thromboxane synthase'],
    answer: 2,
    why: 'Aspirin acetylates COX-1 and COX-2, blocking thromboxane A2 for the platelet’s lifetime.',
  },
  {
    q: 'Which part of the nephron is impermeable to water?',
    options: ['Proximal tubule', 'Thick ascending limb', 'Collecting duct', 'Thin descending limb'],
    answer: 1,
    why: 'The thick ascending limb pumps out salt but not water, which dilutes the tubular fluid.',
  },
];

// Exact 21 auto-detected masks from Mopiq's iOS Apple Vision ImageOcclusionTextRequest
export const HEART_MASKS: HeartMask[] = [
  { n: 1, label: 'Ascending aorta', left: 19.11, top: 4.79, width: 15.49, height: 4.27 },
  { n: 2, label: 'Pulmonary trunk', left: 42.85, top: 4.5, width: 15.6, height: 3.96 },
  { n: 3, label: 'Superior vena cava', left: 7.66, top: 12.81, width: 18.01, height: 4.08 },
  { n: 4, label: 'Sinoatrial node', left: 7.75, top: 37.75, width: 14.5, height: 3.45, target: true },
  { n: 5, label: 'Left auricle', left: 75.69, top: 29.81, width: 10.66, height: 3.31 },
  { n: 6, label: 'Conus arteriosus', left: 75.67, top: 38.41, width: 16.07, height: 3.71 },
  { n: 7, label: 'Bicuspid (mitral) valve', left: 75.67, top: 42.68, width: 20.33, height: 3.71 },
  { n: 8, label: 'Papillary muscle', left: 75.69, top: 48.03, width: 15.47, height: 3.4 },
  { n: 9, label: 'Trabeculae carneae', left: 75.71, top: 52.32, width: 18.39, height: 3.09 },
  { n: 10, label: 'Purkinje fibers', left: 75.69, top: 60.83, width: 13.62, height: 3.4 },
  { n: 11, label: 'Atrioventricular node', left: 2.91, top: 50.43, width: 19.17, height: 3.4 },
  { n: 12, label: 'Atrioventricular bundle', left: 1.27, top: 53.92, width: 20.8, height: 3.09 },
  { n: 13, label: 'Orifice of', left: 11.62, top: 61.58, width: 8.98, height: 3.23 },
  { n: 14, label: 'coronary sinus', left: 11.4, top: 64.95, width: 14.06, height: 3.65 },
  { n: 15, label: 'Tricuspid valve', left: 12.51, top: 70.65, width: 13.86, height: 3.77 },
  { n: 16, label: 'Chordae tendineae', left: 10.53, top: 76.85, width: 17.65, height: 3.09 },
  { n: 17, label: 'Interventricular septum', left: 75.46, top: 74.98, width: 21.49, height: 3.78 },
  { n: 18, label: '(muscular part)', left: 75.45, top: 78.38, width: 14.65, height: 3.84 },
  { n: 19, label: 'Purkinje fibers', left: 37.91, top: 84.03, width: 13.43, height: 3.4 },
  { n: 20, label: 'Septomarginal trabecula', left: 53.08, top: 89.88, width: 22.55, height: 3.71 },
  { n: 21, label: '(moderator band)', left: 53.12, top: 93.39, width: 16.35, height: 3.09 },
];

export const AI_SCRIPT: AiScriptLine[] = [
  { role: 'me', text: 'Explain like I’m 5' },
  {
    role: 'ai',
    text: 'The sinoatrial node is the heart’s built-in drummer. Every beat starts with its tiny electrical tap in the upper right chamber.',
  },
  { role: 'me', text: 'What happens if it fails?' },
  {
    role: 'ai',
    text: 'The AV node steps in as the backup drummer—a bit slower, around 40–60 beats a minute—so your heart keeps pumping.',
  },
];

export const REVIEW_ROW_TOP: ReviewItem[] = [
  { id: 'lucy', name: 'Lucy', initials: 'L' },
  { id: 'tootrey', name: 'TootRey', initials: 'T' },
  { id: 'anakolll', name: 'Anakolll', initials: 'A' },
  { id: 'rolando', name: 'Rolando', initials: 'R' },
  { id: 'sam', name: 'Sam', initials: 'S' },
  { id: 'joy', name: 'Joy', initials: 'J' },
];

export const REVIEW_ROW_BOTTOM: ReviewItem[] = [
  { id: 'valihovk', name: 'Valihovk', initials: 'V' },
  { id: 'swobat', name: 'Swobat', initials: 'S' },
  { id: 'marcus', name: 'Marcus', initials: 'M' },
  { id: 'lerni', name: 'Lerni', initials: 'L' },
  { id: 'zso', name: 'Zso', initials: 'Z' },
  { id: 'clinsch', name: 'Clinsch', initials: 'C' },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    q: 'What is Mopiq and how does it help me study?',
    parts: [
      [
        {
          type: 'text',
          text: 'Mopiq turns whatever you’re studying from — lecture slides, a PDF, your notes, a photo of a textbook page, a recorded lecture or a YouTube video — into flashcards and quizzes you can actually learn from. Ask AI explains any card you get stuck on.',
        },
      ],
      [
        {
          type: 'text',
          text: 'And it makes sure what you learn stays learned: every time you review a card you rate how well you knew it, and Mopiq brings it back right before you would forget it — hard cards sooner, easy ones later — so your study time goes where it’s needed.',
        },
      ],
    ],
  },
  {
    q: 'Why is this better than ChatGPT, Gemini or any other LLM?',
    parts: [
      [
        {
          type: 'text',
          text: 'A general LLM answers questions. Mopiq runs your whole study cycle. It is purpose-built for studying: flashcards with spaced repetition, quizzes and mock exams, image occlusion, a study timer and AI explanations, all built from your own material and all in one place.',
        },
      ],
      [
        {
          type: 'text',
          text: 'Ask ChatGPT for a summary and you get text you still have to learn. Upload the same chapter to Mopiq and you get something to study, and a schedule to study it in.',
        },
      ],
    ],
  },
  {
    q: 'How do active recall and spaced repetition work in Mopiq?',
    parts: [
      [
        {
          type: 'text',
          text: 'Active recall means testing yourself instead of rereading. Every card shows you the question first: you answer from memory, flip it, and rate how well you knew it — Again, Hard, Good or Easy. Pulling an answer out of your memory is what makes it stick, and it shows you straight away what you don’t know yet.',
        },
      ],
      [
        {
          type: 'text',
          text: 'Spaced repetition decides when each card comes back. A new card returns after a few minutes, then the next day, then a few days later, then weeks later: each gap grows with how easily you remembered it. A card you forget goes back to short steps, so you catch it again before it slips away. It is the proven method Anki is built on.',
        },
      ],
      [
        {
          type: 'text',
          text: 'Mopiq runs that schedule for you. Open a deck and it gives you exactly the cards that are due today, with nothing to plan by hand.',
        },
      ],
    ],
  },
  {
    q: 'Is everything built from my own materials?',
    parts: [
      [
        {
          type: 'text',
          text: 'Yes, that’s the point. Upload your notes, textbooks, slides or a recorded lecture, and every card and quiz is built from exactly what you’ll be tested on, not from random internet content.',
        },
      ],
      [
        {
          type: 'text',
          text: 'Mopiq takes PDFs (up to 300 pages), slides, Word documents, photos of your notes or a textbook page, lecture audio, YouTube videos, pasted text and spreadsheets. You can also import an existing Anki deck, or, if you have no material yet, describe the topic and start from there.',
        },
      ],
    ],
  },
  {
    q: 'Can I import my decks from Anki?',
    parts: [
      [
        {
          type: 'text',
          text: 'Yes. Export a deck from Anki as an .apkg file (up to 500 MB) and import it into Mopiq, in the app or on the web. Your cards come across, including images, cloze cards and image occlusion, so you can keep studying the decks you already have.',
        },
      ],
    ],
  },
  {
    q: 'Can I use it for any subject and any language?',
    parts: [
      [
        {
          type: 'text',
          text: 'Yes to both. Mopiq is used for medicine, nursing, law, the sciences, computing, languages, history and more — anything you can bring notes, slides or a textbook for. Image occlusion is built for anatomy, diagrams and maps.',
        },
      ],
      [
        {
          type: 'text',
          text: 'It also works in every language: upload material in the language you study in, and your cards come back in that same language. The Mopiq website is available in 14 languages.',
        },
      ],
    ],
  },
  {
    q: 'Is it free, and what are the plans and limits?',
    parts: [
      [
        {
          type: 'text',
          text: 'Yes, you can use Mopiq for free, for as long as you like — no card required. A free account includes creating your own decks, syncing across iPhone, iPad, Mac, Android and web, studying up to 30 cards per day with spaced repetition, trying AI quizzes within your daily allowance, uploading PDFs up to 300 pages, transcribing lecture audio up to 60 minutes, and holding 1 streak freeze slot.',
        },
      ],
      [
        {
          type: 'text',
          text: 'When you want to study without daily caps, Mopiq Plus unlocks unlimited daily card reviews, unlimited AI quiz questions, AI-optimised review scheduling, ready-to-study premade decks in the Apple app, lecture audio transcription up to 4 hours, and 2 streak freeze slots. Plus is available as a monthly or discounted yearly plan in your local currency on the App Store, Google Play, or at ',
        },
        { type: 'route', to: '/pricing', label: 'mopiq.app/pricing' },
        { type: 'text', text: '.' },
      ],
      [
        {
          type: 'text',
          text: 'Subscriptions renew automatically until cancelled. Cancel anytime from your App Store, Google Play, or Paddle receipt before your renewal date, and Plus stays active through the end of the period you paid for.',
        },
      ],
    ],
  },
  {
    q: 'Why is Mopiq so affordable?',
    parts: [
      [
        {
          type: 'text',
          text: 'Because we want great study tools to be within reach of every student, whatever their budget. That’s why Mopiq has a free plan you can keep using, and Plus is priced for a student’s budget with extra savings on the yearly plan.',
        },
      ],
    ],
  },
  {
    q: 'Can I track my progress and study with friends?',
    parts: [
      [
        {
          type: 'text',
          text: 'Yes. Mopiq tracks your study streak (with automatic streak freezes), your review history and how each deck is coming along. To study with classmates, share a deck with a link: everyone studies the same cards, and your own progress stays private.',
        },
      ],
    ],
  },
  {
    q: 'Which devices does Mopiq work on?',
    parts: [
      [
        {
          type: 'text',
          text: 'iPhone, iPad, Mac, Android and the web. Sign in with the same account everywhere and your decks, cards and study progress stay in sync.',
        },
      ],
    ],
  },
  {
    q: 'Is my data private and secure?',
    parts: [
      [
        {
          type: 'text',
          text: 'Your documents and study material belong to you. They are stored securely and used only to build your own study material, never sold. You can delete your account and all its data at any time. The full policy is on the ',
        },
        { type: 'route', to: '/privacy', label: 'Privacy page' },
        { type: 'text', text: '.' },
      ],
    ],
  },
];
