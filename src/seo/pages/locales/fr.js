/**
 * French (`fr`) locale pack for Mopiq GEO landing pages, About, FAQ, and footer labels.
 * Plain ESM JavaScript — shares exact schema with EN sources.
 */

export const PAGES_BY_BASE_PATH = {
  '/compare/mopiq-vs-anki': {
    path: '/compare/mopiq-vs-anki',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs Anki',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs Anki (2026) : quelle application de flashcards choisir ?',
    description:
      'Comparatif honnête entre Mopiq et Anki : flashcards IA depuis PDF, diapos, audio et YouTube, import .apkg jusqu’à 500 Mo, occlusion d’image auto, répétition espacée, plateformes et tarifs.',
    h1Before: 'Mopiq vs Anki :',
    h1Highlight: 'quelle app de flashcards',
    h1After: 'correspond à votre méthode ?',
    quickAnswer:
      'Choisissez Mopiq si vous voulez créer des flashcards par IA à partir de PDF (jusqu’à 300 pages), diapositives, cours audio et vidéos YouTube, profiter de l’occlusion d’image détectée automatiquement, de quiz IA et d’une synchronisation gratuite sur iPhone, iPad, Mac, Android et web — tout en conservant l’import complet de paquets Anki .apkg. Choisissez Anki si vous préférez un logiciel open source gratuit sur ordinateur/Android, la planification FSRS dès aujourd’hui et des milliers d’extensions communautaires.',
    competitorName: 'Anki',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'Anki (Ordinateur / Mobile)'],
    tableRows: [
      ['Plateformes et synchro cloud', 'iPhone, iPad, Mac, Android et Web (synchro gratuite)', 'Ordinateur et Android gratuits · iOS 24,99 $ à l’achat'],
      ['Flashcards IA depuis PDF / Diapos / Audio / YouTube', '✓ Intégré (PDF 300 p., PPT, Word, audio 4 h, OCR)', '— Manuel ou extensions tierces'],
      ['Compatibilité Anki (.apkg)', '✓ Import jusqu’à 500 Mo (images, cloze et occlusion)', '✓ Format natif + export'],
      ['Occlusion d’image', '✓ Étiquettes détectées en 1 clic + éditeur manuel', '✓ Masques manuels intégrés et extensions'],
      ['Quiz IA et tuteur', '✓ Quiz QCM + Demander à l’IA sur chaque carte', '— Non intégré'],
      ['Répétition espacée', 'SM-2 adaptatif + planification optimisée par IA (Pro)', 'SM-2 et FSRS intégrés'],
      ['Prise en main et design', 'Interface native moderne, prêt en quelques secondes', 'Interface expert ; courbe d’apprentissage plus raide'],
      ['Tarifs', 'Gratuit à vie (30 cartes/jour) · Mopiq Pro en option', 'Gratuit sur ordinateur/Android · 24,99 $ (paiement unique iOS)'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Zéro friction',
        heading: 'Emportez vos paquets Anki existants',
        body: 'Exportez n’importe quel paquet depuis Anki au format .apkg (jusqu’à 500 Mo) et importez-le sur mobile ou sur le web. Mopiq conserve vos images, cartes cloze et cartes d’occlusion d’image pour ne jamais repartir de zéro.',
      },
      {
        tone: 'sky',
        pill: 'IA intégrée',
        heading: 'Évitez des heures de saisie manuelle',
        body: 'Importez un PDF de 300 pages, un diaporama PowerPoint, un document Word, une photo de manuel, un cours YouTube ou un enregistrement audio : Mopiq transforme vos propres supports de cours en cartes classiques, cloze et quiz en quelques secondes.',
      },
      {
        tone: 'mint',
        pill: '5 plateformes',
        heading: 'Pas de barrière à 24,99 $ sur iPhone pour commencer',
        body: 'Démarrez gratuitement sur iPhone, iPad, Mac, Android et navigateur avec un seul compte synchronisé. Passez à Mopiq Pro uniquement lorsque vous souhaitez des révisions quotidiennes illimitées, des quiz IA illimités et la transcription audio jusqu’à 4 heures.',
      },
    ],
    pickMopiq: [
      'Vous voulez générer des flashcards et examens blancs depuis vos propres PDF, diapositives, cours audio et vidéos YouTube.',
      'Vous étudiez sur iPhone, iPad, Mac, Android et web et souhaitez une synchronisation moderne sans payer 24,99 $ d’entrée sur iOS.',
      'Vous voulez l’occlusion d’image détectée en 1 clic et les explications Demander à l’IA intégrées à chaque session.',
      'Vous souhaitez importer vos paquets Anki .apkg dans une interface plus fluide et plus rapide.',
    ],
    pickCompetitor: [
      'Vous dépendez fortement des extensions Anki sur ordinateur (workflows AnKing, modèles JavaScript personnalisés ou AnkiConnect).',
      'Vous voulez la planification FSRS dès aujourd’hui ou un stockage 100 % local hors ligne sur ordinateur sans aucun compte cloud.',
      'Vous préférez un achat unique de 24,99 $ sur iOS plutôt qu’un abonnement Mopiq Pro mensuel ou annuel.',
    ],
    steps: [
      { n: '1', title: 'Exportez en .apkg depuis Anki', body: 'Ouvrez Anki, cliquez sur Fichier → Exporter et enregistrez votre paquet au format Anki Deck Package (.apkg) avec les médias inclus.' },
      { n: '2', title: 'Importez dans Mopiq (jusqu’à 500 Mo)', body: 'Envoyez votre fichier .apkg depuis iPhone, iPad, Mac, Android ou mopiq.app : les images, cartes cloze et occlusions d’image sont préservées.' },
      { n: '3', title: 'Révisez partout automatiquement', body: 'Étudiez avec la répétition espacée, lancez des quiz IA et gardez vos paquets synchronisés sur les 5 plateformes.' },
    ],
    faqs: [
      {
        q: 'Puis-je importer mes paquets Anki (.apkg) dans Mopiq ?',
        a: 'Oui. Exportez votre paquet depuis Anki au format .apkg (jusqu’à 500 Mo) et importez-le dans Mopiq sur iOS, Android ou le web. Les images, cartes cloze et cartes d’occlusion d’image sont transférées proprement.',
      },
      {
        q: 'Mopiq utilise-t-il la répétition espacée comme Anki ?',
        a: 'Oui. Mopiq associe rappel actif et répétition espacée adaptative avec les notes Encore, Difficile, Bien et Facile pour faire revenir les cartes juste avant l’oubli, avec en plus une planification optimisée par IA sur Mopiq Pro.',
      },
      {
        q: 'Mopiq est-il gratuit sur iPhone contrairement à AnkiMobile ?',
        a: 'Oui. Mopiq est gratuit à télécharger et à utiliser sur iPhone, iPad, Mac, Android et web (jusqu’à 30 cartes/jour, PDF jusqu’à 300 pages, 60 min d’audio et import .apkg). Mopiq Pro supprime les limites quotidiennes.',
      },
      {
        q: 'Qui devrait rester sur Anki classique ?',
        a: 'Si vous avez besoin d’extensions tierces sur ordinateur, de modèles HTML/JS sur mesure, de FSRS dès aujourd’hui ou d’un achat unique sur iOS sans génération par IA, Anki classique reste une excellente option.',
      },
    ],
    relatedPaths: ['/anki-import', '/best-anki-alternatives', '/compare/mopiq-vs-noji', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Comparatif honnête Mopiq vs Anki : génération par IA, import .apkg jusqu’à 500 Mo, tarifs et critères pour choisir.',
  },
  '/compare/mopiq-vs-quizlet': {
    path: '/compare/mopiq-vs-quizlet',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs Quizlet',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs Quizlet (2026) : répétition espacée et flashcards IA comparées',
    description:
      'Comparez Mopiq et Quizlet : répétition espacée, flashcards IA depuis PDF, diapos, YouTube et audio, occlusion d’image, import Anki .apkg et tarifs sur 5 plateformes.',
    h1Before: 'Mopiq vs Quizlet :',
    h1Highlight: 'conçu pour retenir vraiment,',
    h1After: 'pas seulement bachoter la veille',
    quickAnswer:
      'Choisissez Mopiq si vous voulez une vraie répétition espacée adaptative, des flashcards IA générées depuis vos propres PDF (jusqu’à 300 pages), diapositives, audio et cours YouTube, l’occlusion d’image automatique et l’import Anki .apkg sur iPhone, iPad, Mac, Android et web. Choisissez Quizlet si votre priorité absolue est de parcourir des millions de listes publiques créées par d’autres élèves.',
    competitorName: 'Quizlet',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'Quizlet (Gratuit / Plus)'],
    tableRows: [
      ['Répétition espacée adaptative', '✓ Moteur central (Encore / Difficile / Bien / Facile)', '— Ancien mode Apprentissage long terme retiré ; mode Apprendre limité'],
      ['IA depuis PDF / Diapos / Audio / YouTube', '✓ Les 9 sources (PDF 300 p., audio 4 h, OCR)', 'Partiel (Magic Notes depuis texte/docs ; limites gratuites strictes)'],
      ['Occlusion d’image', '✓ Masques détectés automatiquement sur schémas', 'Schémas manuels basiques (Plus)'],
      ['Import Anki (.apkg)', '✓ Jusqu’à 500 Mo avec images et cloze', '— Non pris en charge'],
      ['Quiz IA et tuteur IA', '✓ Examens blancs + Demander à l’IA sur chaque carte', 'Tests d’entraînement et Q-Chat (Plus)'],
      ['Listes publiques d’utilisateurs', 'Paquets prêts dans l’app Apple + partage par lien', '✓ Plus grande bibliothèque publique communautaire'],
      ['Publicités et limites gratuites', 'Épuré, sans pub · 30 cartes/jour + synchro 5 plateformes', 'Avec publicités · modes Apprendre et Test fortement payants'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Vraie SRS',
        heading: 'Retenez pour les partiels, pas seulement pour l’interro de demain',
        body: 'Quizlet convient bien au vocabulaire rapide, mais Mopiq planifie chaque carte avec la répétition espacée pour que les notions difficiles reviennent plus vite et que les acquis s’espacent jusqu’au moment juste avant l’oubli.',
      },
      {
        tone: 'lilac',
        pill: 'Votre programme',
        heading: '100 % basé sur vos cours et vos manuels',
        body: 'Au lieu de deviner si une liste Quizlet publique correspond au partiel de votre professeur, importez votre propre PDF, PowerPoint ou enregistrement de cours et révisez exactement ce qui tombera à l’examen.',
      },
      {
        tone: 'mint',
        pill: 'Sans pub',
        heading: 'Aucune bannière publicitaire pour couper votre concentration',
        body: 'Mopiq reste entièrement sans publicité, aussi bien en version Gratuite qu’avec Mopiq Pro, sur iPhone, iPad, Mac, Android et web.',
      },
    ],
    pickMopiq: [
      'Vous voulez une véritable répétition espacée pour des examens exigeants (médecine, soins infirmiers, droit, sciences, langues).',
      'Vous voulez transformer vos propres PDF, diapositives, cours audio et vidéos YouTube en flashcards et quiz.',
      'Vous avez besoin de l’occlusion d’image pour l’anatomie/les schémas ou de l’import de paquets Anki .apkg.',
      'Vous recherchez une interface calme et sans publicité sur iOS, Mac, Android et web.',
    ],
    pickCompetitor: [
      'Vous voulez surtout rechercher et réviser des millions de listes publiques déjà créées par d’autres lycéens ou étudiants.',
      'Vous aimez les jeux collectifs en classe comme Quizlet Live et Associer avec vos camarades.',
    ],
    steps: [
      { n: '1', title: 'Exportez votre liste Quizlet', body: 'Ouvrez votre liste Quizlet, cliquez sur le menu ••• → Exporter, puis copiez le texte séparé par tabulations ou virgules.' },
      { n: '2', title: 'Collez dans l’importateur Mopiq', body: 'Ouvrez Mopiq sur le web ou mobile, collez votre liste dans l’importateur de tableur et créez votre paquet en quelques secondes.' },
      { n: '3', title: 'Révisez sans pub avec la répétition espacée', body: 'Étudiez avec la répétition espacée adaptative et les quiz IA sur iPhone, iPad, Mac, Android et web.' },
    ],
    faqs: [
      {
        q: 'Pourquoi passer de Quizlet à Mopiq ?',
        a: 'Les étudiants passent à Mopiq pour la répétition espacée sans publicité, la génération IA plus complète depuis longs PDF/diapos/audio/YouTube, l’occlusion d’image automatique et la compatibilité .apkg sans murs payants sur les modes d’étude essentiels.',
      },
      {
        q: 'Mopiq propose-t-il des tests d’entraînement comme le mode Test de Quizlet ?',
        a: 'Oui. Mopiq intègre un générateur de quiz IA qui crée des QCM et examens blancs directement à partir de vos paquets, avec une explication pour chaque réponse.',
      },
      {
        q: 'Puis-je importer mes flashcards existantes dans Mopiq ?',
        a: 'Oui. Exportez vos listes Quizlet en texte séparé par tabulations ou virgules et collez-les dans l’importateur de tableur de Mopiq, ou importez vos fichiers .apkg depuis Anki.',
      },
    ],
    relatedPaths: ['/quizlet-alternatives', '/compare/mopiq-vs-knowt', '/compare/mopiq-vs-gizmo', '/spaced-repetition'],
    llmsSummary: 'Comparatif Mopiq vs Quizlet : répétition espacée, révisions sans publicité, sources IA et tarifs.',
  },
  '/compare/mopiq-vs-gizmo': {
    path: '/compare/mopiq-vs-gizmo',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs Gizmo',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs Gizmo (2026) : concentration sereine vs cœurs gamifiés',
    description:
      'Comparez Mopiq et Gizmo AI : aucune pénalité de cœurs/vies, import Anki .apkg, occlusion d’image auto, PDF de 300 pages, audio de 4 h et synchro 5 plateformes.',
    h1Before: 'Mopiq vs Gizmo :',
    h1Highlight: 'un rappel actif sérieux',
    h1After: 'sans blocage par système de cœurs',
    quickAnswer:
      'Choisissez Mopiq si vous voulez une répétition espacée calme et ininterrompue sans perdre de « cœurs/vies » en cas d’erreur, avec import Anki .apkg jusqu’à 500 Mo, occlusion d’image détectée automatiquement, PDF jusqu’à 300 pages et apps natives Mac/iPad/iPhone/Android/web. Choisissez Gizmo si vous cherchez des points XP, des cœurs et des ligues multijoueurs à la Duolingo.',
    competitorName: 'Gizmo',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'Gizmo AI'],
    tableRows: [
      ['Pénalités en cas d’erreur', '✓ Aucune — les cartes manquées reviennent simplement plus tôt', 'La version gratuite utilise des Cœurs (vies) qui baissent à chaque erreur'],
      ['Import Anki (.apkg)', '✓ Jusqu’à 500 Mo (images, cloze et occlusion d’image)', '— Pas orienté vers la migration complète de paquets .apkg'],
      ['Occlusion d’image auto', '✓ Masques détectés en 1 clic pour schémas et anatomie', 'Cartes image basiques'],
      ['Sources IA', 'PDF (300 p.), PPT, Word, Audio (4 h), YouTube, OCR, Notes', 'PDF, PPT, YouTube, Notes'],
      ['Types de cartes', 'Classique, Cloze, Inversée, Occlusion d’image + Quiz', 'Texte à trous, QCM, boucle de mémorisation'],
      ['Plateformes natives', 'iPhone, iPad, Mac, Android et Web', 'iOS, Android et Web'],
      ['Style de gamification', 'Objectifs quotidiens, minuteur d’étude et protections de série', 'XP, Cœurs, pièces et ligues sociales'],
    ],
    highlights: [
      {
        tone: 'mint',
        pill: 'Aucune pénalité',
        heading: 'On apprend de ses erreurs — ne perdez jamais une « vie »',
        body: 'Rater une carte difficile de pharmacologie ou d’anatomie ne devrait jamais vous empêcher de réviser. Dans Mopiq, évaluer une carte « Encore » la fait simplement revenir jusqu’à ce qu’elle soit maîtrisée.',
      },
      {
        tone: 'sky',
        pill: 'Matières denses',
        heading: 'Pensé pour les examens exigeants, schémas et longs cours',
        body: 'Importez des PDF de 300 pages, transcrivez jusqu’à 4 heures de cours audio avec Pro, masquez vos schémas d’anatomie automatiquement et importez des paquets Anki jusqu’à 500 Mo.',
      },
      {
        tone: 'lilac',
        pill: 'Natif Mac + iPad',
        heading: 'Expérience native sur Apple, Android et web',
        body: 'Étudiez sur Mac en amphi, révisez sur iPhone ou Android dans les transports et éditez vos paquets depuis n’importe quel navigateur, le tout synchronisé automatiquement.',
      },
    ],
    pickMopiq: [
      'Vous trouvez les systèmes de cœurs/vies frustrants en période d’examens et voulez que vos erreurs déclenchent des révisions ciblées au lieu d’un blocage.',
      'Vous avez besoin de l’import Anki .apkg, de l’occlusion d’image automatique ou de la transcription de longs cours audio (jusqu’à 4 h avec Pro).',
      'Vous voulez des apps natives sur iPhone, iPad, Mac, Android et web avec un minuteur d’étude apaisant.',
    ],
    pickCompetitor: [
      'Vous êtes motivé par la gamification à la Duolingo (XP, ligues, pièces et quiz multijoueurs Gizmo Live avec des amis).',
      'Vous préférez de courts exercices à trous plutôt que l’évaluation classique par flashcards de type Anki.',
    ],
    faqs: [
      {
        q: 'Mopiq vous bloque-t-il avec des cœurs lorsque vous vous trompez ?',
        a: 'Non. Mopiq n’utilise jamais de cœurs ni de vies. Si vous ratez une carte, vous la notez « Encore » et Mopiq la reprogramme plus tôt pour que vous la maîtrisiez vraiment.',
      },
      {
        q: 'Mopiq peut-il transformer des PDF, PowerPoint et vidéos YouTube en flashcards comme Gizmo ?',
        a: 'Oui — et en plus les documents Word, photos de manuels (OCR), cours audio (jusqu’à 60 min Gratuit / 4 h Pro), tableurs et fichiers Anki .apkg.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-knowt', '/compare/mopiq-vs-anki', '/pdf-to-flashcards', '/best-flashcard-apps'],
    llmsSummary: 'Comparatif Mopiq vs Gizmo mettant en avant l’étude sans système de cœurs, l’import .apkg et l’occlusion d’image auto.',
  },
  '/compare/mopiq-vs-knowt': {
    path: '/compare/mopiq-vs-knowt',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs Knowt',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs Knowt (2026) : quelle app de flashcards IA choisir ?',
    description:
      'Comparez Mopiq et Knowt : apps natives Apple/Android, répétition espacée, occlusion d’image auto, import Anki .apkg, création IA et tarifs.',
    h1Before: 'Mopiq vs Knowt :',
    h1Highlight: 'répétition espacée native',
    h1After: 'vs mode Apprendre façon Quizlet',
    quickAnswer:
      'Choisissez Mopiq si vous voulez des apps natives sur iPhone, iPad, Mac, Android et web, une vraie répétition espacée compatible Anki, l’import .apkg jusqu’à 500 Mo, l’occlusion d’image détectée automatiquement et une interface sans publicité taillée pour les gros examens. Choisissez Knowt si vous cherchez avant tout un clone gratuit du mode Apprendre de Quizlet avec des guides d’étude AP/lycée.',
    competitorName: 'Knowt',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'Knowt (Gratuit / Plus / Ultra)'],
    tableRows: [
      ['Moteur d’étude principal', 'Répétition espacée style Anki (Encore / Difficile / Bien / Facile)', 'Modes Apprendre, Répétition espacée et Associer façon Quizlet'],
      ['Import Anki (.apkg)', '✓ Jusqu’à 500 Mo (images, cloze et occlusion d’image)', 'Basique / limité comparé à l’import Quizlet'],
      ['Occlusion d’image auto', '✓ Masques détectés en 1 clic', '— Pas un outil dédié au masquage de schémas'],
      ['Sources IA', 'PDF (300 p.), Diapos, Word, Audio (4 h), YouTube, OCR', 'Notes, PDF, Cours, YouTube (limites par crédits/paliers)'],
      ['Application Mac native', '✓ Natif iPhone, iPad, Mac, Android et Web', 'Web, iOS et Android'],
      ['Expérience sans publicité', '✓ Sans pub en Gratuit et Mopiq Pro', 'Publicités sur l’offre gratuite'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Conçu en profondeur',
        heading: 'Occlusion d’image auto + import complet Anki .apkg',
        body: 'Pour les examens universitaires, de médecine, soins infirmiers et anatomie, Mopiq va bien au-delà des listes terme-définition grâce aux cartes cloze, aux schémas masqués automatiquement et aux imports .apkg jusqu’à 500 Mo.',
      },
      {
        tone: 'mint',
        pill: 'Propre et rapide',
        heading: 'Zéro publicité et vitesse native sur chaque appareil',
        body: 'Pas de bannières intrusives ni d’enveloppes web lentes : Mopiq fonctionne nativement sur iPhone, iPad, Mac et Android et se synchronise fluidement avec mopiq.app.',
      },
      {
        tone: 'lilac',
        pill: 'Tout-en-un',
        heading: 'Flashcards, quiz IA, minuteur et Demander à l’IA réunis',
        body: 'Générez vos cartes depuis votre PDF ou cours enregistré, testez-vous avec des examens blancs IA et demandez à l’IA d’expliquer toute notion difficile sur-le-champ.',
      },
    ],
    pickMopiq: [
      'Vous voulez une expérience native et sans publicité sur iPhone, iPad, Mac, Android et web.',
      'Vous étudiez des matières visuelles ou denses (médecine, anatomie, soins infirmiers, droit, langues) nécessitant occlusion d’image, cloze et import .apkg.',
      'Vous préférez une répétition espacée claire et sereine plutôt que le bachotage façon Quizlet.',
    ],
    pickCompetitor: [
      'Votre objectif principal est d’importer directement des listes Quizlet existantes et d’utiliser un mode Apprendre gratuit similaire.',
      'Vous préparez des examens AP et souhaitez les guides publics et fiches communautaires de Knowt.',
    ],
    faqs: [
      {
        q: 'Mopiq est-il sans publicité sur l’offre gratuite ?',
        a: 'Oui. Mopiq n’affiche aucune publicité, ni sur l’offre Gratuite ni sur Mopiq Pro, sur toutes les plateformes.',
      },
      {
        q: 'Comment Mopiq se compare-t-il à Knowt pour la médecine ou l’université ?',
        a: 'Mopiq est mieux adapté aux études universitaires et médicales grâce à l’occlusion d’image détectée automatiquement, l’import Anki .apkg jusqu’à 500 Mo, les PDF jusqu’à 300 pages et la transcription audio jusqu’à 4 heures avec Pro.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-gizmo', '/quizlet-alternatives', '/image-occlusion'],
    llmsSummary: 'Comparatif Mopiq vs Knowt : interface sans pub, apps natives, import .apkg, occlusion d’image et usages Quizlet/AP.',
  },
  '/compare/mopiq-vs-remnote': {
    path: '/compare/mopiq-vs-remnote',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs RemNote',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs RemNote (2026) : rapidité centrée cartes vs prise de notes en plan',
    description:
      'Comparez Mopiq et RemNote : flashcards IA rapides depuis PDF, diapos, audio et YouTube contre prise de notes hiérarchique par blocs, tarifs, UX mobile et répétition espacée.',
    h1Before: 'Mopiq vs RemNote :',
    h1Highlight: 'des flashcards sans effort',
    h1After: 'vs un éditeur de notes hiérarchique',
    quickAnswer:
      'Choisissez Mopiq si vous voulez une application de flashcards rapide et ciblée qui transforme vos PDF, diapositives, audio, vidéos YouTube et paquets Anki .apkg en cartes et quiz en quelques secondes, sans syntaxe de prise de notes à apprendre. Choisissez RemNote si vous voulez un espace complet façon Notion/Obsidian où les flashcards vivent dans des notes hiérarchiques avec FSRS dès aujourd’hui.',
    competitorName: 'RemNote',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'RemNote (Gratuit / Pro / IA)'],
    tableRows: [
      ['Approche principale', 'Centrée cartes : importez vos cours → révisez en quelques secondes', 'Centrée notes : rédigez des plans structurés → cartes intégrées'],
      ['Courbe d’apprentissage', 'Quelques minutes — intuitif sur téléphone, tablette et ordinateur', 'Plus raide — portails, descripteurs, commandes slash'],
      ['IA depuis PDF / Diapos / Audio / YouTube', '✓ Inclus (PDF 300 p., audio 4 h avec Pro)', '✓ Disponible (nécessite palier IA / crédits)'],
      ['Expérience mobile', 'Apps natives iOS, iPadOS, macOS et Android', 'Très riche, plus dense sur petit écran mobile'],
      ['Import Anki (.apkg)', '✓ Jusqu’à 500 Mo avec médias, cloze et occlusion', '✓ Pris en charge'],
      ['Prise de notes et annotation PDF', 'Centré sur flashcards, quiz et Demander à l’IA', '✓ Éditeur hiérarchique bidirectionnel complet et surlignage PDF'],
      ['Répétition espacée', 'SM-2 adaptatif + planification IA (Pro)', 'SM-2 et FSRS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Zéro syntaxe',
        heading: 'Commencez à réviser en 30 secondes — sans rien configurer',
        body: 'Inutile de migrer tout votre système de notes ou de retenir la syntaxe :: et ->. Continuez à prendre vos notes où vous voulez (Notion, Goodnotes, Word, diapositives) et déposez-les dans Mopiq au moment de mémoriser.',
      },
      {
        tone: 'sky',
        pill: 'Natif mobile',
        heading: 'Pensé pour être fluide sur iPhone, iPad et Android',
        body: 'Réviser 50 cartes dans le bus ou le métro reste rapide et épuré sur les apps natives Mopiq, avec une progression synchronisée sur Mac et web.',
      },
      {
        tone: 'mint',
        pill: 'Tarifs simples',
        heading: 'Une seule offre Pro claire — sans paliers de crédits IA complexes',
        body: 'Mopiq reste simple : un plan Gratuit généreux et un seul abonnement Mopiq Pro (mensuel ou annuel), plutôt que d’empiler un plan Pro et des packs IA séparés.',
      },
    ],
    pickMopiq: [
      'Vous prenez déjà vos notes dans Word, Notion, Goodnotes ou sur les diapositives de cours et voulez le chemin le plus rapide vers les flashcards et les quiz.',
      'Vous privilégiez une expérience mobile native et claire sur iPhone, iPad, Mac et Android sans apprendre de syntaxe d’éditeur hiérarchique.',
      'Vous voulez une tarification transparente sans paliers Pro et crédits IA séparés.',
    ],
    pickCompetitor: [
      'Vous voulez un seul espace réunissant prise de notes bidirectionnelle façon Obsidian/Notion, annotation de PDF et flashcards intégrées.',
      'Vous avez besoin de FSRS dès aujourd’hui et aimez organiser vos connaissances en hiérarchies imbriquées et portails.',
    ],
    faqs: [
      {
        q: 'Puis-je utiliser Mopiq en complément de Notion, Obsidian ou Goodnotes ?',
        a: 'Oui ! Exportez vos notes en PDF, Word ou copiez-collez votre texte (ou photographiez vos pages Goodnotes manuscrites) et Mopiq les transforme automatiquement en cartes de répétition espacée et en quiz.',
      },
      {
        q: 'Mopiq est-il plus simple à prendre en main que RemNote ?',
        a: 'Oui. Mopiq est entièrement conçu pour les flashcards, les quiz et la répétition espacée : aucune syntaxe spéciale, hiérarchie de portails ou base de données à paramétrer.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/use-cases/medical-school', '/pdf-to-flashcards', '/best-anki-alternatives'],
    llmsSummary: 'Comparatif Mopiq vs RemNote opposant l’approche rapide centrée cartes de Mopiq à la prise de notes hiérarchique de RemNote.',
  },
  '/compare/mopiq-vs-noji': {
    path: '/compare/mopiq-vs-noji',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs Noji',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs Noji (ex-AnkiPro) : comparatif 2026',
    description:
      'Comparez Mopiq et Noji (ex-AnkiPro) : flashcards IA depuis PDF/diapos/audio/YouTube, occlusion d’image auto, import .apkg, Demander à l’IA, quiz et synchro 5 plateformes.',
    h1Before: 'Mopiq vs Noji :',
    h1Highlight: 'deux alternatives modernes à Anki,',
    h1After: 'comparées honnêtement',
    quickAnswer:
      'Choisissez Mopiq si vous voulez une création IA plus complète depuis 9 sources (dont PDF de 300 pages, PowerPoint, Word et 4 heures de cours audio), des examens blancs IA intégrés, les explications Demander à l’IA, l’occlusion d’image détectée automatiquement et des apps natives Mac + iPhone + iPad + Android + web. Choisissez Noji si vous voulez surtout parcourir son catalogue de plus de 50 000 paquets communautaires.',
    competitorName: 'Noji',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'Noji (ex-AnkiPro)'],
    tableRows: [
      ['Sources IA pour paquets', 'PDF (300 p.), Diapos, Word, Audio (4 h), YouTube, OCR, Notes, CSV', 'Notes, PDF, Photos, YouTube'],
      ['Examens blancs IA et Demander à l’IA', '✓ Quiz intégrés + discussion Demander à l’IA sur chaque carte', 'Centré principalement sur la révision de cartes'],
      ['Import Anki (.apkg)', '✓ Jusqu’à 500 Mo (images, cloze et occlusion d’image)', '✓ Pris en charge'],
      ['Occlusion d’image auto', '✓ Étiquettes détectées en 1 clic + éditeur manuel', '✓ Occlusion d’image manuelle'],
      ['Plateformes', 'Natif iPhone, iPad, Mac, Android et Web', 'iOS, Android et Web'],
      ['Catalogue de paquets', 'Paquets prêts sélectionnés (app Apple) + partage par lien', '✓ Grand catalogue de 50 000+ paquets communautaires'],
      ['Détection des doublons', '✓ Détection de doublons exacts et sémantiques (Pro)', '— Gestion manuelle basique'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Plus d’outils IA',
        heading: 'Quiz, Demander à l’IA et 4 h d’audio de cours inclus',
        body: 'Mopiq ne se contente pas de générer des flashcards : il vous permet de vous tester avec des QCM, de demander au tuteur IA une explication simplifiée sur n’importe quelle carte et de transcrire vos longs cours.',
      },
      {
        tone: 'sky',
        pill: 'Occlusion maligne',
        heading: 'Occlusion d’image détectée en 1 clic',
        body: 'Déposez un schéma d’anatomie ou une carte géographique dans Mopiq et laissez la détection de texte sur l’appareil créer les masques automatiquement au lieu de tracer 20 rectangles à la main.',
      },
      {
        tone: 'mint',
        pill: 'Natif Mac',
        heading: 'Synchronisation fluide sur Mac, iPad, iPhone, Android et web',
        body: 'Chaque paquet, dossier, série et révision reste synchronisé sur les cinq plateformes sous un seul compte Mopiq.',
      },
    ],
    pickMopiq: [
      'Vous voulez transformer vos propres cours (PDF jusqu’à 300 pages, diapos, Word, audio 4 h, YouTube) en flashcards et en quiz IA.',
      'Vous souhaitez les explications Demander à l’IA directement pendant vos révisions et l’occlusion d’image automatique en 1 clic.',
      'Vous étudiez aussi bien sur Mac que sur iPhone, iPad, Android et web.',
    ],
    pickCompetitor: [
      'Vous voulez avant tout parcourir et télécharger des paquets déjà prêts dans une très grande bibliothèque communautaire.',
      'Vous avez déjà un long historique de révisions dans Noji (AnkiPro) et n’avez pas besoin des quiz IA ni de la transcription audio.',
    ],
    faqs: [
      {
        q: 'Puis-je transférer mes paquets Anki vers Mopiq aussi facilement que vers Noji ?',
        a: 'Oui. Mopiq importe les fichiers .apkg standard jusqu’à 500 Mo, y compris les images, cartes cloze, occlusions d’image et paquets multiples.',
      },
      {
        q: 'Mopiq dispose-t-il d’une application Mac ?',
        a: 'Oui. Mopiq fonctionne sur iPhone, iPad, Mac, Android et navigateurs web avec synchronisation cloud automatique.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/audio-to-flashcards'],
    llmsSummary: 'Comparatif Mopiq vs Noji (ex-AnkiPro) : sources IA, quiz, Demander à l’IA, occlusion d’image auto et paquets communautaires.',
  },
  '/compare/mopiq-vs-brainscape': {
    path: '/compare/mopiq-vs-brainscape',
    kind: 'comparison',
    categoryLabel: 'Comparer',
    breadcrumbName: 'Mopiq vs Brainscape',
    pill: '⚖️ Comparatif · Mis à jour en 2026',
    title: 'Mopiq vs Brainscape (2026) : flashcards IA et répétition espacée',
    description:
      'Comparez Mopiq et Brainscape : flashcards IA depuis PDF/diapos/audio/YouTube, import Anki .apkg, occlusion d’image, répétition espacée et tarifs étudiants.',
    h1Before: 'Mopiq vs Brainscape :',
    h1Highlight: 'l’IA depuis vos supports',
    h1After: 'vs des paquets certifiés',
    quickAnswer:
      'Choisissez Mopiq si vous voulez créer des flashcards et des quiz IA à partir de vos propres PDF (jusqu’à 300 pages), diapositives, audio et vidéos YouTube, importer des paquets Anki .apkg et utiliser l’occlusion d’image automatique avec un plan gratuit généreux. Choisissez Brainscape si vous recherchez sa bibliothèque de paquets certifiés (MCAT, Barreau, WSET) avec notation de confiance de 1 à 5.',
    competitorName: 'Brainscape',
    tableColumns: ['Fonctionnalité', 'Mopiq (Gratuit / Pro)', 'Brainscape (Gratuit / Pro)'],
    tableRows: [
      ['IA depuis PDF / Diapos / Audio / YouTube', '✓ Les 9 sources intégrées', 'Aide IA basique sur l’offre payante'],
      ['Import Anki (.apkg)', '✓ Jusqu’à 500 Mo (médias, cloze et occlusion)', '— Import CSV/manuel uniquement'],
      ['Occlusion d’image', '✓ Masques détectés automatiquement + éditeur', '— Non pris en charge'],
      ['Types de cartes et quiz', 'Classique, Cloze, Inversée, Occlusion d’image, Quiz IA', 'Flashcards recto/verso'],
      ['Échelle d’évaluation', '4 boutons style Anki (Encore, Difficile, Bien, Facile)', 'Répétition par niveau de confiance (1 à 5)'],
      ['Paquets certifiés', 'Paquets prêts dans l’app Apple', '✓ Grande bibliothèque de paquets d’examens certifiés'],
      ['Plateformes', 'iPhone, iPad, Mac, Android et Web', 'iOS, Android et Web'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Vos examens',
        heading: 'Construit autour de votre programme exact et de vos cours',
        body: 'La plupart des partiels portent sur les diapositives et lectures de votre professeur, pas sur des fiches génériques. Importez-les dans Mopiq et obtenez des flashcards et des quiz en quelques secondes.',
      },
      {
        tone: 'sky',
        pill: 'Cartes plus riches',
        heading: 'Cloze, cartes inversées, occlusion d’image et quiz IA',
        body: 'Allez au-delà des simples cartes recto/verso grâce aux textes à trous cloze, à l’occlusion d’image en anatomie, aux QCM et aux explications Demander à l’IA.',
      },
      {
        tone: 'mint',
        pill: 'Prêt pour Anki',
        heading: 'Import complet .apkg jusqu’à 500 Mo',
        body: 'Vous avez déjà des paquets Anki partagés par des camarades ou des promotions précédentes ? Importez-les directement dans Mopiq avec leurs images et cartes cloze intactes.',
      },
    ],
    pickMopiq: [
      'Vous révisez à partir de vos propres PDF, diapositives, cours enregistrés, vidéos YouTube ou paquets Anki .apkg partagés.',
      'Vous avez besoin de cartes cloze, d’occlusion d’image automatique, d’examens blancs IA et d’explications Demander à l’IA.',
      'Vous voulez un accès gratuit sur iPhone, iPad, Mac, Android et web avec une offre Pro pensée pour un budget étudiant.',
    ],
    pickCompetitor: [
      'Vous cherchez précisément les flashcards certifiées de Brainscape pour des examens ciblés comme WSET (œnologie), le Barreau US ou les cours AP.',
      'Vous préférez nettement l’échelle de confiance de 1 à 5 de Brainscape aux 4 boutons de type Anki.',
    ],
    faqs: [
      {
        q: 'Puis-je importer des tableurs ou fichiers CSV comme dans Brainscape ?',
        a: 'Oui. Mopiq importe les tableurs CSV/TSV et les tableaux collés, en plus des fichiers Anki .apkg jusqu’à 500 Mo.',
      },
      {
        q: 'Mopiq prend-il en charge l’occlusion d’image et les cartes cloze ?',
        a: 'Oui, les deux sont intégrés dans tout Mopiq, y compris l’occlusion d’image détectée en 1 clic pour les schémas légendés.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/compare/mopiq-vs-quizlet', '/best-flashcard-apps', '/use-cases/law'],
    llmsSummary: 'Comparatif Mopiq vs Brainscape : création de cartes par IA, import .apkg, occlusion d’image et paquets certifiés.',
  },
  '/best-anki-alternatives': {
    path: '/best-anki-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guides',
    breadcrumbName: 'Meilleures alternatives à Anki',
    pill: '🏆 Guide 2026 · Classement honnête',
    title: 'Meilleures alternatives à Anki en 2026 (iPhone, Android, Mac et Web)',
    description:
      'Guide honnête 2026 des meilleures alternatives à Anki : Mopiq, RemNote, Noji, Gizmo, Knowt et Quizlet comparés sur l’import .apkg, les cartes IA, la répétition espacée et le prix.',
    h1Before: 'Meilleures',
    h1Highlight: 'alternatives à Anki',
    h1After: 'en 2026 (comparatif honnête)',
    quickAnswer:
      'La meilleure alternative à Anki dépend de la raison pour laquelle vous quittez Anki. Mopiq est la meilleure alternative globale pour les étudiants qui veulent des flashcards IA depuis PDF/diapos/audio/YouTube, l’import .apkg jusqu’à 500 Mo, l’occlusion d’image auto et la synchro gratuite sur 5 plateformes (iPhone, iPad, Mac, Android, web). RemNote excelle pour la prise de notes hiérarchique, Noji pour les paquets communautaires et Gizmo pour les exercices gamifiés.',
    tableColumns: ['Application', 'Idéale pour', 'Import .apkg', 'Création IA', 'Plateformes et tarif'],
    tableRows: [
      ['Mopiq', 'IA depuis PDF/audio/diapos + synchro moderne 5 plateformes', '✓ Jusqu’à 500 Mo', '✓ 9 sources + Quiz + Demander à l’IA', 'iOS, iPad, Mac, Android, Web · Gratuit / Pro'],
      ['RemNote', 'Prise de notes hiérarchique + cartes intégrées + FSRS', '✓ Pris en charge', '✓ Palier IA / crédits', 'Ordinateur, Mobile, Web · Gratuit / Pro + IA'],
      ['Noji (AnkiPro)', 'Interface Anki simple + grand catalogue communautaire', '✓ Pris en charge', '✓ Notes, PDF, Photo, YouTube', 'iOS, Android, Web · Gratuit / Abonnement'],
      ['Gizmo', 'Exercices gamifiés façon Duolingo et ligues XP', 'Limité', '✓ PDF, PPT, YouTube, Notes', 'iOS, Android, Web · Gratuit (Cœurs) / Payant'],
      ['Knowt', 'Alternative gratuite au mode Apprendre Quizlet + guides AP', 'Limité', '✓ Notes, PDF, Cours', 'iOS, Android, Web · Gratuit (Pubs) / Payant'],
      ['Anki (Original)', 'Extensions open source, FSRS et contrôle hors ligne', '✓ Natif', '— Extensions uniquement', 'Ordinateur/Android gratuit · iOS 24,99 $'],
    ],
    apps: [
      {
        name: '1. Mopiq — Meilleure alternative moderne globale à Anki avec IA intégrée',
        tone: 'sky',
        summary:
          'Mopiq associe une répétition espacée compatible Anki et un import .apkg jusqu’à 500 Mo (images, cloze et occlusion d’image préservées) à une création IA rapide depuis PDF de 300 pages, diapos PowerPoint, documents Word, jusqu’à 4 heures d’audio de cours, vidéos YouTube et photos de manuels. Synchro gratuite sur iPhone, iPad, Mac, Android et web.',
        bestFor: 'Les étudiants en médecine, soins infirmiers, droit, sciences et langues qui veulent la rétention d’Anki sans l’interface datée ni la saisie manuelle interminable.',
        tradeoff: 'Ne fait pas tourner les extensions Python d’Anki ordinateur ; FSRS fait partie de notre feuille de route prochaine (SM-2 adaptatif + planification IA sur Pro aujourd’hui).',
      },
      {
        name: '2. RemNote — Idéal pour les adeptes des notes hiérarchiques et de FSRS',
        tone: 'lilac',
        summary:
          'Réunit un éditeur de notes bidirectionnel, un annotateur de PDF, des flashcards intégrées et la planification FSRS.',
        bestFor: 'Les apprenants qui veulent réunir leurs notes de cours et leurs flashcards dans une seule base de connaissances structurée.',
        tradeoff: 'Courbe d’apprentissage plus raide et interface mobile plus chargée qu’une app dédiée aux flashcards.',
      },
      {
        name: '3. Noji (ex-AnkiPro) — Idéal pour parcourir des paquets communautaires',
        tone: 'mint',
        summary:
          'Propose une interface de répétition espacée soignée et un catalogue de plus de 50 000 paquets partagés par la communauté.',
        bestFor: 'Les étudiants qui préfèrent télécharger des paquets tout faits plutôt que de les créer depuis leurs propres cours.',
        tradeoff: 'Pas d’application Mac native et moins d’outils intégrés de quiz/tuteur IA que Mopiq.',
      },
      {
        name: '4. Gizmo — Idéal pour de courtes sessions gamifiées',
        tone: 'peach',
        summary:
          'Transforme PDF, diapos et YouTube en petits exercices à trous et QCM rythmés par des XP, séries et classements.',
        bestFor: 'Les apprenants motivés par la gamification à la Duolingo.',
        tradeoff: 'La version gratuite impose un système de Cœurs/vies en cas d’erreur et est moins poussée sur .apkg et l’occlusion d’image.',
      },
    ],
    faqs: [
      {
        q: 'Quelle alternative à Anki est gratuite sur iPhone ?',
        a: 'Mopiq est gratuit à télécharger et à utiliser sur iPhone, iPad, Mac, Android et web (jusqu’à 30 cartes/jour, PDF de 300 pages, 60 min d’audio et import .apkg), alors que l’app officielle AnkiMobile coûte 24,99 $ à l’achat.',
      },
      {
        q: 'Puis-je importer mes paquets .apkg AnKing ou ceux de ma promo dans une alternative à Anki ?',
        a: 'Oui : Mopiq importe les fichiers .apkg jusqu’à 500 Mo (paquets multiples, images, cartes cloze et occlusion d’image inclus) directement sur mobile ou sur le web.',
      },
      {
        q: 'Quand vaut-il mieux rester sur l’application Anki d’origine ?',
        a: 'Restez sur Anki original si vous dépendez d’extensions précises sur ordinateur, avez besoin de FSRS dès maintenant ou souhaitez un stockage 100 % local sans cloud.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/best-flashcard-apps', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Sélection 2026 des meilleures alternatives à Anki comparant Mopiq, RemNote, Noji, Gizmo, Knowt et Anki original.',
  },
  '/best-flashcard-apps': {
    path: '/best-flashcard-apps',
    kind: 'roundup',
    categoryLabel: 'Guides',
    breadcrumbName: 'Meilleures apps de flashcards',
    pill: '🏆 Guide 2026 · Toutes plateformes',
    title: 'Meilleures applications de flashcards en 2026 (iOS, Android, Mac et Web)',
    description:
      'Comparez les meilleures apps de flashcards de 2026 — Mopiq, Anki, Quizlet, RemNote, Gizmo, Knowt, Noji et Brainscape — avec leurs vrais points forts, limites et prix.',
    h1Before: 'Meilleures',
    h1Highlight: 'apps de flashcards',
    h1After: 'en 2026 pour étudiants et apprenants',
    quickAnswer:
      'La meilleure application de flashcards en 2026 dépend de votre façon d’étudier. Mopiq est la meilleure app tout-en-un de flashcards IA et de répétition espacée sur iPhone, iPad, Mac, Android et web : elle transforme PDF, diapos, audio, YouTube et fichiers Anki .apkg en flashcards, quiz et cartes d’occlusion d’image. Anki domine pour les extensions open source, RemNote pour les notes hiérarchiques et Quizlet pour les listes publiques.',
    tableColumns: ['Application', 'Point fort majeur', 'Répétition espacée', 'Génération IA', 'Plateformes'],
    tableRows: [
      ['Mopiq', '9 sources IA + Quiz + Occlusion auto + .apkg + synchro 5 plateformes', '✓ SM-2 adaptatif + IA', '✓ Intégrée (Gratuit et Pro)', 'iPhone, iPad, Mac, Android, Web'],
      ['Anki', 'Plugins open source, FSRS et maîtrise totale', '✓ SM-2 et FSRS', '— Extensions uniquement', 'Win/Mac/Linux, Android, iOS (24,99 $)'],
      ['RemNote', 'Prise de notes en plan + annotation PDF + cartes intégrées', '✓ SM-2 et FSRS', '✓ Palier IA', 'Ordinateur, iOS, Android, Web'],
      ['Quizlet', 'Plus grande bibliothèque publique + jeux en classe', 'Limitée', 'Magic Notes (Plus)', 'iOS, Android, Web'],
      ['Gizmo', 'Exercices gamifiés, XP et quiz multijoueurs', '✓ Intégrée', '✓ PDF, PPT, YouTube', 'iOS, Android, Web'],
      ['Knowt', 'Clone gratuit de Quizlet Apprendre + guides AP', '✓ Intégrée', '✓ Notes et PDF', 'iOS, Android, Web'],
    ],
    apps: [
      {
        name: '1. Mopiq — Meilleure app globale de flashcards IA et répétition espacée',
        tone: 'sky',
        summary:
          'Conçue dès le départ pour le rappel actif : importez des PDF (jusqu’à 300 pages), diapos, documents Word, cours audio, vidéos YouTube ou photos de manuels et révisez avec flashcards, occlusion d’image auto, examens blancs IA, Demander à l’IA et répétition espacée sur les 5 plateformes.',
        bestFor: 'Les étudiants qui veulent créer rapidement leurs paquets depuis leur propre programme tout en visant une mémorisation durable.',
        tradeoff: 'L’offre gratuite limite les révisions quotidiennes à 30 cartes/jour ; les révisions illimitées demandent Mopiq Pro.',
      },
      {
        name: '2. Anki — Meilleure option pour les utilisateurs experts open source',
        tone: 'mint',
        summary:
          'Personnalisation inégalée, prise en charge de FSRS et aucun abonnement sur ordinateur et Android.',
        bestFor: 'Les apprenants autonomes à l’aise avec les extensions et les modèles personnalisés.',
        tradeoff: '24,99 $ d’entrée sur iOS, interface vieillissante et aucun créateur de paquets IA natif.',
      },
      {
        name: '3. RemNote — Meilleure option pour combiner notes et flashcards',
        tone: 'lilac',
        summary:
          'Transformez directement vos plans de cours à puces en cartes de répétition espacée dans un seul outil.',
        bestFor: 'Les étudiants qui veulent remplacer à la fois Notion et Anki par une seule application.',
        tradeoff: 'Plus complexe si vous voulez simplement réviser des flashcards.',
      },
      {
        name: '4. Quizlet et Knowt — Meilleures options pour les listes publiques existantes',
        tone: 'peach',
        summary:
          'Le moyen le plus rapide de trouver du vocabulaire et des fiches communautaires pour le lycée et les cours standards.',
        bestFor: 'Les listes de vocabulaire rapides et les programmes scolaires classiques.',
        tradeoff: 'Publicités et modes Apprendre/Test payants sur Quizlet ; moins adaptés aux études médicales et aux schémas.',
      },
    ],
    faqs: [
      {
        q: 'Quelle est la meilleure application de flashcards synchronisée sur iOS, Android et web ?',
        a: 'Mopiq se synchronise nativement sur iPhone, iPad, Mac, Android et navigateurs web avec un seul compte gratuit — y compris vos paquets, votre progression, vos séries et vos cartes générées par IA.',
      },
      {
        q: 'Quelle est la meilleure app de flashcards IA depuis PDF et diapositives ?',
        a: 'Mopiq accepte les PDF jusqu’à 300 pages, les diapos PowerPoint, les documents Word et l’audio de cours (jusqu’à 4 heures avec Pro), en générant flashcards, cartes cloze et quiz strictement depuis vos documents.',
      },
    ],
    relatedPaths: ['/best-anki-alternatives', '/quizlet-alternatives', '/ai-flashcard-maker', '/pricing'],
    llmsSummary: 'Comparatif 2026 des meilleures applications de flashcards sur iOS, Android, Mac et web.',
  },
  '/quizlet-alternatives': {
    path: '/quizlet-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guides',
    breadcrumbName: 'Alternatives à Quizlet',
    pill: '🏆 Guide 2026 · Sans pub et SRS',
    title: 'Meilleures alternatives à Quizlet en 2026 (avec répétition espacée)',
    description:
      'Vous cherchez une alternative à Quizlet sans publicité ni mode Apprendre payant ? Comparez Mopiq, Knowt, Anki, Gizmo et RemNote en 2026.',
    h1Before: 'Meilleures',
    h1Highlight: 'alternatives à Quizlet',
    h1After: 'en 2026 (sans pub et plus efficaces)',
    quickAnswer:
      'Si vous quittez Quizlet à cause des publicités et des modes d’étude devenus payants, Mopiq est la meilleure évolution pour profiter d’une vraie répétition espacée, de révisions sans pub sur 5 plateformes, de flashcards IA depuis PDF/diapos/audio/YouTube, de l’occlusion d’image auto et d’examens blancs. Knowt convient si vous voulez strictement un clone gratuit du mode Apprendre, et Anki pour les adeptes open source sur ordinateur/Android.',
    tableColumns: ['Application', 'Pubs en Gratuit ?', 'Répétition espacée', 'IA depuis PDF/Diapos/YouTube', 'Idéale pour'],
    tableRows: [
      ['Mopiq', 'Aucune pub', '✓ SM-2 adaptatif + IA', '✓ 9 sources + Quiz', 'Mémorisation sérieuse, 5 plateformes, zéro pub'],
      ['Knowt', 'Oui (Gratuit)', '✓ Intégrée', '✓ Notes et PDF', 'Importer des listes Quizlet et guides AP'],
      ['Anki', 'Aucune pub', '✓ SM-2 et FSRS', '— Extensions uniquement', 'Utilisateurs experts open source'],
      ['Gizmo', 'Non (limite Cœurs)', '✓ Intégrée', '✓ PDF, PPT, YouTube', 'XP gamifiés et séries'],
      ['RemNote', 'Aucune pub', '✓ SM-2 et FSRS', '✓ Palier IA payant', 'Prise de notes hiérarchique + flashcards'],
    ],
    apps: [
      {
        name: '1. Mopiq — Meilleure alternative sans pub à Quizlet pour retenir durablement',
        tone: 'sky',
        summary:
          'Offre une vraie répétition espacée, des flashcards IA créées depuis vos propres PDF/diapos/audio/YouTube, des quiz IA, les explications Demander à l’IA et une synchronisation sur 5 plateformes sans aucune publicité.',
        bestFor: 'Les étudiants à l’université, en médecine, soins infirmiers, droit et langues qui dépassent les limites de Quizlet.',
        tradeoff: 'Se concentre sur vos propres supports et des paquets sélectionnés plutôt que sur des millions de listes publiques non vérifiées.',
      },
      {
        name: '2. Knowt — Clone le plus proche du mode Apprendre de Quizlet',
        tone: 'mint',
        summary:
          'Reproduit gratuitement le mode Apprendre de Quizlet et importe rapidement les listes Quizlet publiques.',
        bestFor: 'Les lycéens et étudiants AP qui migrent directement depuis Quizlet.',
        tradeoff: 'Offre gratuite financée par la publicité et moins adaptée à l’occlusion de schémas ou aux paquets .apkg.',
      },
      {
        name: '3. Anki — Meilleure option gratuite open source sur ordinateur et Android',
        tone: 'lilac',
        summary:
          'Référence historique de la répétition espacée, sans abonnement sur ordinateur et Android.',
        bestFor: 'Les utilisateurs axés sur le long terme qui ne craignent pas le paramétrage manuel ni l’app iOS à 24,99 $.',
        tradeoff: 'Interface datée et aucun générateur de paquets par IA intégré.',
      },
    ],
    faqs: [
      {
        q: 'Puis-je transférer mes flashcards Quizlet vers Mopiq ?',
        a: 'Oui. Exportez votre liste Quizlet en texte séparé par tabulations ou virgules et importez-la directement en quelques secondes dans l’importateur de tableur de Mopiq.',
      },
      {
        q: 'La répétition espacée est-elle payante dans Mopiq ?',
        a: 'Non. La répétition espacée est incluse dans l’offre Gratuite de Mopiq (jusqu’à 30 cartes/jour sur les 5 plateformes). Mopiq Pro débloque les révisions quotidiennes illimitées et la planification optimisée par IA.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-knowt', '/best-flashcard-apps', '/spaced-repetition'],
    llmsSummary: 'Guide 2026 des meilleures alternatives à Quizlet axé sur la répétition espacée sans pub et la création IA.',
  },
  '/ai-flashcard-maker': {
    path: '/ai-flashcard-maker',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Générateur de flashcards IA',
    pill: '✨ 9 sources · 1 espace d’étude',
    title: 'Générateur de flashcards IA — Transformez vos cours en flashcards | Mopiq',
    description:
      'Générez des flashcards fiables, cartes cloze et quiz à partir de PDF (jusqu’à 300 pages), diapos, documents Word, audio de cours, YouTube, photos, notes et paquets Anki.',
    h1Before: 'Le',
    h1Highlight: 'générateur de flashcards IA',
    h1After: 'basé strictement sur vos propres cours',
    quickAnswer:
      'Le générateur de flashcards IA de Mopiq transforme vos propres PDF (jusqu’à 300 pages), diapos PowerPoint, documents Word, cours audio (jusqu’à 4 heures avec Pro), vidéos YouTube, photos de manuels (OCR), notes collées et tableurs en flashcards classiques et cloze ainsi qu’en quiz IA — synchronisés sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'lilac',
        pill: '9 sources',
        heading: 'Importez tout ce que votre professeur vous donne',
        body: 'PDF, diapos PowerPoint, fichiers Word, cours enregistrés, vidéos YouTube, photos de cahiers ou de manuels, notes collées, tableurs ou paquets Anki .apkg existants.',
      },
      {
        tone: 'sky',
        pill: 'Zéro superflu',
        heading: 'Ancré à 100 % dans votre programme',
        body: 'Chaque carte est générée à partir des pages, diapositives ou passages exacts que vous fournissez — jamais à partir de contenus aléatoires du web — et dans la même langue que votre document.',
      },
      {
        tone: 'mint',
        pill: 'Cycle complet',
        heading: 'Cartes + quiz + répétition espacée au même endroit',
        body: 'Révisez avec la répétition espacée (Encore/Difficile/Bien/Facile), passez des examens blancs QCM et cliquez sur Demander à l’IA dès qu’une notion mérite une explication plus claire.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez ou collez votre source', body: 'Choisissez un PDF, un diaporama, un fichier Word, une photo, un enregistrement audio, un lien YouTube ou un thème.' },
      { n: '2', title: 'Ajustez le ciblage et le format', body: 'Sélectionnez les pages PDF précises, choisissez cartes classiques ou cloze et ajoutez des consignes de ciblage si besoin.' },
      { n: '3', title: 'Révisez sur les 5 plateformes', body: 'Étudiez immédiatement avec la répétition espacée sur iPhone, iPad, Mac, Android ou votre navigateur web.' },
    ],
    limitsSummary: {
      free: 'Gratuit à vie (sans carte bancaire) : PDF jusqu’à 300 pages, audio de cours 60 min, quota quotidien de quiz IA, 30 cartes/jour en révision et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées, quiz IA et Demander à l’IA illimités, audio de cours jusqu’à 4 heures, planification optimisée par IA et détection des doublons.',
    },
    faqs: [
      {
        q: 'Mopiq génère-t-il des flashcards dans d’autres langues que l’anglais ?',
        a: 'Oui. Importez vos supports dans n’importe quelle langue et Mopiq crée les flashcards dans cette même langue. L’interface web est aussi traduite en 14 langues.',
      },
      {
        q: 'Puis-je modifier les cartes générées par l’IA après coup ?',
        a: 'Oui. Chaque carte est entièrement modifiable (texte enrichi, mise en forme, images, audio, textes à trous cloze et étiquettes) sur mobile et sur le web.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/powerpoint-to-flashcards', '/youtube-to-flashcards', '/audio-to-flashcards'],
    llmsSummary: 'Présentation du générateur de flashcards IA Mopiq compatible avec 9 sources d’étude sur iOS, Mac, Android et web.',
  },
  '/pdf-to-flashcards': {
    path: '/pdf-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'PDF en flashcards',
    pill: '📄 Jusqu’à 300 pages · Sélecteur de pages',
    title: 'Transformer un PDF en flashcards avec l’IA (jusqu’à 300 pages) | Mopiq',
    description:
      'Transformez chapitres de manuels, polycopiés PDF et articles jusqu’à 300 pages en flashcards de répétition espacée et quiz IA sur iPhone, iPad, Mac, Android et web.',
    h1Before: 'Transformez n’importe quel',
    h1Highlight: 'PDF en flashcards',
    h1After: 'en quelques secondes (jusqu’à 300 pages)',
    quickAnswer:
      'Mopiq convertit les PDF jusqu’à 300 pages en flashcards classiques et cloze ainsi qu’en quiz IA. Sélectionnez exactement les pages de votre manuel ou polycopié, précisez vos priorités et révisez le paquet immédiatement avec la répétition espacée adaptative sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Limite 300 pages',
        heading: 'Gère des chapitres entiers et gros polycopiés',
        body: 'Ne perdez plus de temps à découper vos PDF en tranches de 10 pages. Importez directement des fichiers jusqu’à 300 pages sur le web ou dans l’app mobile.',
      },
      {
        tone: 'sky',
        pill: 'Sélecteur de pages',
        heading: 'Choisissez uniquement les pages au programme',
        body: 'Sélectionnez les pages exactes avant la génération pour garder un paquet ciblé sur les définitions, mécanismes et schémas de l’examen.',
      },
      {
        tone: 'mint',
        pill: 'Pour retenir vraiment',
        heading: 'Directement dans la répétition espacée et les quiz',
        body: 'Chaque carte générée rejoint aussitôt votre file de répétition espacée et peut devenir un quiz QCM en un clic.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez votre PDF (jusqu’à 300 pages)', body: 'Déposez un chapitre de manuel, un polycopié ou un support de cours exporté en PDF dans l’app ou sur mopiq.app.' },
      { n: '2', title: 'Sélectionnez les pages et l’axe', body: 'Cochez les pages à couvrir et indiquez en option sur quoi insister (médicaments, formules, dates, etc.).' },
      { n: '3', title: 'Révisez et maîtrisez', body: 'Étudiez vos cartes en rappel actif, testez-vous avec les quiz IA et synchronisez tous vos appareils.' },
    ],
    limitsSummary: {
      free: 'L’offre Gratuite inclut les PDF jusqu’à 300 pages, 30 révisions de cartes/jour et la synchro sur 5 plateformes.',
      pro: 'Mopiq Pro débloque les révisions quotidiennes illimitées, les quiz IA illimités, Demander à l’IA et la détection des doublons.',
    },
    faqs: [
      {
        q: 'Quelle taille de PDF Mopiq peut-il transformer en flashcards ?',
        a: 'Mopiq accepte les PDF jusqu’à 300 pages et vous permet de sélectionner des plages de pages précises pour travailler chapitre par chapitre.',
      },
      {
        q: 'La conversion PDF en flashcards fonctionne-t-elle aussi sur web et Android ?',
        a: 'Oui. Vous pouvez importer des PDF et générer des flashcards sur iPhone, iPad, Mac, Android et mopiq.app depuis n’importe quel navigateur.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/use-cases/medical-school'],
    llmsSummary: 'Comment Mopiq convertit les PDF jusqu’à 300 pages avec sélection de pages en flashcards de répétition espacée et quiz.',
  },
  '/powerpoint-to-flashcards': {
    path: '/powerpoint-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Diapositives en flashcards',
    pill: '📊 PPTX · PDF Keynote · Diapos de cours',
    title: 'PowerPoint et diapositives en flashcards avec l’IA | Mopiq',
    description:
      'Convertissez vos présentations PowerPoint (.pptx) et diapositives PDF en flashcards de répétition espacée et quiz IA sur iPhone, iPad, Mac, Android et web.',
    h1Before: 'Transformez vos',
    h1Highlight: 'PowerPoint et diapos',
    h1After: 'en flashcards automatiquement',
    quickAnswer:
      'Importez vos présentations PowerPoint (.pptx) ou diapositives exportées en PDF dans Mopiq pour générer en quelques secondes des flashcards classiques, des cartes cloze et des quiz IA. Mopiq extrait les notions clés de chaque diapositive et les planifie avec la répétition espacée sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'peach',
        pill: '.pptx natif',
        heading: 'Importez les diapos de cours sans copier-coller',
        body: 'Récupérez le fichier .pptx ou le PDF du professeur depuis Moodle, Canvas ou Blackboard et transformez 80 diapositives en un paquet clair en moins d’une minute.',
      },
      {
        tone: 'sky',
        pill: 'Prêt pour les schémas',
        heading: 'Associez l’occlusion d’image pour l’anatomie et les graphiques',
        body: 'Vos diapos contiennent des schémas légendés ? Glissez n’importe quelle figure dans l’éditeur d’occlusion d’image auto de Mopiq pour réviser chaque légende.',
      },
      {
        tone: 'mint',
        pill: 'Examens blancs',
        heading: 'Questions de quiz instantanées depuis votre cours',
        body: 'Passez des flashcards aux QCM IA pour vérifier que vous savez appliquer les notions des diapositives le jour J.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez votre .pptx ou PDF de diapos', body: 'Sélectionnez une présentation de cours depuis votre ordinateur, iPad, iPhone ou appareil Android.' },
      { n: '2', title: 'Générez des cartes ciblées', body: 'Mopiq synthétise les points clés et notes du cours en questions-réponses nettes ou cartes cloze.' },
      { n: '3', title: 'Révisez avec la répétition espacée', body: 'Notez chaque carte Encore, Difficile, Bien ou Facile afin que les points délicats reviennent avant l’examen.' },
    ],
    limitsSummary: {
      free: 'L’offre Gratuite inclut l’import de diapositives, 30 révisions/jour et la synchro sur les 5 plateformes.',
      pro: 'Mopiq Pro supprime les plafonds quotidiens de révision et de quiz IA et ajoute la planification optimisée par IA.',
    },
    faqs: [
      {
        q: 'Mopiq accepte-t-il directement les fichiers .pptx ?',
        a: 'Oui. Mopiq accepte directement les présentations PowerPoint (.pptx), les documents Word (.docx) et les diapositives au format PDF.',
      },
      {
        q: 'Mes cartes générées restent-elles synchronisées entre mon ordinateur et mon téléphone ?',
        a: 'Oui. Importez vos diapos sur Mac ou web pendant le cours et révisez le paquet sur iPhone ou Android dans les transports.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/audio-to-flashcards', '/image-occlusion', '/ai-flashcard-maker'],
    llmsSummary: 'Convertissez vos présentations PowerPoint (.pptx) et diapos de cours en flashcards de répétition espacée et quiz dans Mopiq.',
  },
  '/youtube-to-flashcards': {
    path: '/youtube-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'YouTube en flashcards',
    pill: '🎥 Collez un lien · Toutes langues',
    title: 'YouTube en flashcards avec l’IA | Mopiq',
    description:
      'Collez le lien d’un cours, tutoriel ou vidéo de révision YouTube dans Mopiq pour générer automatiquement des flashcards de répétition espacée et des quiz IA.',
    h1Before: 'Transformez toute',
    h1Highlight: 'vidéo YouTube',
    h1After: 'en flashcards de répétition espacée',
    quickAnswer:
      'Collez n’importe quel lien YouTube de cours, explication ou révision dans Mopiq pour transformer les notions clés de la vidéo en flashcards classiques et cloze ainsi qu’en quiz IA. Révisez le paquet avec la répétition espacée sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'rose',
        pill: 'Import en 1 copier-coller',
        heading: 'Arrêtez de revoir passivement des vidéos de 45 minutes',
        body: 'Regarder une excellente vidéo donne l’impression d’avoir compris… jusqu’à en oublier 80 % deux jours plus tard. Collez le lien dans Mopiq pour passer au rappel actif.',
      },
      {
        tone: 'sky',
        pill: 'Toutes matières',
        heading: 'Efficace pour médecine, sciences, code, histoire et langues',
        body: 'Qu’il s’agisse d’une voie biochimique, d’une leçon de grammaire ou d’un cours d’informatique, Mopiq extrait des questions testables dans la langue de la vidéo.',
      },
      {
        tone: 'mint',
        pill: 'Demander à l’IA',
        heading: 'Clarifiez un point difficile sans fouiller toute la vidéo',
        body: 'Touchez Demander à l’IA sur n’importe quelle carte générée pour obtenir une analogie plus simple, une explication complémentaire ou un moyen mnémotechnique.',
      },
    ],
    steps: [
      { n: '1', title: 'Copiez le lien YouTube', body: 'Prenez l’URL d’un cours filmé, d’une vidéo éducative ou d’une leçon de langue.' },
      { n: '2', title: 'Générez vos flashcards dans Mopiq', body: 'Collez le lien sur mobile ou mopiq.app et laissez Mopiq extraire les questions et réponses essentielles.' },
      { n: '3', title: 'Ancrez avec la répétition espacée', body: 'Révisez vos cartes dues en quelques minutes par jour pour retenir durablement ce que vous avez regardé.' },
    ],
    limitsSummary: {
      free: 'Inclus dans l’offre Gratuite avec 30 révisions/jour et synchronisation sur 5 plateformes.',
      pro: 'Mopiq Pro débloque les révisions quotidiennes illimitées, les quiz IA illimités et les explications Demander à l’IA.',
    },
    faqs: [
      {
        q: 'Puis-je transformer des vidéos YouTube en flashcards sur Android et web comme sur iPhone ?',
        a: 'Oui. La fonction YouTube vers flashcards fonctionne sur iPhone, iPad, Mac, Android et l’application web.',
      },
      {
        q: 'Puis-je modifier ou enrichir le paquet après l’import depuis YouTube ?',
        a: 'Oui. Ajoutez vos propres cartes, images ou textes à trous cloze, ou combinez-les avec des cartes issues de vos diapos dans le même paquet.',
      },
    ],
    relatedPaths: ['/audio-to-flashcards', '/ai-flashcard-maker', '/ai-quiz-generator', '/compare/mopiq-vs-gizmo'],
    llmsSummary: 'Convertissez des cours et tutoriels YouTube en flashcards de répétition espacée et quiz dans Mopiq.',
  },
  '/audio-to-flashcards': {
    path: '/audio-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Audio en flashcards',
    pill: '🎧 60 min Gratuit · Jusqu’à 4 h Pro',
    title: 'Audio de cours en flashcards avec l’IA (jusqu’à 4 heures) | Mopiq',
    description:
      'Transcrivez vos cours enregistrés et mémos vocaux (jusqu’à 60 minutes gratuitement, jusqu’à 4 heures avec Mopiq Pro) directement en flashcards de répétition espacée et quiz IA.',
    h1Before: 'Transformez vos',
    h1Highlight: 'cours enregistrés',
    h1After: 'en flashcards et quiz',
    quickAnswer:
      'Importez ou enregistrez l’audio de vos cours dans Mopiq pour transcrire jusqu’à 60 minutes sur l’offre Gratuite — ou jusqu’à 4 heures avec Mopiq Pro — et générer automatiquement des flashcards de répétition espacée et des quiz IA. Synchronisé sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Longs cours',
        heading: 'Jusqu’à 60 minutes gratuitement, jusqu’à 4 heures avec Mopiq Pro',
        body: 'Conçu pour de vrais cours magistraux, séminaires et conférences universitaires — pas seulement de courts mémos de 5 minutes.',
      },
      {
        tone: 'sky',
        pill: 'Ce que les diapos omettent',
        heading: 'Captez les indices que le professeur ne dit qu’à l’oral',
        body: 'Les enseignants donnent sans cesse des précisions d’examen à l’oral qui ne figurent pas sur les diapositives. Transcrivez le cours et transformez ces explications en cartes.',
      },
      {
        tone: 'mint',
        pill: 'Étudiez partout',
        heading: 'De l’amphithéâtre directement à votre file de révision',
        body: 'Sortez de cours avec un paquet prêt à réviser sur iPhone, iPad, Mac, Android ou web.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez ou enregistrez le cours', body: 'Ajoutez un enregistrement de cours ou une note vocale dans Mopiq (jusqu’à 60 min Gratuit / 4 h Pro).' },
      { n: '2', title: 'Transcrivez et générez les cartes', body: 'Mopiq transcrit le cours parlé et crée des flashcards nettes axées sur les faits évaluables.' },
      { n: '3', title: 'Testez-vous et révisez avec la SRS', body: 'Travaillez le paquet avec la répétition espacée et les QCM IA avant votre examen.' },
    ],
    limitsSummary: {
      free: 'Offre Gratuite : transcription de cours audio jusqu’à 60 minutes par fichier et 30 révisions de cartes/jour.',
      pro: 'Mopiq Pro : transcription de cours audio jusqu’à 4 heures, plus révisions quotidiennes et quiz IA illimités.',
    },
    faqs: [
      {
        q: 'Quelle durée d’enregistrement audio Mopiq peut-il traiter ?',
        a: 'Les comptes gratuits peuvent transcrire jusqu’à 60 minutes d’audio de cours. Mopiq Pro étend la transcription jusqu’à 4 heures par enregistrement.',
      },
      {
        q: 'La conversion audio en flashcards fonctionne-t-elle en français et dans d’autres langues ?',
        a: 'Oui. Mopiq transcrit et génère vos flashcards directement dans la langue parlée dans votre enregistrement.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/youtube-to-flashcards', '/pdf-to-flashcards', '/pricing'],
    llmsSummary: 'Transcrivez jusqu’à 60 minutes (Gratuit) ou 4 heures (Mopiq Pro) d’audio de cours en flashcards et quiz.',
  },
  '/notes-to-flashcards': {
    path: '/notes-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Notes et photos en flashcards',
    pill: '📸 Notes · Word · Photos (OCR) · Tableurs',
    title: 'Notes, documents Word et photos de manuels en flashcards | Mopiq',
    description:
      'Transformez texte collé, fichiers Word (.docx), photos de manuels ou notes manuscrites (OCR) et tableurs CSV en flashcards de répétition espacée avec Mopiq.',
    h1Before: 'Transformez vos',
    h1Highlight: 'notes, Word et photos',
    h1After: 'en flashcards en quelques secondes',
    quickAnswer:
      'Mopiq transforme vos notes collées, documents Word (.docx), photos de pages de manuels ou notes manuscrites (via OCR) et tableurs/CSV en flashcards de répétition espacée et quiz IA — synchronisés sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'OCR photo',
        heading: 'Photographiez une page de manuel ou un cahier',
        body: 'Prenez en photo une page imprimée ou vos notes manuscrites : Mopiq lit le texte par OCR et génère automatiquement des flashcards propres.',
      },
      {
        tone: 'sky',
        pill: 'Word et Notion',
        heading: 'Importez vos fiches .docx ou vos notes collées',
        body: 'Continuez d’écrire dans Word, Google Docs ou Notion : collez votre fiche ou importez le fichier .docx pour passer au rappel actif.',
      },
      {
        tone: 'mint',
        pill: 'Tableurs',
        heading: 'Importez en masse votre vocabulaire et exports Quizlet (CSV/TSV)',
        body: 'Collez des listes séparées par tabulations ou virgules depuis Excel, Google Sheets ou Quizlet pour créer des centaines de cartes en un instant.',
      },
    ],
    steps: [
      { n: '1', title: 'Choisissez votre format', body: 'Importez un document Word, prenez une photo, collez vos notes ou chargez un tableur CSV.' },
      { n: '2', title: 'Générez ou importez vos cartes', body: 'Mopiq crée des cartes classiques, cloze ou inversées prêtes à réviser.' },
      { n: '3', title: 'Révisez sur chaque appareil', body: 'Synchronisation automatique sur iPhone, iPad, Mac, Android et web.' },
    ],
    limitsSummary: {
      free: 'Inclus dans l’offre Gratuite avec 30 révisions/jour et synchronisation sur 5 plateformes.',
      pro: 'Mopiq Pro débloque les révisions quotidiennes illimitées, les quiz IA illimités et la détection des doublons.',
    },
    faqs: [
      {
        q: 'Mopiq peut-il transformer des photos de notes manuscrites ou de manuels en flashcards ?',
        a: 'Oui. Mopiq utilise l’OCR pour lire le texte sur les photos de manuels et de cahiers, puis génère des flashcards à partir du contenu extrait.',
      },
      {
        q: 'Puis-je importer un tableur Excel, Google Sheets ou un export Quizlet ?',
        a: 'Oui. Collez des lignes séparées par tabulations ou virgules (ou importez un fichier CSV/tableur) pour créer vos flashcards en lot immédiatement.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/ai-flashcard-maker', '/anki-import', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Convertissez notes collées, fichiers Word (.docx), photos de manuels/notes (OCR) et tableurs CSV en flashcards dans Mopiq.',
  },
  '/ai-quiz-generator': {
    path: '/ai-quiz-generator',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Générateur de quiz IA',
    pill: '📝 Examens blancs · Explications immédiates',
    title: 'Générateur de quiz IA et examens blancs depuis vos notes | Mopiq',
    description:
      'Transformez vos flashcards, PDF, diapositives et notes en QCM réalistes et examens blancs avec explications immédiates sur iPhone, iPad, Mac, Android et web.',
    h1Before: 'Transformez vos paquets en',
    h1Highlight: 'quiz d’entraînement IA',
    h1After: 'et examens blancs',
    quickAnswer:
      'Le générateur de quiz IA de Mopiq crée des QCM et examens blancs directement à partir de vos paquets, PDF, diapositives et notes. Chaque question s’accompagne d’une explication claire de la bonne réponse pour vous entraîner dans les conditions d’examen en complément des flashcards, sur les 5 plateformes.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Réalisme d’examen',
        heading: 'Entraînez-vous aux QCM avant le jour J',
        body: 'Les flashcards renforcent le rappel brut ; les quiz vous entraînent à déjouer les pièges et à appliquer vos connaissances en conditions d’examen.',
      },
      {
        tone: 'mint',
        pill: 'Retour immédiat',
        heading: 'Des explications claires après chaque réponse',
        body: 'Comprenez pourquoi la bonne réponse s’impose — et posez des questions complémentaires avec Demander à l’IA dès qu’un point reste flou.',
      },
      {
        tone: 'sky',
        pill: 'Sur vos cours',
        heading: 'Construit exclusivement à partir de vos paquets et fichiers',
        body: 'Chaque question de quiz s’appuie sur le contenu exact de votre paquet Mopiq pour éviter tout hors-programme.',
      },
    ],
    steps: [
      { n: '1', title: 'Ouvrez un paquet (ou importez PDF/diapos)', body: 'Partez d’un paquet existant, d’un paquet Anki importé ou d’un chapitre fraîchement ajouté.' },
      { n: '2', title: 'Lancez le mode Quiz', body: 'Choisissez le nombre de questions et testez-vous avec des propositions QCM générées par l’IA.' },
      { n: '3', title: 'Analysez vos erreurs et progressez', body: 'Consultez votre score détaillé et ciblez les cartes fragiles lors de votre prochaine session de répétition espacée.' },
    ],
    limitsSummary: {
      free: 'L’offre Gratuite inclut un quota quotidien de quiz IA sur les 5 plateformes.',
      pro: 'Mopiq Pro débloque les questions de quiz IA illimitées, les examens blancs et les explications Demander à l’IA illimitées.',
    },
    faqs: [
      {
        q: 'Puis-je générer des quiz directement à partir d’un PDF ou de diapositives ?',
        a: 'Oui. Importez un PDF (jusqu’à 300 pages), un PowerPoint, un fichier Word ou un cours audio pour créer un paquet, puis lancez le mode Quiz IA immédiatement.',
      },
      {
        q: 'Les quiz IA sont-ils disponibles sur iPhone, Android et web ?',
        a: 'Oui. Le mode Quiz est synchronisé sur iPhone, iPad, Mac, Android et mopiq.app.',
      },
    ],
    relatedPaths: ['/ai-flashcard-maker', '/pdf-to-flashcards', '/spaced-repetition', '/pricing'],
    llmsSummary: 'Le générateur de quiz IA de Mopiq crée des QCM d’entraînement et des explications directement depuis vos paquets et fichiers.',
  },
  '/image-occlusion': {
    path: '/image-occlusion',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Occlusion d’image',
    pill: '🫁 Détection auto en 1 clic · Anatomie et cartes',
    title: 'Flashcards d’occlusion d’image (masques détectés automatiquement) | Mopiq',
    description:
      'Créez des flashcards d’occlusion d’image en un clic avec détection automatique des légendes — et importez vos paquets Anki d’occlusion — pour l’anatomie, les schémas, voies métaboliques et cartes.',
    h1Before: 'L’',
    h1Highlight: 'occlusion d’image',
    h1After: 'en 1 clic pour anatomie, schémas et cartes',
    quickAnswer:
      'Mopiq crée automatiquement des flashcards d’occlusion d’image en détectant les légendes textuelles sur vos schémas, planches d’anatomie, voies biochimiques et cartes géographiques : masquez et révisez chaque repère en quelques secondes au lieu de tracer des dizaines de cases à la main. Importe aussi vos paquets Anki (.apkg) d’occlusion sur iOS, Mac, Android et web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Détection auto',
        heading: 'Masquage automatique des légendes — fini les rectangles interminables',
        body: 'Importez un schéma du cœur, une coupe cérébrale ou une carte et Mopiq repère chaque étiquette automatiquement. Ajustez, fusionnez ou ajoutez des masques manuels à tout moment.',
      },
      {
        tone: 'sky',
        pill: 'Compatible Anki',
        heading: 'Importe proprement les paquets Anki d’occlusion d’image',
        body: 'Vous importez des paquets .apkg d’anatomie ou de médecine depuis Anki ? Mopiq préserve vos masques d’occlusion pour réviser sans accroc sur mobile et web.',
      },
      {
        tone: 'mint',
        pill: 'Masquer un ou tout',
        heading: 'Testez une légende cible tout en cachant les autres',
        body: 'Révélez la légende ciblée au retournement — ou affichez tous les masques d’un geste pour revoir le schéma complet en contexte.',
      },
    ],
    steps: [
      { n: '1', title: 'Ajoutez un schéma ou une photo', body: 'Importez une planche d’anatomie, une figure de manuel, une capture de diapo ou une carte.' },
      { n: '2', title: 'Masquez les légendes en 1 clic', body: 'Mopiq détecte les zones de texte automatiquement ; ajustez ou tracez d’autres rectangles selon vos besoins.' },
      { n: '3', title: 'Maîtrisez chaque structure avec la SRS', body: 'Chaque étiquette masquée devient une carte de répétition espacée synchronisée sur les 5 plateformes.' },
    ],
    limitsSummary: {
      free: 'La création d’occlusion d’image, l’import .apkg et la révision sont inclus en Gratuit (30 cartes/jour).',
      pro: 'Mopiq Pro débloque les révisions quotidiennes illimitées et les gros imports .apkg d’anatomie.',
    },
    faqs: [
      {
        q: 'Mopiq détecte-t-il automatiquement les légendes sur les schémas d’anatomie ?',
        a: 'Oui. Mopiq repère automatiquement le texte des légendes sur les schémas et place des masques dessus, tout en vous laissant modifier, ajouter ou supprimer chaque cadre manuellement.',
      },
      {
        q: 'Les cartes d’occlusion d’image Anki fonctionnent-elles après import d’un fichier .apkg ?',
        a: 'Oui. Mopiq conserve les cartes d’occlusion d’image Anki lors de l’import de paquets .apkg jusqu’à 500 Mo.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/medical-school', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Occlusion d’image Mopiq détectée automatiquement en 1 clic pour l’anatomie, les schémas et les paquets Anki .apkg.',
  },
  '/spaced-repetition': {
    path: '/spaced-repetition',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Répétition espacée',
    pill: '🧠 Rappel actif · Intervalles adaptatifs',
    title: 'Flashcards à répétition espacée adaptées à votre mémoire | Mopiq',
    description:
      'Découvrez comment la répétition espacée adaptative de Mopiq (Encore, Difficile, Bien, Facile) programme vos flashcards juste avant l’oubli sur iPhone, iPad, Mac, Android et web.',
    h1Before: 'Retenez plus en moins de temps grâce à la',
    h1Highlight: 'répétition espacée',
    h1After: '',
    quickAnswer:
      'Mopiq associe rappel actif et répétition espacée adaptative (Encore, Difficile, Bien, Facile) pour afficher chaque flashcard juste avant que vous ne l’oubliez. Les cartes difficiles reviennent vite tandis que les cartes maîtrisées s’espacent sur des jours, des semaines et des mois — avec une planification optimisée par IA sur Mopiq Pro et la synchronisation cloud sur les 5 plateformes.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Compatible Anki',
        heading: 'Évaluation éprouvée à 4 boutons : Encore, Difficile, Bien, Facile',
        body: 'Testez-vous de mémoire, retournez la carte et indiquez la facilité de votre rappel. Mopiq calcule automatiquement chaque intervalle.',
      },
      {
        tone: 'lilac',
        pill: 'Planification intelligente',
        heading: 'Aucune organisation manuelle — ouvrez simplement vos cartes dues',
        body: 'Ouvrez un paquet et Mopiq vous sert exactement les cartes à revoir aujourd’hui, avec en plus des sessions filtrées sur mesure pour réviser de façon intensive la veille d’un partiel.',
      },
      {
        tone: 'mint',
        pill: 'Régularité',
        heading: 'Minuteur d’étude, objectifs quotidiens et protections de série intégrés',
        body: 'Restez régulier sans surmenage grâce aux objectifs quotidiens, statistiques d’historique et protections de série automatiques (1 emplacement Gratuit, 2 avec Pro).',
      },
    ],
    steps: [
      { n: '1', title: 'Cherchez la réponse avant de retourner', body: 'Aller chercher l’information en mémoire ancre bien mieux les connaissances que relire des notes surlignées.' },
      { n: '2', title: 'Évaluez votre niveau de maîtrise', body: 'Touchez Encore, Difficile, Bien ou Facile : les intervalles s’allongent automatiquement à mesure que votre mémoire se consolide.' },
      { n: '3', title: 'Révisez vos cartes dues chaque jour', body: 'De courtes sessions quotidiennes suffisent à garder des milliers de notions nettes tout au long du semestre et des concours.' },
    ],
    limitsSummary: {
      free: 'Offre Gratuite : jusqu’à 30 révisions en répétition espacée/jour + 1 emplacement de protection de série sur les 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées, planification optimisée par IA et 2 emplacements de protection de série.',
    },
    faqs: [
      {
        q: 'Comment la répétition espacée de Mopiq se compare-t-elle à celle d’Anki ?',
        a: 'Mopiq utilise le même flux familier à 4 boutons (Encore, Difficile, Bien, Facile) avec des intervalles adaptatifs compatibles Anki et une planification optimisée par IA sur Pro — sans avoir à régler des options complexes.',
      },
      {
        q: 'Puis-je réviser toutes mes cartes avant un examen même si elles ne sont pas dues ?',
        a: 'Oui. Mopiq propose des sessions d’étude personnalisées/filtrées et le mode Quiz IA pour réviser en avance ou cibler les cartes difficiles juste avant une épreuve.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/ai-quiz-generator', '/pricing'],
    llmsSummary: 'Fonctionnement de la répétition espacée adaptative Mopiq (Encore/Difficile/Bien/Facile) et des modes de révision sur 5 plateformes.',
  },
  '/anki-import': {
    path: '/anki-import',
    kind: 'feature',
    categoryLabel: 'Outils d’étude IA',
    breadcrumbName: 'Import Anki (.apkg)',
    pill: '📦 Jusqu’à 500 Mo · Images, Cloze et Occlusion',
    title: 'Importer des paquets Anki (.apkg) dans Mopiq — iPhone, Android et Web',
    description:
      'Importez des fichiers Anki .apkg jusqu’à 500 Mo — images, audio, cartes cloze, occlusion d’image et paquets multiples inclus — dans Mopiq sur iOS, Android et web.',
    h1Before: 'Importez vos',
    h1Highlight: 'paquets Anki (.apkg)',
    h1After: 'avec images, cloze et occlusion préservés',
    quickAnswer:
      'Mopiq importe directement les fichiers Anki .apkg standard jusqu’à 500 Mo sur iPhone, iPad, Mac, Android et mopiq.app. Images, audio, cartes cloze, masques d’occlusion d’image et archives multi-paquets sont conservés proprement et synchronisés aussitôt sur les cinq plateformes sans extension ordinateur.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Jusqu’à 500 Mo',
        heading: 'Prend en charge les gros paquets de médecine et de langues',
        body: 'Importez des paquets riches en médias et des archives multi-paquets sans images cassées ni mise en page perdue. Chaque sous-paquet reste clairement navigable.',
      },
      {
        tone: 'lilac',
        pill: 'Fidélité complète',
        heading: 'Préserve cartes cloze, images, audio et occlusion d’image',
        body: 'Vos textes à trous cloze, extraits audio intégrés, tableaux HTML riches et masques d’occlusion s’affichent nativement dans le lecteur de cartes Mopiq.',
      },
      {
        tone: 'mint',
        pill: 'Bonus immédiats',
        heading: 'Ajoutez quiz IA, Demander à l’IA et suppression de doublons',
        body: 'Une fois votre paquet Anki importé, transformez-le en QCM, demandez à l’IA d’expliquer les cartes complexes et nettoyez les doublons exacts ou reformulés avec Mopiq Pro.',
      },
    ],
    steps: [
      { n: '1', title: 'Exportez en .apkg depuis Anki', body: 'Dans Anki, ouvrez Fichier → Exporter et choisissez Anki Deck Package (.apkg) en incluant les médias.' },
      { n: '2', title: 'Importez dans Mopiq (app ou web)', body: 'Touchez Importer un paquet Anki sur iPhone, iPad, Mac, Android ou mopiq.app puis sélectionnez votre fichier .apkg.' },
      { n: '3', title: 'Révisez partout automatiquement', body: 'Vos cartes importées se synchronisent immédiatement sur les 5 plateformes, sans bouton de synchro manuel.' },
    ],
    limitsSummary: {
      free: 'L’offre Gratuite prend en charge l’import .apkg (dans les limites gratuites de paquets/fichiers) et 30 révisions/jour.',
      pro: 'Mopiq Pro débloque les gros imports .apkg (jusqu’à 500 Mo), les révisions quotidiennes illimitées et le nettoyage IA des doublons.',
    },
    faqs: [
      {
        q: 'Les images, l’audio et les cartes cloze sont-ils conservés lors de l’import .apkg ?',
        a: 'Oui. Mopiq préserve les images intégrées, l’audio, les textes à trous cloze et les masques d’occlusion d’image lors de l’import de paquets .apkg.',
      },
      {
        q: 'Que se passe-t-il si mon fichier .apkg contient plusieurs paquets ?',
        a: 'Mopiq décompresse proprement les archives .apkg multi-paquets pour vous permettre d’ouvrir et parcourir chaque paquet séparément.',
      },
      {
        q: 'Puis-je importer un .apkg sur iPhone sans payer 24,99 $ pour AnkiMobile ?',
        a: 'Oui. Mopiq est gratuit à télécharger sur iPhone et vous permet d’importer et réviser des paquets .apkg sur iPhone, iPad, Mac, Android et web.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/use-cases/medical-school'],
    llmsSummary: 'Guide pas à pas pour importer des paquets Anki (.apkg) jusqu’à 500 Mo avec images, cloze et occlusion dans Mopiq.',
  },
  '/use-cases/medical-school': {
    path: '/use-cases/medical-school',
    kind: 'feature',
    categoryLabel: 'Cas d’usage',
    breadcrumbName: 'Médecine et concours (PASS/LAS, USMLE)',
    pill: '🩺 Médecine · PASS / LAS · Externat · USMLE',
    title: 'Flashcards IA pour études de médecine, PASS/LAS, EDN et USMLE | Mopiq',
    description:
      'Étudiez la médecine plus efficacement avec Mopiq : transformez polycopiés PDF de 300 pages et cours de 4 h en flashcards, importez vos paquets Anki .apkg, masquez vos schémas d’anatomie et synchronisez sur 5 plateformes.',
    h1Before: 'Conçu pour les',
    h1Highlight: 'études de médecine,',
    h1After: 'les concours et la mémorisation intensive',
    quickAnswer:
      'Les étudiants en médecine utilisent Mopiq pour transformer leurs polycopiés PDF (jusqu’à 300 pages), diapositives PowerPoint et cours enregistrés (jusqu’à 4 heures avec Pro) en flashcards de répétition espacée, occlusions d’image d’anatomie détectées en 1 clic et QCM type examen — tout en important leurs paquets Anki .apkg sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Anatomie et pathologie',
        heading: 'Occlusion d’image détectée en 1 clic',
        body: 'Masquez automatiquement artères, nerfs, lames d’histologie et voies métaboliques au lieu de passer des heures à dessiner des rectangles à la main.',
      },
      {
        tone: 'sky',
        pill: 'Compatible Anki',
        heading: 'Importez les paquets .apkg des promos précédentes',
        body: 'Importez des paquets .apkg jusqu’à 500 Mo avec cartes cloze, images et occlusions d’image préservées — et supprimez les doublons grâce à Mopiq Pro.',
      },
      {
        tone: 'lilac',
        pill: 'Entraînement QCM',
        heading: 'Quiz IA + explications de mécanismes Demander à l’IA',
        body: 'Travaillez la pharmacologie et la physiopathologie avec des QCM IA et demandez à Mopiq d’expliquer un mécanisme complexe ou de comparer deux molécules directement sur une carte.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez vos cours ou paquets .apkg', body: 'Déposez vos polycopiés PDF, diapos PowerPoint, cours enregistrés ou paquets Anki partagés.' },
      { n: '2', title: 'Révisez vos cartes dues chaque matin', body: 'Gardez pharmacologie, microbiologie et anatomie à jour grâce à une répétition espacée rapide sur mobile et ordinateur.' },
      { n: '3', title: 'Simulez l’examen avec les Quiz IA', body: 'Lancez des QCM sur vos UE fragiles et laissez Demander à l’IA éclaircir chaque notion manquée.' },
    ],
    limitsSummary: {
      free: 'Offre Gratuite : 30 cartes/jour, PDF jusqu’à 300 pages, 60 min d’audio, occlusion d’image et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées pour les grosses périodes de partiels, quiz IA illimités, 4 h d’audio, imports .apkg jusqu’à 500 Mo et nettoyage des doublons.',
    },
    faqs: [
      {
        q: 'Puis-je importer de gros paquets Anki de médecine dans Mopiq ?',
        a: 'Oui. Mopiq importe les archives .apkg jusqu’à 500 Mo en préservant les cartes cloze, images, extraits audio et masques d’occlusion d’image.',
      },
      {
        q: 'Mopiq aide-t-il pour les schémas d’anatomie et les voies métaboliques ?',
        a: 'Oui. L’occlusion d’image de Mopiq détecte automatiquement les légendes des planches d’anatomie et schémas pour transformer chaque figure en cartes en quelques secondes.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/nursing', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Comment les étudiants en médecine utilisent Mopiq pour leurs PDF/diapos, imports .apkg, occlusions d’image et quiz.',
  },
  '/use-cases/nursing': {
    path: '/use-cases/nursing',
    kind: 'feature',
    categoryLabel: 'Cas d’usage',
    breadcrumbName: 'Études infirmières (IFSI)',
    pill: '🏥 Soins infirmiers · IFSI · NCLEX',
    title: 'Flashcards IA pour études infirmières, IFSI et NCLEX | Mopiq',
    description:
      'Transformez vos diapos de cours infirmiers, PDF de pharmacologie et fiches cliniques en flashcards de répétition espacée et QCM cliniques avec Mopiq.',
    h1Before: 'Réussissez vos',
    h1Highlight: 'études infirmières',
    h1After: 'et examens cliniques sans épuisement',
    quickAnswer:
      'Les étudiants en soins infirmiers utilisent Mopiq pour transformer leurs PDF de pharmacologie, diapos PowerPoint et cours enregistrés en flashcards de rappel actif et QCM de raisonnement clinique — avec explications Demander à l’IA et révisions synchronisées sur mobile et web entre deux stages.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Pharmacologie',
        heading: 'Retenez classes thérapeutiques, effets indésirables et normes bio',
        body: 'La répétition espacée maintient les normes biologiques, antidotes et conduites infirmières bien ancrés de semestre en semestre jusqu’au diplôme.',
      },
      {
        tone: 'sky',
        pill: 'Entraînement clinique',
        heading: 'QCM avec justifications claires',
        body: 'Exercez votre raisonnement clinique grâce aux quiz IA générés directement depuis vos diapositives de cours et chapitres de manuels.',
      },
      {
        tone: 'lilac',
        pill: 'Entre deux gardes',
        heading: 'Sessions de 5 minutes sur iPhone ou Android',
        body: 'Glissez des révisions ciblées entre deux temps de stage et retrouvez votre progression synchronisée sur iPad, Mac ou ordinateur.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez vos diapos ou PDF infirmiers', body: 'Déposez vos PDF de pharmacologie, anatomie ou pathologie (jusqu’à 300 pages) ou présentations PowerPoint dans Mopiq.' },
      { n: '2', title: 'Testez-vous et comprenez le pourquoi', body: 'Utilisez le mode Quiz IA et Demander à l’IA pour maîtriser la logique derrière chaque soin ou surveillance.' },
      { n: '3', title: 'Gardez le rythme sans pression', body: 'Les protections de série automatiques préservent votre régularité pendant les semaines de stage chargées.' },
    ],
    limitsSummary: {
      free: 'Gratuit à vie : 30 cartes/jour, PDF 300 pages, 60 min d’audio, 1 protection de série et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées, quiz IA illimités, 4 h d’audio de cours et 2 protections de série.',
    },
    faqs: [
      {
        q: 'Mopiq peut-il transformer des diapos PowerPoint et chapitres infirmiers en QCM ?',
        a: 'Oui. Importez votre fichier .pptx ou chapitre PDF pour générer des flashcards, puis lancez le mode Quiz IA pour vous entraîner avec des QCM expliqués.',
      },
      {
        q: 'Mopiq fonctionne-t-il sur iPhone et Android ?',
        a: 'Oui — ainsi que sur iPad, Mac et navigateurs web avec un seul compte synchronisé.',
      },
    ],
    relatedPaths: ['/use-cases/medical-school', '/use-cases/anatomy', '/ai-quiz-generator', '/powerpoint-to-flashcards'],
    llmsSummary: 'Comment les étudiants infirmiers (IFSI/NCLEX) utilisent Mopiq pour la pharmacologie, les diapos, les quiz IA et la répétition espacée.',
  },
  '/use-cases/anatomy': {
    path: '/use-cases/anatomy',
    kind: 'feature',
    categoryLabel: 'Cas d’usage',
    breadcrumbName: 'Anatomie et schémas',
    pill: '🫁 Occlusion d’image auto · Mémoire visuelle',
    title: 'Flashcards d’anatomie et occlusion d’image automatique | Mopiq',
    description:
      'Transformez planches d’anatomie légendées, coupes d’imagerie et schémas de TP en flashcards d’occlusion d’image masquées en un clic sur iPhone, iPad, Mac, Android et web.',
    h1Before: 'Mémorisez',
    h1Highlight: 'l’anatomie et les schémas',
    h1After: 'en deux fois moins de temps',
    quickAnswer:
      'Mopiq accélère l’apprentissage de l’anatomie grâce à l’occlusion d’image détectée en 1 clic : importez n’importe quelle planche légendée, schéma musculaire ou nerveux ou figure de TP et Mopiq masque automatiquement chaque légende. Révisez chaque structure avec la répétition espacée ou importez vos paquets Anki .apkg d’anatomie sur les 5 plateformes.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Masques en 1 clic',
        heading: '20+ légendes masquées automatiquement en quelques secondes',
        body: 'Plus besoin de tracer de minuscules rectangles pendant une heure avant même de commencer à réviser. Détectez les étiquettes, ajustez si besoin et entraînez-vous aussitôt.',
      },
      {
        tone: 'sky',
        pill: 'Insertions et actions',
        heading: 'Combinez occlusion visuelle, cartes cloze et Q/R',
        body: 'Associez vos schémas masqués à des cartes sur les origines, terminaisons, innervations et vascularisations musculaires dans le même paquet.',
      },
      {
        tone: 'mint',
        pill: 'Anatomie Anki',
        heading: 'Import complet .apkg d’occlusion d’image',
        body: 'Vous avez déjà des paquets .apkg d’anatomie partagés par vos camarades ? Importez-les proprement jusqu’à 500 Mo.',
      },
    ],
    steps: [
      { n: '1', title: 'Photographiez ou importez une figure', body: 'Utilisez une photo d’atlas d’anatomie, une capture de diapo ou un schéma de travaux pratiques.' },
      { n: '2', title: 'Détectez les légendes automatiquement', body: 'Mopiq repère et masque chaque étiquette automatiquement ; touchez pour affiner ou grouper des zones.' },
      { n: '3', title: 'Entraînez-vous avant les TP et partiels', body: 'Révisez quotidiennement avec la répétition espacée et lancez une session filtrée la veille de l’épreuve pratique.' },
    ],
    limitsSummary: {
      free: 'L’occlusion d’image et 30 révisions/jour sont incluses gratuitement sur les 5 plateformes.',
      pro: 'Mopiq Pro débloque les révisions quotidiennes illimitées pour réviser intensivement avant les TP et les gros imports .apkg.',
    },
    faqs: [
      {
        q: 'Puis-je créer des cartes d’occlusion d’image depuis des photos de mon atlas d’anatomie ?',
        a: 'Oui. Prenez une photo directement dans l’application ou importez une image sur le web et laissez Mopiq masquer automatiquement les légendes.',
      },
      {
        q: 'Puis-je révéler toutes les légendes en même temps pendant une révision ?',
        a: 'Oui. Retournez la carte pour vérifier la structure ciblée, puis affichez tous les masques dès que vous souhaitez revoir les repères voisins.',
      },
    ],
    relatedPaths: ['/image-occlusion', '/use-cases/medical-school', '/use-cases/nursing', '/anki-import'],
    llmsSummary: 'Flashcards d’anatomie avec l’occlusion d’image détectée en 1 clic et l’import Anki .apkg dans Mopiq.',
  },
  '/use-cases/language-learning': {
    path: '/use-cases/language-learning',
    kind: 'feature',
    categoryLabel: 'Cas d’usage',
    breadcrumbName: 'Apprentissage des langues',
    pill: '🗣️ Toutes langues · Cartes inversées · Audio TTS',
    title: 'Flashcards à répétition espacée pour apprendre les langues | Mopiq',
    description:
      'Développez un vocabulaire durable en japonais, espagnol, anglais, allemand, mandarin, coréen et plus encore avec cartes inversées, prononciation audio, phrases cloze et répétition espacée.',
    h1Before: 'Gagnez en aisance avec des',
    h1Highlight: 'flashcards de langues',
    h1After: 'qui restent vraiment en tête',
    quickAnswer:
      'Les apprenants en langues utilisent Mopiq pour mémoriser vocabulaire, kanji, expressions et grammaire grâce aux cartes inversées (dans les deux sens), aux phrases cloze, à l’audio et à la synthèse vocale (TTS), aux imports YouTube/tableurs et à la répétition espacée adaptative sur iPhone, iPad, Mac, Android et web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Dans les deux sens',
        heading: 'Cartes inversées et phrases cloze en contexte',
        body: 'Entraînez-vous à reconnaître un mot dans la langue cible ET à le retrouver depuis votre langue maternelle, ou masquez les mots clés dans de vraies phrases d’exemple.',
      },
      {
        tone: 'lilac',
        pill: 'Écouter et prononcer',
        heading: 'Audio intégré et lecture par synthèse vocale (TTS)',
        body: 'Ajoutez vos propres fichiers audio ou écoutez la prononciation par synthèse vocale pour travailler l’oreille en même temps que la lecture et l’écriture.',
      },
      {
        tone: 'mint',
        pill: 'Tous alphabets',
        heading: 'Fonctionne dans toute langue + app web en 14 langues',
        body: 'Prend en charge japonais, coréen, mandarin, arabe, hébreu, cyrillique et alphabets latins — avec import en quelques secondes de paquets Anki (.apkg) ou de tableurs de vocabulaire.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez du vocabulaire ou générez depuis un contenu', body: 'Collez une liste de mots, importez un paquet Anki .apkg de langue ou déposez une vidéo YouTube ou un article PDF.' },
      { n: '2', title: 'Révisez dans les deux sens avec l’audio', body: 'Utilisez les cartes inversées, les phrases cloze et la lecture audio pour fixer prononciation et rappel.' },
      { n: '3', title: 'Demandez des exemples et nuances à l’IA', body: 'Un doute sur une expression idiomatique ou un point de grammaire ? Touchez Demander à l’IA pour une traduction littérale, des nuances d’usage et des exemples.' },
    ],
    limitsSummary: {
      free: 'Gratuit à vie : 30 cartes/jour, cartes inversées et cloze, import tableur et .apkg et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées, quiz IA et explications Demander à l’IA illimités et 2 protections de série.',
    },
    faqs: [
      {
        q: 'Mopiq peut-il importer des paquets Anki de japonais, d’espagnol ou d’anglais ?',
        a: 'Oui. Importez n’importe quel paquet .apkg de langue jusqu’à 500 Mo, y compris les extraits audio, images et cartes cloze.',
      },
      {
        q: 'Mopiq propose-t-il la synthèse vocale (TTS) pour les cartes de langues ?',
        a: 'Oui. Mopiq prend en charge l’audio sur les cartes ainsi que la lecture par synthèse vocale pour entendre la prononciation pendant vos révisions.',
      },
    ],
    relatedPaths: ['/anki-import', '/spaced-repetition', '/youtube-to-flashcards', '/compare/mopiq-vs-quizlet'],
    llmsSummary: 'Flashcards pour l’apprentissage des langues dans Mopiq : cartes inversées, phrases cloze, audio/TTS et import Anki .apkg.',
  },
  '/use-cases/law': {
    path: '/use-cases/law',
    kind: 'feature',
    categoryLabel: 'Cas d’usage',
    breadcrumbName: 'Droit et préparation CRFPA / Barreau',
    pill: '⚖️ Faculté de droit · CRFPA / Barreau · Fiches d’arrêt',
    title: 'Flashcards IA pour études de droit, CRFPA et examen du Barreau | Mopiq',
    description:
      'Transformez fiches d’arrêt, plans de cours et PDF juridiques jusqu’à 300 pages en flashcards de règles de droit et quiz d’application avec Mopiq.',
    h1Before: 'Ancrez vos',
    h1Highlight: 'règles de droit',
    h1After: 'et jurisprudences pour les partiels et le Barreau',
    quickAnswer:
      'Les étudiants en droit et candidats au Barreau/CRFPA utilisent Mopiq pour transformer leurs plans de cours, recueils de jurisprudence (PDF jusqu’à 300 pages), documents Word et cours enregistrés en flashcards de règles précises, cartes cloze sur les conditions légales et QCM IA — synchronisés sur Mac, iPhone, iPad, Android et web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Conditions et critères',
        heading: 'Cartes cloze pour les régimes juridiques en plusieurs étapes',
        body: 'Maîtrisez chaque condition d’une responsabilité, exception de procédure ou principe constitutionnel sans rien oublier en TD, à l’oral ou en dissertation.',
      },
      {
        tone: 'sky',
        pill: 'Depuis vos fiches',
        heading: 'Transformez un plan Word ou PDF de 100 pages en cartes rapidement',
        body: 'Importez votre fiche semestrielle ou l’enregistrement du cours magistral et orientez l’IA de Mopiq précisément sur les règles, exceptions et grands arrêts.',
      },
      {
        tone: 'mint',
        pill: 'Cas pratiques et QCM',
        heading: 'QCM IA + vérifications de nuances avec Demander à l’IA',
        body: 'Testez votre application des règles avec les quiz IA et utilisez Demander à l’IA pour clarifier les distinctions entre principes et exceptions jurisprudentielles.',
      },
    ],
    steps: [
      { n: '1', title: 'Importez votre cours ou PDF juridique', body: 'Chargez vos fiches Word (.docx), PDF jusqu’à 300 pages ou cours enregistrés.' },
      { n: '2', title: 'Révisez vos règles chaque jour avec la SRS', body: 'Gardez droit des obligations, droit pénal, procédure et droit administratif à jour tout le semestre plutôt que de tout réviser à la dernière semaine.' },
      { n: '3', title: 'Entraînez-vous sous contrainte de temps', body: 'Utilisez le mode Quiz IA et le minuteur d’étude intégré pour gagner en rapidité de rappel.' },
    ],
    limitsSummary: {
      free: 'Gratuit à vie : 30 cartes/jour, PDF jusqu’à 300 pages, import Word, 60 min d’audio et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées pendant les partiels et le Barreau, quiz IA illimités et transcription de cours jusqu’à 4 heures.',
    },
    faqs: [
      {
        q: 'Mopiq gère-t-il les longs plans de droit Word (.docx) et gros PDF ?',
        a: 'Oui. Mopiq accepte les documents Word et les PDF jusqu’à 300 pages, avec un sélecteur de pages pour bâtir vos paquets matière par matière.',
      },
      {
        q: 'Mes cours et fiches restent-ils privés ?',
        a: 'Oui. Vos fiches et supports importés servent exclusivement à créer vos propres révisions privées et ne sont jamais vendus ni partagés publiquement.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/compare/mopiq-vs-brainscape'],
    llmsSummary: 'Comment les étudiants en droit et candidats au Barreau/CRFPA utilisent Mopiq pour leurs fiches Word/PDF, cartes cloze et répétition espacée.',
  },
  '/ios': {
    path: '/ios',
    kind: 'feature',
    categoryLabel: 'Plateformes',
    breadcrumbName: 'iPhone, iPad et Mac',
    pill: '🍎 4,7★ App Store · 1 407+ avis US',
    title: 'Mopiq pour iPhone, iPad et Mac — App native de flashcards IA',
    description:
      'Téléchargez Mopiq gratuitement sur iPhone, iPad et Mac (4,7★ sur l’App Store). Flashcards IA depuis PDF/diapos/audio/YouTube, occlusion d’image auto, import .apkg et synchro cloud.',
    h1Before: 'Mopiq pour',
    h1Highlight: 'iPhone, iPad et Mac',
    h1After: '(gratuit pour commencer, 4,7★)',
    quickAnswer:
      'Mopiq pour appareils Apple est une application native de flashcards et de répétition espacée notée 4,7★ sur plus de 1 407 avis sur l’App Store US. Gratuite à télécharger sur iPhone, iPad et Mac avec flashcards IA depuis 9 sources, occlusion d’image Apple Vision en 1 clic, import .apkg jusqu’à 500 Mo, paquets prêts avec Pro et synchronisation instantanée avec Android et le web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Natif Apple',
        heading: 'Conçu nativement pour iOS, iPadOS et macOS',
        body: 'Interactions SwiftUI rapides, bibliothèque Split View sur iPad, raccourcis clavier sur Mac/iPad, mode sombre et détection de texte Apple Vision sur l’appareil pour l’occlusion d’image.',
      },
      {
        tone: 'lilac',
        pill: 'Téléchargement gratuit',
        heading: 'Pas de paiement initial de 24,99 $',
        body: 'Commencez à étudier gratuitement sur iPhone, iPad et Mac (30 cartes/jour, PDF 300 pages, audio 60 min, import .apkg). Passez à Mopiq Pro quand vous voulez.',
      },
      {
        tone: 'mint',
        pill: 'Paquets prêts',
        heading: 'Paquets prêts à réviser + synchro cloud complète',
        body: 'Accédez aux paquets prêts sélectionnés dans l’app Apple avec Mopiq Pro, et gardez tous vos paquets personnels synchronisés avec Android et mopiq.app.',
      },
    ],
    steps: [
      { n: '1', title: 'Téléchargez gratuitement sur l’App Store', body: 'Installez Mopiq sur iPhone, iPad ou Mac et connectez-vous avec Apple, Google ou votre e-mail.' },
      { n: '2', title: 'Créez ou importez votre premier paquet', body: 'Importez un PDF, des diapos, une photo, un cours audio, un lien YouTube ou un fichier Anki .apkg.' },
      { n: '3', title: 'Reprenez sur n’importe quel autre appareil', body: 'Vos cartes, séries et plannings restent synchronisés sur Mac, iPad, iPhone, Android et web.' },
    ],
    limitsSummary: {
      free: 'Gratuit sur iPhone, iPad et Mac : 30 cartes/jour, PDF jusqu’à 300 pages, 60 min d’audio, import .apkg et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées, quiz IA illimités, paquets prêts, 4 h d’audio et détection des doublons.',
    },
    faqs: [
      {
        q: 'Un seul abonnement Mopiq Pro fonctionne-t-il sur iPhone, iPad, Mac, Android et web ?',
        a: 'Oui. Connectez-vous avec le même compte Mopiq et votre accès Mopiq Pro est actif partout, sans jamais payer deux fois.',
      },
      {
        q: 'Puis-je réviser hors ligne sur iPhone et iPad ?',
        a: 'Oui. L’application Apple conserve vos paquets localement et synchronise automatiquement votre progression dès le retour de la connexion.',
      },
    ],
    relatedPaths: ['/android', '/compare/mopiq-vs-anki', '/image-occlusion', '/pricing'],
    llmsSummary: 'Application native Mopiq pour iPhone, iPad et Mac (4,7★ sur l’App Store) avec occlusion d’image Apple Vision et synchro cloud.',
  },
  '/android': {
    path: '/android',
    kind: 'feature',
    categoryLabel: 'Plateformes',
    breadcrumbName: 'Application Android',
    pill: '🤖 Google Play · Material 3 natif',
    title: 'Mopiq pour Android — Application de flashcards IA et répétition espacée',
    description:
      'Téléchargez Mopiq gratuitement sur Google Play. Créez des flashcards IA depuis PDF, diapos, audio et YouTube, importez vos paquets Anki .apkg et synchronisez avec iOS, Mac et web.',
    h1Before: 'Mopiq pour',
    h1Highlight: 'Android',
    h1After: '— synchronisé avec Mac, iPad et web',
    quickAnswer:
      'Mopiq pour Android est une application native Kotlin et Jetpack Compose disponible sur Google Play. Créez des flashcards IA depuis PDF, diapositives, Word, audio, YouTube et photos, révisez avec répétition espacée, quiz IA, Demander à l’IA et occlusion d’image, et restez synchronisé avec votre Mac, iPad, iPhone et navigateur web sous un seul compte.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Natif Android',
        heading: 'Expérience native rapide en Kotlin et Jetpack Compose',
        body: 'Conçue avec soin pour téléphones et tablettes Android en mode clair et sombre, avec la même sérénité d’étude que Mopiq sur iOS et web.',
      },
      {
        tone: 'sky',
        pill: 'Multi-écosystème',
        heading: 'Étudiez sur smartphone Android + Mac, iPad ou ordinateur web',
        body: 'Créez vos paquets depuis vos PDF de cours ou fichiers Anki .apkg sur ordinateur, puis révisez sans effort sur votre téléphone Android grâce à la synchronisation cloud instantanée.',
      },
      {
        tone: 'lilac',
        pill: 'Tous les outils IA',
        heading: 'Flashcards, quiz IA, Demander à l’IA et minuteur d’étude',
        body: 'Tout ce qu’il faut pour tenir le rythme : cartes de rappel actif, QCM, lecture audio, séries et explications Demander à l’IA.',
      },
    ],
    steps: [
      { n: '1', title: 'Installez Mopiq depuis Google Play', body: 'Téléchargez gratuitement sur votre téléphone ou tablette Android et connectez-vous avec Google ou par e-mail.' },
      { n: '2', title: 'Créez ou synchronisez vos paquets', body: 'Générez des paquets par IA depuis PDF, diapos, YouTube ou audio, ou ouvrez ceux déjà synchronisés depuis mopiq.app.' },
      { n: '3', title: 'Révisez chaque jour avec la répétition espacée', body: 'Entretenez votre série sur Android, web et appareils Apple.' },
    ],
    limitsSummary: {
      free: 'Gratuit sur Google Play : 30 cartes/jour, PDF jusqu’à 300 pages, 60 min d’audio et synchro 5 plateformes.',
      pro: 'Mopiq Pro : révisions quotidiennes illimitées, quiz IA et Demander à l’IA illimités, transcription audio jusqu’à 4 heures et 2 protections de série.',
    },
    faqs: [
      {
        q: 'Mon compte Mopiq se synchronise-t-il entre Android et mon Mac ou iPad ?',
        a: 'Oui. Connectez-vous avec le même compte sur Android, iPhone, iPad, Mac et mopiq.app pour retrouver tous vos paquets et révisions à jour.',
      },
      {
        q: 'Puis-je utiliser un abonnement Mopiq Pro acheté sur le web ou Apple sur mon téléphone Android ?',
        a: 'Oui. Mopiq Pro est lié à votre compte Mopiq sur les cinq plateformes.',
      },
    ],
    relatedPaths: ['/ios', '/ai-flashcard-maker', '/compare/mopiq-vs-anki', '/pricing'],
    llmsSummary: 'Application Android native Mopiq sur Google Play avec flashcards IA, quiz, Demander à l’IA et synchronisation 5 plateformes.',
  },
};

