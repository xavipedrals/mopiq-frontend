/**
 * Localized Mopiq Help Center (/support) across all 14 Mopiq web languages.
 * Plain ESM JS so Vue components, seoPaths.js, seo.js, tests, and prerender.mjs
 * all share one source of truth.
 */

export const SUPPORT_LOCALES = [
  { code: 'en', hreflang: 'en', nativeName: 'English', flag: '/flags/en.png', prefix: '', dir: 'ltr' },
  { code: 'es', hreflang: 'es', nativeName: 'Español', flag: '/flags/es.png', prefix: '/es', dir: 'ltr' },
  { code: 'pt', hreflang: 'pt', nativeName: 'Português', flag: '/flags/pt.png', prefix: '/pt', dir: 'ltr' },
  { code: 'fr', hreflang: 'fr', nativeName: 'Français', flag: '/flags/fr.png', prefix: '/fr', dir: 'ltr' },
  { code: 'it', hreflang: 'it', nativeName: 'Italiano', flag: '/flags/it.png', prefix: '/it', dir: 'ltr' },
  { code: 'ja', hreflang: 'ja', nativeName: '日本語', flag: '/flags/ja.png', prefix: '/ja', dir: 'ltr' },
  { code: 'de', hreflang: 'de', nativeName: 'Deutsch', flag: '/flags/de.png', prefix: '/de', dir: 'ltr' },
  { code: 'nb', hreflang: 'nb', nativeName: 'Norsk bokmål', flag: '/flags/nb.png', prefix: '/nb', dir: 'ltr' },
  { code: 'nl', hreflang: 'nl', nativeName: 'Nederlands', flag: '/flags/nl.png', prefix: '/nl', dir: 'ltr' },
  { code: 'sv', hreflang: 'sv', nativeName: 'Svenska', flag: '/flags/sv.png', prefix: '/sv', dir: 'ltr' },
  { code: 'he', hreflang: 'he', nativeName: 'עברית', flag: '/flags/he.png', prefix: '/he', dir: 'rtl' },
  { code: 'fi', hreflang: 'fi', nativeName: 'Suomi', flag: '/flags/fi.png', prefix: '/fi', dir: 'ltr' },
  { code: 'da', hreflang: 'da', nativeName: 'Dansk', flag: '/flags/da.png', prefix: '/da', dir: 'ltr' },
  { code: 'zh-Hans', hreflang: 'zh-Hans', nativeName: '简体中文', flag: '/flags/zh-Hans.png', prefix: '/zh-Hans', dir: 'ltr' },
];

const SUPPORT_LOCALE_BY_CODE = new Map(SUPPORT_LOCALES.map((l) => [l.code, l]));

export function buildSupportPath(locale) {
  const entry = SUPPORT_LOCALE_BY_CODE.get(locale);
  if (!entry || !entry.prefix) return '/support';
  return `${entry.prefix}/support`;
}

