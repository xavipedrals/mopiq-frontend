/**
 * Single source of truth for Mopiq's homepage FAQs.
 * Consumed by Home.vue (via homeLandingData.ts), src/seo.js (runtime FAQPage JSON-LD),
 * and scripts/prerender.mjs (build-time static HTML + llms.txt).
 *
 * NOTE: Keep as plain ESM JavaScript (no TypeScript syntax) so Node scripts and
 * `node --test` can import it directly.
 */

/**
 * @typedef {{ type: 'text', text: string } | { type: 'route', to: string, label: string }} FaqSegment
 * @typedef {{ q: string, parts: FaqSegment[][] }} FaqEntry
 */

/** @type {FaqEntry[]} */
export const HOME_FAQ_ITEMS = [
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
          text: 'When you want to study without daily caps, Mopiq Pro unlocks unlimited daily card reviews, unlimited AI quiz questions, AI-optimised review scheduling, ready-to-study premade decks in the Apple app, lecture audio transcription up to 4 hours, and 2 streak freeze slots. Pro is available as a monthly or discounted yearly plan in your local currency on the App Store, Google Play, or at ',
        },
        { type: 'route', to: '/pricing', label: 'mopiq.app/pricing' },
        { type: 'text', text: '.' },
      ],
      [
        {
          type: 'text',
          text: 'Subscriptions renew automatically until cancelled. Cancel anytime from your App Store, Google Play, or Paddle receipt before your renewal date, and Pro stays active through the end of the period you paid for.',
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
          text: 'Because we want great study tools to be within reach of every student, whatever their budget. That’s why Mopiq has a free plan you can keep using, and Mopiq Pro is priced for a student’s budget with extra savings on the yearly plan.',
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

/** @type {Array<{ q: string, a: string }>} */
export const PRICING_FAQ_ITEMS = [
  {
    q: 'When will I be charged?',
    a: 'Your first payment is taken at checkout. Monthly plans renew each month and yearly plans renew once a year, until you cancel. Web subscriptions do not include a free trial.',
  },
  {
    q: 'Can I switch or cancel later?',
    a: 'Yes. Monthly and yearly plans renew automatically until you cancel from the link in your Paddle receipt. After you cancel, Mopiq Pro stays active until the end of the period you already paid for.',
  },
  {
    q: 'I already subscribe in the iPhone app.',
    a: 'Log in with the same Mopiq account first. If Mopiq Pro is already active, you’re all set and don’t need to buy it again.',
  },
  {
    q: 'Is payment secure?',
    a: 'Checkout is handled by Paddle, our payment partner. Mopiq never sees or stores your card details.',
  },
];

/**
 * Flatten a structured FaqEntry into plain text suitable for Schema.org FAQPage JSON-LD.
 * @param {FaqEntry} entry
 */
export function faqEntryToPlainText(entry) {
  return entry.parts
    .map((para) => para.map((seg) => (seg.type === 'route' ? seg.label : seg.text)).join(''))
    .join('\n\n');
}