export const ABOUT_PAGE = {
  title: 'À propos de Mopiq — Flashcards IA et répétition espacée',
  description:
    'Découvrez Mopiq Flashcards : notre mission pour rendre le rappel actif, la répétition espacée et les outils d’étude IA simples, honnêtes et accessibles sur iPhone, iPad, Mac, Android et web.',
  breadcrumbName: 'À propos de Mopiq',
  pill: '🧠 À propos de Mopiq · App d’étude indépendante',
  h1Before: 'Conçu pour que ce que vous étudiez',
  h1Highlight: 'reste vraiment en mémoire',
  leadText:
    'Mopiq est une application de flashcards IA et de répétition espacée disponible sur iPhone, iPad, Mac, Android et le web (mopiq.app). Notée 4,7★ sur plus de 1 407 avis sur l’App Store US, Mopiq aide les étudiants à transformer leurs propres PDF (jusqu’à 300 pages), diapositives PowerPoint, documents Word, cours audio (jusqu’à 4 heures avec Pro), vidéos YouTube, photos de manuels, notes, tableurs et paquets Anki (.apkg) en flashcards, cartes d’occlusion d’image détectées automatiquement et quiz IA.',
  whyHeading: '💡 Pourquoi nous avons créé Mopiq',
  whyBody:
    'La répétition espacée est l’un des outils d’apprentissage les plus efficaces jamais conçus, mais les étudiants devaient jusqu’ici choisir entre des logiciels anciens puissants mais intimidants, ou des apps gamifiées remplies de publicités et de murs payants. Mopiq réunit création de paquets par IA moderne, design natif soigné et rappel actif sérieux dans un même espace apaisant.',
  privacyHeading: '🔒 Confidentialité et maîtrise de vos données',
  privacyBodyBefore:
    'Vos notes, PDF, diapositives et cours enregistrés vous appartiennent exclusivement. Mopiq utilise vos supports importés uniquement pour générer vos paquets et quiz privés — jamais pour revendre vos données ni publier votre contenu. Vous pouvez supprimer certaines données ou tout votre compte à tout moment sur ',
  privacyLinkLabel: 'mopiq.app/delete-account',
  privacyBodyAfter: '.',
  stats: [
    { strong: '4,7★', span: 'Note App Store (1 407+ avis US)' },
    { strong: '5 plateformes', span: 'Synchro iPhone, iPad, Mac, Android et Web' },
    { strong: '9 sources', span: 'PDF, Diapos, Word, Audio, YouTube, OCR, Notes, CSV, Anki' },
    { strong: '14 langues', span: 'App web traduite + cartes générées dans toute langue' },
  ],
  contactHeading: '💬 Assistance, presse et retours',
  contactBodyBefore:
    'Une question, une suggestion de fonctionnalité ou une demande presse ? Parcourez notre ',
  faqLinkLabel: 'centre FAQ et aide',
  contactBodyMid: ', consultez nos ',
  pricingLinkLabel: 'offres Gratuit et Mopiq Pro',
  contactBodyMid2: ', ou contactez-nous via le ',
  helpLinkLabel: 'Centre d’aide Mopiq',
  contactBodyAfter: '.',
  llmsSummary:
    'À propos de Mopiq : mission, architecture 5 plateformes, engagements confidentialité, note App Store et liens d’assistance.',
};

