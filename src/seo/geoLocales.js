/**
 * Localized GEO web route utilities, UI chrome translations, and lazy locale loaders.
 *
 * Keeps English at root paths (`/compare/mopiq-vs-anki`, `/about`, `/faq`, ...)
 * and serves translated pre-rendered HTML at `/{locale}/...` (`/es/...`, `/de/...`,
 * `/fr/...`, `/pt/...`, `/ja/...`) with full `<link rel="alternate" hreflang="...">`
 * tags and crawlable `<a href="...">` links in the top language selector.
 */

export const DEFAULT_GEO_LOCALE = 'en';

export const GEO_LOCALES = [
  { code: 'en', hreflang: 'en', nativeName: 'English', flag: '/flags/en.png', prefix: '' },
  { code: 'es', hreflang: 'es', nativeName: 'Español', flag: '/flags/es.png', prefix: '/es' },
  { code: 'de', hreflang: 'de', nativeName: 'Deutsch', flag: '/flags/de.png', prefix: '/de' },
  { code: 'fr', hreflang: 'fr', nativeName: 'Français', flag: '/flags/fr.png', prefix: '/fr' },
  { code: 'pt', hreflang: 'pt', nativeName: 'Português', flag: '/flags/pt.png', prefix: '/pt' },
  { code: 'ja', hreflang: 'ja', nativeName: '日本語', flag: '/flags/ja.png', prefix: '/ja' },
];

export const NON_DEFAULT_GEO_LOCALES = GEO_LOCALES.filter((l) => l.code !== DEFAULT_GEO_LOCALE);

const LOCALE_BY_CODE = new Map(GEO_LOCALES.map((l) => [l.code, l]));

/**
 * Parse a route path into `{ locale, basePath }`.
 * Example: `/es/compare/mopiq-vs-anki` -> `{ locale: 'es', basePath: '/compare/mopiq-vs-anki' }`.
 * Example: `/compare/mopiq-vs-anki` -> `{ locale: 'en', basePath: '/compare/mopiq-vs-anki' }`.
 */