export function parseSupportPath(rawPath) {
  const clean = String(rawPath || '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (clean === '/support') return { isSupport: true, locale: 'en' };
  const match = clean.match(/^\/(es|pt|fr|it|ja|de|nb|nl|sv|he|fi|da|zh-Hans)\/support$/);
  if (match) return { isSupport: true, locale: match[1] };
  return { isSupport: false, locale: null };
}

export function getSupportLocaleInfo(code) {
  return SUPPORT_LOCALE_BY_CODE.get(code) || SUPPORT_LOCALES[0];
}

const SUPPORT_PAGES = {
  en: {
    title: 'Help Center & Support — Mopiq Flashcards',
    description: 'Get help with Mopiq Flashcards: creating decks, adding cards, logging in, checking your email, cancelling subscriptions, refunds, and contacting support@mopiq.app.',
    crumbHome: 'Home',
    breadcrumbName: 'Help Center & Support',
    pill: '💬 Help Center · Mopiq Flashcards',
    h1Before: 'How can we',
    h1Highlight: 'help you',
    h1After: 'study?',
    welcomeTitle: '👋 Welcome to the Mopiq Help Center',
    welcomeBefore: 'Find quick step-by-step answers below, browse our full',
    welcomeFaq: 'FAQ',
    welcomeAfter: ', or email our support team directly at',
    emailCta: '✉️ Email support@mopiq.app',
    guidesHeading: '📚 Getting Started & Account Guides',
    quickLinksHeading: '🔗 Quick Links',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ Full FAQ', sub: 'Plans, free limits, AI sources & devices' },
      { to: '/refund', tone: 'mint', title: '💳 Cancellations & Refunds', sub: 'App Store, Google Play & Paddle web billing' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Account & Data Deletion', sub: 'Delete selected data or close your account' },
      { to: '/privacy', tone: 's1', title: '🔒 Privacy & Terms', sub: 'Privacy Policy & Terms of Service' },
    ],
    bottomTitle: 'Can’t find what you’re looking for?',
    bottomBefore: 'Send us a note at',
    bottomAfter: 'with the email on your Mopiq account and the device you’re using — we’re happy to help.',
    openWeb: 'Open Mopiq Web',
    articles: [
      {
        q: '📄 How to create a deck',
        paragraphs: [
          'Open Mopiq on iPhone, iPad, Mac, Android, or mopiq.app and tap the + (New Deck) button.',
          'You can create an empty deck to add cards manually, generate cards automatically with AI from a PDF, PowerPoint slides, Word document, lecture audio, YouTube video, textbook/note photo, or pasted notes, paste a spreadsheet (CSV/TSV), or import an Anki (.apkg) deck.',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'See all 9 ways to create decks',
      },
      {
        q: '🃏 How to add cards to a deck',
        paragraphs: [
          'Open any deck and tap Add Card to create Basic (front/back), Cloze (fill-in-the-blank), Reversed, or Image Occlusion cards with text, formatting, images, and audio.',
          'You can also add multiple cards at once by pasting a spreadsheet or running AI generation from new lecture notes directly into an existing deck.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Learn about Image Occlusion cards',
      },
      {
        q: '🔑 I can’t log in to my account',
        paragraphs: [
          'First, double-check which flashcard app your account belongs to. Several separate apps share the “Anki” style (such as AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro, and Mopiq). We are completely independent companies — if your account was created on ankiweb.net, that login only works on AnkiWeb/AnkiMobile (though you can export any Anki deck as an .apkg file and import it into Mopiq).',
          'If you already have a Mopiq account, make sure you sign in with the exact same method you originally used (Continue with Apple, Continue with Google, or Email & Password). Still stuck? Email support@mopiq.app and we’ll help locate your account.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'How to import an Anki (.apkg) deck into Mopiq',
      },
      {
        q: '📧 How to check which email I used to log in',
        paragraphs: [
          'In the Mopiq mobile app, open Profile → tap the Settings (gear) icon → tap your name / Account at the top to view the exact email address linked to your account.',
          'On mopiq.app, open Profile → Settings to see your signed-in email and subscription status.',
        ],
      },
      {
        q: '🔄 How to cancel my subscription',
        paragraphs: [
          'Subscriptions are managed by the platform where you originally subscribed so you stay in full control:',
          '• iPhone / iPad / Mac (App Store): Open Settings → your Apple Account → Subscriptions → Mopiq → Cancel Subscription.',
          '• Android (Google Play): Open Google Play → Profile icon → Payments & subscriptions → Subscriptions → Mopiq → Cancel.',
          '• Web (Paddle): Open your Paddle email receipt and click the cancellation/billing portal link, or open Profile → Settings → Manage subscription on mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/en-us/118428',
        externalLabel: 'Apple’s subscription cancellation guide',
      },
      {
        q: '💳 How to get a refund',
        paragraphs: [
          'Refund requests depend on where you purchased Mopiq Pro (Apple App Store, Google Play, or Paddle web checkout). Follow our step-by-step Refund Policy page for direct links and instructions.',
        ],
        linkTo: '/refund',
        linkLabel: 'Open Mopiq Refund Policy & instructions',
      },
    ],
  },
  es: {
    title: 'Centro de ayuda y soporte — Mopiq Flashcards',
    description: 'Ayuda de Mopiq Flashcards: crear mazos, añadir tarjetas, problemas de inicio de sesión, ver tu correo, cancelar suscripciones, reembolsos y soporte en support@mopiq.app.',
    crumbHome: 'Inicio',
    breadcrumbName: 'Centro de ayuda',
    pill: '💬 Centro de ayuda · Mopiq Flashcards',
    h1Before: '¿Cómo podemos',
    h1Highlight: 'ayudarte',
    h1After: 'a estudiar?',
    welcomeTitle: '👋 Bienvenido al Centro de ayuda de Mopiq',
    welcomeBefore: 'Encuentra respuestas paso a paso abajo, revisa nuestras',
    welcomeFaq: 'Preguntas frecuentes',
    welcomeAfter: ' o escríbenos directamente a',
    emailCta: '✉️ Escribir a support@mopiq.app',
    guidesHeading: '📚 Primeros pasos y guías de cuenta',
    quickLinksHeading: '🔗 Enlaces rápidos',
    quickLinks: [
      { to: '/es/faq', tone: 'lilac', title: '❓ Preguntas frecuentes', sub: 'Planes, límites gratuitos, IA y dispositivos' },
      { to: '/refund', tone: 'mint', title: '💳 Cancelaciones y reembolsos', sub: 'App Store, Google Play y facturación web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Eliminar cuenta y datos', sub: 'Borra datos específicos o cierra tu cuenta' },
      { to: '/privacy', tone: 's1', title: '🔒 Privacidad y términos', sub: 'Política de privacidad y términos de servicio' },
    ],
    bottomTitle: '¿No encuentras lo que buscas?',
    bottomBefore: 'Envíanos un mensaje a',
    bottomAfter: 'indicando el correo de tu cuenta de Mopiq y el dispositivo que usas — te ayudaremos encantados.',
    openWeb: 'Abrir Mopiq Web',
    articles: [
      {
        q: '📄 Cómo crear un mazo',
        paragraphs: [
          'Abre Mopiq en iPhone, iPad, Mac, Android o mopiq.app y pulsa el botón + (Nuevo mazo).',
          'Puedes crear un mazo vacío para añadir tarjetas a mano, generarlas automáticamente con IA desde un PDF, diapositivas de PowerPoint, Word, audio de clases, YouTube, fotos de apuntes o texto pegado, pegar una hoja de cálculo (CSV/TSV) o importar un mazo de Anki (.apkg).',
        ],
        linkTo: '/es/ai-flashcard-maker',
        linkLabel: 'Ver las 9 formas de crear mazos',
      },
      {
        q: '🃏 Cómo añadir tarjetas a un mazo',
        paragraphs: [
          'Abre cualquier mazo y pulsa Añadir tarjeta para crear tarjetas básicas (anverso/reverso), de huecos (cloze), invertidas o de oclusión de imagen con texto, formato, imágenes y audio.',
          'También puedes añadir varias tarjetas a la vez pegando una hoja de cálculo o generando nuevas tarjetas con IA directamente dentro de un mazo existente.',
        ],
        linkTo: '/es/image-occlusion',
        linkLabel: 'Descubrir las tarjetas de oclusión de imagen',
      },
      {
        q: '🔑 No puedo iniciar sesión en mi cuenta',
        paragraphs: [
          'Primero comprueba a qué aplicación pertenece tu cuenta. Existen varias apps independientes inspiradas en Anki (como AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro y Mopiq). Somos empresas distintas: si creaste tu cuenta en ankiweb.net, ese inicio de sesión solo sirve en AnkiWeb/AnkiMobile (aunque puedes exportar tus mazos como .apkg e importarlos en Mopiq).',
          'Si ya tienes cuenta en Mopiq, asegúrate de iniciar sesión con el mismo método que usaste originalmente (Apple, Google o correo y contraseña). ¿Sigues sin poder entrar? Escribe a support@mopiq.app y te ayudaremos a localizar tu cuenta.',
        ],
        linkTo: '/es/anki-import',
        linkLabel: 'Cómo importar un mazo de Anki (.apkg) en Mopiq',
      },
      {
        q: '📧 Cómo comprobar qué correo usé para iniciar sesión',
        paragraphs: [
          'En la app móvil de Mopiq, abre Perfil → pulsa el icono de Ajustes (engranaje) → pulsa tu nombre / Cuenta arriba para ver el correo exacto vinculado a tu cuenta.',
          'En mopiq.app, abre Perfil → Ajustes para ver tu correo y el estado de tu suscripción.',
        ],
      },
      {
        q: '🔄 Cómo cancelar mi suscripción',
        paragraphs: [
          'Las suscripciones se gestionan desde la plataforma donde te suscribiste:',
          '• iPhone / iPad / Mac (App Store): Ajustes → tu cuenta de Apple → Suscripciones → Mopiq → Cancelar suscripción.',
          '• Android (Google Play): Google Play → icono de perfil → Pagos y suscripciones → Suscripciones → Mopiq → Cancelar.',
          '• Web (Paddle): abre tu recibo de Paddle por correo y pulsa el enlace de cancelación, o entra en Perfil → Ajustes → Gestionar suscripción en mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/es-es/118428',
        externalLabel: 'Guía de Apple para cancelar suscripciones',
      },
      {
        q: '💳 Cómo solicitar un reembolso',
        paragraphs: [
          'Los reembolsos dependen de dónde compraste Mopiq Pro (Apple App Store, Google Play o web vía Paddle). Sigue nuestra página de Política de reembolsos para ver enlaces e instrucciones paso a paso.',
        ],
        linkTo: '/refund',
        linkLabel: 'Abrir política de reembolsos de Mopiq',
      },
    ],
  },
  pt: {
    title: 'Central de ajuda e suporte — Mopiq Flashcards',
    description: 'Ajuda do Mopiq Flashcards: criar baralhos, adicionar cartões, login, conferir seu e-mail, cancelar assinaturas, reembolsos e contato em support@mopiq.app.',
    crumbHome: 'Início',
    breadcrumbName: 'Central de ajuda',
    pill: '💬 Central de ajuda · Mopiq Flashcards',
    h1Before: 'Como podemos',
    h1Highlight: 'ajudar você',
    h1After: 'a estudar?',
    welcomeTitle: '👋 Bem-vindo à Central de ajuda do Mopiq',
    welcomeBefore: 'Encontre respostas passo a passo abaixo, consulte nossas',
    welcomeFaq: 'Perguntas frequentes',
    welcomeAfter: ' ou envie um e-mail direto para',
    emailCta: '✉️ Enviar e-mail para support@mopiq.app',
    guidesHeading: '📚 Primeiros passos e guias da conta',
    quickLinksHeading: '🔗 Links rápidos',
    quickLinks: [
      { to: '/pt/faq', tone: 'lilac', title: '❓ Perguntas frequentes', sub: 'Planos, limites gratuitos, IA e dispositivos' },
      { to: '/refund', tone: 'mint', title: '💳 Cancelamentos e reembolsos', sub: 'App Store, Google Play e cobrança web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Exclusão de conta e dados', sub: 'Apague dados específicos ou encerre sua conta' },
      { to: '/privacy', tone: 's1', title: '🔒 Privacidade e termos', sub: 'Política de privacidade e termos de serviço' },
    ],
    bottomTitle: 'Não encontrou o que procura?',
    bottomBefore: 'Envie uma mensagem para',
    bottomAfter: 'informando o e-mail da sua conta Mopiq e o dispositivo usado — teremos prazer em ajudar.',
    openWeb: 'Abrir Mopiq Web',
    articles: [
      {
        q: '📄 Como criar um baralho',
        paragraphs: [
          'Abra o Mopiq no iPhone, iPad, Mac, Android ou mopiq.app e toque no botão + (Novo baralho).',
          'Você pode criar um baralho vazio para adicionar cartões manualmente, gerar cartões com IA a partir de PDF, slides PowerPoint, Word, áudio de aulas, YouTube, foto de livro/caderno ou texto colado, colar uma planilha (CSV/TSV) ou importar um baralho Anki (.apkg).',
        ],
        linkTo: '/pt/ai-flashcard-maker',
        linkLabel: 'Ver as 9 formas de criar baralhos',
      },
      {
        q: '🃏 Como adicionar cartões a um baralho',
        paragraphs: [
          'Abra qualquer baralho e toque em Adicionar cartão para criar cartões básicos (frente/verso), de lacunas (cloze), invertidos ou de oclusão de imagem com texto, formatação, imagens e áudio.',
          'Você também pode adicionar vários cartões de uma vez colando uma planilha ou gerando com IA diretamente dentro de um baralho existente.',
        ],
        linkTo: '/pt/image-occlusion',
        linkLabel: 'Conhecer a oclusão de imagem',
      },
      {
        q: '🔑 Não consigo entrar na minha conta',
        paragraphs: [
          'Primeiro verifique a qual aplicativo sua conta pertence. Existem vários apps independentes no estilo Anki (como AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro e Mopiq). Somos empresas separadas: se sua conta foi criada em ankiweb.net, esse login funciona apenas no AnkiWeb/AnkiMobile (mas você pode exportar qualquer baralho como .apkg e importar no Mopiq).',
          'Se você já tem conta no Mopiq, entre com o mesmo método usado no cadastro (Apple, Google ou e-mail e senha). Ainda com dificuldade? Escreva para support@mopiq.app.',
        ],
        linkTo: '/pt/anki-import',
        linkLabel: 'Como importar baralhos Anki (.apkg) no Mopiq',
      },
      {
        q: '📧 Como saber qual e-mail usei para entrar',
        paragraphs: [
          'No app móvel do Mopiq, abra Perfil → toque no ícone de Configurações (engrenagem) → toque no seu nome / Conta no topo para ver o e-mail vinculado.',
          'Em mopiq.app, acesse Perfil → Configurações para ver seu e-mail e status da assinatura.',
        ],
      },
      {
        q: '🔄 Como cancelar minha assinatura',
        paragraphs: [
          'As assinaturas são gerenciadas pela plataforma onde você assinou:',
          '• iPhone / iPad / Mac (App Store): Ajustes → sua Conta Apple → Assinaturas → Mopiq → Cancelar assinatura.',
          '• Android (Google Play): Google Play → ícone de perfil → Pagamentos e assinaturas → Assinaturas → Mopiq → Cancelar.',
          '• Web (Paddle): abra o recibo da Paddle no seu e-mail e clique no link do portal de cobrança, ou acesse Perfil → Configurações → Gerenciar assinatura em mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/pt-br/118428',
        externalLabel: 'Guia da Apple para cancelar assinaturas',
      },
      {
        q: '💳 Como pedir reembolso',
        paragraphs: [
          'O pedido de reembolso depende de onde você assinou o Mopiq Pro (Apple App Store, Google Play ou web via Paddle). Consulte nossa página de Política de reembolso para links e passo a passo.',
        ],
        linkTo: '/refund',
        linkLabel: 'Abrir política de reembolso do Mopiq',
      },
    ],
  },
  fr: {
    title: 'Centre d’aide et support — Mopiq Flashcards',
    description: 'Aide Mopiq Flashcards : créer un paquet, ajouter des cartes, connexion, vérifier votre e-mail, annuler un abonnement, remboursements et support@mopiq.app.',
    crumbHome: 'Accueil',
    breadcrumbName: 'Centre d’aide',
    pill: '💬 Centre d’aide · Mopiq Flashcards',
    h1Before: 'Comment pouvons-nous',
    h1Highlight: 'vous aider',
    h1After: 'à réviser ?',
    welcomeTitle: '👋 Bienvenue dans le Centre d’aide Mopiq',
    welcomeBefore: 'Retrouvez nos guides étape par étape ci-dessous, consultez notre',
    welcomeFaq: 'FAQ complète',
    welcomeAfter: ' ou écrivez directement à notre équipe à',
    emailCta: '✉️ Écrire à support@mopiq.app',
    guidesHeading: '📚 Démarrage et gestion du compte',
    quickLinksHeading: '🔗 Liens rapides',
    quickLinks: [
      { to: '/fr/faq', tone: 'lilac', title: '❓ FAQ complète', sub: 'Offres, limites gratuites, IA et appareils' },
      { to: '/refund', tone: 'mint', title: '💳 Annulations et remboursements', sub: 'App Store, Google Play et paiement web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Suppression de compte', sub: 'Supprimer des données ou clôturer le compte' },
      { to: '/privacy', tone: 's1', title: '🔒 Confidentialité et CGU', sub: 'Politique de confidentialité et conditions' },
    ],
    bottomTitle: 'Vous ne trouvez pas votre réponse ?',
    bottomBefore: 'Écrivez-nous à',
    bottomAfter: 'en indiquant l’adresse e-mail de votre compte Mopiq et votre appareil — nous vous répondrons rapidement.',
    openWeb: 'Ouvrir Mopiq Web',
    articles: [
      {
        q: '📄 Comment créer un paquet',
        paragraphs: [
          'Ouvrez Mopiq sur iPhone, iPad, Mac, Android ou mopiq.app puis appuyez sur + (Nouveau paquet).',
          'Vous pouvez créer un paquet vide, générer des cartes par IA à partir d’un PDF, diapositives PowerPoint, Word, audio de cours, vidéo YouTube, photo de cours ou notes, coller un tableur (CSV/TSV) ou importer un fichier Anki (.apkg).',
        ],
        linkTo: '/fr/ai-flashcard-maker',
        linkLabel: 'Découvrir les 9 sources de création',
      },
      {
        q: '🃏 Comment ajouter des cartes à un paquet',
        paragraphs: [
          'Ouvrez un paquet et appuyez sur Ajouter une carte pour créer des cartes basiques, à trous (cloze), inversées ou d’occlusion d’image avec texte, mise en forme, images et audio.',
          'Vous pouvez aussi ajouter plusieurs cartes d’un coup en collant un tableur ou en lançant la génération IA dans un paquet existant.',
        ],
        linkTo: '/fr/image-occlusion',
        linkLabel: 'En savoir plus sur l’occlusion d’image',
      },
      {
        q: '🔑 Je n’arrive pas à me connecter à mon compte',
        paragraphs: [
          'Vérifiez d’abord à quelle application appartient votre compte. Plusieurs services indépendants partagent l’approche Anki (AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro et Mopiq). Nous sommes des sociétés distinctes : un compte ankiweb.net ne fonctionne que sur AnkiWeb/AnkiMobile (vous pouvez toutefois exporter vos paquets en .apkg pour les importer dans Mopiq).',
          'Si vous avez déjà un compte Mopiq, reconnectez-vous avec la même méthode qu’à l’inscription (Apple, Google ou e-mail/mot de passe). Besoin d’aide ? Écrivez à support@mopiq.app.',
        ],
        linkTo: '/fr/anki-import',
        linkLabel: 'Importer un paquet Anki (.apkg) dans Mopiq',
      },
      {
        q: '📧 Comment vérifier l’e-mail utilisé pour me connecter',
        paragraphs: [
          'Dans l’app mobile Mopiq, ouvrez Profil → icône Réglages (engrenage) → appuyez sur votre nom / Compte en haut pour afficher votre adresse e-mail.',
          'Sur mopiq.app, ouvrez Profil → Réglages pour voir votre e-mail et votre abonnement.',
        ],
      },
      {
        q: '🔄 Comment annuler mon abonnement',
        paragraphs: [
          'Les abonnements se gèrent sur la plateforme d’achat d’origine :',
          '• iPhone / iPad / Mac (App Store) : Réglages → votre compte Apple → Abonnements → Mopiq → Annuler l’abonnement.',
          '• Android (Google Play) : Google Play → icône de profil → Paiements et abonnements → Abonnements → Mopiq → Annuler.',
          '• Web (Paddle) : cliquez sur le lien du portail dans votre reçu Paddle ou ouvrez Profil → Réglages → Gérer l’abonnement sur mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/fr-fr/118428',
        externalLabel: 'Guide Apple pour annuler un abonnement',
      },
      {
        q: '💳 Comment obtenir un remboursement',
        paragraphs: [
          'La procédure dépend de votre lieu d’achat de Mopiq Pro (Apple App Store, Google Play ou paiement web Paddle). Consultez notre Politique de remboursement pour les liens directs.',
        ],
        linkTo: '/refund',
        linkLabel: 'Consulter la politique de remboursement',
      },
    ],
  },
  de: {
    title: 'Hilfe-Center & Support — Mopiq Flashcards',
    description: 'Hilfe zu Mopiq Flashcards: Decks erstellen, Karten hinzufügen, Login-Probleme, E-Mail prüfen, Abo kündigen, Erstattungen und support@mopiq.app.',
    crumbHome: 'Startseite',
    breadcrumbName: 'Hilfe-Center',
    pill: '💬 Hilfe-Center · Mopiq Flashcards',
    h1Before: 'Wie können wir dir beim',
    h1Highlight: 'Lernen helfen',
    h1After: '?',
    welcomeTitle: '👋 Willkommen im Mopiq Hilfe-Center',
    welcomeBefore: 'Finde unten schnelle Schritt-für-Schritt-Antworten, lies unsere vollständigen',
    welcomeFaq: 'FAQ',
    welcomeAfter: ' oder schreibe unserem Support-Team direkt an',
    emailCta: '✉️ E-Mail an support@mopiq.app',
    guidesHeading: '📚 Erste Schritte & Konto-Hilfe',
    quickLinksHeading: '🔗 Schnellzugriff',
    quickLinks: [
      { to: '/de/faq', tone: 'lilac', title: '❓ Vollständige FAQ', sub: 'Pläne, kostenlose Limits, KI & Geräte' },
      { to: '/refund', tone: 'mint', title: '💳 Kündigung & Erstattung', sub: 'App Store, Google Play & Paddle Web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Konto & Daten löschen', sub: 'Einzelne Daten oder das Konto löschen' },
      { to: '/privacy', tone: 's1', title: '🔒 Datenschutz & AGB', sub: 'Datenschutzerklärung & Nutzungsbedingungen' },
    ],
    bottomTitle: 'Nicht gefunden, wonach du suchst?',
    bottomBefore: 'Schreibe uns an',
    bottomAfter: 'und nenne die E-Mail-Adresse deines Mopiq-Kontos sowie dein Gerät – wir helfen gerne weiter.',
    openWeb: 'Mopiq Web öffnen',
    articles: [
      {
        q: '📄 Wie erstelle ich ein Deck?',
        paragraphs: [
          'Öffne Mopiq auf iPhone, iPad, Mac, Android oder mopiq.app und tippe auf + (Neues Deck).',
          'Du kannst ein leeres Deck anlegen, Karten per KI aus PDFs, PowerPoint-Folien, Word-Dateien, Vorlesungs-Audio, YouTube, Buchfotos oder Notizen erstellen, eine Tabelle (CSV/TSV) einfügen oder ein Anki-Deck (.apkg) importieren.',
        ],
        linkTo: '/de/ai-flashcard-maker',
        linkLabel: 'Alle 9 Wege zum Deck ansehen',
      },
      {
        q: '🃏 Wie füge ich einem Deck Karten hinzu?',
        paragraphs: [
          'Öffne ein Deck und tippe auf Karte hinzufügen, um Basis-, Lückentext- (Cloze), Umkehr- oder Bildokklusions-Karten mit Text, Formatierung, Bildern und Audio zu erstellen.',
          'Du kannst auch viele Karten gleichzeitig über Tabellen-Import oder KI-Generierung direkt in ein bestehendes Deck einfügen.',
        ],
        linkTo: '/de/image-occlusion',
        linkLabel: 'Mehr über Image Occlusion erfahren',
      },
      {
        q: '🔑 Ich kann mich nicht in mein Konto einloggen',
        paragraphs: [
          'Prüfe zuerst, zu welcher App dein Konto gehört. Mehrere unabhängige Apps nutzen das Anki-Prinzip (z. B. AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro und Mopiq). Wir sind getrennte Anbieter – ein Konto auf ankiweb.net funktioniert nur in AnkiWeb/AnkiMobile (du kannst deine Decks aber als .apkg exportieren und in Mopiq importieren).',
          'Wenn du bereits ein Mopiq-Konto hast, melde dich mit genau derselben Methode wie bei der Registrierung an (Apple, Google oder E-Mail & Passwort). Noch Probleme? Schreibe an support@mopiq.app.',
        ],
        linkTo: '/de/anki-import',
        linkLabel: 'Anki-Decks (.apkg) in Mopiq importieren',
      },
      {
        q: '📧 Wie prüfe ich, mit welcher E-Mail ich angemeldet bin?',
        paragraphs: [
          'Öffne in der mobilen Mopiq-App Profil → Einstellungen (Zahnrad) → tippe oben auf deinen Namen / Konto, um deine verknüpfte E-Mail-Adresse zu sehen.',
          'Auf mopiq.app findest du deine E-Mail-Adresse und deinen Abo-Status unter Profil → Einstellungen.',
        ],
      },
      {
        q: '🔄 Wie kündige ich mein Abo?',
        paragraphs: [
          'Abos werden direkt dort verwaltet, wo du sie abgeschlossen hast:',
          '• iPhone / iPad / Mac (App Store): Einstellungen → dein Apple-Account → Abonnements → Mopiq → Abo kündigen.',
          '• Android (Google Play): Google Play → Profilsymbol → Zahlungen und Abos → Abos → Mopiq → Kündigen.',
          '• Web (Paddle): Öffne deine Paddle-Rechnung per E-Mail und klicke auf den Verwaltungslink oder öffne Profil → Einstellungen → Abo verwalten auf mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/de-de/118428',
        externalLabel: 'Apple-Anleitung zum Kündigen von Abos',
      },
      {
        q: '💳 Wie erhalte ich eine Rückerstattung?',
        paragraphs: [
          'Rückerstattungen richten sich nach dem Kaufweg von Mopiq Pro (Apple App Store, Google Play oder Paddle Web). Auf unserer Erstattungsseite findest du alle direkten Links und Schritte.',
        ],
        linkTo: '/refund',
        linkLabel: 'Mopiq-Erstattungsrichtlinie öffnen',
      },
    ],
  },
  it: {
    title: 'Centro assistenza e supporto — Mopiq Flashcards',
    description: 'Assistenza Mopiq Flashcards: creare mazzi, aggiungere carte, accesso, verificare la tua email, disdire abbonamenti, rimborsi e support@mopiq.app.',
    crumbHome: 'Home',
    breadcrumbName: 'Centro assistenza',
    pill: '💬 Centro assistenza · Mopiq Flashcards',
    h1Before: 'Come possiamo',
    h1Highlight: 'aiutarti',
    h1After: 'a studiare?',
    welcomeTitle: '👋 Benvenuto nel Centro assistenza Mopiq',
    welcomeBefore: 'Trova risposte rapide qui sotto, consulta le',
    welcomeFaq: 'FAQ complete',
    welcomeAfter: ' oppure scrivi direttamente al nostro team a',
    emailCta: '✉️ Scrivi a support@mopiq.app',
    guidesHeading: '📚 Primi passi e guide account',
    quickLinksHeading: '🔗 Link rapidi',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ FAQ complete', sub: 'Piani, limiti gratuiti, IA e dispositivi' },
      { to: '/refund', tone: 'mint', title: '💳 Disdette e rimborsi', sub: 'App Store, Google Play e web Paddle' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Eliminazione account', sub: 'Cancella dati specifici o chiudi l’account' },
      { to: '/privacy', tone: 's1', title: '🔒 Privacy e termini', sub: 'Informativa privacy e termini di servizio' },
    ],
    bottomTitle: 'Non trovi quello che cerchi?',
    bottomBefore: 'Scrivici a',
    bottomAfter: 'indicando l’email del tuo account Mopiq e il dispositivo che usi — siamo felici di aiutarti.',
    openWeb: 'Apri Mopiq Web',
    articles: [
      {
        q: '📄 Come creare un mazzo',
        paragraphs: [
          'Apri Mopiq su iPhone, iPad, Mac, Android o mopiq.app e tocca + (Nuovo mazzo).',
          'Puoi creare un mazzo vuoto, generare flashcard con l’IA da PDF, slide PowerPoint, Word, audio delle lezioni, YouTube, foto di libri o appunti, incollare un foglio di calcolo (CSV/TSV) o importare un file Anki (.apkg).',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'Scopri tutti i 9 modi per creare mazzi',
      },
      {
        q: '🃏 Come aggiungere carte a un mazzo',
        paragraphs: [
          'Apri qualsiasi mazzo e tocca Aggiungi carta per creare carte base, cloze, invertite o con occlusione d’immagine con testo, formattazione, immagini e audio.',
          'Puoi anche aggiungere più carte insieme incollando una tabella o usando la generazione IA direttamente nel mazzo.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Scopri l’occlusione d’immagine',
      },
      {
        q: '🔑 Non riesco ad accedere al mio account',
        paragraphs: [
          'Controlla prima a quale app appartiene il tuo account. Esistono diverse app indipendenti in stile Anki (AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro e Mopiq). Siamo aziende separate: un account ankiweb.net funziona solo su AnkiWeb/AnkiMobile (ma puoi esportare i tuoi mazzi in .apkg e importarli su Mopiq).',
          'Se hai già un account Mopiq, accedi con lo stesso metodo usato alla registrazione (Apple, Google o email e password). Serve aiuto? Scrivi a support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'Come importare un mazzo Anki (.apkg) in Mopiq',
      },
      {
        q: '📧 Come verificare quale email ho usato per accedere',
        paragraphs: [
          'Nell’app mobile Mopiq, apri Profilo → tocca Impostazioni (ingranaggio) → tocca il tuo nome / Account in alto per vedere l’indirizzo email collegato.',
          'Su mopiq.app, apri Profilo → Impostazioni per vedere email e stato dell’abbonamento.',
        ],
      },
      {
        q: '🔄 Come annullare l’abbonamento',
        paragraphs: [
          'Gli abbonamenti si gestiscono dalla piattaforma su cui hai sottoscritto:',
          '• iPhone / iPad / Mac (App Store): Impostazioni → Account Apple → Abbonamenti → Mopiq → Annulla abbonamento.',
          '• Android (Google Play): Google Play → icona profilo → Pagamenti e abbonamenti → Abbonamenti → Mopiq → Annulla.',
          '• Web (Paddle): apri la ricevuta email di Paddle e clicca il link del portale, oppure vai in Profilo → Impostazioni → Gestisci abbonamento su mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/it-it/118428',
        externalLabel: 'Guida Apple per annullare gli abbonamenti',
      },
      {
        q: '💳 Come richiedere un rimborso',
        paragraphs: [
          'I rimborsi dipendono da dove hai acquistato Mopiq Pro (Apple App Store, Google Play o Paddle web). Consulta la nostra Politica di rimborso per link e istruzioni.',
        ],
        linkTo: '/refund',
        linkLabel: 'Apri la politica di rimborso Mopiq',
      },
    ],
  },
  ja: {
    title: 'ヘルプセンター・サポート — Mopiq Flashcards',
    description: 'Mopiq Flashcardsのヘルプ：デッキ作成、カード追加、ログインできない場合、登録メール確認、解約・返金方法、support@mopiq.appへのお問い合わせ。',
    crumbHome: 'ホーム',
    breadcrumbName: 'ヘルプセンター',
    pill: '💬 ヘルプセンター · Mopiq Flashcards',
    h1Before: '学習でお困りのことは',
    h1Highlight: 'ありませんか？',
    h1After: '',
    welcomeTitle: '👋 Mopiqヘルプセンターへようこそ',
    welcomeBefore: 'よくある操作ガイドは以下から確認できます。詳しくは',
    welcomeFaq: 'よくある質問（FAQ）',
    welcomeAfter: 'をご覧いただくか、サポートチームまで直接ご連絡ください：',
    emailCta: '✉️ support@mopiq.app にメールする',
    guidesHeading: '📚 はじめ方・アカウントガイド',
    quickLinksHeading: '🔗 クイックリンク',
    quickLinks: [
      { to: '/ja/faq', tone: 'lilac', title: '❓ よくある質問', sub: 'プラン・無料上限・AI機能・対応端末' },
      { to: '/refund', tone: 'mint', title: '💳 解約・返金について', sub: 'App Store / Google Play / Web課金' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ アカウント・データ削除', sub: '一部データの削除や退会手続き' },
      { to: '/privacy', tone: 's1', title: '🔒 プライバシーと規約', sub: 'プライバシーポリシー・利用規約' },
    ],
    bottomTitle: '解決しない場合はお気軽にご連絡ください',
    bottomBefore: 'Mopiqアカウントのメールアドレスとご利用端末を添えて',
    bottomAfter: 'までメールをお送りください。サポートチームが対応いたします。',
    openWeb: 'Mopiq Webを開く',
    articles: [
      {
        q: '📄 デッキの作成方法',
        paragraphs: [
          'iPhone・iPad・Mac・Androidまたはmopiq.appでMopiqを開き、「＋（新しいデッキ）」ボタンをタップします。',
          '空のデッキを手動で作るほか、PDF・PowerPoint・Word・講義音声・YouTube・教科書やノートの写真・メモからのAI自動生成、スプレッドシート（CSV/TSV）貼り付け、Anki（.apkg）インポートに対応しています。',
        ],
        linkTo: '/ja/ai-flashcard-maker',
        linkLabel: '9種類のデッキ作成方法を見る',
      },
      {
        q: '🃏 デッキにカードを追加する方法',
        paragraphs: [
          'デッキを開き「カードを追加」から、基本（表/裏）・穴埋め（Cloze）・両面反転・画像穴埋め（Image Occlusion）カードをテキスト・画像・音声付きで作成できます。',
          '既存のデッキにスプレッドシート貼り付けやAI生成でまとめて追加することも可能です。',
        ],
        linkTo: '/ja/image-occlusion',
        linkLabel: '画像穴埋めカードについて詳しく見る',
      },
      {
        q: '🔑 アカウントにログインできません',
        paragraphs: [
          'まずご利用のアプリをご確認ください。Anki系アプリは複数存在します（AnkiWeb / AnkiMobile、AnkiApp、Noji / AnkiPro、Mopiqなど）。これらはすべて別会社の独立したサービスであり、ankiweb.netのアカウントではMopiqにログインできません（Ankiから.apkg形式で書き出せばMopiqへインポートできます）。',
          'すでにMopiqアカウントをお持ちの場合は、初回登録時と同じログイン方法（Apple・Google・メールアドレス）をお試しください。解決しない場合は support@mopiq.app までご連絡ください。',
        ],
        linkTo: '/ja/anki-import',
        linkLabel: 'Anki（.apkg）をMopiqにインポートする方法',
      },
      {
        q: '📧 ログインに使ったメールアドレスを確認する方法',
        paragraphs: [
          'モバイル版Mopiqでは「プロフィール」→ 右上の「設定（歯車アイコン）」→ 上部の名前／アカウントをタップすると登録メールアドレスを確認できます。',
          'Web版（mopiq.app）では「プロフィール」→「設定」から確認できます。',
        ],
      },
      {
        q: '🔄 サブスクリプションの解約方法',
        paragraphs: [
          '解約はお申し込みいただいたプラットフォームからいつでも行えます：',
          '• iPhone / iPad / Mac（App Store）：設定 → Apple Account → サブスクリプション → Mopiq → サブスクリプションをキャンセル。',
          '• Android（Google Play）：Google Play → プロフィールアイコン → お支払いと定期購入 → 定期購入 → Mopiq → 解約。',
          '• Web（Paddle）：Paddleの領収書メール内リンク、またはmopiq.appの「プロフィール」→「設定」→「サブスクリプションを管理」から解約できます。',
        ],
        externalUrl: 'https://support.apple.com/ja-jp/118428',
        externalLabel: 'Apple公式：サブスクリプションの解約手順',
      },
      {
        q: '💳 返金のリクエスト方法',
        paragraphs: [
          '返金手続きはMopiq Proを購入したプラットフォーム（Apple App Store・Google Play・Paddle Web）によって異なります。手順とリンクは返金ポリシーページをご確認ください。',
        ],
        linkTo: '/refund',
        linkLabel: 'Mopiq 返金ポリシーを見る',
      },
    ],
  },
  nl: {
    title: 'Helpcentrum & support — Mopiq Flashcards',
    description: 'Hulp bij Mopiq Flashcards: decks maken, kaarten toevoegen, inloggen, e-mailadres controleren, abonnement opzeggen, terugbetalingen en support@mopiq.app.',
    crumbHome: 'Home',
    breadcrumbName: 'Helpcentrum',
    pill: '💬 Helpcentrum · Mopiq Flashcards',
    h1Before: 'Hoe kunnen we je',
    h1Highlight: 'helpen',
    h1After: 'bij het leren?',
    welcomeTitle: '👋 Welkom bij het Mopiq Helpcentrum',
    welcomeBefore: 'Vind hieronder snelle stap-voor-stap antwoorden, bekijk onze',
    welcomeFaq: 'veelgestelde vragen',
    welcomeAfter: ' of mail ons supportteam rechtstreeks op',
    emailCta: '✉️ Mail support@mopiq.app',
    guidesHeading: '📚 Aan de slag & accountgidsen',
    quickLinksHeading: '🔗 Snelle links',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ Volledige FAQ', sub: 'Abonnementen, gratis limieten, AI & apparaten' },
      { to: '/refund', tone: 'mint', title: '💳 Opzeggen & terugbetaling', sub: 'App Store, Google Play & Paddle web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Account & gegevens verwijderen', sub: 'Specifieke data of je account verwijderen' },
      { to: '/privacy', tone: 's1', title: '🔒 Privacy & voorwaarden', sub: 'Privacybeleid & servicevoorwaarden' },
    ],
    bottomTitle: 'Kun je niet vinden wat je zoekt?',
    bottomBefore: 'Stuur een bericht naar',
    bottomAfter: 'met het e-mailadres van je Mopiq-account en je apparaat — we helpen je graag.',
    openWeb: 'Mopiq Web openen',
    articles: [
      {
        q: '📄 Hoe maak ik een deck?',
        paragraphs: [
          'Open Mopiq op iPhone, iPad, Mac, Android of mopiq.app en tik op + (Nieuw deck).',
          'Je kunt een leeg deck aanmaken, kaarten met AI genereren uit PDF’s, PowerPoint, Word, college-audio, YouTube, foto’s of notities, een spreadsheet (CSV/TSV) plakken of een Anki-deck (.apkg) importeren.',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'Bekijk alle 9 manieren om decks te maken',
      },
      {
        q: '🃏 Hoe voeg ik kaarten toe aan een deck?',
        paragraphs: [
          'Open een deck en tik op Kaart toevoegen voor basis-, cloze-, omgekeerde of image-occlusion-kaarten met tekst, opmaak, afbeeldingen en audio.',
          'Je kunt ook meerdere kaarten tegelijk toevoegen via spreadsheet-import of AI-generatie in een bestaand deck.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Meer over Image Occlusion-kaarten',
      },
      {
        q: '🔑 Ik kan niet inloggen op mijn account',
        paragraphs: [
          'Controleer eerst bij welke app je account hoort. Er zijn verschillende onafhankelijke Anki-apps (zoals AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro en Mopiq). Wij zijn aparte bedrijven — een account op ankiweb.net werkt alleen in AnkiWeb/AnkiMobile (je kunt decks wel als .apkg exporteren en in Mopiq importeren).',
          'Heb je al een Mopiq-account? Log dan in met exact dezelfde methode als bij registratie (Apple, Google of e-mail). Lukt het nog niet? Mail naar support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'Anki-decks (.apkg) importeren in Mopiq',
      },
      {
        q: '📧 Hoe zie ik met welk e-mailadres ik ben ingelogd?',
        paragraphs: [
          'Open in de mobiele Mopiq-app Profiel → Instellingen (tandwiel) → tik bovenaan op je naam / Account om je gekoppelde e-mailadres te zien.',
          'Op mopiq.app zie je dit onder Profiel → Instellingen.',
        ],
      },
      {
        q: '🔄 Hoe zeg ik mijn abonnement op?',
        paragraphs: [
          'Abonnementen beheer je via het platform waar je bent gestart:',
          '• iPhone / iPad / Mac (App Store): Instellingen → Apple Account → Abonnementen → Mopiq → Annuleer abonnement.',
          '• Android (Google Play): Google Play → profielicoon → Betalingen en abonnementen → Abonnementen → Mopiq → Opzeggen.',
          '• Web (Paddle): gebruik de link in je Paddle-factuurmail of ga naar Profiel → Instellingen → Abonnement beheren op mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/nl-nl/118428',
        externalLabel: 'Apple-handleiding voor opzeggen',
      },
      {
        q: '💳 Hoe vraag ik een terugbetaling aan?',
        paragraphs: [
          'Terugbetalingen verlopen via het platform waar je Mopiq Pro hebt gekocht (Apple App Store, Google Play of Paddle web). Zie onze pagina Terugbetalingsbeleid voor directe links.',
        ],
        linkTo: '/refund',
        linkLabel: 'Terugbetalingsbeleid van Mopiq openen',
      },
    ],
  },
  nb: {
    title: 'Hjelpesenter og støtte — Mopiq Flashcards',
    description: 'Få hjelp med Mopiq Flashcards: lag kortstokker, legg til kort, innlogging, sjekk e-postadresse, avslutt abonnement, refusjon og support@mopiq.app.',
    crumbHome: 'Hjem',
    breadcrumbName: 'Hjelpesenter',
    pill: '💬 Hjelpesenter · Mopiq Flashcards',
    h1Before: 'Hvordan kan vi',
    h1Highlight: 'hjelpe deg',
    h1After: 'å studere?',
    welcomeTitle: '👋 Velkommen til Mopiq Hjelpesenter',
    welcomeBefore: 'Finn raske steg-for-steg-svar nedenfor, les hele vår',
    welcomeFaq: 'FAQ',
    welcomeAfter: ' eller send e-post direkte til',
    emailCta: '✉️ Send e-post til support@mopiq.app',
    guidesHeading: '📚 Kom i gang og kontoguider',
    quickLinksHeading: '🔗 Hurtiglenker',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ Full FAQ', sub: 'Planer, gratisgrenser, KI og enheter' },
      { to: '/refund', tone: 'mint', title: '💳 Avbestilling og refusjon', sub: 'App Store, Google Play og Paddle web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Slett konto og data', sub: 'Slett utvalgte data eller avslutt kontoen' },
      { to: '/privacy', tone: 's1', title: '🔒 Personvern og vilkår', sub: 'Personvernerklæring og bruksvilkår' },
    ],
    bottomTitle: 'Finner du ikke det du leter etter?',
    bottomBefore: 'Send oss en melding på',
    bottomAfter: 'med e-postadressen til Mopiq-kontoen din og enheten du bruker — vi hjelper gjerne.',
    openWeb: 'Åpne Mopiq Web',
    articles: [
      {
        q: '📄 Hvordan lage en kortstokk',
        paragraphs: [
          'Åpne Mopiq på iPhone, iPad, Mac, Android eller mopiq.app og trykk på + (Ny kortstokk).',
          'Du kan lage en tom kortstokk, generere kort med KI fra PDF, PowerPoint, Word, forelesningslyd, YouTube, bokbilder eller notater, lime inn et regneark (CSV/TSV) eller importere en Anki-pakke (.apkg).',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'Se alle 9 måter å lage kortstokker på',
      },
      {
        q: '🃏 Hvordan legge til kort i en kortstokk',
        paragraphs: [
          'Åpne en kortstokk og trykk Legg til kort for å lage basis-, cloze-, omvendte eller bildeokklusjonskort med tekst, formatering, bilder og lyd.',
          'Du kan også legge til mange kort samtidig via regneark eller KI-generering rett i en eksisterende kortstokk.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Lær mer om bildeokklusjon',
      },
      {
        q: '🔑 Jeg får ikke logget inn på kontoen min',
        paragraphs: [
          'Sjekk først hvilken app kontoen din tilhører. Det finnes flere uavhengige Anki-apper (AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro og Mopiq). Vi er separate selskaper — en konto på ankiweb.net fungerer bare hos AnkiWeb/AnkiMobile (men du kan eksportere kortstokker som .apkg og importere dem i Mopiq).',
          'Har du allerede en Mopiq-konto, logg inn med samme metode som da du registrerte deg (Apple, Google eller e-post). Trenger du hjelp? Send e-post til support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'Importer Anki-kortstokker (.apkg) til Mopiq',
      },
      {
        q: '📧 Hvordan sjekke hvilken e-post jeg brukte ved innlogging',
        paragraphs: [
          'I Mopiq-appen på mobil åpner du Profil → Innstillinger (tannhjul) → trykk på navnet ditt / Konto øverst for å se e-postadressen.',
          'På mopiq.app ser du e-post og abonnement under Profil → Innstillinger.',
        ],
      },
      {
        q: '🔄 Hvordan avslutte abonnementet mitt',
        paragraphs: [
          'Abonnementer administreres der du opprinnelig kjøpte dem:',
          '• iPhone / iPad / Mac (App Store): Innstillinger → Apple-konto → Abonnementer → Mopiq → Avbryt abonnement.',
          '• Android (Google Play): Google Play → profilikon → Betalinger og abonnementer → Abonnementer → Mopiq → Avslutt.',
          '• Web (Paddle): bruk lenken i Paddle-kvitteringen på e-post, eller gå til Profil → Innstillinger → Administrer abonnement på mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/no-no/118428',
        externalLabel: 'Apples veiledning for å avslutte abonnementer',
      },
      {
        q: '💳 Hvordan få refusjon',
        paragraphs: [
          'Refusjon avhenger av hvor du kjøpte Mopiq Pro (Apple App Store, Google Play eller Paddle web). Se vår side for Refusjonspolicy for lenker og veiledning.',
        ],
        linkTo: '/refund',
        linkLabel: 'Åpne Mopiqs refusjonspolicy',
      },
    ],
  },
  sv: {
    title: 'Hjälpcenter & support — Mopiq Flashcards',
    description: 'Få hjälp med Mopiq Flashcards: skapa kortlekar, lägga till kort, inloggning, se din e-post, avsluta prenumeration, återbetalning och support@mopiq.app.',
    crumbHome: 'Hem',
    breadcrumbName: 'Hjälpcenter',
    pill: '💬 Hjälpcenter · Mopiq Flashcards',
    h1Before: 'Hur kan vi',
    h1Highlight: 'hjälpa dig',
    h1After: 'att plugga?',
    welcomeTitle: '👋 Välkommen till Mopiqs hjälpcenter',
    welcomeBefore: 'Hitta snabba steg-för-steg-svar nedan, läs vår fullständiga',
    welcomeFaq: 'FAQ',
    welcomeAfter: ' eller mejla vårt supportteam direkt på',
    emailCta: '✉️ Mejla support@mopiq.app',
    guidesHeading: '📚 Kom igång & kontoguider',
    quickLinksHeading: '🔗 Snabblänkar',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ Fullständig FAQ', sub: 'Planer, gratisgränser, AI & enheter' },
      { to: '/refund', tone: 'mint', title: '💳 Avslut & återbetalning', sub: 'App Store, Google Play & Paddle webb' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Radera konto & data', sub: 'Radera specifik data eller avsluta kontot' },
      { to: '/privacy', tone: 's1', title: '🔒 Integritet & villkor', sub: 'Integritetspolicy & användarvillkor' },
    ],
    bottomTitle: 'Hittar du inte det du söker?',
    bottomBefore: 'Skicka ett mejl till',
    bottomAfter: 'med e-postadressen för ditt Mopiq-konto och vilken enhet du använder — vi hjälper gärna till.',
    openWeb: 'Öppna Mopiq Webb',
    articles: [
      {
        q: '📄 Hur skapar jag en kortlek?',
        paragraphs: [
          'Öppna Mopiq på iPhone, iPad, Mac, Android eller mopiq.app och tryck på + (Ny kortlek).',
          'Du kan skapa en tom kortlek, generera kort med AI från PDF, PowerPoint, Word, föreläsningsljud, YouTube, bokfoton eller anteckningar, klistra in ett kalkylblad (CSV/TSV) eller importera en Anki-kortlek (.apkg).',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'Se alla 9 sätt att skapa kortlekar',
      },
      {
        q: '🃏 Hur lägger jag till kort i en kortlek?',
        paragraphs: [
          'Öppna en kortlek och tryck på Lägg till kort för att skapa bas-, cloze-, omvända eller bildocklusionskort med text, formatering, bilder och ljud.',
          'Du kan också lägga till flera kort samtidigt via kalkylblad eller AI-generering direkt i en befintlig kortlek.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Läs mer om bildocklusion',
      },
      {
        q: '🔑 Jag kan inte logga in på mitt konto',
        paragraphs: [
          'Kontrollera först vilken app ditt konto hör till. Det finns flera fristående Anki-liknande appar (AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro och Mopiq). Vi är helt separata företag — ett konto på ankiweb.net fungerar bara i AnkiWeb/AnkiMobile (men du kan exportera kortlekar som .apkg och importera till Mopiq).',
          'Har du redan ett Mopiq-konto? Logga in med samma metod som när du skapade det (Apple, Google eller e-post). Behöver du hjälp? Mejla support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'Importera Anki-kortlekar (.apkg) i Mopiq',
      },
      {
        q: '📧 Hur ser jag vilken e-postadress jag loggade in med?',
        paragraphs: [
          'I Mopiq-appen på mobilen öppnar du Profil → Inställningar (kugghjulet) → tryck på ditt namn / Konto längst upp.',
          'På mopiq.app hittar du din e-post och prenumeration under Profil → Inställningar.',
        ],
      },
      {
        q: '🔄 Hur avslutar jag min prenumeration?',
        paragraphs: [
          'Prenumerationer hanteras via plattformen där du tecknade den:',
          '• iPhone / iPad / Mac (App Store): Inställningar → Apple-konto → Prenumerationer → Mopiq → Avsluta prenumeration.',
          '• Android (Google Play): Google Play → profilikon → Betalningar och prenumerationer → Prenumerationer → Mopiq → Avsluta.',
          '• Webb (Paddle): använd länken i ditt Paddle-kvitto via e-post, eller öppna Profil → Inställningar → Hantera prenumeration på mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/sv-se/118428',
        externalLabel: 'Apples guide för att avsluta prenumerationer',
      },
      {
        q: '💳 Hur får jag en återbetalning?',
        paragraphs: [
          'Återbetalningar hanteras via plattformen där du köpte Mopiq Pro (Apple App Store, Google Play eller Paddle webb). Se vår Återbetalningspolicy för direkta länkar.',
        ],
        linkTo: '/refund',
        linkLabel: 'Öppna Mopiqs återbetalningspolicy',
      },
    ],
  },
  da: {
    title: 'Hjælpecenter og support — Mopiq Flashcards',
    description: 'Få hjælp til Mopiq Flashcards: opret kortsæt, tilføj kort, login, tjek din e-mail, opsig abonnement, refusion og support@mopiq.app.',
    crumbHome: 'Forside',
    breadcrumbName: 'Hjælpecenter',
    pill: '💬 Hjælpecenter · Mopiq Flashcards',
    h1Before: 'Hvordan kan vi',
    h1Highlight: 'hjælpe dig',
    h1After: 'med at læse?',
    welcomeTitle: '👋 Velkommen til Mopiq Hjælpecenter',
    welcomeBefore: 'Find hurtige trin-for-trin-svar nedenfor, læs hele vores',
    welcomeFaq: 'FAQ',
    welcomeAfter: ' eller skriv direkte til vores supportteam på',
    emailCta: '✉️ Skriv til support@mopiq.app',
    guidesHeading: '📚 Kom godt i gang & kontoguides',
    quickLinksHeading: '🔗 Hurtige links',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ Fuld FAQ', sub: 'Planer, gratis grænser, AI & enheder' },
      { to: '/refund', tone: 'mint', title: '💳 Opsigelse & refusion', sub: 'App Store, Google Play & Paddle web' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Slet konto & data', sub: 'Slet udvalgte data eller luk din konto' },
      { to: '/privacy', tone: 's1', title: '🔒 Privatliv & vilkår', sub: 'Privatlivspolitik & servicevilkår' },
    ],
    bottomTitle: 'Fandt du ikke det, du leder efter?',
    bottomBefore: 'Send os en besked på',
    bottomAfter: 'med e-mailen på din Mopiq-konto og den enhed, du bruger — vi hjælper gerne.',
    openWeb: 'Åbn Mopiq Web',
    articles: [
      {
        q: '📄 Sådan opretter du et kortsæt',
        paragraphs: [
          'Åbn Mopiq på iPhone, iPad, Mac, Android eller mopiq.app og tryk på + (Nyt sæt).',
          'Du kan oprette et tomt sæt, generere kort med AI fra PDF, PowerPoint, Word, forelæsningslyd, YouTube, bogfotos eller noter, indsætte et regneark (CSV/TSV) eller importere en Anki-pakke (.apkg).',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'Se alle 9 måder at oprette sæt på',
      },
      {
        q: '🃏 Sådan tilføjer du kort til et sæt',
        paragraphs: [
          'Åbn et sæt og tryk Tilføj kort for at lave basis-, cloze-, omvendte eller billedokklusionskort med tekst, formatering, billeder og lyd.',
          'Du kan også tilføje flere kort på én gang via regneark eller AI-generering direkte i et eksisterende sæt.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Læs mere om billedokklusion',
      },
      {
        q: '🔑 Jeg kan ikke logge ind på min konto',
        paragraphs: [
          'Tjek først, hvilken app din konto hører til. Der findes flere uafhængige Anki-apps (AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro og Mopiq). Vi er separate virksomheder — en konto på ankiweb.net virker kun i AnkiWeb/AnkiMobile (men du kan eksportere sæt som .apkg og importere dem i Mopiq).',
          'Har du allerede en Mopiq-konto, så log ind med samme metode som ved oprettelse (Apple, Google eller e-mail). Brug for hjælp? Skriv til support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'Importer Anki-sæt (.apkg) i Mopiq',
      },
      {
        q: '📧 Sådan tjekker du, hvilken e-mail du brugte til login',
        paragraphs: [
          'I mobilappen åbner du Profil → Indstillinger (tandhjul) → tryk på dit navn / Konto øverst for at se den tilknyttede e-mail.',
          'På mopiq.app finder du e-mail og abonnement under Profil → Indstillinger.',
        ],
      },
      {
        q: '🔄 Sådan opsiger du dit abonnement',
        paragraphs: [
          'Abonnementer administreres på den platform, hvor du oprettede det:',
          '• iPhone / iPad / Mac (App Store): Indstillinger → Apple-konto → Abonnementer → Mopiq → Opsig abonnement.',
          '• Android (Google Play): Google Play → profilikon → Betalinger og abonnementer → Abonnementer → Mopiq → Opsig.',
          '• Web (Paddle): brug linket i din Paddle-kvittering pr. e-mail, eller åbn Profil → Indstillinger → Administrer abonnement på mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/da-dk/118428',
        externalLabel: 'Apples guide til opsigelse af abonnementer',
      },
      {
        q: '💳 Sådan får du en refusion',
        paragraphs: [
          'Refusion afhænger af, hvor du købte Mopiq Pro (Apple App Store, Google Play eller Paddle web). Følg vores Refusionspolitik for direkte links og trin.',
        ],
        linkTo: '/refund',
        linkLabel: 'Åbn Mopiqs refusionspolitik',
      },
    ],
  },
  fi: {
    title: 'Ohjekeskus ja tuki — Mopiq Flashcards',
    description: 'Mopiq Flashcards -tuki: pakkojen luonti, korttien lisäys, kirjautuminen, sähköpostin tarkistus, tilauksen peruutus, hyvitykset ja support@mopiq.app.',
    crumbHome: 'Etusivu',
    breadcrumbName: 'Ohjekeskus',
    pill: '💬 Ohjekeskus · Mopiq Flashcards',
    h1Before: 'Miten voimme',
    h1Highlight: 'auttaa sinua',
    h1After: 'opiskelussa?',
    welcomeTitle: '👋 Tervetuloa Mopiqin ohjekeskukseen',
    welcomeBefore: 'Löydä vaiheittaiset ohjeet alta, selaa kattavaa',
    welcomeFaq: 'UKK-sivuamme',
    welcomeAfter: ' tai lähetä sähköpostia tukitiimillemme osoitteeseen',
    emailCta: '✉️ Lähetä sähköpostia: support@mopiq.app',
    guidesHeading: '📚 Aloitus- ja tiliohjeet',
    quickLinksHeading: '🔗 Pikalinkit',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ Kattava UKK', sub: 'Tilaukset, ilmaisrajat, tekoäly & laitteet' },
      { to: '/refund', tone: 'mint', title: '💳 Peruutukset ja hyvitykset', sub: 'App Store, Google Play & Paddle-verkkomaksu' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ Tilin ja tietojen poisto', sub: 'Poista valitut tiedot tai sulje tilisi' },
      { to: '/privacy', tone: 's1', title: '🔒 Tietosuoja ja ehdot', sub: 'Tietosuojakäytäntö ja käyttöehdot' },
    ],
    bottomTitle: 'Etkö löytänyt etsimääsi?',
    bottomBefore: 'Lähetä viesti osoitteeseen',
    bottomAfter: 'ja kerro Mopiq-tilisi sähköposti sekä käyttämäsi laite — autamme mielellämme.',
    openWeb: 'Avaa Mopiq Web',
    articles: [
      {
        q: '📄 Pakan luominen',
        paragraphs: [
          'Avaa Mopiq iPhonessa, iPadissa, Macissa, Androidissa tai osoitteessa mopiq.app ja napauta + (Uusi pakka).',
          'Voit luoda tyhjän pakan, luoda kortteja tekoälyllä PDF-tiedostosta, PowerPointista, Wordista, luentoäänestä, YouTubesta, kirjakuvista tai muistiinpanoista, liittää taulukon (CSV/TSV) tai tuoda Anki-pakan (.apkg).',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'Katso kaikki 9 tapaa luoda pakkoja',
      },
      {
        q: '🃏 Korttien lisääminen pakkaan',
        paragraphs: [
          'Avaa pakka ja napauta Lisää kortti luodaksesi perus-, aukko- (cloze), käänteis- tai kuvanpeittokortteja tekstillä, muotoiluilla, kuvilla ja äänellä.',
          'Voit myös lisätä useita kortteja kerralla liittämällä taulukon tai käyttämällä tekoälygenerointia olemassa olevaan pakkaan.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'Lue lisää kuvanpeittokorteista',
      },
      {
        q: '🔑 En pääse kirjautumaan tililleni',
        paragraphs: [
          'Tarkista ensin, mihin sovellukseen tilisi kuuluu. Anki-tyylisiä sovelluksia on useita eri yrityksiltä (AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro ja Mopiq). Jos tilisi on luotu osoitteessa ankiweb.net, se toimii vain AnkiWebissä/AnkiMobilessa (voit kuitenkin viedä pakkasi .apkg-muodossa ja tuoda ne Mopiqiin).',
          'Jos sinulla on jo Mopiq-tili, kirjaudu samalla tavalla kuin rekisteröityessäsi (Apple, Google tai sähköposti). Jos ongelma jatkuu, kirjoita osoitteeseen support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'Anki-pakkojen (.apkg) tuonti Mopiqiin',
      },
      {
        q: '📧 Miten tarkistan kirjautumissähköpostini',
        paragraphs: [
          'Avaa mobiilisovelluksessa Profiili → Asetukset (rataskuvake) → napauta nimeäsi / Tiliä ylhäällä nähdäksesi sähköpostiosoitteesi.',
          'Osoitteessa mopiq.app näet tiedot kohdassa Profiili → Asetukset.',
        ],
      },
      {
        q: '🔄 Tilauksen peruuttaminen',
        paragraphs: [
          'Tilauksia hallitaan alustalla, josta teit tilauksen:',
          '• iPhone / iPad / Mac (App Store): Asetukset → Apple-tili → Tilaukset → Mopiq → Peruuta tilaus.',
          '• Android (Google Play): Google Play → profiilikuvake → Maksut ja tilaukset → Tilaukset → Mopiq → Peruuta.',
          '• Verkko (Paddle): avaa Paddle-kuittisähköpostin linkki tai siirry osoitteessa mopiq.app kohtaan Profiili → Asetukset → Hallinnoi tilausta.',
        ],
        externalUrl: 'https://support.apple.com/fi-fi/118428',
        externalLabel: 'Applen ohje tilausten peruuttamiseen',
      },
      {
        q: '💳 Hyvityksen pyytäminen',
        paragraphs: [
          'Hyvityskäytäntö määräytyy Mopiq Pron ostopaikan mukaan (Apple App Store, Google Play tai Paddle-verkkokauppa). Katso suorat linkit ja ohjeet Hyvityskäytäntö-sivultamme.',
        ],
        linkTo: '/refund',
        linkLabel: 'Avaa Mopiqin hyvityskäytäntö',
      },
    ],
  },
  he: {
    title: 'מרכז העזרה והתמיכה — Mopiq Flashcards',
    description: 'עזרה ל-Mopiq Flashcards: יצירת חפיסות, הוספת כרטיסיות, בעיות התחברות, בדיקת אימייל, ביטול מנוי, החזרים ופנייה ל-support@mopiq.app.',
    crumbHome: 'דף הבית',
    breadcrumbName: 'מרכז העזרה',
    pill: '💬 מרכז העזרה · Mopiq Flashcards',
    h1Before: 'איך נוכל',
    h1Highlight: 'לעזור לך',
    h1After: 'ללמוד?',
    welcomeTitle: '👋 ברוכים הבאים למרכז העזרה של Mopiq',
    welcomeBefore: 'מצא תשובות שלב-אחר-שלב למטה, עיין בעמוד',
    welcomeFaq: 'השאלות הנפוצות',
    welcomeAfter: ' או כתוב ישירות לצוות התמיכה שלנו בכתובת',
    emailCta: '✉️ שלח מייל ל-support@mopiq.app',
    guidesHeading: '📚 מדריכי התחלה וחשבון',
    quickLinksHeading: '🔗 קישורים מהירים',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ שאלות נפוצות', sub: 'מסלולים, מגבלות חינם, AI ומכשירים' },
      { to: '/refund', tone: 'mint', title: '💳 ביטולים והחזרים', sub: 'App Store, Google Play ו-Paddle' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ מחיקת חשבון ונתונים', sub: 'מחיקת נתונים מסוימים או סגירת החשבון' },
      { to: '/privacy', tone: 's1', title: '🔒 פרטיות ותנאים', sub: 'מדיניות פרטיות ותנאי שימוש' },
    ],
    bottomTitle: 'לא מצאת את מה שחיפשת?',
    bottomBefore: 'שלח לנו הודעה אל',
    bottomAfter: 'עם כתובת האימייל של חשבון ה-Mopiq שלך והמכשיר שבו אתה משתמש — נשמח לעזור.',
    openWeb: 'פתח את Mopiq Web',
    articles: [
      {
        q: '📄 איך יוצרים חפיסה',
        paragraphs: [
          'פתח את Mopiq באייפון, אייפד, מק, אנדרואיד או ב-mopiq.app ולחץ על כפתור + (חפיסה חדשה).',
          'אפשר ליצור חפיסה ריקה, לייצר כרטיסיות עם AI מ-PDF, PowerPoint, Word, הקלטת הרצאה, YouTube, צילום ספר או הערות, להדביק גיליון (CSV/TSV) או לייבא חפיסת Anki (.apkg).',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: 'לכל 9 הדרכים ליצירת חפיסות',
      },
      {
        q: '🃏 איך מוסיפים כרטיסיות לחפיסה',
        paragraphs: [
          'פתח כל חפיסה ולחץ על הוסף כרטיסייה כדי ליצור כרטיסיות בסיסיות, השלמת מילים (Cloze), דו-כיווניות או הסתרת תמונה עם טקסט, עיצוב, תמונות ושמע.',
          'ניתן גם להוסיף כרטיסיות רבות בבת אחת באמצעות הדבקת טבלה או יצירה ב-AI ישירות לתוך חפיסה קיימת.',
        ],
        linkTo: '/image-occlusion',
        linkLabel: 'למד עוד על הסתרת תמונה',
      },
      {
        q: '🔑 אני לא מצליח להתחבר לחשבון שלי',
        paragraphs: [
          'ראשית בדוק לאיזו אפליקציה שייך החשבון שלך. קיימות מספר אפליקציות עצמאיות בסגנון Anki (כמו AnkiWeb / AnkiMobile, AnkiApp, Noji / AnkiPro ו-Mopiq). אנו חברות נפרדות — חשבון ב-ankiweb.net פועל רק ב-AnkiWeb/AnkiMobile (אך תוכל לייצא חפיסות כקובץ .apkg ולייבא אותן ל-Mopiq).',
          'אם כבר יש לך חשבון Mopiq, התחבר בדיוק באותה שיטה שבה נרשמת (Apple, Google או אימייל וסיסמה). עדיין צריך עזרה? כתוב ל-support@mopiq.app.',
        ],
        linkTo: '/anki-import',
        linkLabel: 'איך לייבא חפיסות Anki (.apkg) ל-Mopiq',
      },
      {
        q: '📧 איך לבדוק באיזה אימייל התחברתי',
        paragraphs: [
          'באפליקציית Mopiq בנייד פתח פרופיל ← סמל ההגדרות (גלגל שיניים) ← לחץ על השם / החשבון שלך למעלה כדי לראות את כתובת האימייל המקושרת.',
          'ב-mopiq.app פתח פרופיל ← הגדרות כדי לראות את האימייל ומצב המנוי.',
        ],
      },
      {
        q: '🔄 איך לבטל את המנוי שלי',
        paragraphs: [
          'המנויים מנוהלים בפלטפורמה שבה נרשמת:',
          '• iPhone / iPad / Mac (App Store): הגדרות ← חשבון Apple ← מנויים ← Mopiq ← ביטול מנוי.',
          '• Android (Google Play): Google Play ← סמל פרופיל ← תשלומים ומנויים ← מנויים ← Mopiq ← ביטול.',
          '• Web (Paddle): פתח את הקבלה של Paddle במייל ולחץ על קישור הניהול, או פתח פרופיל ← הגדרות ← ניהול מנוי ב-mopiq.app.',
        ],
        externalUrl: 'https://support.apple.com/he-il/118428',
        externalLabel: 'מדריך Apple לביטול מנויים',
      },
      {
        q: '💳 איך לבקש החזר כספי',
        paragraphs: [
          'בקשת החזר תלויה במקום שבו רכשת את Mopiq Pro (Apple App Store, Google Play או Paddle). עיין בעמוד מדיניות ההחזרים שלנו להנחיות וקישורים ישירים.',
        ],
        linkTo: '/refund',
        linkLabel: 'פתח את מדיניות ההחזרים של Mopiq',
      },
    ],
  },
  'zh-Hans': {
    title: '帮助中心与客户支持 — Mopiq Flashcards',
    description: 'Mopiq Flashcards 帮助中心：创建牌组、添加卡片、无法登录排查、查看登录邮箱、取消订阅、申请退款及联系 support@mopiq.app。',
    crumbHome: '首页',
    breadcrumbName: '帮助中心',
    pill: '💬 帮助中心 · Mopiq Flashcards',
    h1Before: '有什么可以',
    h1Highlight: '帮助你',
    h1After: '更好地学习？',
    welcomeTitle: '👋 欢迎来到 Mopiq 帮助中心',
    welcomeBefore: '查看下方分步指南，浏览完整',
    welcomeFaq: '常见问题（FAQ）',
    welcomeAfter: '，或直接发邮件联系我们的支持团队：',
    emailCta: '✉️ 发送邮件至 support@mopiq.app',
    guidesHeading: '📚 新手入门与账号指南',
    quickLinksHeading: '🔗 快捷入口',
    quickLinks: [
      { to: '/faq', tone: 'lilac', title: '❓ 常见问题', sub: '套餐、免费额度、AI 来源与设备同步' },
      { to: '/refund', tone: 'mint', title: '💳 取消订阅与退款', sub: 'App Store、Google Play 与 Paddle 网页账单' },
      { to: '/delete-account', tone: 'peach', title: '🗑️ 删除账号与数据', sub: '删除指定数据或注销整个账号' },
      { to: '/privacy', tone: 's1', title: '🔒 隐私与服务条款', sub: '隐私政策与服务条款' },
    ],
    bottomTitle: '没有找到你想找的内容？',
    bottomBefore: '请发邮件至',
    bottomAfter: '并注明你的 Mopiq 账号邮箱与使用设备，我们将尽快为你解答。',
    openWeb: '打开 Mopiq 网页版',
    articles: [
      {
        q: '📄 如何创建牌组',
        paragraphs: [
          '在 iPhone、iPad、Mac、Android 或 mopiq.app 打开 Mopiq，点击「+（新建牌组）」按钮。',
          '你可以创建空白牌组手动添加卡片，也可以用 AI 从 PDF、PowerPoint 幻灯片、Word 文档、课堂录音、YouTube 视频、教材笔记照片或粘贴文本自动生成，还可以粘贴表格（CSV/TSV）或导入 Anki（.apkg）牌组。',
        ],
        linkTo: '/ai-flashcard-maker',
        linkLabel: '查看全部 9 种创建牌组方式',
      },
      {
        q: '🃏 如何向牌组添加卡片',
        paragraphs: [
          '打开任意牌组并点击「添加卡片」，即可创建基础卡、填空卡（Cloze）、双面反转卡或图像遮挡卡，支持富文本、图片和音频。',
          '你也可以通过粘贴电子表格或在现有牌组中运行 AI 生成来批量添加卡片。',
        ],
        linkTo: '/image-occlusion',
        linkLabel: '了解图像遮挡卡片',
      },
      {
        q: '🔑 无法登录我的账号',
        paragraphs: [
          '请先确认你的账号属于哪款应用。市面上有多款独立的 Anki 风格应用（如 AnkiWeb / AnkiMobile、AnkiApp、Noji / AnkiPro 与 Mopiq）。彼此为完全独立的公司——在 ankiweb.net 注册的账号仅适用于 AnkiWeb/AnkiMobile（不过你可以将牌组导出为 .apkg 文件后导入 Mopiq）。',
          '如果你已有 Mopiq 账号，请使用最初注册时的登录方式（Apple、Google 或邮箱密码）。仍无法解决请发邮件至 support@mopiq.app。',
        ],
        linkTo: '/anki-import',
        linkLabel: '如何将 Anki（.apkg）牌组导入 Mopiq',
      },
      {
        q: '📧 如何查看我登录时使用的邮箱',
        paragraphs: [
          '在手机端 Mopiq 中，打开「个人资料」→ 点击「设置（齿轮图标）」→ 点击顶部的姓名 / 账号，即可查看绑定的邮箱地址。',
          '在 mopiq.app 中，打开「个人资料」→「设置」即可查看登录邮箱与订阅状态。',
        ],
      },
      {
        q: '🔄 如何取消订阅',
        paragraphs: [
          '订阅由你最初购买的平台直接管理：',
          '• iPhone / iPad / Mac（App Store）：设置 → Apple 账户 → 订阅 → Mopiq → 取消订阅。',
          '• Android（Google Play）：Google Play → 个人头像 → 付款和订阅 → 订阅 → Mopiq → 取消。',
          '• 网页端（Paddle）：点击 Paddle 邮件收据中的账单管理链接，或在 mopiq.app 打开「个人资料」→「设置」→「管理订阅」。',
        ],
        externalUrl: 'https://support.apple.com/zh-cn/118428',
        externalLabel: 'Apple 官方取消订阅指南',
      },
      {
        q: '💳 如何申请退款',
        paragraphs: [
          '退款方式取决于你购买 Mopiq Pro 的渠道（Apple App Store、Google Play 或 Paddle 网页端）。请查看我们的退款政策页面获取直达链接和详细步骤。',
        ],
        linkTo: '/refund',
        linkLabel: '打开 Mopiq 退款政策与指南',
      },
    ],
  },
};

export const SUPPORT_ARTICLE_VIDEOS = {
  0: {
    src: '/videos/support/create-deck.mp4',
    poster: '/videos/support/create-deck-poster.jpg',
    width: 480,
    height: 1042,
  },
  1: {
    src: '/videos/support/add-cards.mp4',
    poster: '/videos/support/add-cards-poster.jpg',
    width: 480,
    height: 1042,
  },
  3: {
    src: '/videos/support/check-email.mp4',
    poster: '/videos/support/check-email-poster.jpg',
    width: 480,
    height: 1042,
  },
};

export function getSupportPageCopy(locale) {
  const page = SUPPORT_PAGES[locale] || SUPPORT_PAGES.en;
  return {
    ...page,
    articles: page.articles.map((article, idx) => (
      SUPPORT_ARTICLE_VIDEOS[idx]
        ? { ...article, video: SUPPORT_ARTICLE_VIDEOS[idx] }
        : article
    )),
  };
}

/** Legacy export kept for English callers. */
export const SUPPORT_HELP_ITEMS = getSupportPageCopy('en').articles;