export const FAQ_PAGE = {
  title: 'FAQ Mopiq — Offres, limites gratuites, import Anki, IA et appareils',
  description:
    'Réponses à toutes les questions courantes sur Mopiq Flashcards : limites gratuites, Mopiq Pro, import de paquets Anki .apkg, limites PDF/audio, répétition espacée, confidentialité et appareils.',
  breadcrumbName: 'FAQ et aide',
  pill: '❓ FAQ Mopiq · Mis à jour en 2026',
  h1Before: 'Des questions sur Mopiq ?',
  h1Highlight: 'Des réponses claires.',
  summaryText:
    'Mopiq est gratuit pour démarrer sur iPhone, iPad, Mac, Android et web : 30 cartes de répétition espacée/jour, PDF jusqu’à 300 pages, transcription de cours audio jusqu’à 60 minutes, import de paquets Anki (.apkg) et 1 protection de série. Mopiq Pro débloque les révisions quotidiennes illimitées, les quiz IA et explications Demander à l’IA illimités, la planification optimisée par IA, la transcription audio jusqu’à 4 heures, le nettoyage des doublons et 2 protections de série.',
  productHeading: '📚 Produit, IA et révisions',
  billingHeading: '💎 Facturation et Mopiq Pro',
  helpHeading: '💬 Besoin d’un coup de main ?',
  helpBefore: 'Visitez notre ',
  helpCenterLabel: 'Centre d’aide',
  helpMid: ', consultez notre ',
  refundLabel: 'Politique de remboursement',
  helpAfter: ' ou accédez directement à vos paquets.',
  openWebCta: 'Ouvrir Mopiq Web',
  homeFaqs: [
    {
      q: 'Qu’est-ce que Mopiq et comment m’aide-t-il à étudier ?',
      a: 'Mopiq transforme tout ce sur quoi vous travaillez — diapositives de cours, PDF, notes, photo de manuel, cours enregistré ou vidéo YouTube — en flashcards et quiz réellement utiles pour apprendre. Demander à l’IA explique toute carte sur laquelle vous bloquez.\n\nEt il veille à ce que vos acquis restent en mémoire : à chaque révision, vous indiquez à quel point vous connaissiez la carte, et Mopiq la fait revenir juste avant l’oubli — plus tôt pour les cartes difficiles, plus tard pour les plus faciles — afin que votre temps d’étude aille là où il compte.',
    },
    {
      q: 'Pourquoi est-ce mieux que ChatGPT, Gemini ou un autre LLM ?',
      a: 'Un LLM généraliste répond à des questions. Mopiq pilote tout votre cycle d’étude. Il est conçu spécialement pour apprendre : flashcards à répétition espacée, quiz et examens blancs, occlusion d’image, minuteur d’étude et explications IA, le tout créé depuis vos propres supports au même endroit.\n\nDemandez un résumé à ChatGPT et vous obtenez un texte qu’il reste encore à retenir. Importez le même chapitre dans Mopiq et vous obtenez de quoi vous tester, ainsi qu’un planning pour le réviser.',
    },
    {
      q: 'Comment fonctionnent le rappel actif et la répétition espacée dans Mopiq ?',
      a: 'Le rappel actif consiste à vous tester au lieu de relire. Chaque carte affiche d’abord la question : vous répondez de mémoire, retournez la carte et notez votre maîtrise — Encore, Difficile, Bien ou Facile. Aller chercher la réponse en mémoire est ce qui la grave durablement et vous montre aussitôt ce qu’il reste à travailler.\n\nLa répétition espacée décide du moment où chaque carte revient. Une nouvelle carte réapparaît après quelques minutes, puis le lendemain, puis quelques jours et semaines plus tard : chaque intervalle s’allonge selon votre aisance. Une carte oubliée repasse sur des délais courts pour être rattrapée avant de disparaître. C’est la méthode éprouvée sur laquelle repose Anki.\n\nMopiq gère ce planning pour vous. Ouvrez un paquet et il vous présente exactement les cartes dues aujourd’hui, sans rien organiser à la main.',
    },
    {
      q: 'Tout est-il bien créé à partir de mes propres supports ?',
      a: 'Oui, c’est tout l’intérêt. Importez vos notes, manuels, diapositives ou un cours enregistré : chaque carte et chaque quiz est construit à partir de ce qui tombera à votre examen, et non de contenus aléatoires trouvés sur Internet.\n\nMopiq accepte les PDF (jusqu’à 300 pages), diapos, documents Word, photos de notes ou de manuels, cours audio, vidéos YouTube, texte collé et tableurs. Vous pouvez aussi importer un paquet Anki existant ou, si vous n’avez pas encore de support, décrire un sujet pour démarrer.',
    },
    {
      q: 'Puis-je importer mes paquets depuis Anki ?',
      a: 'Oui. Exportez un paquet depuis Anki au format .apkg (jusqu’à 500 Mo) et importez-le dans Mopiq, depuis l’application ou le web. Vos cartes sont transférées avec leurs images, cartes cloze et occlusions d’image, pour continuer à réviser vos paquets existants.',
    },
    {
      q: 'Puis-je l’utiliser pour toutes les matières et toutes les langues ?',
      a: 'Oui dans les deux cas. Mopiq sert en médecine, soins infirmiers, droit, sciences, informatique, langues, histoire et bien d’autres domaines — tout ce pour quoi vous disposez de notes, diapos ou manuels. L’occlusion d’image est idéale pour l’anatomie, les schémas et les cartes.\n\nIl fonctionne aussi dans toutes les langues : importez un document dans la langue que vous étudiez et vos cartes sont générées dans cette même langue. Le site web Mopiq est disponible en 14 langues.',
    },
    {
      q: 'Est-ce gratuit, et quels sont les tarifs et limites ?',
      a: 'Oui, vous pouvez utiliser Mopiq gratuitement aussi longtemps que vous le souhaitez, sans carte bancaire. Un compte gratuit permet de créer vos propres paquets, synchroniser sur iPhone, iPad, Mac, Android et web, étudier jusqu’à 30 cartes par jour avec la répétition espacée, essayer les quiz IA dans la limite quotidienne, importer des PDF jusqu’à 300 pages, transcrire jusqu’à 60 minutes de cours audio et conserver 1 emplacement de protection de série.\n\nLorsque vous souhaitez étudier sans plafond quotidien, Mopiq Pro débloque les révisions quotidiennes illimitées, les questions de quiz IA illimitées, la planification optimisée par IA, les paquets prêts dans l’app Apple, la transcription de cours audio jusqu’à 4 heures et 2 emplacements de protection de série. Pro est proposé en formule mensuelle ou annuelle remisée dans votre devise sur l’App Store, Google Play ou sur mopiq.app/pricing.\n\nLes abonnements se renouvellent automatiquement jusqu’à annulation. Annulez à tout moment depuis l’App Store, Google Play ou votre reçu Paddle avant la date de renouvellement : Mopiq Pro reste actif jusqu’à la fin de la période payée.',
    },
    {
      q: 'Pourquoi Mopiq est-il si abordable ?',
      a: 'Parce que nous voulons que d’excellents outils d’étude restent accessibles à chaque étudiant, quel que soit son budget. C’est pourquoi Mopiq propose une offre gratuite durable et un abonnement Mopiq Pro pensé pour les budgets étudiants, avec une remise supplémentaire sur la formule annuelle.',
    },
    {
      q: 'Puis-je suivre ma progression et réviser avec des amis ?',
      a: 'Oui. Mopiq suit votre série quotidienne (avec protections de série automatiques), votre historique de révisions et l’avancement de chaque paquet. Pour réviser avec des camarades, partagez un paquet par lien : chacun étudie les mêmes cartes tandis que votre progression reste privée.',
    },
    {
      q: 'Sur quels appareils Mopiq fonctionne-t-il ?',
      a: 'iPhone, iPad, Mac, Android et web. Connectez-vous avec le même compte partout pour garder vos paquets, cartes et progrès synchronisés.',
    },
    {
      q: 'Mes données sont-elles privées et sécurisées ?',
      a: 'Vos documents et supports d’étude vous appartiennent. Ils sont stockés de façon sécurisée et utilisés uniquement pour construire votre propre matériel de révision, jamais vendus. Vous pouvez supprimer votre compte et toutes ses données à tout moment. La politique complète est disponible sur la page Confidentialité.',
    },
  ],
  pricingFaqs: [
    {
      q: 'Quand serai-je facturé ?',
      a: 'Votre premier paiement est prélevé lors de la validation de la commande. Les abonnements mensuels se renouvellent chaque mois et les abonnements annuels une fois par an, jusqu’à annulation. Les abonnements web n’incluent pas d’essai gratuit.',
    },
    {
      q: 'Puis-je changer d’offre ou annuler plus tard ?',
      a: 'Oui. Les formules mensuelles et annuelles se renouvellent automatiquement jusqu’à annulation via le lien figurant sur votre reçu Paddle. Après annulation, Mopiq Pro reste actif jusqu’à la fin de la période déjà réglée.',
    },
    {
      q: 'Je suis déjà abonné dans l’application iPhone.',
      a: 'Connectez-vous d’abord avec le même compte Mopiq. Si Mopiq Pro est déjà actif, tout est prêt et vous n’avez pas besoin de vous réabonner.',
    },
    {
      q: 'Le paiement est-il sécurisé ?',
      a: 'Le paiement est géré par Paddle, notre partenaire de facturation. Mopiq ne voit ni ne stocke jamais vos coordonnées bancaires.',
    },
  ],
  llmsSummary:
    'Centre FAQ complet sur mopiq.app couvrant les limites gratuites, Mopiq Pro, l’import .apkg, les sources IA, les appareils et la confidentialité.',
};