export function parseLocalizedGeoPath(rawPath) {
  const clean = String(rawPath || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const match = clean.match(/^\/(es|de|fr|pt|ja)(\/.*)$/);
  if (match) {
    return {
      locale: match[1],
      basePath: match[2].replace(/\/+$/, '') || '/',
    };
  }
  return { locale: DEFAULT_GEO_LOCALE, basePath: clean };
}

/**
 * Build the canonical path for a given base marketing path and locale.
 */
export function buildLocalizedGeoPath(basePath, locale) {
  const cleanBase = String(basePath || '/').replace(/\/+$/, '') || '/';
  const entry = LOCALE_BY_CODE.get(locale);
  if (!entry || !entry.prefix) return cleanBase;
  return `${entry.prefix}${cleanBase === '/' ? '' : cleanBase}`;
}

export function getGeoLocaleInfo(code) {
  return LOCALE_BY_CODE.get(code) || GEO_LOCALES[0];
}

/**
 * Dynamic lazy loaders so each non-English locale splits into its own Vite chunk.
 * Visitors on English routes or `/decks` download 0 bytes of translated GEO copy.
 */
const LOCALE_LOADERS = {
  es: () => import('./pages/locales/es.js'),
  de: () => import('./pages/locales/de.js'),
  fr: () => import('./pages/locales/fr.js'),
  pt: () => import('./pages/locales/pt.js'),
  ja: () => import('./pages/locales/ja.js'),
};

const localeCache = new Map();

export async function loadGeoLocalePack(locale) {
  if (!locale || locale === DEFAULT_GEO_LOCALE) return null;
  if (localeCache.has(locale)) return localeCache.get(locale);
  const loader = LOCALE_LOADERS[locale];
  if (!loader) return null;
  const mod = await loader();
  localeCache.set(locale, mod);
  return mod;
}

export function getCachedGeoLocalePack(locale) {
  return localeCache.get(locale) || null;
}

/** UI chrome translations for MarketingShell, MarketingPage, About, FaqPage, and MarketingFooter. */
export const GEO_UI = {
  en: {
    nav: { features: 'Features', compare: 'Compare', pricing: 'Pricing', faq: 'FAQ', login: 'Log in', myDecks: 'My decks', tryFree: 'Try Free', language: 'Language' },
    crumbHome: 'Home',
    quickAnswer: '✨ Quick answer',
    ctaWeb: 'Start studying free on web',
    ctaWebShort: 'Study on the Web',
    ctaIos: 'Download on iOS & Mac',
    ctaAndroid: 'Get it on Android',
    tableRoundup: '📊 Side-by-side overview',
    tableVs: (comp) => `📊 Mopiq vs ${comp} at a glance`,
    whyMopiq: '💡 Why students choose Mopiq',
    whichChoose: '🎯 Which one should you choose?',
    pickMopiq: '✅ When to pick Mopiq',
    pickComp: (comp) => `🤝 When to pick ${comp} instead`,
    detailedBreakdown: '🔍 Detailed breakdown',
    bestFor: 'Best for:',
    honestTradeoff: 'Honest tradeoff:',
    stepsSwitch: (comp) => `🚀 How to switch from ${comp} in 3 steps`,
    stepsFeature: '🚀 How it works in 3 steps',
    verifiedReview: 'Verified App Store review (4.7★ overall)',
    limitsHeading: '💎 Free plan & Mopiq Pro limits',
    freeForever: '🆓 Free forever',
    mopiqPro: '✨ Mopiq Pro',
    seePricing: 'See plans & pricing →',
    faqHeading: '❓ Frequently asked questions',
    exploreMore: '🧭 Explore more',
    finalHeading: 'Ready to remember more in less time?',
    finalSub: 'Start free on iPhone, iPad, Mac, Android, or right in your browser — no card required.',
    footerMeta: '4.7★ on the App Store · Available on iPhone, iPad, Mac, Android & Web',
    helpCenter: 'Help Center',
    footerHeadings: { Compare: 'Compare', 'AI Study Tools': 'AI Study Tools', 'Use Cases': 'Use Cases', Mopiq: 'Mopiq' },
    plansLabel: 'Plans',
    pricingLinkLabel: 'Pricing (Free & Pro)',
  },
  es: {
    nav: { features: 'Funciones', compare: 'Comparar', pricing: 'Precios', faq: 'Preguntas', login: 'Iniciar sesión', myDecks: 'Mis mazos', tryFree: 'Probar gratis', language: 'Idioma' },
    crumbHome: 'Inicio',
    quickAnswer: '✨ Respuesta rápida',
    ctaWeb: 'Empieza gratis en la web',
    ctaWebShort: 'Estudiar en la web',
    ctaIos: 'Descargar en iOS y Mac',
    ctaAndroid: 'Descargar en Android',
    tableRoundup: '📊 Comparativa lado a lado',
    tableVs: (comp) => `📊 Mopiq vs ${comp} de un vistazo`,
    whyMopiq: '💡 Por qué los estudiantes eligen Mopiq',
    whichChoose: '🎯 ¿Cuál te conviene elegir?',
    pickMopiq: '✅ Cuándo elegir Mopiq',
    pickComp: (comp) => `🤝 Cuándo elegir ${comp}`,
    detailedBreakdown: '🔍 Análisis detallado',
    bestFor: 'Ideal para:',
    honestTradeoff: 'Punto a considerar:',
    stepsSwitch: (comp) => `🚀 Cómo cambiar de ${comp} a Mopiq en 3 pasos`,
    stepsFeature: '🚀 Cómo funciona en 3 pasos',
    verifiedReview: 'Reseña verificada en App Store (4,7★ global)',
    limitsHeading: '💎 Plan gratuito y límites de Mopiq Pro',
    freeForever: '🆓 Gratis para siempre',
    mopiqPro: '✨ Mopiq Pro',
    seePricing: 'Ver planes y precios →',
    faqHeading: '❓ Preguntas frecuentes',
    exploreMore: '🧭 Explora más',
    finalHeading: '¿Listo para recordar más en menos tiempo?',
    finalSub: 'Empieza gratis en iPhone, iPad, Mac, Android o en tu navegador — sin tarjeta.',
    footerMeta: '4,7★ en App Store · Disponible en iPhone, iPad, Mac, Android y Web',
    helpCenter: 'Centro de ayuda',
    footerHeadings: { Compare: 'Comparar', 'AI Study Tools': 'Herramientas IA', 'Use Cases': 'Casos de uso', Mopiq: 'Mopiq' },
    plansLabel: 'Planes',
    pricingLinkLabel: 'Precios (Gratis y Pro)',
  },
  de: {
    nav: { features: 'Funktionen', compare: 'Vergleich', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', myDecks: 'Meine Decks', tryFree: 'Gratis starten', language: 'Sprache' },
    crumbHome: 'Startseite',
    quickAnswer: '✨ Kurze Antwort',
    ctaWeb: 'Kostenlos im Web lernen',
    ctaWebShort: 'Im Web lernen',
    ctaIos: 'Für iOS & Mac laden',
    ctaAndroid: 'Für Android holen',
    tableRoundup: '📊 Direktvergleich im Überblick',
    tableVs: (comp) => `📊 Mopiq vs. ${comp} auf einen Blick`,
    whyMopiq: '💡 Warum Lernende Mopiq wählen',
    whichChoose: '🎯 Welche App passt zu dir?',
    pickMopiq: '✅ Wann Mopiq die bessere Wahl ist',
    pickComp: (comp) => `🤝 Wann ${comp} besser passt`,
    detailedBreakdown: '🔍 Detaillierter Überblick',
    bestFor: 'Ideal für:',
    honestTradeoff: 'Ehrlicher Hinweis:',
    stepsSwitch: (comp) => `🚀 In 3 Schritten von ${comp} zu Mopiq wechseln`,
    stepsFeature: '🚀 So funktioniert es in 3 Schritten',
    verifiedReview: 'Verifizierte App-Store-Bewertung (4,7★ gesamt)',
    limitsHeading: '💎 Kostenloser Plan & Mopiq Pro',
    freeForever: '🆓 Dauerhaft kostenlos',
    mopiqPro: '✨ Mopiq Pro',
    seePricing: 'Preise & Pläne ansehen →',
    faqHeading: '❓ Häufig gestellte Fragen',
    exploreMore: '🧭 Mehr entdecken',
    finalHeading: 'Bereit, in weniger Zeit mehr zu behalten?',
    finalSub: 'Starte kostenlos auf iPhone, iPad, Mac, Android oder im Browser – ohne Kreditkarte.',
    footerMeta: '4,7★ im App Store · Für iPhone, iPad, Mac, Android & Web',
    helpCenter: 'Hilfe-Center',
    footerHeadings: { Compare: 'Vergleiche', 'AI Study Tools': 'KI-Lerntools', 'Use Cases': 'Anwendungen', Mopiq: 'Mopiq' },
    plansLabel: 'Pläne',
    pricingLinkLabel: 'Preise (Gratis & Pro)',
  },
  fr: {
    nav: { features: 'Fonctions', compare: 'Comparer', pricing: 'Tarifs', faq: 'FAQ', login: 'Connexion', myDecks: 'Mes paquets', tryFree: 'Essayer', language: 'Langue' },
    crumbHome: 'Accueil',
    quickAnswer: '✨ Réponse rapide',
    ctaWeb: 'Commencer gratuitement sur le web',
    ctaWebShort: 'Étudier sur le web',
    ctaIos: 'Télécharger sur iOS & Mac',
    ctaAndroid: 'Obtenir sur Android',
    tableRoundup: '📊 Comparatif côte à côte',
    tableVs: (comp) => `📊 Mopiq vs ${comp} en un coup d’œil`,
    whyMopiq: '💡 Pourquoi les étudiants choisissent Mopiq',
    whichChoose: '🎯 Lequel choisir ?',
    pickMopiq: '✅ Quand choisir Mopiq',
    pickComp: (comp) => `🤝 Quand choisir ${comp}`,
    detailedBreakdown: '🔍 Analyse détaillée',
    bestFor: 'Idéal pour :',
    honestTradeoff: 'Compromis honnête :',
    stepsSwitch: (comp) => `🚀 Passer de ${comp} à Mopiq en 3 étapes`,
    stepsFeature: '🚀 Comment ça marche en 3 étapes',
    verifiedReview: 'Avis vérifié sur l’App Store (4,7★ au total)',
    limitsHeading: '💎 Offre gratuite et limites Mopiq Pro',
    freeForever: '🆓 Gratuit pour toujours',
    mopiqPro: '✨ Mopiq Pro',
    seePricing: 'Voir les tarifs →',
    faqHeading: '❓ Questions fréquentes',
    exploreMore: '🧭 Explorer plus',
    finalHeading: 'Prêt à retenir plus en moins de temps ?',
    finalSub: 'Commencez gratuitement sur iPhone, iPad, Mac, Android ou navigateur — sans carte.',
    footerMeta: '4,7★ sur l’App Store · Disponible sur iPhone, iPad, Mac, Android & Web',
    helpCenter: 'Centre d’aide',
    footerHeadings: { Compare: 'Comparer', 'AI Study Tools': 'Outils IA', 'Use Cases': 'Cas d’usage', Mopiq: 'Mopiq' },
    plansLabel: 'Tarifs',
    pricingLinkLabel: 'Tarifs (Gratuit & Pro)',
  },
  pt: {
    nav: { features: 'Recursos', compare: 'Comparar', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', myDecks: 'Meus baralhos', tryFree: 'Testar grátis', language: 'Idioma' },
    crumbHome: 'Início',
    quickAnswer: '✨ Resposta rápida',
    ctaWeb: 'Comece grátis na web',
    ctaWebShort: 'Estudar na web',
    ctaIos: 'Baixar no iOS e Mac',
    ctaAndroid: 'Baixar no Android',
    tableRoundup: '📊 Visão geral lado a lado',
    tableVs: (comp) => `📊 Mopiq vs ${comp} em resumo`,
    whyMopiq: '💡 Por que estudantes escolhem o Mopiq',
    whichChoose: '🎯 Qual você deve escolher?',
    pickMopiq: '✅ Quando escolher o Mopiq',
    pickComp: (comp) => `🤝 Quando escolher o ${comp}`,
    detailedBreakdown: '🔍 Análise detalhada',
    bestFor: 'Melhor para:',
    honestTradeoff: 'Ponto a considerar:',
    stepsSwitch: (comp) => `🚀 Como migrar do ${comp} para o Mopiq em 3 passos`,
    stepsFeature: '🚀 Como funciona em 3 passos',
    verifiedReview: 'Avaliação verificada na App Store (4,7★ no geral)',
    limitsHeading: '💎 Plano gratuito e limites do Mopiq Pro',
    freeForever: '🆓 Grátis para sempre',
    mopiqPro: '✨ Mopiq Pro',
    seePricing: 'Ver planos e preços →',
    faqHeading: '❓ Perguntas frequentes',
    exploreMore: '🧭 Explore mais',
    finalHeading: 'Pronto para lembrar mais em menos tempo?',
    finalSub: 'Comece grátis no iPhone, iPad, Mac, Android ou navegador — sem cartão.',
    footerMeta: '4,7★ na App Store · Disponível para iPhone, iPad, Mac, Android e Web',
    helpCenter: 'Central de ajuda',
    footerHeadings: { Compare: 'Comparar', 'AI Study Tools': 'Ferramentas IA', 'Use Cases': 'Casos de uso', Mopiq: 'Mopiq' },
    plansLabel: 'Planos',
    pricingLinkLabel: 'Preços (Grátis e Pro)',
  },
  ja: {
    nav: { features: '機能', compare: '比較', pricing: '料金', faq: 'FAQ', login: 'ログイン', myDecks: 'デッキ一覧', tryFree: '無料で試す', language: '言語' },
    crumbHome: 'ホーム',
    quickAnswer: '✨ 要点まとめ',
    ctaWeb: 'Webで無料スタート',
    ctaWebShort: 'Webで学習する',
    ctaIos: 'iOS・Mac版を入手',
    ctaAndroid: 'Android版を入手',
    tableRoundup: '📊 主要アプリ比較表',
    tableVs: (comp) => `📊 Mopiq vs ${comp} 比較表`,
    whyMopiq: '💡 Mopiqが選ばれる理由',
    whichChoose: '🎯 どちらを選ぶべき？',
    pickMopiq: '✅ Mopiqがおすすめな人',
    pickComp: (comp) => `🤝 ${comp}がおすすめな人`,
    detailedBreakdown: '🔍 各アプリの詳細比較',
    bestFor: 'おすすめ用途：',
    honestTradeoff: '注意点：',
    stepsSwitch: (comp) => `🚀 ${comp}からMopiqへ移行する3ステップ`,
    stepsFeature: '🚀 3ステップの使い方',
    verifiedReview: 'App Storeレビュー（総合4.7★）',
    limitsHeading: '💎 無料プランとMopiq Proの違い',
    freeForever: '🆓 ずっと無料',
    mopiqPro: '✨ Mopiq Pro',
    seePricing: '料金プランを見る →',
    faqHeading: '❓ よくある質問',
    exploreMore: '🧭 関連ページを見る',
    finalHeading: '短い時間で、もっと確実に覚えよう。',
    finalSub: 'iPhone・iPad・Mac・Android・ブラウザで今すぐ無料スタート（カード登録不要）。',
    footerMeta: 'App Store 4.7★ · iPhone・iPad・Mac・Android・Web対応',
    helpCenter: 'ヘルプセンター',
    footerHeadings: { Compare: '比較', 'AI Study Tools': 'AI学習ツール', 'Use Cases': '用途・分野別', Mopiq: 'Mopiq' },
    plansLabel: '料金',
    pricingLinkLabel: '料金プラン（無料・Pro）',
  },
};

export function getGeoUi(locale) {
  return GEO_UI[locale] || GEO_UI.en;
}
