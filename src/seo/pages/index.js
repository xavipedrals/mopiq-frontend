import { COMPARISON_PAGES } from './comparisons.js';
import { FEATURE_PAGES } from './features.js';
import { USE_CASE_AND_PLATFORM_PAGES } from './useCasesAndPlatforms.js';

export const ALL_MARKETING_PAGES = [
  ...COMPARISON_PAGES,
  ...FEATURE_PAGES,
  ...USE_CASE_AND_PLATFORM_PAGES,
];

export const MARKETING_PAGE_BY_PATH = new Map(
  ALL_MARKETING_PAGES.map((page) => [page.path, page]),
);

export const FOOTER_LINK_GROUPS = [
  {
    heading: 'Compare',
    links: [
      { to: '/compare/mopiq-vs-anki', label: 'Mopiq vs Anki' },
      { to: '/compare/mopiq-vs-quizlet', label: 'Mopiq vs Quizlet' },
      { to: '/compare/mopiq-vs-gizmo', label: 'Mopiq vs Gizmo' },
      { to: '/compare/mopiq-vs-knowt', label: 'Mopiq vs Knowt' },
      { to: '/compare/mopiq-vs-remnote', label: 'Mopiq vs RemNote' },
      { to: '/compare/mopiq-vs-noji', label: 'Mopiq vs Noji' },
      { to: '/compare/mopiq-vs-brainscape', label: 'Mopiq vs Brainscape' },
      { to: '/best-anki-alternatives', label: 'Best Anki Alternatives' },
      { to: '/best-flashcard-apps', label: 'Best Flashcard Apps' },
      { to: '/quizlet-alternatives', label: 'Quizlet Alternatives' },
    ],
  },
  {
    heading: 'AI Study Tools',
    links: [
      { to: '/ai-flashcard-maker', label: 'AI Flashcard Maker' },
      { to: '/pdf-to-flashcards', label: 'PDF to Flashcards' },
      { to: '/powerpoint-to-flashcards', label: 'Slides to Flashcards' },
      { to: '/youtube-to-flashcards', label: 'YouTube to Flashcards' },
      { to: '/audio-to-flashcards', label: 'Audio to Flashcards' },
      { to: '/notes-to-flashcards', label: 'Notes & Photos to Cards' },
      { to: '/ai-quiz-generator', label: 'AI Quiz Generator' },
      { to: '/image-occlusion', label: 'Image Occlusion' },
      { to: '/spaced-repetition', label: 'Spaced Repetition' },
      { to: '/anki-import', label: 'Anki (.apkg) Import' },
    ],
  },
  {
    heading: 'Use Cases',
    links: [
      { to: '/use-cases/medical-school', label: 'Medical School & USMLE' },
      { to: '/use-cases/nursing', label: 'Nursing School' },
      { to: '/use-cases/anatomy', label: 'Anatomy & Diagrams' },
      { to: '/use-cases/language-learning', label: 'Language Learning' },
      { to: '/use-cases/law', label: 'Law & Bar Prep' },
    ],
  },
  {
    heading: 'Mopiq',
    links: [
      { to: '/ios', label: 'iPhone, iPad & Mac' },
      { to: '/android', label: 'Android App' },
      { to: '/pricing', label: 'Pricing (Free & Pro)' },
      { to: '/about', label: 'About Mopiq' },
      { to: '/faq', label: 'FAQ & Help' },
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Service' },
      { to: '/refund', label: 'Refund Policy' },
    ],
  },
];