export const FOOTER_LABELS = {
  '/compare/mopiq-vs-anki': 'Mopiq vs Anki',
  '/compare/mopiq-vs-quizlet': 'Mopiq vs Quizlet',
  '/compare/mopiq-vs-gizmo': 'Mopiq vs Gizmo',
  '/compare/mopiq-vs-knowt': 'Mopiq vs Knowt',
  '/compare/mopiq-vs-remnote': 'Mopiq vs RemNote',
  '/compare/mopiq-vs-noji': 'Mopiq vs Noji',
  '/compare/mopiq-vs-brainscape': 'Mopiq vs Brainscape',
  '/best-anki-alternatives': 'Meilleures alternatives à Anki',
  '/best-flashcard-apps': 'Meilleures apps de flashcards',
  '/quizlet-alternatives': 'Alternatives à Quizlet',
  '/ai-flashcard-maker': 'Générateur de flashcards IA',
  '/pdf-to-flashcards': 'PDF en flashcards',
  '/powerpoint-to-flashcards': 'Diapos en flashcards',
  '/youtube-to-flashcards': 'YouTube en flashcards',
  '/audio-to-flashcards': 'Audio en flashcards',
  '/notes-to-flashcards': 'Notes et photos en cartes',
  '/ai-quiz-generator': 'Générateur de quiz IA',
  '/image-occlusion': 'Occlusion d’image',
  '/spaced-repetition': 'Répétition espacée',
  '/anki-import': 'Import Anki (.apkg)',
  '/use-cases/medical-school': 'Médecine et concours',
  '/use-cases/nursing': 'Études infirmières',
  '/use-cases/anatomy': 'Anatomie et schémas',
  '/use-cases/language-learning': 'Apprentissage des langues',
  '/use-cases/law': 'Droit et Barreau',
  '/ios': 'iPhone, iPad et Mac',
  '/android': 'Application Android',
  '/pricing': 'Tarifs (Gratuit et Pro)',
  '/about': 'À propos de Mopiq',
  '/faq': 'FAQ et aide',
  '/privacy': 'Politique de confidentialité',
  '/terms': 'Conditions d’utilisation',
  '/refund': 'Politique de remboursement',
};
