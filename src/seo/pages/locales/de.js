/**
 * German (`de`) localization pack for Mopiq GEO marketing, comparison, feature,
 * use-case, platform, About, and FAQ pages.
 * Plain ESM JS so Vue components, prerender.mjs, and tests share one source of truth.
 */

export const PAGES_BY_BASE_PATH = {
  '/compare/mopiq-vs-anki': {
    path: '/compare/mopiq-vs-anki',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. Anki',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. Anki (2026): Welche Karteikarten-App passt besser zu dir?',
    description:
      'Ehrlicher Vergleich von Mopiq und Anki: KI-Karteikarten aus PDFs/Folien/Audio/YouTube, .apkg-Import, automatische Bildokklusion, Spaced Repetition, Plattformen und Preise.',
    h1Before: 'Mopiq vs. Anki:',
    h1Highlight: 'welche Karteikarten-App',
    h1After: 'passt zu deinem Lernalltag?',
    quickAnswer:
      'Wähle Mopiq, wenn du KI-Karteikarten aus umfangreichen PDFs, Folien, Vorlesungs-Audio und YouTube, automatisch erkannte Bildokklusion, KI-Quizze und kostenlose Synchronisierung auf iPhone, iPad, Mac, Android und im Web möchtest — inklusive vollständigem .apkg-Import deiner Anki-Stapel. Wähle Anki, wenn du kostenlose Open-Source-Software für Desktop/Android, heute schon FSRS-Zeitplanung und tausende Community-Add-ons brauchst.',
    competitorName: 'Anki',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'Anki (Desktop / Mobil)'],
    tableRows: [
      ['Plattformen & Cloud-Sync', 'iPhone, iPad, Mac, Android & Web (Sync kostenlos)', 'Desktop & Android kostenlos · iOS 24,99 $ einmalig'],
      ['KI-Karteikarten aus PDF / Folien / Audio / YouTube', '✓ Integriert (umfangreiche PDFs, PPT, Word, Vorlesungs-Audio, OCR)', '— Manuell oder Add-ons von Drittanbietern'],
      ['Anki-(.apkg)-Kompatibilität', '✓ Großer .apkg-Import (Bilder, Lückentext & Okklusion)', '✓ Natives Format + Export'],
      ['Bildokklusion (Image Occlusion)', '✓ Automatisch erkannte Labels per Tipp + manueller Editor', '✓ Manuelle Masken integriert & Add-ons'],
      ['KI-Quizze & KI-Tutor', '✓ Multiple-Choice-Quizze + Frag die KI auf jeder Karte', '— Nicht integriert'],
      ['Spaced Repetition', 'Adaptives SM-2 + KI-optimierte Planung (Pro)', 'SM-2 & FSRS integriert'],
      ['Einrichtung & Design', 'Moderne native Oberfläche, in Sekunden startklar', 'Power-User-Oberfläche; steilere Lernkurve'],
      ['Preise', 'Dauerhaft kostenlos (tägliches Kartenkontingent) · Optional Mopiq Pro', 'Desktop/Android kostenlos · 24,99 $ einmalig auf iOS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Kein Neustart',
        heading: 'Nimm deine vorhandenen Anki-Stapel einfach mit',
        body: 'Exportiere jeden Stapel aus Anki als .apkg-Datei und importiere ihn in der App oder im Web — auch große Stapel. Mopiq übernimmt deine Bilder, Lückentextkarten und Bildokklusionskarten, sodass du nie bei null anfängst.',
      },
      {
        tone: 'sky',
        pill: 'Integrierte KI',
        heading: 'Spare Stunden beim manuellen Abtippen',
        body: 'Lade ein umfangreiches PDF, PowerPoint-Folien, ein Word-Dokument, ein Lehrbuchfoto, eine YouTube-Vorlesung oder eine Audioaufnahme hoch — Mopiq erstellt in Sekunden Standard-, Lückentext- und Quizkarten aus deinem genauen Kursmaterial.',
      },
      {
        tone: 'mint',
        pill: '5 Plattformen',
        heading: 'Keine 24,99-$-Paywall auf dem iPhone zum Start',
        body: 'Starte kostenlos auf iPhone, iPad, Mac, Android und im Browser mit einem synchronisierten Konto. Auf Mopiq Pro wechselst du erst, wenn du unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze und längere Vorlesungs-Audio-Transkriptionen möchtest.',
      },
    ],
    pickMopiq: [
      'Du möchtest Karteikarten und Übungsquizze direkt aus deinen eigenen PDFs, Folien, Audioaufnahmen und YouTube-Videos erstellen lassen.',
      'Du lernst auf iPhone, iPad, Mac, Android und im Web und willst sofortigen, modernen Sync ohne 24,99 $ Vorabkosten auf iOS.',
      'Du möchtest automatisch erkannte Bildokklusion per Tipp und „Frag die KI“-Erklärungen direkt in jeder Lernsitzung.',
      'Du möchtest bestehende Anki-.apkg-Stapel in einer aufgeräumteren, schnelleren Oberfläche weiterlernen.',
    ],
    pickCompetitor: [
      'Du bist stark auf Anki-Desktop-Add-ons angewiesen (z. B. AnKing-Workflows, eigene JavaScript-Kartenvorlagen oder AnkiConnect).',
      'Du brauchst sofort FSRS-Zeitplanung oder eine rein lokale Offline-Desktop-Speicherung ganz ohne Cloud-Konto.',
      'Du zahlst auf iOS lieber einmalig 24,99 $ statt eines monatlichen oder jährlichen Pro-Abos.',
    ],
    steps: [
      { n: '1', title: '.apkg aus Anki exportieren', body: 'Öffne Anki, wähle Datei → Exportieren und speichere deinen Stapel als Anki-Stapelpaket (.apkg) inklusive Medien.' },
      { n: '2', title: 'In Mopiq importieren', body: 'Lade deine .apkg-Datei auf iPhone, iPad, Mac, Android oder mopiq.app hoch — Bilder, Lückentexte und Bildokklusion bleiben erhalten.' },
      { n: '3', title: 'Überall automatisch weiterlernen', body: 'Wiederhole mit Spaced Repetition, starte KI-Quizze und halte deine Stapel auf allen 5 Plattformen synchron.' },
    ],
    faqs: [
      {
        q: 'Kann ich meine Anki-Stapel (.apkg) in Mopiq importieren?',
        a: 'Ja. Exportiere deinen Stapel aus Anki als .apkg-Datei und importiere ihn in Mopiq auf iOS, Android oder im Web — auch große Stapel. Bilder, Lückentextkarten und Bildokklusionskarten werden sauber übernommen.',
      },
      {
        q: 'Nutzt Mopiq Spaced Repetition genau wie Anki?',
        a: 'Ja. Mopiq kombiniert Active Recall mit adaptiver Spaced Repetition und den Bewertungen Nochmal, Schwer, Gut und Leicht, damit Karten genau rechtzeitig vor dem Vergessen zurückkehren — plus KI-optimierte Planung mit Mopiq Pro.',
      },
      {
        q: 'Ist Mopiq auf dem iPhone anders als AnkiMobile kostenlos?',
        a: 'Ja. Mopiq kann auf iPhone, iPad, Mac, Android und im Web kostenlos heruntergeladen und genutzt werden (inklusive täglichem Kartenkontingent, umfangreichen PDFs, Vorlesungs-Audio und .apkg-Import). Mopiq Pro hebt die Tageslimits auf.',
      },
      {
        q: 'Für wen bleibt das klassische Anki die bessere Wahl?',
        a: 'Wenn du auf Desktop-Plugins von Drittanbietern, eigene HTML/JS-Vorlagen, FSRS schon heute oder einen einmaligen iOS-Kauf ohne KI-Erstellung setzt, bleibt das klassische Anki eine starke Option.',
      },
    ],
    relatedPaths: ['/anki-import', '/best-anki-alternatives', '/compare/mopiq-vs-noji', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Ehrlicher Vergleich von Mopiq vs. Anki zu KI-Erstellung, .apkg-Import, Preisen und wann welche App besser passt.',
  },
  '/compare/mopiq-vs-quizlet': {
    path: '/compare/mopiq-vs-quizlet',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. Quizlet',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. Quizlet (2026): Spaced Repetition & KI-Karteikarten im Vergleich',
    description:
      'Vergleiche Mopiq vs. Quizlet bei Spaced Repetition, KI-Karteikarten aus PDFs/Folien/YouTube/Audio, Bildokklusion, Anki-.apkg-Import und Preisen auf 5 Plattformen.',
    h1Before: 'Mopiq vs. Quizlet:',
    h1Highlight: 'gebaut für echtes Behalten,',
    h1After: 'nicht nur fürs Pauken am Abend davor',
    quickAnswer:
      'Wähle Mopiq, wenn du echte adaptive Spaced Repetition, KI-Karteikarten aus deinen eigenen umfangreichen PDFs, Folien, Audio und YouTube-Vorlesungen, automatische Bildokklusion und Anki-.apkg-Import auf iPhone, iPad, Mac, Android und im Web willst. Wähle Quizlet, wenn deine oberste Priorität das Durchsuchen von Millionen öffentlicher Lernsets anderer Schüler und Studierender ist.',
    competitorName: 'Quizlet',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'Quizlet (Kostenlos / Plus)'],
    tableRows: [
      ['Adaptive Spaced Repetition', '✓ Kernfunktion (Nochmal / Schwer / Gut / Leicht)', '— Klassisches Langzeitlernen entfernt; begrenzter Lernmodus'],
      ['KI aus PDF / Folien / Audio / YouTube', '✓ Alle 9 Quellen (umfangreiche PDFs, Vorlesungs-Audio, OCR)', 'Teilweise (Magic Notes aus Text/Dokumenten; strenge Free-Limits)'],
      ['Bildokklusion', '✓ Automatisch erkannte Diagramm-Masken', 'Einfache manuelle Diagramm-Sets (Plus)'],
      ['Anki-(.apkg)-Import', '✓ Große .apkg-Stapel mit Bildern & Lückentext', '— Nicht unterstützt'],
      ['KI-Quizze & Frag-die-KI-Tutor', '✓ Probeprüfungen + Frag die KI auf jeder Karte', 'Übungstests & Q-Chat (Plus)'],
      ['Öffentliche Nutzer-Sets', 'Fertige Stapel in der Apple-App + Link-Teilen', '✓ Größte öffentliche Nutzer-Bibliothek'],
      ['Werbung & Free-Limits', 'Aufgeräumt, werbefrei · Kostenlose tägliche Wiederholungen + 5-Plattform-Sync', 'Werbebasiert · Lern- & Testmodus stark hinter Paywall'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Echtes SRS',
        heading: 'Für die Abschlussprüfung behalten, nicht nur bis morgen',
        body: 'Quizlet eignet sich für schnelles Vokabel-Zuordnen, doch Mopiq plant jede Karte mit Spaced Repetition: Schwieriger Stoff kehrt schneller zurück, und sicher gewusste Karten pausieren bis kurz vor dem Vergessen.',
      },
      {
        tone: 'lilac',
        pill: 'Dein Lehrplan',
        heading: 'Zu 100 % aus deinen Vorlesungen und Lehrbüchern',
        body: 'Statt zu raten, ob ein zufälliges öffentliches Quizlet-Set zur Prüfung deiner Dozentin passt, lade einfach dein eigenes PDF, deine PowerPoint-Folien oder deine Vorlesungsaufnahme hoch und lerne exakt den Prüfungsstoff.',
      },
      {
        tone: 'mint',
        pill: 'Werbefrei',
        heading: 'Keine Werbebanner, die deinen Lernfluss stören',
        body: 'Mopiq bleibt sowohl im kostenlosen Tarif als auch mit Mopiq Pro auf iPhone, iPad, Mac, Android und im Web komplett werbefrei.',
      },
    ],
    pickMopiq: [
      'Du möchtest echte Spaced Repetition für anspruchsvolle Prüfungen (Medizin, Pflege, Jura, MINT, Sprachen).',
      'Du willst deine eigenen PDFs, Folien, Vorlesungsaufnahmen und YouTube-Videos in Karteikarten und Quizze verwandeln.',
      'Du brauchst Bildokklusion für Anatomie/Diagramme oder willst Anki-.apkg-Stapel importieren.',
      'Du wünschst dir eine ruhige, werbefreie Lernoberfläche auf iOS, Mac, Android und im Web.',
    ],
    pickCompetitor: [
      'Du möchtest vor allem Millionen fertiger öffentlicher Lernsets anderer Schüler oder Studierender durchsuchen.',
      'Du liebst Klassenzimmer-Spiele wie Quizlet Live und Zuordnen mit deinen Mitschülern.',
    ],
    steps: [
      { n: '1', title: 'Quizlet-Lernset exportieren', body: 'Öffne dein Quizlet-Set, klicke auf das •••-Menü → Exportieren und kopiere den tab- oder kommagetrennten Text.' },
      { n: '2', title: 'In den Mopiq-Importer einfügen', body: 'Öffne Mopiq im Web oder in der App, füge dein Set in den Tabellen-Importer ein und erstelle deinen Stapel in Sekunden.' },
      { n: '3', title: 'Werbefrei mit Spaced Repetition lernen', body: 'Wiederhole mit adaptiver Spaced Repetition und KI-Übungsquizzen auf iPhone, iPad, Mac, Android und im Web.' },
    ],
    faqs: [
      {
        q: 'Warum von Quizlet zu Mopiq wechseln?',
        a: 'Studierende wechseln zu Mopiq wegen werbefreier Spaced Repetition, stärkerer KI-Erstellung aus langen PDFs/Folien/Audio/YouTube, automatischer Bildokklusion und .apkg-Kompatibilität ohne Paywalls bei grundlegenden Lernmodi.',
      },
      {
        q: 'Gibt es bei Mopiq Übungstests wie im Quizlet-Testmodus?',
        a: 'Ja. Mopiq enthält einen KI-Quiz-Generator, der Multiple-Choice-Quizze und Probeprüfungen direkt aus deinen Stapeln erstellt — inklusive Erklärung zu jeder Antwort.',
      },
      {
        q: 'Kann ich meine vorhandenen Karteikarten in Mopiq importieren?',
        a: 'Ja. Exportiere deine Quizlet-Sets als tab- oder kommagetrennten Text und füge sie im Tabellen-Importer von Mopiq ein, oder importiere .apkg-Dateien aus Anki.',
      },
    ],
    relatedPaths: ['/quizlet-alternatives', '/compare/mopiq-vs-knowt', '/compare/mopiq-vs-gizmo', '/spaced-repetition'],
    llmsSummary: 'Vergleich von Mopiq vs. Quizlet mit Fokus auf Spaced Repetition, werbefreies Lernen, KI-Quellen und Preise.',
  },
  '/compare/mopiq-vs-gizmo': {
    path: '/compare/mopiq-vs-gizmo',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. Gizmo',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. Gizmo (2026): Ruhiger Fokus vs. Herzen-Gamification',
    description:
      'Vergleiche Mopiq und Gizmo AI: keine Herzen/Leben-Strafen, Anki-.apkg-Import, automatische Bildokklusion, umfangreiche PDFs, lange Vorlesungsaufnahmen und 5-Plattform-Sync.',
    h1Before: 'Mopiq vs. Gizmo:',
    h1Highlight: 'ernsthaftes Active Recall',
    h1After: 'ganz ohne Herzen-Sperren',
    quickAnswer:
      'Wähle Mopiq, wenn du ruhige, ununterbrochene Spaced Repetition ohne „Herzen/Leben“-Strafe bei Fehlern willst — plus großen Anki-.apkg-Import, automatisch erkannte Bildokklusion, umfangreiche PDFs und native Apps für Mac, iPad, iPhone, Android und Web. Wähle Gizmo, wenn du XP im Duolingo-Stil, Herzen und Multiplayer-Ligen magst.',
    competitorName: 'Gizmo',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'Gizmo AI'],
    tableRows: [
      ['Strafen bei falschen Antworten', '✓ Keine — verpasste Karten kommen einfach früher zurück', 'Kostenloser Tarif nutzt Herzen (Leben), die bei Fehlern verfallen'],
      ['Anki-(.apkg)-Import', '✓ Große .apkg-Stapel (Bilder, Lückentext & Bildokklusion)', '— Nicht auf vollständige .apkg-Migration ausgelegt'],
      ['Automatische Bildokklusion', '✓ Automatisch erkannte Masken per Tipp für Diagramme/Anatomie', 'Einfache Bildkarten'],
      ['KI-Quellen', 'Umfangreiche PDFs, PPT, Word, Vorlesungs-Audio, YouTube, OCR, Notizen', 'PDF, PPT, YouTube, Notizen'],
      ['Kartentypen', 'Standard, Lückentext, Umgekehrt, Bildokklusion + Quizze', 'Lücken-Übung, Multiple Choice, Merk-Schleife'],
      ['Native Plattformen', 'iPhone, iPad, Mac, Android & Web', 'iOS, Android & Web'],
      ['Gamification-Stil', 'Tagesziele, Lerntimer & Streak-Freezes', 'XP, Herzen, Münzen & Ligen mit Freunden'],
    ],
    highlights: [
      {
        tone: 'mint',
        pill: 'Keine Strafen',
        heading: 'Aus Fehlern lernst du — verliere nie ein „Leben“',
        body: 'Eine schwierige Pharmakologie- oder Anatomiekarte falsch zu beantworten sollte dich nicht vom Lernen aussperren. In Mopiq holt „Nochmal“ die Karte einfach sofort wieder nach vorn, bis sie sitzt.',
      },
      {
        tone: 'sky',
        pill: 'Anspruchsvolle Fächer',
        heading: 'Gemacht für dichte Prüfungen, Diagramme und lange Vorlesungen',
        body: 'Lade umfangreiche PDFs hoch, transkribiere mit Pro lange Vorlesungsaufnahmen, verdecke Anatomie-Diagramme mit automatischer Bildokklusion und importiere große Anki-.apkg-Stapel.',
      },
      {
        tone: 'lilac',
        pill: 'Nativ für Mac + iPad',
        heading: 'Natives Erlebnis auf Apple, Android und im Web',
        body: 'Lerne während der Vorlesung am Mac, wiederhole unterwegs auf iPhone oder Android und bearbeite Stapel in jedem Browser — alles automatisch synchronisiert.',
      },
    ],
    pickMopiq: [
      'Dich nerven Herzen-/Leben-Systeme in der Prüfungsphase und Fehler sollen smarte Wiederholungen statt Sperren auslösen.',
      'Du brauchst Anki-.apkg-Import, automatische Bildokklusion oder längere Vorlesungs-Transkriptionen mit Pro.',
      'Du willst native Apps für iPhone, iPad, Mac, Android und Web mit einem ruhigen, fokussierten Lerntimer.',
    ],
    pickCompetitor: [
      'Dich motiviert Gamification im Duolingo-Stil (XP, Ligen, Münzen und Gizmo-Live-Multiplayer-Quizze mit Freunden).',
      'Du bevorzugst kurze Lückentext-Mikroübungen statt klassischer Karteikarten-Bewertung wie bei Anki.',
    ],
    faqs: [
      {
        q: 'Sperrt Mopiq mich mit Herzen aus, wenn ich Antworten falsch habe?',
        a: 'Nein. Mopiq nutzt niemals Herzen oder Leben. Wenn du eine Karte nicht weißt, tippst du auf Nochmal — und Mopiq plant sie früher wieder ein, damit du sie wirklich beherrschst.',
      },
      {
        q: 'Kann Mopiq wie Gizmo PDFs, PowerPoints und YouTube in Karteikarten verwandeln?',
        a: 'Ja — und zusätzlich Word-Dokumente, Lehrbuchfotos (OCR), Vorlesungs-Audio (mit erweiterten Transkriptionslimits in Pro), Tabellen und Anki-.apkg-Dateien.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-knowt', '/compare/mopiq-vs-anki', '/pdf-to-flashcards', '/best-flashcard-apps'],
    llmsSummary: 'Vergleich von Mopiq vs. Gizmo mit Fokus auf Mopiqs Lernen ohne Herzen, .apkg-Import und automatische Bildokklusion.',
  },
  '/compare/mopiq-vs-knowt': {
    path: '/compare/mopiq-vs-knowt',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. Knowt',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. Knowt (2026): Welche KI-Karteikarten-App passt besser?',
    description:
      'Vergleiche Mopiq vs. Knowt bei nativen Apple-/Android-Apps, Spaced Repetition, automatischer Bildokklusion, Anki-.apkg-Import, KI-Stapelerstellung und Preisen.',
    h1Before: 'Mopiq vs. Knowt:',
    h1Highlight: 'native Spaced Repetition',
    h1After: 'vs. kostenlosen Quizlet-Lernmodus',
    quickAnswer:
      'Wähle Mopiq, wenn du native Apps für iPhone, iPad, Mac, Android und Web, echte Anki-kompatible Spaced Repetition, großen .apkg-Import, automatisch erkannte Bildokklusion und eine werbefreie Oberfläche für anspruchsvolle Prüfungen willst. Wähle Knowt, wenn du einen kostenlosen Quizlet-Learn-Klon mit einer großen Sammlung an AP- und Schul-Lernhilfen suchst.',
    competitorName: 'Knowt',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'Knowt (Free / Plus / Ultra)'],
    tableRows: [
      ['Lern-Engine', 'Spaced Repetition im Anki-Stil (Nochmal/Schwer/Gut/Leicht)', 'Quizlet-Stil: Lernen, Spaced Repetition & Zuordnen'],
      ['Anki-(.apkg)-Import', '✓ Große .apkg-Stapel (Bilder, Lückentext & Bildokklusion)', 'Einfach / eingeschränkter als der Quizlet-Import'],
      ['Automatische Bildokklusion', '✓ Automatisch erkannte Masken per Tipp', '— Kein zentrales Werkzeug zum Diagramm-Abdecken'],
      ['KI-Quellen', 'Umfangreiche PDFs, Folien, Word, Vorlesungs-Audio, YouTube, OCR', 'Notizen, PDFs, Vorlesungen, YouTube (Credit-/Tariflimits)'],
      ['Native Mac-App', '✓ Nativ für iPhone, iPad, Mac, Android & Web', 'Web, iOS & Android'],
      ['Werbefreies Lernen', '✓ Werbefrei im Free-Tarif & bei Mopiq Pro', 'Werbung im kostenlosen Tarif'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Für Tiefe gebaut',
        heading: 'Automatische Bildokklusion + voller Anki-.apkg-Import',
        body: 'Für Uni-, Medizin-, Pflege- und Anatomieprüfungen geht Mopiq weit über einfache Begriff-Definition-Listen hinaus — mit Lückentexten, automatisch maskierten Diagrammen und großen .apkg-Importen.',
      },
      {
        tone: 'mint',
        pill: 'Klar & schnell',
        heading: 'Keine Werbung und native Geschwindigkeit auf jedem Gerät',
        body: 'Keine Pop-up-Banner und keine trägen Web-Wrapper — Mopiq läuft nativ auf iPhone, iPad, Mac und Android und synchronisiert reibungslos mit mopiq.app.',
      },
      {
        tone: 'lilac',
        pill: 'Alles in einem',
        heading: 'Karteikarten, KI-Quizze, Timer & Frag die KI vereint',
        body: 'Erstelle Karten aus deinem eigenen PDF oder deiner Vorlesungsaufnahme, teste dich mit KI-Probeprüfungen und lass dir jede knifflige Karte direkt von der KI erklären.',
      },
    ],
    pickMopiq: [
      'Du möchtest ein werbefreies, natives Erlebnis auf iPhone, iPad, Mac, Android und im Web.',
      'Du lernst visuelle oder stoffreiche Fächer (Medizin, Anatomie, Pflege, Jura, Sprachen) und brauchst Bildokklusion, Lückentexte und .apkg-Import.',
      'Du bevorzugst ruhige, transparente Spaced Repetition statt Pauken im Quizlet-Stil.',
    ],
    pickCompetitor: [
      'Dein Hauptziel ist der direkte Import bestehender Quizlet-Sets und ein kostenloser Lernmodus im Quizlet-Stil.',
      'Du bereitest dich auf AP-Prüfungen vor und möchtest Knowts öffentliche AP-Guides und Community-Sets nutzen.',
    ],
    faqs: [
      {
        q: 'Ist Mopiq im kostenlosen Tarif werbefrei?',
        a: 'Ja. Mopiq zeigt sowohl im kostenlosen Tarif als auch mit Mopiq Pro auf allen Plattformen keinerlei Werbung.',
      },
      {
        q: 'Wie schlägt sich Mopiq im Vergleich zu Knowt bei Medizin- oder Uni-Prüfungen?',
        a: 'Mopiq eignet sich deutlich besser für intensives Uni- und Medizinstudium — dank automatisch erkannter Bildokklusion, großem Anki-.apkg-Import, Kartenerstellung aus umfangreichen PDFs und längeren Vorlesungsaufnahmen mit Pro.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-gizmo', '/quizlet-alternatives', '/image-occlusion'],
    llmsSummary: 'Vergleich von Mopiq vs. Knowt zu Werbefreiheit, nativen Apps, .apkg-Import, Bildokklusion und Quizlet-Workflows.',
  },
  '/compare/mopiq-vs-remnote': {
    path: '/compare/mopiq-vs-remnote',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. RemNote',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. RemNote (2026): Schnelle Karten vs. Outliner-Notizen',
    description:
      'Vergleiche Mopiq und RemNote: schnelle KI-Karteikarten aus PDFs/Folien/Audio/YouTube vs. blockbasierte Outliner-Notizen, Preise, Mobile-UX und Spaced Repetition.',
    h1Before: 'Mopiq vs. RemNote:',
    h1Highlight: 'mühelose Karteikarten',
    h1After: 'vs. All-in-One-Outliner-Notizen',
    quickAnswer:
      'Wähle Mopiq, wenn du eine schnelle, fokussierte Karteikarten-App willst, die deine vorhandenen PDFs, Folien, Audioaufnahmen, YouTube-Videos und Anki-.apkg-Stapel in Sekunden in Karten und Quizze verwandelt — ohne Notiz-Syntax lernen zu müssen. Wähle RemNote, wenn du einen vollwertigen Outliner im Notion-/Obsidian-Stil möchtest, in dem Karteikarten direkt in verschachtelten Notizen leben und heute schon FSRS bieten.',
    competitorName: 'RemNote',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'RemNote (Free / Pro / AI)'],
    tableRows: [
      ['Haupt-Workflow', 'Karten zuerst: Material hochladen → in Sekunden lernen', 'Notizen zuerst: strukturierte Outlines schreiben → Inline-Karten'],
      ['Lernkurve', 'Wenige Minuten — intuitiv auf Handy, Tablet & Desktop', 'Steiler — Portale, Deskriptoren, Slash-Befehle'],
      ['KI aus PDF / Folien / Audio / YouTube', '✓ Enthalten (umfangreiche PDFs, längere Vorlesungsaufnahmen mit Pro)', '✓ Verfügbar (erfordert KI-Tarif / Credits)'],
      ['Mobiles Erlebnis', 'Native Apps für iOS, iPadOS, macOS & Android', 'Funktionsreich, auf kleinen Smartphone-Screens dichter'],
      ['Anki-(.apkg)-Import', '✓ Große .apkg-Stapel mit Medien, Lückentext & Okklusion', '✓ Unterstützt'],
      ['Notizen & PDF-Annotation', 'Fokussiert auf Karteikarten, Quizze & Frag die KI', '✓ Voller bidirektionaler Outliner & PDF-Highlighter'],
      ['Spaced Repetition', 'Adaptives SM-2 + KI-Planung (Pro)', 'SM-2 & FSRS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Keine Syntax',
        heading: 'In 30 Sekunden loslernen — ohne Outliner-Einrichtung',
        body: 'Du musst nicht dein gesamtes Notizsystem umziehen oder :: und -> Syntax auswendig lernen. Schreib weiter Notizen, wo du dich wohlfühlst (Notion, Goodnotes, Word, Folien), und wirf sie in Mopiq, sobald es ans Einprägen geht.',
      },
      {
        tone: 'sky',
        pill: 'Nativ mobil',
        heading: 'Entwickelt für müheloses Lernen auf iPhone, iPad & Android',
        body: '50 Karten in Bus oder Bahn zu wiederholen fühlt sich in Mopiqs nativen Mobile-Apps schnell und aufgeräumt an — mit synchronisiertem Fortschritt auf Mac und im Web.',
      },
      {
        tone: 'mint',
        pill: 'Klare Preise',
        heading: 'Ein unkomplizierter Pro-Tarif — keine verwirrenden KI-Credit-Stufen',
        body: 'Mopiq hält die Preise einfach: ein großzügiger kostenloser Tarif und ein klarer Mopiq-Pro-Tarif (monatlich oder jährlich), statt Pro plus separate KI-Zusatzpakete zu stapeln.',
      },
    ],
    pickMopiq: [
      'Du machst deine Notizen bereits in Word, Notion, Goodnotes oder auf Vorlesungsfolien und suchst den schnellsten Weg von deinen Dateien zu Karteikarten und Quizzen.',
      'Dir ist ein klares, natives mobiles Lernerlebnis auf iPhone, iPad, Mac und Android wichtig — ohne komplexe Outliner-Syntax.',
      'Du willst einfache, transparente Preise ohne getrennte Pro- und KI-Credit-Stufen.',
    ],
    pickCompetitor: [
      'Du willst einen einzigen Arbeitsbereich, der bidirektionale Notizen wie Obsidian/Notion, PDF-Annotation und Inline-Karteikarten vereint.',
      'Du brauchst schon heute FSRS-Zeitplanung und liebst es, Wissen in tief verschachtelten Hierarchien und Portalen zu organisieren.',
    ],
    faqs: [
      {
        q: 'Kann ich Mopiq zusammen mit Notion, Obsidian oder Goodnotes nutzen?',
        a: 'Ja! Exportiere deine Notizen als PDF oder Word, füge Text ein oder fotografiere handgeschriebene Goodnotes-Seiten — Mopiq verwandelt sie automatisch in Spaced-Repetition-Karten und Quizze.',
      },
      {
        q: 'Ist Mopiq leichter zu erlernen als RemNote?',
        a: 'Ja. Mopiq ist gezielt für Karteikarten, Quizze und Spaced Repetition gebaut — ohne Outliner-Syntax, Portal-Hierarchien oder Datenbank-Einrichtung.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/use-cases/medical-school', '/pdf-to-flashcards', '/best-anki-alternatives'],
    llmsSummary: 'Vergleich von Mopiq vs. RemNote: Mopiqs schneller Karten-zuerst-Workflow gegenüber RemNotes Outliner-Notizen.',
  },
  '/compare/mopiq-vs-noji': {
    path: '/compare/mopiq-vs-noji',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. Noji',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. Noji (ehemals AnkiPro): Vergleich 2026',
    description:
      'Vergleiche Mopiq vs. Noji (ex-AnkiPro) bei KI-Karteikarten aus PDFs/Folien/Audio/YouTube, automatischer Bildokklusion, .apkg-Import, KI-Tutor, Quizzen und 5-Plattform-Sync.',
    h1Before: 'Mopiq vs. Noji:',
    h1Highlight: 'zwei moderne Anki-Alternativen',
    h1After: 'ehrlich verglichen',
    quickAnswer:
      'Wähle Mopiq, wenn du umfassendere KI-Erstellung aus 9 Quellen (inklusive umfangreicher PDFs, PowerPoint, Word und langer Vorlesungsaufnahmen), integrierte KI-Probeprüfungen, Frag-die-KI-Kartenerklärungen, automatisch erkannte Bildokklusion und native Apps für Mac, iPhone, iPad, Android und Web willst. Wähle Noji, wenn du vor allem den Katalog aus über 50.000 Community-Stapeln durchstöbern möchtest.',
    competitorName: 'Noji',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'Noji (ehemals AnkiPro)'],
    tableRows: [
      ['KI-Stapelquellen', 'Umfangreiche PDFs, Folien, Word, Vorlesungs-Audio, YouTube, OCR, Notizen, CSV', 'Notizen, PDFs, Fotos, YouTube'],
      ['KI-Probeprüfungen & KI-Tutor', '✓ Integrierte Quizze + Frag-die-KI-Chat auf jeder Karte', 'Vor allem auf das Kartenumdrehen fokussiert'],
      ['Anki-(.apkg)-Import', '✓ Große .apkg-Stapel (Bilder, Lückentext & Bildokklusion)', '✓ Unterstützt'],
      ['Automatische Bildokklusion', '✓ Automatisch erkannte Labels per Tipp + manueller Editor', '✓ Manuelle Bildokklusion'],
      ['Plattformen', 'Nativ für iPhone, iPad, Mac, Android & Web', 'iOS, Android & Web'],
      ['Community-Stapel-Katalog', 'Kuratierte fertige Stapel (Apple-App) + Link-Teilen', '✓ Großer Katalog mit 50.000+ Community-Stapeln'],
      ['Duplikat-Erkennung', '✓ Exakte & semantische Duplikatsuche (Pro)', '— Einfache manuelle Verwaltung'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Mehr KI-Tools',
        heading: 'Quizze, Frag die KI und lange Vorlesungsaufnahmen inklusive',
        body: 'Mopiq hört nach dem Erstellen der Karteikarten nicht auf — du kannst dich mit Multiple-Choice-Probeprüfungen testen, dir jede Karte von der KI ganz einfach erklären lassen und lange Vorlesungen transkribieren.',
      },
      {
        tone: 'sky',
        pill: 'Smarte Okklusion',
        heading: 'Automatisch erkannte Bildokklusion mit einem Tipp',
        body: 'Lade ein Anatomie-Diagramm oder eine Karte in Mopiq hoch und lass die Texterkennung auf dem Gerät automatisch Masken für jedes Label setzen, statt 20 Rechtecke von Hand zu zeichnen.',
      },
      {
        tone: 'mint',
        pill: 'Nativ am Mac',
        heading: 'Erstklassiger Sync für Mac, iPad, iPhone, Android & Web',
        body: 'Jeder Stapel, jeder Ordner, jede Serie und jede Wiederholung bleibt auf allen fünf Plattformen unter einem Mopiq-Konto synchron.',
      },
    ],
    pickMopiq: [
      'Du willst deine eigenen Vorlesungen (umfangreiche PDFs, Folien, Word-Dateien, Vorlesungs-Audio, YouTube) in Karteikarten und KI-Quizze verwandeln.',
      'Du möchtest Frag-die-KI-Erklärungen direkt in der Lernsitzung und automatische Bildokklusion per Tipp.',
      'Du lernst neben iPhone, iPad, Android und Web auch am Mac.',
    ],
    pickCompetitor: [
      'Du möchtest vor allem eine sehr große öffentliche Community-Bibliothek mit vorgefertigten Stapeln durchsuchen und herunterladen.',
      'Du hast bereits eine lange Lernhistorie in Noji (AnkiPro) und brauchst weder KI-Quizze noch Vorlesungs-Audio.',
    ],
    faqs: [
      {
        q: 'Kann ich meine Anki-Stapel genauso leicht zu Mopiq umziehen wie zu Noji?',
        a: 'Ja. Mopiq importiert reguläre und große .apkg-Pakete — inklusive Bildern, Lückentextkarten, Bildokklusion und Mehrfach-Stapel-Paketen.',
      },
      {
        q: 'Gibt es für Mopiq eine Mac-App?',
        a: 'Ja. Mopiq läuft auf iPhone, iPad, Mac, Android und im Webbrowser mit automatischer Cloud-Synchronisierung.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/audio-to-flashcards'],
    llmsSummary: 'Vergleich von Mopiq vs. Noji (ex-AnkiPro) zu KI-Quellen, Quizzen, Frag die KI, automatischer Bildokklusion und Community-Stapeln.',
  },
  '/compare/mopiq-vs-brainscape': {
    path: '/compare/mopiq-vs-brainscape',
    kind: 'comparison',
    categoryLabel: 'Vergleich',
    breadcrumbName: 'Mopiq vs. Brainscape',
    pill: '⚖️ Vergleich · Aktualisiert 2026',
    title: 'Mopiq vs. Brainscape (2026): KI-Karteikarten & Spaced Repetition',
    description:
      'Vergleiche Mopiq vs. Brainscape bei KI-Karteikarten aus PDFs/Folien/Audio/YouTube, Anki-.apkg-Import, Bildokklusion, Spaced Repetition und studierendenfreundlichen Preisen.',
    h1Before: 'Mopiq vs. Brainscape:',
    h1Highlight: 'KI aus deinen Unterlagen',
    h1After: 'vs. zertifizierte Experten-Stapel',
    quickAnswer:
      'Wähle Mopiq, wenn du Karteikarten und KI-Quizze aus deinen eigenen umfangreichen PDFs, Folien, Audioaufnahmen und YouTube-Videos erstellen, Anki-.apkg-Stapel importieren und automatische Bildokklusion in einem großzügigen kostenlosen Tarif nutzen willst. Wähle Brainscape, wenn du gezielt den kuratierten Katalog zertifizierter Prüfungsstapel (MCAT, Bar, Wein/WSET) mit 1–5-Konfidenzbewertung suchst.',
    competitorName: 'Brainscape',
    tableColumns: ['Funktion', 'Mopiq (Kostenlos / Pro)', 'Brainscape (Free / Pro)'],
    tableRows: [
      ['KI aus PDF / Folien / Audio / YouTube', '✓ Alle 9 Quellen integriert', 'Einfacher KI-Kartenhelfer im Bezahl-Tarif'],
      ['Anki-(.apkg)-Import', '✓ Große .apkg-Stapel (Medien, Lückentext & Okklusion)', '— Nur CSV-/manueller Import'],
      ['Bildokklusion', '✓ Automatisch erkannte Masken + Editor', '— Nicht unterstützt'],
      ['Kartentypen & Quizze', 'Standard, Lückentext, Umgekehrt, Bildokklusion, KI-Quizze', 'Vorder-/Rückseite-Karteikarten'],
      ['Bewertungsskala', '4-Tasten-System wie Anki (Nochmal, Schwer, Gut, Leicht)', '1–5 Confidence-Based Repetition'],
      ['Zertifizierte Marktplatz-Stapel', 'Fertige Stapel in der Apple-App', '✓ Große Bibliothek zertifizierter Prüfungsstapel'],
      ['Plattformen', 'iPhone, iPad, Mac, Android & Web', 'iOS, Android & Web'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Deine Prüfungen',
        heading: 'Genau auf deinen Lehrplan und deine Vorlesungen zugeschnitten',
        body: 'Die meisten Uni-Prüfungen fragen die Folien und Texte deiner eigenen Dozierenden ab — keine allgemeinen Lernführer. Lade sie in Mopiq hoch und erhalte in Sekunden passende Karteikarten und Quizze.',
      },
      {
        tone: 'sky',
        pill: 'Vielseitigere Karten',
        heading: 'Lückentext, Umgekehrt, Bildokklusion & KI-Quizze',
        body: 'Geh über einfache Vorder- und Rückseiten hinaus — mit Lückentexten, Anatomie-Bildokklusion, Multiple-Choice-Quizzen und Frag-die-KI-Erklärungen.',
      },
      {
        tone: 'mint',
        pill: 'Anki-bereit',
        heading: 'Vollständiger Import großer .apkg-Stapel',
        body: 'Du hast bereits Anki-Stapel von Kommilitonen oder höheren Semestern? Importiere sie direkt in Mopiq — inklusive Bildern und Lückentextkarten.',
      },
    ],
    pickMopiq: [
      'Du lernst mit deinen eigenen PDFs, Folien, Vorlesungsaufnahmen, YouTube-Videos oder geteilten Anki-.apkg-Stapeln.',
      'Du brauchst Lückentextkarten, automatische Bildokklusion, KI-Probeprüfungen und Frag-die-KI-Erklärungen.',
      'Du willst kostenlosen Zugang auf iPhone, iPad, Mac, Android und im Web sowie ein studierendenfreundliches Pro-Abo.',
    ],
    pickCompetitor: [
      'Du suchst gezielt Brainscapes zertifizierte Fertigstapel für standardisierte Nischen wie WSET-Weinprüfungen, Bar-Prep oder AP-Kurse.',
      'Du bevorzugst klar Brainscapes 1-bis-5-Konfidenzskala gegenüber Ankis 4-Tasten-Bewertung.',
    ],
    faqs: [
      {
        q: 'Kann ich wie bei Brainscape Tabellen oder CSV-Stapel in Mopiq importieren?',
        a: 'Ja. Mopiq importiert CSV-/TSV-Tabellen und eingefügte Listen sowie große Anki-.apkg-Dateien.',
      },
      {
        q: 'Unterstützt Mopiq Bildokklusion und Lückentextkarten?',
        a: 'Ja — beides ist in Mopiq fest integriert, inklusive automatisch erkannter Bildokklusion per Tipp für beschriftete Diagramme.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/compare/mopiq-vs-quizlet', '/best-flashcard-apps', '/use-cases/law'],
    llmsSummary: 'Vergleich von Mopiq vs. Brainscape zu KI-Kartenerstellung, .apkg-Import, Bildokklusion und zertifizierten Stapeln.',
  },
  '/best-anki-alternatives': {
    path: '/best-anki-alternatives',
    kind: 'roundup',
    categoryLabel: 'Ratgeber',
    breadcrumbName: 'Beste Anki-Alternativen',
    pill: '🏆 Ratgeber 2026 · Ehrliches Ranking',
    title: 'Die besten Anki-Alternativen 2026 (iPhone, Android, Mac & Web)',
    description:
      'Ein ehrlicher Ratgeber 2026 zu den besten Anki-Alternativen — Mopiq, RemNote, Noji, Gizmo, Knowt und Quizlet im Vergleich zu .apkg-Import, KI-Karten, Spaced Repetition und Preis.',
    h1Before: 'Die besten',
    h1Highlight: 'Anki-Alternativen',
    h1After: '2026 (ehrlicher Überblick)',
    quickAnswer:
      'Die beste Anki-Alternative hängt davon ab, warum du Anki verlässt. Mopiq ist die beste Allround-Alternative für Studierende, die KI-Karteikarten aus PDFs/Folien/Audio/YouTube, großen .apkg-Import, automatische Bildokklusion und kostenlosen 5-Plattform-Sync (iPhone, iPad, Mac, Android, Web) wollen. RemNote überzeugt für Notizen-zuerst-Outliner, Noji für Community-Stapel und Gizmo für spielerische Kurzübungen.',
    tableColumns: ['App', 'Am besten für', '.apkg-Import', 'KI-Stapelerstellung', 'Plattformen & Startpreis'],
    tableRows: [
      ['Mopiq', 'KI aus PDF/Audio/Folien + moderner 5-Plattform-Sync', '✓ Große .apkg-Stapel', '✓ 9 Quellen + Quizze + Frag die KI', 'iOS, iPad, Mac, Android, Web · Kostenlos / Pro'],
      ['RemNote', 'Notizen-zuerst-Outliner + Inline-Karten + FSRS', '✓ Unterstützt', '✓ KI-Tarif / Credits', 'Desktop, Mobil, Web · Kostenlos / Pro + AI'],
      ['Noji (AnkiPro)', 'Schlichte Anki-Oberfläche + großer Community-Katalog', '✓ Unterstützt', '✓ Notizen, PDF, Foto, YouTube', 'iOS, Android, Web · Kostenlos / Abo'],
      ['Gizmo', 'Spielerische Übungen im Duolingo-Stil & XP-Ligen', 'Eingeschränkt', '✓ PDF, PPT, YouTube, Notizen', 'iOS, Android, Web · Kostenlos (Herzen) / Bezahl-Tarif'],
      ['Knowt', 'Kostenlose Quizlet-Learn-Alternative + AP-Guides', 'Eingeschränkt', '✓ Notizen, PDF, Vorlesungen', 'iOS, Android, Web · Kostenlos (Werbung) / Bezahl-Tarif'],
      ['Anki (Original)', 'Open-Source-Add-ons, FSRS & volle Offline-Kontrolle', '✓ Nativ', '— Nur über Add-ons', 'Desktop/Android kostenlos · iOS 24,99 $'],
    ],
    apps: [
      {
        name: '1. Mopiq — Beste moderne Allround-Anki-Alternative mit integrierter KI',
        tone: 'sky',
        summary:
          'Mopiq verbindet Anki-kompatible Spaced Repetition und großen .apkg-Import (mit Bildern, Lückentext und Bildokklusion) mit schneller KI-Erstellung aus umfangreichen PDFs, PowerPoint-Folien, Word-Dateien, langen Vorlesungsaufnahmen, YouTube-Videos und Lehrbuchfotos. Synchronisiert kostenlos auf iPhone, iPad, Mac, Android und im Web.',
        bestFor: 'Medizin-, Pflege-, Jura-, MINT- und Sprachstudierende, die Ankis Behaltensleistung ohne die 2006er-Optik oder manuelles Kartentippen wollen.',
        tradeoff: 'Führt keine Anki-Desktop-Python-Add-ons aus; FSRS steht auf unserer kurzfristigen Roadmap (nutzt heute adaptives SM-2 + KI-Planung mit Pro).',
      },
      {
        name: '2. RemNote — Am besten für Notizen-zuerst-Lernende & FSRS-Power-User',
        tone: 'lilac',
        summary:
          'Vereint einen bidirektionalen Outliner und PDF-Annotator mit Inline-Karteikarten und FSRS-Zeitplanung.',
        bestFor: 'Lernende, die ihre Vorlesungsnotizen und Karteikarten in einer gemeinsamen verschachtelten Wissensdatenbank halten möchten.',
        tradeoff: 'Steilere Lernkurve und dichtere mobile Oberfläche als bei reinen Karteikarten-Apps.',
      },
      {
        name: '3. Noji (ehemals AnkiPro) — Am besten zum Stöbern in Community-Stapeln',
        tone: 'mint',
        summary:
          'Bietet eine aufgeräumte Spaced-Repetition-Oberfläche und einen Katalog aus über 50.000 von der Community hochgeladenen Stapeln.',
        bestFor: 'Studierende, die lieber fertige Community-Sets herunterladen statt aus eigenen Vorlesungen zu erstellen.',
        tradeoff: 'Keine native Mac-App und weniger integrierte KI-Quiz- und Tutor-Werkzeuge als Mopiq.',
      },
      {
        name: '4. Gizmo — Am besten für spielerische Kurz-Sessions',
        tone: 'peach',
        summary:
          'Verwandelt PDFs, Folien und YouTube in kurze Lückentext- und Multiple-Choice-Übungen mit XP, Serien und Ligen.',
        bestFor: 'Lernende, die durch Gamification im Duolingo-Stil motiviert bleiben.',
        tradeoff: 'Der kostenlose Tarif nutzt ein Herzen-/Leben-System bei Fehlern und bietet weniger Tiefe bei .apkg- und Bildokklusions-Workflows.',
      },
    ],
    faqs: [
      {
        q: 'Welche Anki-Alternative ist auf dem iPhone kostenlos?',
        a: 'Mopiq ist auf iPhone, iPad, Mac, Android und im Web kostenlos nutzbar (inklusive täglichem Kartenkontingent, umfangreichen PDFs, Vorlesungs-Audio und .apkg-Import), während das offizielle AnkiMobile 24,99 $ einmalig kostet.',
      },
      {
        q: 'Kann ich meine AnKing- oder Kommilitonen-.apkg-Stapel in eine Anki-Alternative mitnehmen?',
        a: 'Ja — Mopiq importiert große .apkg-Dateien (inklusive Mehrfach-Stapel-Paketen, Bildern, Lückentextkarten und Bildokklusion) direkt auf Mobilgeräten oder im Web.',
      },
      {
        q: 'Wann sollte ich einfach beim Original-Anki bleiben?',
        a: 'Bleib beim Original-Anki, wenn du auf bestimmte Desktop-Add-ons angewiesen bist, heute schon FSRS brauchst oder eine rein lokale Offline-Speicherung möchtest.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/best-flashcard-apps', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Ratgeber 2026 zu den besten Anki-Alternativen im Vergleich: Mopiq, RemNote, Noji, Gizmo, Knowt und Original-Anki.',
  },
  '/best-flashcard-apps': {
    path: '/best-flashcard-apps',
    kind: 'roundup',
    categoryLabel: 'Ratgeber',
    breadcrumbName: 'Beste Karteikarten-Apps',
    pill: '🏆 Ratgeber 2026 · Alle Plattformen',
    title: 'Die besten Karteikarten-Apps 2026 (iOS, Android, Mac & Web)',
    description:
      'Vergleiche die besten Karteikarten-Apps 2026 — Mopiq, Anki, Quizlet, RemNote, Gizmo, Knowt, Noji und Brainscape — mit ehrlichen Stärken, Grenzen und Preisen.',
    h1Before: 'Die besten',
    h1Highlight: 'Karteikarten-Apps',
    h1After: '2026 für Studium & lebenslanges Lernen',
    quickAnswer:
      'Die beste Karteikarten-App 2026 hängt von deinem Lernstil ab. Mopiq ist die beste All-in-One-App für KI-Karteikarten und Spaced Repetition auf iPhone, iPad, Mac, Android und im Web — sie verwandelt PDFs, Folien, Audio, YouTube und Anki-.apkg-Dateien in Karteikarten, Quizze und Bildokklusionskarten. Anki punktet bei Open-Source-Add-ons, RemNote bei Outliner-Notizen und Quizlet bei öffentlichen Lernsets.',
    tableColumns: ['App', 'Größte Stärke', 'Spaced Repetition', 'KI-Erstellung', 'Plattformen'],
    tableRows: [
      ['Mopiq', '9 KI-Quellen + Quizze + Auto-Okklusion + .apkg + 5-Plattform-Sync', '✓ Adaptives SM-2 + KI', '✓ Integriert (Free & Pro)', 'iPhone, iPad, Mac, Android, Web'],
      ['Anki', 'Open-Source-Plugins, FSRS & dauerhafter Besitz', '✓ SM-2 & FSRS', '— Nur über Add-ons', 'Win/Mac/Linux, Android, iOS (24,99 $)'],
      ['RemNote', 'Outliner-Notizen + PDF-Annotation + Inline-Karten', '✓ SM-2 & FSRS', '✓ KI-Tarif', 'Desktop, iOS, Android, Web'],
      ['Quizlet', 'Größte öffentliche Bibliothek + Lernspiele', 'Eingeschränkt', 'Magic Notes (Plus)', 'iOS, Android, Web'],
      ['Gizmo', 'Spielerische Übungen, XP & Multiplayer-Quizze', '✓ Integriert', '✓ PDF, PPT, YouTube', 'iOS, Android, Web'],
      ['Knowt', 'Kostenloser Quizlet-Learn-Klon + AP-Guides', '✓ Integriert', '✓ Notizen & PDFs', 'iOS, Android, Web'],
    ],
    apps: [
      {
        name: '1. Mopiq — Beste Allround-App für KI-Karteikarten & Spaced Repetition',
        tone: 'sky',
        summary:
          'Von Grund auf für Active Recall gebaut: Lade umfangreiche PDFs, Folien, Word-Dateien, Vorlesungs-Audio, YouTube oder Lehrbuchfotos hoch und lerne mit Karteikarten, automatischer Bildokklusion, KI-Probeprüfungen, Frag die KI und Spaced Repetition auf allen 5 Plattformen.',
        bestFor: 'Studierende, die schnelle KI-Stapelerstellung aus ihrem eigenen Lehrplan mit seriösem Langzeitlernen kombinieren möchten.',
        tradeoff: 'Der kostenlose Tarif umfasst ein tägliches Kartenkontingent; unbegrenzte Wiederholungen erfordern Mopiq Pro.',
      },
      {
        name: '2. Anki — Am besten für Open-Source-Power-User',
        tone: 'mint',
        summary:
          'Unübertroffene Anpassbarkeit, FSRS-Unterstützung und keine Abogebühren auf Desktop und Android.',
        bestFor: 'Selbstständige Lernende, die gerne Add-ons und eigene Vorlagen konfigurieren.',
        tradeoff: '24,99 $ einmalig auf iOS, veraltete Oberfläche und kein nativer KI-Stapel-Generator.',
      },
      {
        name: '3. RemNote — Am besten für kombinierte Notizen und Karteikarten',
        tone: 'lilac',
        summary:
          'Verwandle stichpunktartige Vorlesungs-Outlines direkt in Spaced-Repetition-Karten in einem Arbeitsbereich.',
        bestFor: 'Studierende, die Notion und Anki durch eine einzige App ersetzen möchten.',
        tradeoff: 'Höhere Komplexität, wenn du eigentlich nur Karteikarten brauchst.',
      },
      {
        name: '4. Quizlet & Knowt — Am besten für fertige öffentliche Sets',
        tone: 'peach',
        summary:
          'Der schnellste Weg zu Community-Vokabellisten und Lernsets für Schule und AP-Kurse.',
        bestFor: 'Schnelle Klassen-Vokabeln und standardisierte Schulkurse.',
        tradeoff: 'Werbung und Paywalls bei Lern-/Testmodi auf Quizlet; schwächer für tiefe Medizin- oder Diagramm-Inhalte.',
      },
    ],
    faqs: [
      {
        q: 'Welche Karteikarten-App synchronisiert am besten zwischen iOS, Android und Web?',
        a: 'Mopiq synchronisiert nativ zwischen iPhone, iPad, Mac, Android und Webbrowsern unter einem kostenlosen Konto — inklusive deiner Stapel, Fortschritte, Serien und KI-erstellten Karten.',
      },
      {
        q: 'Welche ist die beste KI-Karteikarten-App für PDFs und Vorlesungsfolien?',
        a: 'Mopiq verarbeitet umfangreiche PDFs, PowerPoint-Folien, Word-Dokumente und Vorlesungs-Audio (inklusive längerer Vorlesungsaufnahmen mit Pro) und erstellt Karteikarten, Lückentexte und Quizze strikt aus deinem eigenen Material.',
      },
    ],
    relatedPaths: ['/best-anki-alternatives', '/quizlet-alternatives', '/ai-flashcard-maker', '/pricing'],
    llmsSummary: 'Vergleich 2026 der besten Karteikarten-Apps für iOS, Android, Mac und Web.',
  },
  '/quizlet-alternatives': {
    path: '/quizlet-alternatives',
    kind: 'roundup',
    categoryLabel: 'Ratgeber',
    breadcrumbName: 'Quizlet-Alternativen',
    pill: '🏆 Ratgeber 2026 · Werbefrei & SRS',
    title: 'Die besten Quizlet-Alternativen 2026 (mit Spaced Repetition)',
    description:
      'Du suchst eine Quizlet-Alternative ohne Paywall im Lernmodus und ohne Werbung? Vergleiche Mopiq, Knowt, Anki, Gizmo und RemNote für 2026.',
    h1Before: 'Die besten',
    h1Highlight: 'Quizlet-Alternativen',
    h1After: '2026 (werbefrei & smarter)',
    quickAnswer:
      'Wenn du Quizlet wegen Werbung und Paywalls bei Lernmodi verlässt, ist Mopiq das beste Upgrade für echte Spaced Repetition, werbefreies Lernen auf 5 Plattformen, KI-Karteikarten aus PDFs/Folien/Audio/YouTube, automatische Bildokklusion und Probeprüfungen. Knowt eignet sich am besten als kostenloser Quizlet-Learn-Klon, und Anki für Open-Source-Fans auf Desktop und Android.',
    tableColumns: ['App', 'Werbung im Free-Tarif?', 'Spaced Repetition', 'KI aus PDF/Folien/YouTube', 'Am besten für'],
    tableRows: [
      ['Mopiq', 'Keine Werbung', '✓ Adaptives SM-2 + KI', '✓ 9 Quellen + Quizze', 'Ernsthaftes Behalten, 5 Plattformen, null Werbung'],
      ['Knowt', 'Ja (Free)', '✓ Integriert', '✓ Notizen & PDFs', 'Quizlet-Sets importieren & AP-Guides'],
      ['Anki', 'Keine Werbung', '✓ SM-2 & FSRS', '— Nur über Add-ons', 'Open-Source-Power-User'],
      ['Gizmo', 'Nein (Herzen-Limit)', '✓ Integriert', '✓ PDF, PPT, YouTube', 'Spielerische XP & Serien'],
      ['RemNote', 'Keine Werbung', '✓ SM-2 & FSRS', '✓ Bezahlter KI-Tarif', 'Outliner-Notizen + Karteikarten'],
    ],
    apps: [
      {
        name: '1. Mopiq — Beste werbefreie Quizlet-Alternative für echtes Prüfungswissen',
        tone: 'sky',
        summary:
          'Bietet echte Spaced Repetition, KI-Karteikarten aus deinen eigenen PDFs/Folien/Audio/YouTube, KI-Übungsquizze, Frag-die-KI-Erklärungen und 5-Plattform-Sync ganz ohne Werbung.',
        bestFor: 'Uni-, Medizin-, Pflege-, Jura- und Sprachstudierende, die Quizlet entwachsen sind.',
        tradeoff: 'Setzt auf dein eigenes Lernmaterial und kuratierte fertige Stapel statt Millionen ungeprüfter öffentlicher Sets.',
      },
      {
        name: '2. Knowt — Am nächsten am Quizlet-Lernmodus',
        tone: 'mint',
        summary:
          'Bildet Quizlets Lernmodus kostenlos nach und importiert öffentliche Quizlet-Sets im Handumdrehen.',
        bestFor: 'Schüler und AP-Studierende, die direkt von Quizlet wechseln.',
        tradeoff: 'Werbebasierter kostenloser Tarif und weniger stark bei Bildokklusion oder .apkg-Stapeln.',
      },
      {
        name: '3. Anki — Beste kostenlose Open-Source-Option auf Desktop & Android',
        tone: 'lilac',
        summary:
          'Bewährte Spaced Repetition ohne Abogebühren auf Desktop und Android.',
        bestFor: 'Langzeitlernende, denen manuelle Einrichtung oder 24,99 $ für die iOS-App nichts ausmachen.',
        tradeoff: 'Altbackene Oberfläche und kein integrierter KI-Stapel-Generator.',
      },
    ],
    faqs: [
      {
        q: 'Kann ich meine Quizlet-Karteikarten in Mopiq mitnehmen?',
        a: 'Ja. Exportiere dein Quizlet-Lernset als tab- oder kommagetrennten Text und importiere es in Sekunden direkt über den Tabellen-Importer in Mopiq.',
      },
      {
        q: 'Kostet Spaced Repetition bei Mopiq extra?',
        a: 'Nein. Spaced Repetition ist im kostenlosen Mopiq-Tarif enthalten (mit kostenlosem täglichem Kartenkontingent auf allen 5 Plattformen). Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen und KI-optimierte Planung frei.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-knowt', '/best-flashcard-apps', '/spaced-repetition'],
    llmsSummary: 'Ratgeber 2026 zu den besten Quizlet-Alternativen mit Fokus auf werbefreie Spaced Repetition und KI-Stapelerstellung.',
  },
  '/ai-flashcard-maker': {
    path: '/ai-flashcard-maker',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'KI-Karteikarten-Generator',
    pill: '✨ 9 Quellen · 1 Lernbereich',
    title: 'KI-Karteikarten-Generator — Jedes Lernmaterial in Karten verwandeln | Mopiq',
    description:
      'Erstelle präzise Karteikarten, Lückentexte und Quizze aus umfangreichen PDFs, Folien, Word-Dateien, Vorlesungs-Audio, YouTube-Videos, Fotos, Notizen und Anki-Stapeln.',
    h1Before: 'Der',
    h1Highlight: 'KI-Karteikarten-Generator,',
    h1After: 'strikt auf Basis deiner eigenen Unterlagen',
    quickAnswer:
      'Mopiqs KI-Karteikarten-Generator verwandelt deine eigenen umfangreichen PDFs, PowerPoint-Folien, Word-Dokumente, Vorlesungs-Audio (inklusive längerer Aufnahmen mit Pro), YouTube-Videos, Lehrbuchfotos (OCR), eingefügte Notizen und Tabellen in Standard- und Lückentextkarten sowie KI-Quizze — synchronisiert auf iPhone, iPad, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'lilac',
        pill: '9 Eingabequellen',
        heading: 'Lade hoch, was du von deinen Dozierenden bekommst',
        body: 'PDFs, PowerPoint-Folien, Word-Dateien, aufgezeichnete Vorlesungen, YouTube-Videos, Fotos von Handschrift oder Lehrbüchern, eingefügte Notizen, Tabellen oder bestehende Anki-.apkg-Stapel.',
      },
      {
        tone: 'sky',
        pill: 'Ohne Füllmaterial',
        heading: 'Zu 100 % auf deinen Lehrplan gestützt',
        body: 'Jede Karte entsteht aus genau den Seiten, Folien oder Zeitstempeln, die du vorgibst — niemals aus zufälligem Internetwissen — und in derselben Sprache wie deine Quelle.',
      },
      {
        tone: 'mint',
        pill: 'Kompletter Lernzyklus',
        heading: 'Karten + Quizze + Spaced Repetition an einem Ort',
        body: 'Wiederhole mit Nochmal/Schwer/Gut/Leicht, absolviere Multiple-Choice-Probeprüfungen und tippe auf Frag die KI, sobald ein Konzept eine klarere Erklärung braucht.',
      },
    ],
    steps: [
      { n: '1', title: 'Quelle hochladen oder einfügen', body: 'Wähle ein PDF, eine Präsentation, eine Word-Datei, ein Foto, eine Vorlesungsaufnahme, einen YouTube-Link oder ein Thema.' },
      { n: '2', title: 'Fokus & Kartenstil festlegen', body: 'Wähle gezielte PDF-Seiten, entscheide dich für Standard- oder Lückentextkarten und ergänze optionale Fokushinweise.' },
      { n: '3', title: 'Auf allen 5 Plattformen lernen', body: 'Wiederhole sofort mit Spaced Repetition auf iPhone, iPad, Mac, Android oder im Webbrowser.' },
    ],
    limitsSummary: {
      free: 'Dauerhaft kostenlos (keine Karte nötig): umfangreiche PDFs, Vorlesungs-Audio, tägliches KI-Quiz-Kontingent, kostenlose tägliche Wiederholungen und 5-Plattform-Sync.',
      pro: 'Mopiq Pro: Unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze & Frag die KI, längere Vorlesungsaufnahmen, KI-optimierte Planung und Duplikatbereinigung.',
    },
    faqs: [
      {
        q: 'Erstellt Mopiq Karteikarten auch auf Deutsch und in anderen Sprachen?',
        a: 'Ja. Lade Material in einer beliebigen Sprache hoch und Mopiq erstellt die Karteikarten in genau dieser Sprache. Die Web-App-Oberfläche ist zudem in 14 Sprachen lokalisiert.',
      },
      {
        q: 'Kann ich KI-erstellte Karten nachträglich bearbeiten?',
        a: 'Ja. Jede Karte lässt sich mobil und im Web vollständig mit formatiertem Text, Bildern, Audio, Lückentexten und Markierungen bearbeiten.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/powerpoint-to-flashcards', '/youtube-to-flashcards', '/audio-to-flashcards'],
    llmsSummary: 'Überblick über Mopiqs KI-Karteikarten-Generator mit 9 Lernquellen für iOS, Mac, Android und Web.',
  },
  '/pdf-to-flashcards': {
    path: '/pdf-to-flashcards',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'PDF zu Karteikarten',
    pill: '📄 Umfangreiche PDFs · Seitenauswahl',
    title: 'PDF zu Karteikarten mit KI | Mopiq',
    description:
      'Verwandle Lehrbuchkapitel, umfangreiche Vorlesungs-PDFs und Fachartikel in Spaced-Repetition-Karteikarten und KI-Quizze auf iPhone, iPad, Mac, Android und im Web.',
    h1Before: 'Verwandle jedes',
    h1Highlight: 'PDF in Karteikarten',
    h1After: 'in Sekunden',
    quickAnswer:
      'Mopiq wandelt umfangreiche PDFs in Standard- und Lückentextkarten sowie KI-Quizze um. Wähle gezielt einzelne Seitenbereiche aus einem Lehrbuch oder Skript, gib Fokushinweise mit und lerne den erstellten Stapel sofort mit adaptiver Spaced Repetition auf iPhone, iPad, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Umfangreiche PDFs',
        heading: 'Meistert ganze Lehrbuchkapitel & Vorlesungsskripte',
        body: 'Verschwende keine Zeit damit, PDFs in winzige 10-Seiten-Häppchen zu zerschneiden. Lade umfangreiche PDF-Dokumente direkt im Web oder in der App hoch.',
      },
      {
        tone: 'sky',
        pill: 'Seitenauswahl',
        heading: 'Wähle genau die Seiten, die in der Prüfung dran sind',
        body: 'Markiere vor dem Erstellen die exakten Seiten, damit dein Stapel gezielt auf prüfungsrelevante Definitionen, Diagramme und Mechanismen fokussiert bleibt.',
      },
      {
        tone: 'mint',
        pill: 'Bleibt im Kopf',
        heading: 'Landet direkt in Spaced Repetition & Quizzen',
        body: 'Jede erstellte Karte geht automatisch in deine Spaced-Repetition-Warteschlange und lässt sich mit einem Tipp als Multiple-Choice-Übungsquiz starten.',
      },
    ],
    steps: [
      { n: '1', title: 'PDF hochladen', body: 'Ziehe ein Lehrbuchkapitel, Skript oder exportiertes Folien-PDF in die App oder auf mopiq.app.' },
      { n: '2', title: 'Seiten & Fokus wählen', body: 'Bestimme die gewünschten Seiten und sage Mopiq optional, worauf der Schwerpunkt liegen soll (z. B. Medikamente, Formeln, Jahreszahlen).' },
      { n: '3', title: 'Wiederholen & sicher sitzen haben', body: 'Lerne deine Karten mit Active Recall, prüfe dich mit KI-Quizzen und synchronisiere auf allen Geräten.' },
    ],
    limitsSummary: {
      free: 'Der kostenlose Tarif enthält umfangreiche PDF-Uploads, kostenlose tägliche Wiederholungen und 5-Plattform-Sync.',
      pro: 'Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze, Frag-die-KI-Erklärungen und Duplikaterkennung frei.',
    },
    faqs: [
      {
        q: 'Wie groß darf ein PDF sein, das Mopiq in Karteikarten umwandelt?',
        a: 'Mopiq unterstützt auch sehr umfangreiche PDFs und bietet eine Seitenauswahl, damit du Kapitel für Kapitel oder Thema für Thema gezielt abarbeiten kannst.',
      },
      {
        q: 'Funktioniert PDF-zu-Karteikarten auch im Web und auf Android, nicht nur auf dem iPhone?',
        a: 'Ja. Du kannst PDFs auf iPhone, iPad, Mac, Android und auf mopiq.app in jedem Browser hochladen und in Karteikarten umwandeln.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/use-cases/medical-school'],
    llmsSummary: 'Wie Mopiq umfangreiche PDFs mit Seitenauswahl in Spaced-Repetition-Karteikarten und Quizze verwandelt.',
  },
  '/powerpoint-to-flashcards': {
    path: '/powerpoint-to-flashcards',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'Folien zu Karteikarten',
    pill: '📊 PPTX · Keynote-PDF · Vorlesungsfolien',
    title: 'PowerPoint & Folien zu Karteikarten mit KI | Mopiq',
    description:
      'Wandle PowerPoint-(.pptx)- und PDF-Vorlesungsfolien automatisch in Spaced-Repetition-Karteikarten und KI-Übungsquizze auf iPhone, iPad, Mac, Android und im Web um.',
    h1Before: 'Verwandle',
    h1Highlight: 'PowerPoint & Folien',
    h1After: 'automatisch in Karteikarten',
    quickAnswer:
      'Lade PowerPoint-(.pptx)-Präsentationen oder exportierte Vorlesungsfolien als PDF in Mopiq hoch, um in Sekunden klare Standard- und Lückentextkarten sowie KI-Quizze zu erhalten. Mopiq extrahiert die Kernkonzepte jeder Folie und plant sie mit adaptiver Spaced Repetition auf iPhone, iPad, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Natives .pptx',
        heading: 'Vorlesungsfolien direkt hochladen — ohne Copy-Paste',
        body: 'Lade die .pptx-Datei oder das Folien-PDF deiner Vorlesung direkt aus Moodle, Canvas oder Blackboard hoch und mach aus 80 Folien in unter einer Minute einen sauberen Stapel.',
      },
      {
        tone: 'sky',
        pill: 'Diagramm-bereit',
        heading: 'Mit Bildokklusion für Anatomie & Schaubilder kombinieren',
        body: 'Beschriftete Abbildungen auf den Folien? Öffne jedes Diagramm im automatischen Bildokklusions-Editor von Mopiq und frage jedes einzelne Label ab.',
      },
      {
        tone: 'mint',
        pill: 'Probeprüfungen',
        heading: 'Sofortige Quizfragen aus deinem Foliensatz',
        body: 'Wechsle von Karteikarten zu KI-Multiple-Choice-Quizzen, um zu prüfen, ob du die Folieninhalte auch in der Klausur sicher anwenden kannst.',
      },
    ],
    steps: [
      { n: '1', title: '.pptx oder Folien-PDF hochladen', body: 'Wähle eine Vorlesungspräsentation auf deinem Laptop, iPad, iPhone oder Android-Gerät.' },
      { n: '2', title: 'Fokussierte Karten generieren', body: 'Mopiq verdichtet Stichpunkte und Kernaussagen zu prägnanten Frage-Antwort- oder Lückentextkarten.' },
      { n: '3', title: 'Mit Spaced Repetition festigen', body: 'Bewerte jede Karte mit Nochmal, Schwer, Gut oder Leicht, damit knifflige Themen rechtzeitig vor der Prüfung wiederkommen.' },
    ],
    limitsSummary: {
      free: 'Der kostenlose Tarif unterstützt Folien-Uploads, ein tägliches Kartenkontingent und Sync über alle 5 Plattformen.',
      pro: 'Mopiq Pro hebt Tageslimits für Wiederholungen und KI-Quizze auf und ergänzt KI-optimierte Planung.',
    },
    faqs: [
      {
        q: 'Akzeptiert Mopiq .pptx-Dateien direkt?',
        a: 'Ja. Mopiq verarbeitet PowerPoint-(.pptx)-Dateien, Word-Dokumente (.docx) und PDF-Foliensätze direkt.',
      },
      {
        q: 'Bleiben meine erstellten Karten zwischen Laptop und Smartphone synchron?',
        a: 'Ja. Lade Folien während der Vorlesung am Mac oder im Web hoch und wiederhole den fertigen Stapel auf dem Heimweg auf iPhone oder Android.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/audio-to-flashcards', '/image-occlusion', '/ai-flashcard-maker'],
    llmsSummary: 'PowerPoint-(.pptx)- und Vorlesungsfolien in Mopiq automatisch in Spaced-Repetition-Karteikarten und Quizze umwandeln.',
  },
  '/youtube-to-flashcards': {
    path: '/youtube-to-flashcards',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'YouTube zu Karteikarten',
    pill: '🎥 Link einfügen · Jede Sprache',
    title: 'YouTube zu Karteikarten mit KI | Mopiq',
    description:
      'Füge einen YouTube-Link zu einer Vorlesung, einem Tutorial oder einer Prüfungsvorbereitung in Mopiq ein und erstelle automatisch Spaced-Repetition-Karteikarten und KI-Quizze.',
    h1Before: 'Verwandle jedes',
    h1Highlight: 'YouTube-Video',
    h1After: 'in Spaced-Repetition-Karteikarten',
    quickAnswer:
      'Füge eine beliebige YouTube-URL einer Vorlesung, eines Erklärvideos oder einer Prüfungsvorbereitung in Mopiq ein, um die wichtigsten Konzepte in Standard- und Lückentextkarten sowie KI-Quizze zu verwandeln. Lerne den erstellten Stapel mit adaptiver Spaced Repetition auf iPhone, iPad, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'rose',
        pill: '1-Klick-Import',
        heading: 'Schluss mit passivem Wiederanschauen von 45-Minuten-Videos',
        body: 'Ein gutes Erklärvideo anzuschauen fühlt sich produktiv an — bis zwei Tage später 80 % wieder weg sind. Füge den Link in Mopiq ein und mache daraus echtes Active Recall.',
      },
      {
        tone: 'sky',
        pill: 'Jedes Fach',
        heading: 'Funktioniert für Medizin, Informatik, Geschichte & Sprachen',
        body: 'Ob Biochemie-Stoffwechselweg, spanische Grammatik oder Systemdesign-Vortrag — Mopiq extrahiert prüfbare Fragen direkt in der Sprache des Videos.',
      },
      {
        tone: 'mint',
        pill: 'Frag die KI',
        heading: 'Knifflige Stellen klären, ohne das Video erneut durchzuspulen',
        body: 'Tippe auf einer beliebigen Karte auf Frag die KI für eine einfachere Analogie, eine vertiefende Erklärung oder eine Merkhilfe.',
      },
    ],
    steps: [
      { n: '1', title: 'YouTube-Link kopieren', body: 'Schnapp dir die URL eines Lernvideos, einer aufgezeichneten Vorlesung oder einer Sprachlektion.' },
      { n: '2', title: 'Karteikarten in Mopiq erstellen', body: 'Füge den Link in der App oder auf mopiq.app ein und lass Mopiq die zentralen Fragen und Antworten extrahieren.' },
      { n: '3', title: 'Mit Spaced Repetition verankern', body: 'Wiederhole fällige Karten in wenigen Minuten pro Tag, damit das Gesehene am Prüfungstag wirklich abrufbar ist.' },
    ],
    limitsSummary: {
      free: 'Im kostenlosen Tarif mit täglichem Kartenkontingent und 5-Plattform-Sync enthalten.',
      pro: 'Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze und Frag-die-KI-Erklärungen frei.',
    },
    faqs: [
      {
        q: 'Kann ich YouTube-Videos außer auf dem iPhone auch auf Android und im Web in Karten umwandeln?',
        a: 'Ja. YouTube-zu-Karteikarten funktioniert auf iPhone, iPad, Mac, Android und in der Web-App.',
      },
      {
        q: 'Kann ich den Stapel nach dem YouTube-Import bearbeiten oder erweitern?',
        a: 'Ja. Ergänze eigene Karten, Bilder oder Lückentexte oder kombiniere ihn im selben Stapel mit Karten aus deinen Vorlesungsfolien.',
      },
    ],
    relatedPaths: ['/audio-to-flashcards', '/ai-flashcard-maker', '/ai-quiz-generator', '/compare/mopiq-vs-gizmo'],
    llmsSummary: 'YouTube-Vorlesungen und Tutorials in Mopiq in Spaced-Repetition-Karteikarten und Quizze umwandeln.',
  },
  '/audio-to-flashcards': {
    path: '/audio-to-flashcards',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'Audio zu Karteikarten',
    pill: '🎧 Vorlesungs-Audio · Längere Aufnahmen mit Pro',
    title: 'Vorlesungs-Audio zu Karteikarten mit KI | Mopiq',
    description:
      'Transkribiere aufgezeichnete Vorlesungen und Sprachnotizen — inklusive längerer Vorlesungsaufnahmen mit Mopiq Pro — direkt in Spaced-Repetition-Karteikarten und KI-Quizze.',
    h1Before: 'Verwandle',
    h1Highlight: 'aufgezeichnete Vorlesungen',
    h1After: 'in Karteikarten & Quizze',
    quickAnswer:
      'Lade Vorlesungs-Audio in Mopiq hoch oder nimm es direkt auf, um komplette Vorlesungen zu transkribieren — mit erweiterten Aufnahmelimits in Mopiq Pro — und automatisch Spaced-Repetition-Karteikarten sowie KI-Quizze zu erstellen. Nahtlos synchronisiert auf iPhone, iPad, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Lange Vorlesungen',
        heading: 'Für kurze Sprachnotizen und lange Vorlesungen mit Mopiq Pro',
        body: 'Gemacht für echte Uni-Vorlesungen, klinische Fallbesprechungen und lange Seminarblöcke — nicht nur für winzige 5-Minuten-Sprachmemos.',
      },
      {
        tone: 'sky',
        pill: 'Mehr als nur Folien',
        heading: 'Erfasse die Hinweise, die nur mündlich fallen',
        body: 'Dozierende geben im Hörsaal ständig Prüfungshinweise, die auf keiner Folie stehen. Transkribiere die Vorlesung und mach aus diesen mündlichen Erklärungen direkte Lernkarten.',
      },
      {
        tone: 'mint',
        pill: 'Überall lernen',
        heading: 'Vom Hörsaal direkt in deine Spaced-Repetition-Warteschlange',
        body: 'Verlass die Vorlesung mit einem fertigen Stapel — bereit zum Wiederholen auf iPhone, iPad, Mac, Android oder im Web.',
      },
    ],
    steps: [
      { n: '1', title: 'Vorlesungs-Audio hochladen oder aufnehmen', body: 'Füge eine Vorlesungsaufnahme oder Sprachnotiz direkt in Mopiq hinzu — mit erweiterten Limits für längere Aufnahmen in Pro.' },
      { n: '2', title: 'Transkribieren & Karten erstellen', body: 'Mopiq transkribiert die gesprochene Vorlesung und erstellt klare Karteikarten zu allen prüfbaren Fakten.' },
      { n: '3', title: 'Mit SRS & Quizzen festigen', body: 'Trainiere den Stapel vor der Klausur mit Spaced Repetition und KI-Multiple-Choice-Quizzen.' },
    ],
    limitsSummary: {
      free: 'Kostenloser Tarif: Vorlesungs-Audio transkribieren, plus kostenlose tägliche Wiederholungen.',
      pro: 'Mopiq Pro: längere Vorlesungsaufnahmen transkribieren, plus unbegrenzte tägliche Wiederholungen und KI-Quizze.',
    },
    faqs: [
      {
        q: 'Wie lang darf eine Vorlesungsaufnahme für Mopiq sein?',
        a: 'Kostenlose Konten decken reguläre Vorlesungs- und Sprachaufnahmen ab. Mopiq Pro erweitert die Transkription deutlich für besonders lange Vorlesungen und Seminarblöcke.',
      },
      {
        q: 'Funktioniert Audio-zu-Karteikarten auch auf Deutsch und anderen Sprachen?',
        a: 'Ja. Mopiq transkribiert und erstellt Karteikarten in der Sprache, die in deiner Aufnahme gesprochen wird.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/youtube-to-flashcards', '/pdf-to-flashcards', '/pricing'],
    llmsSummary: 'Vorlesungs-Audio (inklusive längerer Aufnahmen mit Mopiq Pro) direkt in Karteikarten und Quizze transkribieren.',
  },
  '/notes-to-flashcards': {
    path: '/notes-to-flashcards',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'Notizen & Fotos zu Karten',
    pill: '📸 Notizen · Word · Fotos (OCR) · Tabellen',
    title: 'Notizen, Word-Dateien & Lehrbuchfotos zu Karteikarten | Mopiq',
    description:
      'Verwandle eingefügte Notizen, Word-(.docx)-Dateien, Fotos von Lehrbüchern oder Handschrift (OCR) und CSV-Tabellen mit Mopiq in Spaced-Repetition-Karteikarten.',
    h1Before: 'Verwandle',
    h1Highlight: 'Notizen, Word-Dateien & Fotos',
    h1After: 'in Sekunden in Karteikarten',
    quickAnswer:
      'Mopiq verwandelt eingefügten Text, Word-(.docx)-Dokumente, Fotos von Lehrbuchseiten oder handgeschriebenen Notizen (per OCR) sowie Tabellen/CSV-Dateien in Spaced-Repetition-Karteikarten und KI-Quizze — synchronisiert auf iPhone, iPad, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Foto-OCR',
        heading: 'Lehrbuchseite oder Heft einfach abfotografieren',
        body: 'Fotografiere eine gedruckte Buchseite oder deine handschriftlichen Mitschriften — Mopiq erkennt den Text per OCR und erstellt daraus automatisch saubere Karteikarten.',
      },
      {
        tone: 'sky',
        pill: 'Word & Notion',
        heading: '.docx-Zusammenfassungen oder kopierte Notizen importieren',
        body: 'Schreib weiter in Word, Google Docs oder Notion — füge deine Zusammenfassung ein oder lade die .docx-Datei hoch, um sie in Active Recall zu verwandeln.',
      },
      {
        tone: 'mint',
        pill: 'Tabellen',
        heading: 'Vokabellisten & Quizlet-Exporte per CSV/TSV massenhaft importieren',
        body: 'Füge tab- oder kommagetrennte Listen aus Excel, Google Sheets oder Quizlet-Exporten ein und erstelle hunderte Karten auf einen Schlag.',
      },
    ],
    steps: [
      { n: '1', title: 'Eingabe wählen', body: 'Lade eine Word-Datei hoch, mach ein Foto, füge Lernnotizen ein oder nutze eine CSV-Datei/Tabelle.' },
      { n: '2', title: 'Karten generieren oder importieren', body: 'Mopiq erstellt sofort lernbereite Standard-, Lückentext- oder umgekehrte Karten.' },
      { n: '3', title: 'Auf jedem Gerät wiederholen', body: 'Alles wird automatisch zwischen iPhone, iPad, Mac, Android und Web synchronisiert.' },
    ],
    limitsSummary: {
      free: 'Im kostenlosen Tarif mit täglichem Kartenkontingent und 5-Plattform-Sync enthalten.',
      pro: 'Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze und Duplikaterkennung frei.',
    },
    faqs: [
      {
        q: 'Kann Mopiq Fotos von handschriftlichen Notizen oder Lehrbuchseiten in Karteikarten umwandeln?',
        a: 'Ja. Mopiq liest per OCR den Text aus Fotos von Lehrbuchseiten und Notizen aus und erstellt direkt passende Karteikarten daraus.',
      },
      {
        q: 'Kann ich eine Tabelle aus Excel, Google Sheets oder Quizlet importieren?',
        a: 'Ja. Füge tab- oder kommagetrennte Zeilen ein (oder lade eine CSV-Tabelle hoch), um sofort hunderte Karteikarten anzulegen.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/ai-flashcard-maker', '/anki-import', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Eingefügte Notizen, Word-(.docx)-Dateien, Lehrbuch-/Notizfotos (OCR) und CSV-Tabellen in Mopiq in Karteikarten umwandeln.',
  },
  '/ai-quiz-generator': {
    path: '/ai-quiz-generator',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'KI-Quiz-Generator',
    pill: '📝 Probeprüfungen · Sofortige Erklärungen',
    title: 'KI-Quiz-Generator & Probeprüfungen aus deinen Notizen | Mopiq',
    description:
      'Verwandle deine Karteikarten, PDFs, Folien und Notizen in realistische Multiple-Choice-Quizze und Probeprüfungen mit sofortigen Erklärungen auf iPhone, iPad, Mac, Android und im Web.',
    h1Before: 'Mach aus deinen Stapeln',
    h1Highlight: 'KI-Übungsquizze',
    h1After: '& Probeprüfungen',
    quickAnswer:
      'Mopiqs KI-Quiz-Generator erstellt Multiple-Choice-Quizze und Probeprüfungen direkt aus deinen eigenen Stapeln, PDFs, Folien und Notizen. Jede Frage enthält eine Erklärung, warum die richtige Antwort stimmt — so trainierst du Prüfungsformat und aktiven Abruf auf allen 5 Plattformen.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Prüfungsnah',
        heading: 'Multiple-Choice-Fragen schon vor der Klausur üben',
        body: 'Karteikarten stärken den freien Abruf; Quizze trainieren dich darauf, falsche Ablenkungsantworten zu durchschauen und Wissen unter Prüfungsbedingungen anzuwenden.',
      },
      {
        tone: 'mint',
        pill: 'Direktes Feedback',
        heading: 'Klare Erklärungen nach jeder Antwort',
        body: 'Verstehe genau, warum die richtige Option stimmt — und stelle mit Frag die KI Rückfragen, wann immer noch etwas unklar bleibt.',
      },
      {
        tone: 'sky',
        pill: 'Quellentreu',
        heading: 'Ausschließlich aus deinen eigenen Stapeln & Dateien',
        body: 'Jede Quizfrage basiert auf dem genauen Stoff in deinem Mopiq-Stapel, damit du keine Zeit mit irrelevanten Fragen verschwendest.',
      },
    ],
    steps: [
      { n: '1', title: 'Stapel öffnen (oder PDF/Folien hochladen)', body: 'Starte mit einem vorhandenen Karteikarten-Stapel, einem importierten Anki-Stapel oder einem frisch hochgeladenen Kapitel.' },
      { n: '2', title: 'Quiz-Modus starten', body: 'Wähle die gewünschte Fragenanzahl und teste dich mit KI-generierten Multiple-Choice-Optionen.' },
      { n: '3', title: 'Fehler & Erklärungen auswerten', body: 'Sieh dir deine Auswertung an und geh schwache Karten gezielt in der nächsten Spaced-Repetition-Runde an.' },
    ],
    limitsSummary: {
      free: 'Der kostenlose Tarif enthält ein tägliches KI-Quiz-Kontingent auf allen 5 Plattformen.',
      pro: 'Mopiq Pro schaltet unbegrenzte KI-Quizfragen, Probeprüfungen und unbegrenzte Frag-die-KI-Erklärungen frei.',
    },
    faqs: [
      {
        q: 'Kann ich Quizze direkt aus einem PDF oder Vorlesungsfolien erstellen?',
        a: 'Ja. Lade ein umfangreiches PDF, eine PowerPoint-Datei, ein Word-Dokument oder eine Audioaufnahme hoch, erstelle den Stapel und starte sofort den KI-Quiz-Modus.',
      },
      {
        q: 'Gibt es KI-Quizze auf iPhone, Android und im Web?',
        a: 'Ja. Der Quiz-Modus ist auf iPhone, iPad, Mac, Android und auf mopiq.app synchron verfügbar.',
      },
    ],
    relatedPaths: ['/ai-flashcard-maker', '/pdf-to-flashcards', '/spaced-repetition', '/pricing'],
    llmsSummary: 'Mopiqs KI-Quiz-Generator erstellt Multiple-Choice-Übungstests mit Erklärungen direkt aus deinen Stapeln und Dateien.',
  },
  '/image-occlusion': {
    path: '/image-occlusion',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'Bildokklusion',
    pill: '🫁 Automatische 1-Tipp-Erkennung · Anatomie & Karten',
    title: 'Bildokklusion-Karteikarten (Automatische Masken) | Mopiq',
    description:
      'Erstelle Bildokklusionskarten (Image Occlusion) mit einem Tipp dank automatischer Beschriftungserkennung — plus Import von Anki-Bildokklusionsstapeln für Anatomie, Diagramme und Karten.',
    h1Before: '1-Tipp-',
    h1Highlight: 'Bildokklusion',
    h1After: 'für Anatomie, Diagramme & Landkarten',
    quickAnswer:
      'Mopiq erstellt Bildokklusionskarten (Image Occlusion) automatisch, indem Textbeschriftungen auf Diagrammen, Anatomie-Tafeln, biochemischen Stoffwechselwegen und Landkarten erkannt werden — so verdeckst und lernst du jedes Label in Sekunden statt dutzende Rechtecke von Hand zu zeichnen. Importiert zudem bestehende Anki-Bildokklusionsstapel (.apkg) auf iOS, Mac, Android und im Web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Auto-Erkennung',
        heading: 'Automatisches Abdecken — kein mühsames Kästchenzeichnen',
        body: 'Lade eine beschriftete Herz-Abbildung, einen Gehirnschnitt oder eine Landkarte hoch und Mopiq erkennt jedes Textlabel automatisch. Masken lassen sich jederzeit anpassen, zusammenführen oder ergänzen.',
      },
      {
        tone: 'sky',
        pill: 'Anki-kompatibel',
        heading: 'Importiert Anki-Bildokklusionsstapel sauber',
        body: 'Du bringst Anatomie- oder Medizin-.apkg-Stapel aus Anki mit? Mopiq übernimmt deine Okklusionsmasken und lässt dich mobil und im Web nahtlos weiterlernen.',
      },
      {
        tone: 'mint',
        pill: 'Eins oder alle verdecken',
        heading: 'Ein Ziel-Label abfragen, während der Rest verdeckt bleibt',
        body: 'Decke beim Umdrehen das gesuchte Label auf — oder blende alle Masken gleichzeitig ein, um das gesamte Diagramm im Zusammenhang zu wiederholen.',
      },
    ],
    steps: [
      { n: '1', title: 'Diagramm oder Foto hinzufügen', body: 'Lade eine Anatomie-Tafel, eine Lehrbuchabbildung, einen Folien-Screenshot oder eine Landkarte hoch.' },
      { n: '2', title: 'Labels mit einem Tipp automatisch maskieren', body: 'Mopiq erkennt Beschriftungsfelder automatisch; bei Bedarf kannst du Rechtecke nachjustieren oder ergänzen.' },
      { n: '3', title: 'Jede Struktur mit SRS meistern', body: 'Jedes verdeckte Label wird zu einer Spaced-Repetition-Karte, synchronisiert auf allen 5 Plattformen.' },
    ],
    limitsSummary: {
      free: 'Erstellung von Bildokklusionskarten, .apkg-Import und Lernen sind im kostenlosen Tarif mit täglichem Kartenkontingent enthalten.',
      pro: 'Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen und große Anatomie-.apkg-Importe frei.',
    },
    faqs: [
      {
        q: 'Erkennt Mopiq Beschriftungen auf Anatomie-Diagrammen automatisch?',
        a: 'Ja. Mopiq erkennt Textlabels auf Diagrammen automatisch und legt Okklusionsmasken darüber — jede Box lässt sich manuell bearbeiten, hinzufügen oder entfernen.',
      },
      {
        q: 'Funktionieren Anki-Bildokklusionskarten nach dem Import einer .apkg-Datei?',
        a: 'Ja. Mopiq übernimmt Anki-Bildokklusionskarten beim Import regulärer und großer .apkg-Stapel.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/medical-school', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Mopiqs automatisch erkannte 1-Tipp-Bildokklusion (Image Occlusion) für Anatomie, Diagramme und Anki-.apkg-Stapel.',
  },
  '/spaced-repetition': {
    path: '/spaced-repetition',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'Spaced Repetition',
    pill: '🧠 Active Recall · Adaptive Intervalle',
    title: 'Spaced-Repetition-Karteikarten, die sich deinem Gedächtnis anpassen | Mopiq',
    description:
      'Erfahre, wie Mopiqs adaptive Spaced Repetition (Nochmal, Schwer, Gut, Leicht) Karteikarten kurz vor dem Vergessen einplant — auf iPhone, iPad, Mac, Android und im Web.',
    h1Before: 'Mehr behalten in weniger Zeit mit',
    h1Highlight: 'Spaced Repetition',
    h1After: '',
    quickAnswer:
      'Mopiq kombiniert Active Recall mit adaptiver Spaced Repetition (Bewertungen Nochmal, Schwer, Gut, Leicht), um jede Karteikarte genau dann zu zeigen, bevor du sie vergisst. Schwierige Karten kehren schnell zurück, während sicher gewusste Karten auf Tage, Wochen und Monate gestreckt werden — mit KI-optimierter Planung bei Mopiq Pro und Cloud-Sync auf allen 5 Plattformen.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Anki-kompatibel',
        heading: 'Bewährte 4-Tasten-Bewertung: Nochmal, Schwer, Gut, Leicht',
        body: 'Rufe die Antwort aus dem Gedächtnis ab, dreh die Karte um und bewerte, wie leicht sie dir fiel. Mopiq berechnet jedes Wiederholungsintervall automatisch.',
      },
      {
        tone: 'lilac',
        pill: 'Smarte Planung',
        heading: 'Keine manuelle Lernplanung — einfach fällige Karten öffnen',
        body: 'Öffne einen Stapel und Mopiq zeigt genau die heute fälligen Karten — plus benutzerdefinierte gefilterte Lernsitzungen fürs gezielte Wiederholen direkt vor der Klausur.',
      },
      {
        tone: 'mint',
        pill: 'Dranbleiben',
        heading: 'Integrierter Lerntimer, Tagesziele & Streak-Freezes',
        body: 'Bleib ohne Stress am Ball mit täglichen Lernzielen, Verlaufsstatistiken und automatischen Streak-Freezes (1 Slot kostenlos, 2 Slots mit Pro).',
      },
    ],
    steps: [
      { n: '1', title: 'Vor dem Umdrehen abrufen', body: 'Eine Antwort aktiv aus dem Gedächtnis zu holen stärkt das Erinnern weit stärker als markierte Notizen erneut zu lesen.' },
      { n: '2', title: 'Bewerten, wie sicher du warst', body: 'Tippe auf Nochmal, Schwer, Gut oder Leicht — die Abstände wachsen automatisch, je fester das Wissen sitzt.' },
      { n: '3', title: 'Täglich fällige Karten durchgehen', body: 'Kurze tägliche Einheiten halten tausende Fakten über ganze Semester und Staatsexamina hinweg abrufbereit.' },
    ],
    limitsSummary: {
      free: 'Kostenloser Tarif: kostenlose tägliche Spaced-Repetition-Wiederholungen + 1 Streak-Freeze-Slot auf allen 5 Plattformen.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Kartenwiederholungen, KI-optimierte Wiederholungsplanung und 2 Streak-Freeze-Slots.',
    },
    faqs: [
      {
        q: 'Wie vergleicht sich Mopiqs Spaced Repetition mit Anki?',
        a: 'Mopiq nutzt denselben vertrauten 4-Tasten-Ablauf für Active Recall (Nochmal, Schwer, Gut, Leicht) mit Anki-kompatiblen Ease-Faktor-Intervallen und KI-optimierter Planung mit Pro — ohne komplizierte Stapeloptionen konfigurieren zu müssen.',
      },
      {
        q: 'Kann ich vor einer Prüfung alle Karten wiederholen, auch wenn sie noch nicht fällig sind?',
        a: 'Ja. Mopiq bietet benutzerdefinierte/gefilterte Lernsitzungen und den KI-Quiz-Modus, damit du vorab üben oder dich vor der Klausur gezielt auf markierte und schwierige Karten konzentrieren kannst.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/ai-quiz-generator', '/pricing'],
    llmsSummary: 'Wie Mopiqs adaptive Spaced Repetition (Nochmal/Schwer/Gut/Leicht) und gefilterte Lernmodi auf 5 Plattformen funktionieren.',
  },
  '/anki-import': {
    path: '/anki-import',
    kind: 'feature',
    categoryLabel: 'KI-Lerntools',
    breadcrumbName: 'Anki-(.apkg)-Import',
    pill: '📦 Große .apkg-Stapel · Bilder, Lückentext & Okklusion',
    title: 'Anki-Stapel (.apkg) in Mopiq importieren — iPhone, Android & Web',
    description:
      'Importiere große Anki-.apkg-Dateien — inklusive Bildern, Audio, Lückentexten, Bildokklusion und Mehrfach-Stapel-Paketen — in Mopiq auf iOS, Android und im Web.',
    h1Before: 'Importiere deine',
    h1Highlight: 'Anki-Stapel (.apkg)',
    h1After: 'mit Bildern, Lückentext & Okklusion',
    quickAnswer:
      'Mopiq importiert reguläre und große Anki-.apkg-Dateien direkt auf iPhone, iPad, Mac, Android und auf mopiq.app. Bilder, Audio, Lückentexte, Bildokklusionsmasken und Mehrfach-Stapel-Pakete werden sauber übernommen — und synchronisieren sofort über alle fünf Plattformen ohne Desktop-Add-ons.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Große Stapel',
        heading: 'Schafft große Medizin- & Sprach-.apkg-Dateien',
        body: 'Importiere medienreiche Stapel und Pakete mit mehreren Unterstapeln ohne kaputte Bilder oder verlorene Formatierung. Mehrfach-Stapel-.apkg-Importe bleiben sauber gegliedert.',
      },
      {
        tone: 'lilac',
        pill: 'Volle Treue',
        heading: 'Übernimmt Lückentexte, Bilder, Audio & Bildokklusion',
        body: 'Deine Lückentextkarten, eingebetteten Audioclips, HTML-Tabellen und Bildokklusionsmasken werden nativ in Mopiqs klarer Kartenansicht dargestellt.',
      },
      {
        tone: 'mint',
        pill: 'Sofort-Upgrades',
        heading: 'KI-Quizze, Frag die KI & Duplikatbereinigung für Anki-Stapel',
        body: 'Einmal importiert, kannst du aus jedem Anki-Stapel Multiple-Choice-Quizze starten, dir schwere Karten von der KI erklären lassen und mit Mopiq Pro exakte oder umformulierte Duplikate bereinigen.',
      },
    ],
    steps: [
      { n: '1', title: 'Als .apkg aus Anki exportieren', body: 'Klicke in Anki auf Datei → Exportieren und wähle Anki-Stapelpaket (.apkg) inklusive Medien.' },
      { n: '2', title: 'In Mopiq hochladen (App oder Web)', body: 'Tippe auf iPhone, iPad, Mac, Android oder mopiq.app auf Anki-Stapel importieren und wähle deine .apkg-Datei.' },
      { n: '3', title: 'Überall automatisch weiterlernen', body: 'Deine importierten Karten synchronisieren sofort über alle 5 Plattformen — ganz ohne manuellen Sync-Button.' },
    ],
    limitsSummary: {
      free: 'Der kostenlose Tarif unterstützt .apkg-Importe (im Rahmen der Free-Stapel-/Dateilimits) und ein tägliches Kartenkontingent.',
      pro: 'Mopiq Pro schaltet große .apkg-Importe, unbegrenzte tägliche Wiederholungen und KI-Duplikatbereinigung frei.',
    },
    faqs: [
      {
        q: 'Bleiben Bilder, Audio und Lückentextkarten beim .apkg-Import in Mopiq erhalten?',
        a: 'Ja. Mopiq übernimmt eingebettete Bilder, Audio, Lückentexte und Bildokklusionsmasken beim Import von .apkg-Stapeln.',
      },
      {
        q: 'Was passiert, wenn meine .apkg-Datei mehrere Hauptstapel enthält?',
        a: 'Mopiq entpackt Mehrfach-Stapel-.apkg-Dateien sauber, sodass du jeden Stapel einzeln öffnen und durchsuchen kannst.',
      },
      {
        q: 'Kann ich eine .apkg-Datei auf dem iPhone importieren, ohne 24,99 $ für AnkiMobile zu zahlen?',
        a: 'Ja. Mopiq lässt sich kostenlos auf dem iPhone laden und erlaubt dir das Importieren und Lernen von .apkg-Stapeln auf iPhone, iPad, Mac, Android und im Web.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/use-cases/medical-school'],
    llmsSummary: 'Schritt-für-Schritt-Anleitung zum Import großer Anki-(.apkg)-Stapel mit Bildern, Lückentext und Bildokklusion in Mopiq.',
  },
  '/use-cases/medical-school': {
    path: '/use-cases/medical-school',
    kind: 'feature',
    categoryLabel: 'Anwendungsfälle',
    breadcrumbName: 'Medizinstudium & Examen',
    pill: '🩺 Medizin · Physikum · Staatsexamen · USMLE',
    title: 'KI-Karteikarten für Medizinstudium, Examen & USMLE | Mopiq',
    description:
      'Schneller Medizin lernen mit Mopiq: umfangreiche Skripte und lange Vorlesungsaufnahmen in Karteikarten verwandeln, Anki-.apkg-Stapel importieren, Anatomie-Diagramme verdecken und auf 5 Plattformen synchronisieren.',
    h1Before: 'Gemacht für',
    h1Highlight: 'Medizinstudium,',
    h1After: 'Examen, USMLE & MCAT',
    quickAnswer:
      'Medizinstudierende nutzen Mopiq, um umfangreiche Vorlesungs-PDFs, PowerPoint-Foliensätze und aufgezeichnete Vorlesungen (inklusive längerer Aufnahmen mit Pro) in Spaced-Repetition-Karteikarten, automatisch erkannte 1-Tipp-Anatomie-Bildokklusion und prüfungsnahe Multiple-Choice-Quizze zu verwandeln — während bestehende Anki-.apkg-Stapel nahtlos auf iPhone, iPad, Mac, Android und im Web mitlaufen.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Anatomie & Pathologie',
        heading: 'Automatisch erkannte 1-Tipp-Bildokklusion',
        body: 'Verdecke Gefäße, Nerven, Histologie-Präparate und Stoffwechselwege automatisch statt stundenlang manuelle Rechtecke zu ziehen.',
      },
      {
        tone: 'sky',
        pill: 'Anki-kompatibel',
        heading: 'Stapel aus höheren Semestern per .apkg mitnehmen',
        body: 'Importiere große .apkg-Stapel inklusive Lückentexten, Bildern und Bildokklusion — und entferne doppelte Karten mit Mopiq Pro.',
      },
      {
        tone: 'lilac',
        pill: 'Examensnahes Üben',
        heading: 'KI-Quizze + Frag-die-KI-Erklärungen zu Mechanismen',
        body: 'Trainiere Pharmakologie und Pathologie mit KI-Multiple-Choice-Quizzen und lass dir von Mopiq auf jeder Karte knifflige Wirkmechanismen erklären oder zwei Wirkstoffe vergleichen.',
      },
    ],
    steps: [
      { n: '1', title: 'Vorlesungen oder .apkg-Stapel hochladen', body: 'Importiere deine Vorlesungs-PDFs, PowerPoint-Folien, Mitschnitte oder geteilte Anki-Pakete.' },
      { n: '2', title: 'Jeden Morgen fällige Karten wiederholen', body: 'Halte Pharmakologie, Mikrobiologie und Anatomie mit schneller Spaced Repetition auf Handy und Desktop frisch.' },
      { n: '3', title: 'Prüfungstag mit KI-Quizzen simulieren', body: 'Starte Multiple-Choice-Quizze zu schwachen Themenblöcken und kläre Fehler direkt mit Frag die KI.' },
    ],
    limitsSummary: {
      free: 'Kostenloser Tarif: tägliches Kartenkontingent, umfangreiche PDFs, Vorlesungs-Audio, Bildokklusion und 5-Plattform-Sync.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Wiederholungen für intensive Klausurphasen, unbegrenzte KI-Quizze, längere Vorlesungsaufnahmen, große .apkg-Importe und Duplikatbereinigung.',
    },
    faqs: [
      {
        q: 'Kann ich große Medizin-Anki-Stapel in Mopiq importieren?',
        a: 'Ja. Mopiq importiert große .apkg-Pakete und übernimmt Lückentextkarten, Bilder, Audio und Bildokklusionsmasken.',
      },
      {
        q: 'Hilft Mopiq bei Anatomie-Abbildungen und Stoffwechselwegen?',
        a: 'Ja. Mopiqs Bildokklusion erkennt Textlabels auf Anatomie-Tafeln und Diagrammen automatisch, sodass du aus jeder Abbildung in Sekunden Lernkarten machst.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/nursing', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Wie Medizinstudierende Mopiq für PDF-/Folien-Karten, .apkg-Import, Bildokklusion und Examensquizze nutzen.',
  },
  '/use-cases/nursing': {
    path: '/use-cases/nursing',
    kind: 'feature',
    categoryLabel: 'Anwendungsfälle',
    breadcrumbName: 'Pflegestudium & Ausbildung',
    pill: '🏥 Pflege · Pflegeexamen · NCLEX',
    title: 'KI-Karteikarten für Pflegeausbildung, Pflegestudium & NCLEX | Mopiq',
    description:
      'Verwandle Pflege-Folien, Pharmakologie-PDFs und klinische Lernunterlagen mit Mopiq in Spaced-Repetition-Karteikarten und prüfungsnahe Multiple-Choice-Quizze.',
    h1Before: 'Meistere',
    h1Highlight: 'Pflegestudium & Examen',
    h1After: 'ohne Ausbrennen',
    quickAnswer:
      'Pflegestudierende und Auszubildende nutzen Mopiq, um Pharmakologie-PDFs, Vorlesungs-PowerPoints und Mitschnitte in Active-Recall-Karteikarten und Multiple-Choice-Quizze im Examens- und NCLEX-Stil zu verwandeln — inklusive Frag-die-KI-Begründungen und synchronisiertem Lernen zwischen Schichten.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Pharmakologie',
        heading: 'Wirkstoffgruppen, Nebenwirkungen & Laborwerte sicher parat',
        body: 'Spaced Repetition hält kritische Referenzbereiche, Antidote und Pflegeinterventionen über jedes Semester bis zum Examen abrufbereit.',
      },
      {
        tone: 'sky',
        pill: 'Examens-Praxis',
        heading: 'Multiple-Choice-Quizze mit klaren Begründungen',
        body: 'Trainiere klinisches Denken mit KI-Quizzen, die direkt aus deinen Kursfolien und Lehrbuchkapiteln erstellt werden.',
      },
      {
        tone: 'lilac',
        pill: 'Zwischen Schichten',
        heading: '5-Minuten-Einheiten auf iPhone oder Android',
        body: 'Nutze kurze Pausen im Praxisalltag für gezielte Wiederholungen — alles bleibt mit iPad, Mac und Laptop synchron.',
      },
    ],
    steps: [
      { n: '1', title: 'Pflege-Folien oder Lehrbuch-PDFs hochladen', body: 'Lade umfangreiche PDFs oder PowerPoint-Folien zu Innerer Medizin, Pharmakologie oder Pädiatrie in Mopiq hoch.' },
      { n: '2', title: 'Quizzen & Begründungen verstehen', body: 'Nutze den KI-Quiz-Modus und Frag die KI, um das „Warum“ hinter jeder Pflegemaßnahme zu durchdringen.' },
      { n: '3', title: 'Lernserie ohne Druck halten', body: 'Automatische Streak-Freezes schützen deinen Lernrhythmus in stressigen Praxiswochen.' },
    ],
    limitsSummary: {
      free: 'Dauerhaft kostenlos: tägliches Kartenkontingent, umfangreiche PDFs, Vorlesungs-Audio, 1 Streak-Freeze-Slot und 5-Plattform-Sync.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze, längere Vorlesungsaufnahmen und 2 Streak-Freeze-Slots.',
    },
    faqs: [
      {
        q: 'Kann Mopiq Pflege-PowerPoints und Lehrbuchkapitel in Examens-Quizze umwandeln?',
        a: 'Ja. Lade deine .pptx-Datei oder dein PDF-Kapitel hoch, um Karteikarten zu erstellen, und starte dann den KI-Quiz-Modus für Multiple-Choice-Fragen mit Erklärungen.',
      },
      {
        q: 'Läuft Mopiq sowohl auf iPhone als auch auf Android?',
        a: 'Ja — und zusätzlich auf iPad, Mac und im Webbrowser mit einem synchronisierten Konto.',
      },
    ],
    relatedPaths: ['/use-cases/medical-school', '/use-cases/anatomy', '/ai-quiz-generator', '/powerpoint-to-flashcards'],
    llmsSummary: 'Wie Pflegestudierende und NCLEX-Kandidaten Mopiq für Pharmakologie, Folien, KI-Quizze und Spaced Repetition nutzen.',
  },
  '/use-cases/anatomy': {
    path: '/use-cases/anatomy',
    kind: 'feature',
    categoryLabel: 'Anwendungsfälle',
    breadcrumbName: 'Anatomie & Diagramme',
    pill: '🫁 Auto-Bildokklusion · Visuelles Gedächtnis',
    title: 'Anatomie-Karteikarten & automatische Bildokklusion | Mopiq',
    description:
      'Verwandle beschriftete Anatomie-Tafeln, Radiologie-Aufnahmen und Labor-Diagramme mit einem Tipp in automatisch maskierte Bildokklusionskarten auf iPhone, iPad, Mac, Android und im Web.',
    h1Before: 'Präg dir',
    h1Highlight: 'Anatomie & Diagramme',
    h1After: 'in der halben Zeit ein',
    quickAnswer:
      'Mopiq macht das Anatomielernen mit automatisch erkannter 1-Tipp-Bildokklusion schnell: Lade eine beliebige beschriftete Atlas-Tafel, Muskel-/Nerven-Übersicht oder Laborabbildung hoch und Mopiq verdeckt jedes Label automatisch. Wiederhole jede Struktur mit Spaced Repetition oder importiere vorhandene Anki-Anatomiestapel (.apkg) auf allen 5 Plattformen.',
    highlights: [
      {
        tone: 'peach',
        pill: '1-Tipp-Masken',
        heading: '20+ Beschriftungen in Sekunden automatisch verdeckt',
        body: 'Schluss mit stundenlangem Zeichnen winziger Kästchen, bevor das eigentliche Lernen überhaupt beginnt. Labels automatisch erkennen lassen, bei Bedarf feinjustieren und direkt losüben.',
      },
      {
        tone: 'sky',
        pill: 'Ursprung & Funktion',
        heading: 'Visuelle Okklusion mit Lückentext- & Frage-Karten kombinieren',
        body: 'Kombiniere maskierte Abbildungen im selben Stapel mit Karten zu Muskelursprung, Ansatz, Innervation und Blutversorgung.',
      },
      {
        tone: 'mint',
        pill: 'Anki-Anatomie',
        heading: 'Vollständiger .apkg-Bildokklusions-Import',
        body: 'Du hast bereits große Anatomie-.apkg-Stapel von Kommilitonen? Importiere sie sauber inklusive aller Masken.',
      },
    ],
    steps: [
      { n: '1', title: 'Anatomie-Abbildung fotografieren oder hochladen', body: 'Nutze ein Foto aus dem Anatomie-Atlas, einen Vorlesungs-Screenshot oder eine Skript-Grafik.' },
      { n: '2', title: 'Labels automatisch erkennen', body: 'Mopiq findet und verdeckt jedes Label automatisch — tippe zum Nachbearbeiten oder Gruppieren.' },
      { n: '3', title: 'Gezielt fürs Testat wiederholen', body: 'Nutze täglich Spaced Repetition und am Abend vor dem Präpkurs-Testat den gefilterten Lernmodus.' },
    ],
    limitsSummary: {
      free: 'Bildokklusion und kostenlose tägliche Wiederholungen sind auf allen 5 Plattformen enthalten.',
      pro: 'Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen vor Testaten und große .apkg-Importe frei.',
    },
    faqs: [
      {
        q: 'Kann ich Bildokklusionskarten direkt aus Fotos meines Anatomie-Atlas erstellen?',
        a: 'Ja. Fotografiere die Seite direkt in der App oder lade ein Bild im Web hoch und lass Mopiq die Beschriftungen automatisch maskieren.',
      },
      {
        q: 'Kann ich beim Lernen einer Karte alle Labels gleichzeitig einblenden?',
        a: 'Ja. Dreh die Karte um, um die gesuchte Struktur zu prüfen, und blende alle Masken ein, wann immer du die benachbarten Strukturen mitwiederholen möchtest.',
      },
    ],
    relatedPaths: ['/image-occlusion', '/use-cases/medical-school', '/use-cases/nursing', '/anki-import'],
    llmsSummary: 'Anatomie-Karteikarten mit Mopiqs automatisch erkannter 1-Tipp-Bildokklusion und Anki-.apkg-Import.',
  },
  '/use-cases/language-learning': {
    path: '/use-cases/language-learning',
    kind: 'feature',
    categoryLabel: 'Anwendungsfälle',
    breadcrumbName: 'Sprachen lernen',
    pill: '🗣️ Jede Sprache · Umgekehrte Karten · TTS-Audio',
    title: 'Spaced-Repetition-Karteikarten zum Sprachenlernen | Mopiq',
    description:
      'Baue dauerhaften Wortschatz in Japanisch, Spanisch, Französisch, Englisch, Mandarin, Koreanisch und mehr auf — mit umgekehrten Karten, Audio-Aussprache, Lückentext-Sätzen und Spaced Repetition.',
    h1Before: 'Echte Sprachsicherheit mit',
    h1Highlight: 'Sprach-Karteikarten,',
    h1After: 'die wirklich sitzen',
    quickAnswer:
      'Sprachlernende nutzen Mopiq, um Vokabeln, Kanji, Redewendungen und Grammatik mit umgekehrten Karten (beide Richtungen), Lückentext-Beispielsätzen, Karten-Audio & Sprachausgabe (TTS), YouTube-/Tabellen-Importen und adaptiver Spaced Repetition auf iPhone, iPad, Mac, Android und im Web nachhaltig zu verinnerlichen.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Beide Richtungen',
        heading: 'Umgekehrte Karten & Lückentext-Beispielsätze',
        body: 'Übe sowohl das Verstehen in der Zielsprache ALS AUCH den aktiven Abruf aus deiner Muttersprache — oder blende Zielwörter direkt in echten Beispielsätzen aus.',
      },
      {
        tone: 'lilac',
        pill: 'Hören & sprechen',
        heading: 'Integriertes Audio & Text-to-Speech-Aussprache',
        body: 'Füge Audio hinzu oder spiele die Sprachausgabe deiner Karten ab, um dein Hörverständnis direkt zusammen mit Lesen und Schreiben zu trainieren.',
      },
      {
        tone: 'mint',
        pill: 'Jede Schrift',
        heading: 'Funktioniert in jeder Sprache + 14 Web-Oberflächensprachen',
        body: 'Unterstützt Japanisch, Koreanisch, Mandarin, Arabisch, Hebräisch, Kyrillisch und alle lateinischen Schriften — inklusive Import von Anki-Sprachstapeln (.apkg) oder Vokabeltabellen in Sekunden.',
      },
    ],
    steps: [
      { n: '1', title: 'Vokabeln importieren oder aus Inhalten erstellen', body: 'Füge eine Vokabelliste ein, importiere einen Anki-Sprachstapel (.apkg) oder nutze ein YouTube-Video bzw. einen Artikel als PDF.' },
      { n: '2', title: 'In beide Richtungen mit Audio üben', body: 'Nutze umgekehrte Karten, Lückentext-Sätze und Audio-Wiedergabe, um Aussprache und aktiven Wortschatz zu festigen.' },
      { n: '3', title: 'Frag die KI nach Beispielsätzen & Nuancen', body: 'Unsicher bei einer Redewendung oder Grammatikregel? Tippe auf Frag die KI für wörtliche Übersetzungen, Gebrauchsnuancen und weitere Beispiele.' },
    ],
    limitsSummary: {
      free: 'Dauerhaft kostenlos: tägliches Kartenkontingent, umgekehrte & Lückentextkarten, Tabellen- & .apkg-Import sowie 5-Plattform-Sync.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze & Frag-die-KI-Nuancenerklärungen sowie 2 Streak-Freezes.',
    },
    faqs: [
      {
        q: 'Kann Mopiq japanische, spanische oder französische Anki-Stapel importieren?',
        a: 'Ja. Importiere reguläre und große Sprach-.apkg-Stapel — inklusive Audioclips, Bildern und Lückentextkarten.',
      },
      {
        q: 'Unterstützt Mopiq Sprachausgabe (Text-to-Speech) für Sprachkarten?',
        a: 'Ja. Mopiq unterstützt Karten-Audio und Text-to-Speech-Wiedergabe, damit du beim Wiederholen direkt die Aussprache hörst.',
      },
    ],
    relatedPaths: ['/anki-import', '/spaced-repetition', '/youtube-to-flashcards', '/compare/mopiq-vs-quizlet'],
    llmsSummary: 'Sprachlern-Karteikarten in Mopiq mit umgekehrten Karten, Lückentext-Sätzen, Audio/TTS und Anki-.apkg-Import.',
  },
  '/use-cases/law': {
    path: '/use-cases/law',
    kind: 'feature',
    categoryLabel: 'Anwendungsfälle',
    breadcrumbName: 'Jura & Staatsexamen',
    pill: '⚖️ Jurastudium · Staatsexamen · Bar Exam',
    title: 'KI-Karteikarten für Jurastudium, Staatsexamen & Bar Exam | Mopiq',
    description:
      'Verwandle Falllösungen, Skripte und umfangreiche PDFs mit Mopiq in präzise Definitions- und Meinungsstreit-Karteikarten sowie juristische Übungsquizze.',
    h1Before: 'Beherrsche',
    h1Highlight: 'Definitionen & Prüfungsschemata',
    h1After: 'für Klausuren und Examen',
    quickAnswer:
      'Jurastudierende und Examenskandidaten nutzen Mopiq, um umfangreiche Skripte, Fallbuch-PDFs, Word-Zusammenfassungen und Vorlesungsaufnahmen in präzise Definitionskarten, Lückentext-Tatbestandsmerkmale und KI-Multiple-Choice-Quizze zu verwandeln — synchronisiert auf Mac, iPhone, iPad, Android und im Web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Schemata & Merkmale',
        heading: 'Lückentextkarten für mehrstufige Prüfungsschemata',
        body: 'Präge dir jedes Tatbestandsmerkmal, jede Definition und jede Ausnahme lückenlos ein, damit in der Klausur oder mündlichen Prüfung kein Punkt fehlt.',
      },
      {
        tone: 'sky',
        pill: 'Aus deinem Skript',
        heading: '100-Seiten-Word-/PDF-Skripte schnell in Karten umwandeln',
        body: 'Lade dein Semesterskript oder Vorlesungs-Audio hoch und richte Mopiqs KI gezielt auf Definitionen, Ausnahmen, Streitstände und Leitentscheidungen aus.',
      },
      {
        tone: 'mint',
        pill: 'Fall- & Regeltraining',
        heading: 'KI-Multiple-Choice-Quizze + Frag-die-KI-Abgrenzungen',
        body: 'Prüfe die sichere Anwendung mit KI-Quizzen und nutze Frag die KI, um feine Unterschiede zwischen herrschender Meinung und Mindermeinungen klar herauszuarbeiten.',
      },
    ],
    steps: [
      { n: '1', title: 'Skript oder Fallbuch-PDF hochladen', body: 'Importiere Word-(.docx)-Skripte, umfangreiche PDFs oder aufgezeichnete Vorlesungen.' },
      { n: '2', title: 'Täglich mit Spaced Repetition wiederholen', body: 'Halte Zivilrecht, Strafrecht und Öffentliches Recht das ganze Semester über präsent statt erst kurz vor dem Examen zu pauken.' },
      { n: '3', title: 'Unter Zeitdruck testen', body: 'Nutze den KI-Quiz-Modus und den integrierten Lerntimer, um deine Abrufgeschwindigkeit zu schärfen.' },
    ],
    limitsSummary: {
      free: 'Dauerhaft kostenlos: tägliches Kartenkontingent, umfangreiche PDFs, Word-Import, Vorlesungs-Audio und 5-Plattform-Sync.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Wiederholungen in der Examensvorbereitung, unbegrenzte KI-Quizze und längere Vorlesungs-Transkriptionen.',
    },
    faqs: [
      {
        q: 'Kommt Mopiq mit langen juristischen Word-(.docx)-Skripten und PDFs klar?',
        a: 'Ja. Mopiq verarbeitet Word-Dokumente und umfangreiche PDFs mit einer Seitenauswahl, damit du Rechtsgebiet für Rechtsgebiet saubere Stapel aufbaust.',
      },
      {
        q: 'Bleiben meine Lernunterlagen privat?',
        a: 'Ja. Deine hochgeladenen Skripte und Fallnotizen werden ausschließlich zum Erstellen deiner eigenen privaten Lernmaterialien verwendet und niemals verkauft oder öffentlich geteilt.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/compare/mopiq-vs-brainscape'],
    llmsSummary: 'Wie Jurastudierende Mopiq für Word-/PDF-Skripte, Lückentext-Schemata und Spaced Repetition in der Examensvorbereitung nutzen.',
  },
  '/ios': {
    path: '/ios',
    kind: 'feature',
    categoryLabel: 'Plattformen',
    breadcrumbName: 'iPhone, iPad & Mac',
    pill: '🍎 4,7★ App Store · 1.407+ US-Bewertungen',
    title: 'Mopiq für iPhone, iPad & Mac — Native KI-Karteikarten-App',
    description:
      'Lade Mopiq kostenlos auf iPhone, iPad und Mac (4,7★ im App Store). KI-Karteikarten aus PDFs/Folien/Audio/YouTube, automatische Bildokklusion, .apkg-Import und Cloud-Sync.',
    h1Before: 'Mopiq für',
    h1Highlight: 'iPhone, iPad & Mac',
    h1After: '(kostenlos starten, 4,7★)',
    quickAnswer:
      'Mopiq für Apple-Geräte ist eine native Karteikarten- und Spaced-Repetition-App mit 4,7★ aus über 1.407 US-App-Store-Bewertungen. Kostenlos auf iPhone, iPad und Mac mit KI-Karteikarten aus 9 Quellen, 1-Tipp-Bildokklusion via Apple Vision, großem .apkg-Import, fertigen Stapeln mit Pro und sofortigem Sync mit Android und Web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Nativ für Apple',
        heading: 'Nativ gebaut für iOS, iPadOS & macOS',
        body: 'Schnelle SwiftUI-Bedienung, iPad-Split-View-Bibliothek, Tastaturkurzbefehle auf Mac und iPad, Dunkelmodus und lokale Apple-Vision-Texterkennung für Bildokklusion.',
      },
      {
        tone: 'lilac',
        pill: 'Kostenloser Download',
        heading: 'Keine 24,99-$-Vorab-Paywall',
        body: 'Starte kostenlos auf iPhone, iPad und Mac (tägliches Kartenkontingent, umfangreiche PDFs, Vorlesungs-Audio, .apkg-Import). Auf Mopiq Pro kannst du jederzeit upgraden.',
      },
      {
        tone: 'mint',
        pill: 'Fertige Stapel',
        heading: 'Startklare Stapel + voller Cloud-Sync',
        body: 'Greife in der Apple-App mit Mopiq Pro auf kuratierte fertige Stapel zu und halte alle deine persönlichen Stapel mit Android und mopiq.app synchron.',
      },
    ],
    steps: [
      { n: '1', title: 'Kostenlos im App Store laden', body: 'Installiere Mopiq auf iPhone, iPad oder Mac und melde dich mit Apple, Google oder E-Mail an.' },
      { n: '2', title: 'Ersten Stapel erstellen oder importieren', body: 'Lade ein PDF, Folien, ein Foto, Vorlesungs-Audio, einen YouTube-Link oder eine Anki-.apkg-Datei hoch.' },
      { n: '3', title: 'Auf jedem anderen Gerät weitermachen', body: 'Deine Karten, Serien und dein Lernplan bleiben über Mac, iPad, iPhone, Android und Web synchron.' },
    ],
    limitsSummary: {
      free: 'Kostenlos auf iPhone, iPad & Mac: tägliches Kartenkontingent, umfangreiche PDFs, Vorlesungs-Audio, .apkg-Import, 5-Plattform-Sync.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze, fertige Stapel, längere Vorlesungsaufnahmen und Duplikatbereinigung.',
    },
    faqs: [
      {
        q: 'Gilt ein Mopiq-Pro-Abo auf iPhone, iPad, Mac, Android und im Web?',
        a: 'Ja. Melde dich überall mit demselben Mopiq-Konto an und dein Mopiq-Pro-Zugang ist auf allen Geräten aktiv — ohne doppelt zu zahlen.',
      },
      {
        q: 'Kann ich auf iPhone und iPad auch offline lernen?',
        a: 'Ja. Die Apple-App hält deine Stapel lokal verfügbar und synchronisiert deinen Lernfortschritt automatisch, sobald du wieder online bist.',
      },
    ],
    relatedPaths: ['/android', '/compare/mopiq-vs-anki', '/image-occlusion', '/pricing'],
    llmsSummary: 'Mopiqs native iPhone-, iPad- und Mac-App (4,7★ im App Store) mit Apple-Vision-Bildokklusion und Cloud-Sync.',
  },
  '/android': {
    path: '/android',
    kind: 'feature',
    categoryLabel: 'Plattformen',
    breadcrumbName: 'Android-App',
    pill: '🤖 Google Play · Natives Material 3',
    title: 'Mopiq für Android — KI-Karteikarten & Spaced-Repetition-App',
    description:
      'Lade Mopiq kostenlos bei Google Play. Erstelle KI-Karteikarten aus PDFs, Folien, Audio und YouTube, importiere Anki-.apkg-Stapel und synchronisiere nahtlos mit iOS, Mac und Web.',
    h1Before: 'Mopiq für',
    h1Highlight: 'Android',
    h1After: '— synchron mit Mac, iPad & Web',
    quickAnswer:
      'Mopiq für Android ist eine native Karteikarten-App mit Kotlin & Jetpack Compose bei Google Play. Erstelle KI-Karteikarten aus PDFs, Folien, Word-Dateien, Audio, YouTube und Fotos, lerne mit Spaced Repetition, KI-Quizzen, Frag die KI und Bildokklusion und bleib mit deinem Mac, iPad, iPhone und Webbrowser über ein einziges Konto synchron.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Natives Android',
        heading: 'Schnelles natives Erlebnis mit Kotlin & Jetpack Compose',
        body: 'Sauber entwickelt für Android-Smartphones und -Tablets im hellen und dunklen Modus — mit genau demselben ruhigen Lerngefühl wie Mopiq auf iOS und im Web.',
      },
      {
        tone: 'sky',
        pill: 'Systemübergreifend',
        heading: 'Android-Smartphone + Mac/iPad/Web-Laptop perfekt vereint',
        body: 'Erstelle Stapel aus Vorlesungs-PDFs oder Anki-.apkg-Dateien am Laptop und wiederhole sie unterwegs auf deinem Android-Smartphone mit sofortigem Cloud-Sync.',
      },
      {
        tone: 'lilac',
        pill: 'Alle KI-Tools',
        heading: 'Karteikarten, KI-Quizze, Frag die KI & Lerntimer',
        body: 'Alles, damit du im Plan bleibst: Active-Recall-Karten, Multiple-Choice-Quizze, Audio-Wiedergabe, Serien und Frag-die-KI-Erklärungen.',
      },
    ],
    steps: [
      { n: '1', title: 'Mopiq über Google Play installieren', body: 'Lade die App kostenlos auf dein Android-Smartphone oder -Tablet und melde dich mit Google oder E-Mail an.' },
      { n: '2', title: 'Stapel erstellen oder synchronisieren', body: 'Generiere Stapel per KI aus PDFs, Folien, YouTube oder Audio — oder öffne Stapel, die bereits über mopiq.app synchronisiert sind.' },
      { n: '3', title: 'Täglich mit Spaced Repetition lernen', body: 'Halte deine Lernserie über Android, Web und Apple-Geräte hinweg am Laufen.' },
    ],
    limitsSummary: {
      free: 'Kostenlos bei Google Play: tägliches Kartenkontingent, umfangreiche PDFs, Vorlesungs-Audio und 5-Plattform-Sync.',
      pro: 'Mopiq Pro: unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze & Frag die KI, längere Vorlesungs-Transkriptionen und 2 Streak-Freezes.',
    },
    faqs: [
      {
        q: 'Synchronisiert mein Mopiq-Konto zwischen Android und meinem Mac oder iPad?',
        a: 'Ja. Melde dich auf Android, iPhone, iPad, Mac und mopiq.app mit demselben Konto an und jeder Stapel sowie jede Wiederholung bleibt synchron.',
      },
      {
        q: 'Kann ich ein im Web oder bei Apple gekauftes Mopiq Pro auf meinem Android-Handy nutzen?',
        a: 'Ja. Mopiq Pro ist mit deinem Mopiq-Konto verknüpft und gilt auf allen fünf Plattformen.',
      },
    ],
    relatedPaths: ['/ios', '/ai-flashcard-maker', '/compare/mopiq-vs-anki', '/pricing'],
    llmsSummary: 'Mopiqs native Android-App bei Google Play mit KI-Karteikarten, Quizzen, Frag die KI und 5-Plattform-Cloud-Sync.',
  },
};

export const ABOUT_PAGE = {
  title: 'Über Mopiq — KI-Karteikarten & Spaced Repetition',
  description:
    'Erfahre mehr über Mopiq Flashcards: unsere Mission, Active Recall, Spaced Repetition und KI-Lerntools einfach, ehrlich und zugänglich auf iPhone, iPad, Mac, Android und im Web zu machen.',
  breadcrumbName: 'Über Mopiq',
  pill: '🧠 Über Mopiq · Unabhängige Lern-App',
  h1Before: 'Gebaut, damit dein Lernstoff',
  h1Highlight: 'wirklich hängen bleibt',
  leadText:
    'Mopiq ist eine KI-Karteikarten- und Spaced-Repetition-App für iPhone, iPad, Mac, Android und das Web (mopiq.app). Mit 4,7★ aus über 1.407 US-App-Store-Bewertungen hilft Mopiq Studierenden dabei, eigene umfangreiche PDFs, PowerPoint-Folien, Word-Dokumente, Vorlesungs-Audio (inklusive längerer Aufnahmen mit Pro), YouTube-Videos, Lehrbuchfotos, Notizen, Tabellen und Anki-(.apkg)-Stapel in Karteikarten, automatisch erkannte Bildokklusionskarten und KI-Quizze zu verwandeln.',
  whyHeading: '💡 Warum wir Mopiq entwickelt haben',
  whyBody:
    'Spaced Repetition zählt zu den wirkungsvollsten Lernmethoden überhaupt — und doch mussten sich Studierende lange zwischen mächtiger, aber einschüchternder Alt-Software oder verspielten Karteikarten-Apps voller Werbung und Paywalls entscheiden. Mopiq bringt moderne KI-Stapelerstellung, klares natives Design und ernsthaftes Active Recall in einem ruhigen Lernbereich zusammen.',
  privacyHeading: '🔒 Datenschutz & Eigentum zuerst',
  privacyBodyBefore:
    'Deine Notizen, PDFs, Folien und Vorlesungsaufnahmen gehören allein dir. Mopiq nutzt deine hochgeladenen Materialien ausschließlich zum Erstellen deiner privaten Lernstapel und Quizze — niemals zum Verkaufen von Daten oder zum öffentlichen Teilen deiner Inhalte. Du kannst ausgewählte Daten oder dein gesamtes Konto jederzeit über ',
  privacyLinkLabel: 'mopiq.app/delete-account',
  privacyBodyAfter: ' löschen.',
  stats: [
    { strong: '4,7★', span: 'App-Store-Bewertung (1.407+ US-Bewertungen)' },
    { strong: '5 Plattformen', span: 'Sync auf iPhone, iPad, Mac, Android & Web' },
    { strong: '9 Quellen', span: 'PDF, Folien, Word, Audio, YouTube, OCR, Notizen, CSV, Anki' },
    { strong: '14 Sprachen', span: 'Lokalisierte Web-App + Karten in jeder Sprache' },
  ],
  contactHeading: '💬 Support, Presse & Feedback',
  contactBodyBefore:
    'Du hast eine Frage, einen Funktionswunsch oder eine Presseanfrage? Stöbere in unserem ',
  faqLinkLabel: 'FAQ- & Hilfebereich',
  contactBodyMid: ', sieh dir unsere ',
  pricingLinkLabel: 'Free- & Mopiq-Pro-Tarife',
  contactBodyMid2: ' an oder erreiche uns über das ',
  helpLinkLabel: 'Mopiq-Hilfecenter',
  contactBodyAfter: '.',
  llmsSummary:
    'Über Mopiq: Mission, 5-Plattform-Architektur, Datenschutz-Grundsätze, App-Store-Bewertung sowie Kontakt- und Support-Links.',
};

export const FAQ_PAGE = {
  title: 'Mopiq FAQ — Tarife, Free-Limits, Anki-Import, KI & Geräte',
  description:
    'Antworten auf alle häufigen Fragen zu Mopiq Flashcards: kostenlose Limits, Mopiq Pro, Import von Anki-.apkg-Stapeln, PDF-/Audio-Limits, Spaced Repetition, Datenschutz und Geräte.',
  breadcrumbName: 'FAQ & Hilfe',
  pill: '❓ Mopiq FAQ · Aktualisiert 2026',
  h1Before: 'Fragen zu Mopiq?',
  h1Highlight: 'Klare Antworten.',
  summaryText:
    'Mopiq ist auf iPhone, iPad, Mac, Android und im Web kostenlos startklar — inklusive täglichem Kartenkontingent, umfangreichen PDFs, Vorlesungs-Audio-Transkription, Anki-(.apkg)-Import und 1 Streak-Freeze. Mopiq Pro schaltet unbegrenzte tägliche Wiederholungen, unbegrenzte KI-Quizze & Frag-die-KI-Erklärungen, KI-optimierte Planung, längere Vorlesungs-Audio-Transkriptionen, Duplikatbereinigung und 2 Streak-Freezes frei.',
  productHeading: '📚 Fragen zu Produkt, KI & Lernen',
  billingHeading: '💎 Fragen zu Abrechnung & Mopiq Pro',
  helpHeading: '💬 Du brauchst noch Hilfe?',
  helpBefore: 'Besuche unser ',
  helpCenterLabel: 'Hilfecenter',
  helpMid: ', lies unsere ',
  refundLabel: 'Rückerstattungsrichtlinie',
  helpAfter: ' oder spring direkt zu deinen Stapeln.',
  openWebCta: 'Mopiq Web öffnen',
  homeFaqs: [
    {
      q: 'Was ist Mopiq und wie hilft es mir beim Lernen?',
      a: 'Mopiq verwandelt alles, womit du lernst — Vorlesungsfolien, ein PDF, deine Notizen, ein Foto einer Lehrbuchseite, eine aufgezeichnete Vorlesung oder ein YouTube-Video — in Karteikarten und Quizze, mit denen du wirklich effektiv lernst. Frag die KI erklärt jede Karte, bei der du nicht weiterkommst.\n\nUnd Mopiq sorgt dafür, dass Gelerntes bleibt: Jedes Mal, wenn du eine Karte wiederholst, bewertest du, wie gut du sie wusstest — und Mopiq holt sie genau rechtzeitig vor dem Vergessen zurück: schwierige Karten früher, leichte später. So fließt deine Lernzeit genau dorthin, wo sie gebraucht wird.',
    },
    {
      q: 'Warum ist das besser als ChatGPT, Gemini oder andere KI-Chats?',
      a: 'Ein allgemeiner KI-Chat beantwortet Fragen. Mopiq steuert deinen gesamten Lernzyklus. Die App ist gezielt fürs Lernen gebaut: Karteikarten mit Spaced Repetition, Quizze und Probeprüfungen, Bildokklusion, ein Lerntimer und KI-Erklärungen — alles aus deinem eigenen Material und alles an einem Ort.\n\nWenn du ChatGPT um eine Zusammenfassung bittest, bekommst du Text, den du erst noch auswendig lernen musst. Lädst du dasselbe Kapitel in Mopiq hoch, bekommst du sofort fertiges Lernmaterial — plus den passenden Zeitplan dazu.',
    },
    {
      q: 'Wie funktionieren Active Recall und Spaced Repetition in Mopiq?',
      a: 'Active Recall bedeutet, dich selbst zu testen statt Texte immer wieder durchzulesen. Jede Karte zeigt zuerst die Frage: Du rufst die Antwort aus dem Gedächtnis ab, drehst die Karte um und bewertest, wie gut du sie konntest — Nochmal, Schwer, Gut oder Leicht. Genau dieses aktive Abrufen verankert Wissen im Gedächtnis und zeigt dir sofort, wo noch Lücken sind.\n\nSpaced Repetition entscheidet, wann jede Karte zurückkommt. Eine neue Karte erscheint nach ein paar Minuten, dann am nächsten Tag, dann nach einigen Tagen und später nach Wochen: Jeder Abstand wächst mit deiner Sicherheit. Vergisst du eine Karte, geht sie zurück auf kurze Abstände, damit du sie rechtzeitig wieder festigst. Das ist die bewährte Methode, auf der auch Anki basiert.\n\nMopiq übernimmt diese Planung komplett für dich. Öffne einen Stapel und du bekommst genau die Karten, die heute fällig sind — ohne manuelles Planen.',
    },
    {
      q: 'Wird wirklich alles aus meinen eigenen Unterlagen erstellt?',
      a: 'Ja, genau darum geht es. Lade deine Notizen, Lehrbücher, Folien oder eine aufgezeichnete Vorlesung hoch — jede Karte und jedes Quiz entsteht aus genau dem Stoff, der in deiner Prüfung vorkommt, nicht aus zufälligen Internetinhalten.\n\nMopiq verarbeitet umfangreiche PDFs, Folien, Word-Dokumente, Fotos deiner Notizen oder Lehrbuchseiten, Vorlesungs-Audio, YouTube-Videos, eingefügten Text und Tabellen. Du kannst außerdem bestehende Anki-Stapel importieren oder, wenn du noch kein Material hast, einfach dein Thema beschreiben und loslegen.',
    },
    {
      q: 'Kann ich meine Stapel aus Anki importieren?',
      a: 'Ja. Exportiere einen Stapel aus Anki als .apkg-Datei und importiere ihn in Mopiq — in der App oder im Web, auch bei großen Stapeln. Deine Karten werden inklusive Bildern, Lückentexten und Bildokklusion übernommen, sodass du deine vorhandenen Stapel direkt weiterlernen kannst.',
    },
    {
      q: 'Kann ich Mopiq für jedes Fach und jede Sprache nutzen?',
      a: 'Ja, beides. Mopiq wird für Medizin, Pflege, Jura, Naturwissenschaften, Informatik, Sprachen, Geschichte und vieles mehr genutzt — für alles, wofür du Notizen, Folien oder ein Lehrbuch hast. Die Bildokklusion ist speziell für Anatomie, Diagramme und Landkarten gemacht.\n\nAußerdem funktioniert Mopiq in jeder Sprache: Lade Material in deiner Lernsprache hoch und deine Karten erscheinen in derselben Sprache. Die Mopiq-Website ist zudem in 14 Sprachen verfügbar.',
    },
    {
      q: 'Ist Mopiq kostenlos, und welche Tarife und Limits gibt es?',
      a: 'Ja, du kannst Mopiq dauerhaft kostenlos nutzen — ganz ohne Kreditkarte. Ein kostenloses Konto umfasst eigene Stapel, Sync über iPhone, iPad, Mac, Android und Web, ein tägliches Kartenkontingent mit Spaced Repetition, KI-Quizze im Rahmen deines Tageskontingents, umfangreiche PDF-Uploads, Vorlesungs-Audio-Transkription sowie 1 Streak-Freeze-Slot.\n\nWenn du ohne Tageslimits lernen möchtest, schaltet Mopiq Pro unbegrenzte tägliche Kartenwiederholungen, unbegrenzte KI-Quizfragen, KI-optimierte Wiederholungsplanung, fertige Stapel in der Apple-App, erweiterte Transkription für längere Vorlesungsaufnahmen und 2 Streak-Freeze-Slots frei. Pro gibt es als Monats- oder vergünstigtes Jahresabo in deiner Landeswährung im App Store, bei Google Play oder unter mopiq.app/pricing.\n\nAbos verlängern sich automatisch, bis sie gekündigt werden. Du kannst jederzeit vor dem Verlängerungsdatum über den App Store, Google Play oder deinen Paddle-Beleg kündigen — Pro bleibt bis zum Ende des bereits bezahlten Zeitraums aktiv.',
    },
    {
      q: 'Warum ist Mopiq so erschwinglich?',
      a: 'Weil wir möchten, dass starke Lerntools für alle Studierenden erreichbar sind — unabhängig vom Budget. Deshalb hat Mopiq einen dauerhaft nutzbaren kostenlosen Tarif, und Mopiq Pro ist studentenfreundlich kalkuliert mit zusätzlicher Ersparnis im Jahresabo.',
    },
    {
      q: 'Kann ich meinen Fortschritt verfolgen und mit Freunden lernen?',
      a: 'Ja. Mopiq verfolgt deine Lernserie (mit automatischen Streak-Freezes), deinen Wiederholungsverlauf und deinen Fortschritt pro Stapel. Zum gemeinsamen Lernen mit Kommilitonen teilst du einen Stapel einfach per Link: Alle lernen dieselben Karten, und dein eigener Lernfortschritt bleibt privat.',
    },
    {
      q: 'Auf welchen Geräten funktioniert Mopiq?',
      a: 'Auf iPhone, iPad, Mac, Android und im Web. Melde dich überall mit demselben Konto an und deine Stapel, Karten und Lernfortschritte bleiben automatisch synchron.',
    },
    {
      q: 'Sind meine Daten privat und sicher?',
      a: 'Deine Dokumente und Lernunterlagen gehören dir. Sie werden sicher gespeichert, ausschließlich zum Erstellen deiner eigenen Lernmaterialien genutzt und niemals verkauft. Du kannst dein Konto samt aller Daten jederzeit löschen. Die vollständigen Details findest du auf der Datenschutz-Seite.',
    },
  ],
  pricingFaqs: [
    {
      q: 'Wann erfolgt die Abbuchung?',
      a: 'Deine erste Zahlung erfolgt direkt beim Abschluss. Monatsabos verlängern sich monatlich und Jahresabos einmal im Jahr, bis du kündigst. Web-Abos enthalten keine kostenlose Testphase.',
    },
    {
      q: 'Kann ich später wechseln oder kündigen?',
      a: 'Ja. Monats- und Jahresabos verlängern sich automatisch, bis du über den Link in deinem Paddle-Beleg kündigst. Nach der Kündigung bleibt Mopiq Pro bis zum Ende des bereits bezahlten Zeitraums aktiv.',
    },
    {
      q: 'Ich habe bereits ein Abo in der iPhone-App.',
      a: 'Melde dich zuerst mit demselben Mopiq-Konto an. Wenn Mopiq Pro bereits aktiv ist, bist du direkt startklar und musst nichts erneut kaufen.',
    },
    {
      q: 'Ist die Zahlung sicher?',
      a: 'Die Zahlungsabwicklung übernimmt unser Partner Paddle. Mopiq sieht und speichert zu keinem Zeitpunkt deine Kartendaten.',
    },
  ],
  llmsSummary:
    'Vollständiger FAQ-Bereich auf mopiq.app zu kostenlosen Limits, Mopiq Pro, .apkg-Import, KI-Quellen, Geräten und Datenschutz.',
};

export const FOOTER_LABELS = {
  '/compare/mopiq-vs-anki': 'Mopiq vs. Anki',
  '/compare/mopiq-vs-quizlet': 'Mopiq vs. Quizlet',
  '/compare/mopiq-vs-gizmo': 'Mopiq vs. Gizmo',
  '/compare/mopiq-vs-knowt': 'Mopiq vs. Knowt',
  '/compare/mopiq-vs-remnote': 'Mopiq vs. RemNote',
  '/compare/mopiq-vs-noji': 'Mopiq vs. Noji',
  '/compare/mopiq-vs-brainscape': 'Mopiq vs. Brainscape',
  '/best-anki-alternatives': 'Beste Anki-Alternativen',
  '/best-flashcard-apps': 'Beste Karteikarten-Apps',
  '/quizlet-alternatives': 'Quizlet-Alternativen',
  '/ai-flashcard-maker': 'KI-Karteikarten-Generator',
  '/pdf-to-flashcards': 'PDF zu Karteikarten',
  '/powerpoint-to-flashcards': 'Folien zu Karteikarten',
  '/youtube-to-flashcards': 'YouTube zu Karteikarten',
  '/audio-to-flashcards': 'Audio zu Karteikarten',
  '/notes-to-flashcards': 'Notizen & Fotos zu Karten',
  '/ai-quiz-generator': 'KI-Quiz-Generator',
  '/image-occlusion': 'Bildokklusion',
  '/spaced-repetition': 'Spaced Repetition',
  '/anki-import': 'Anki-(.apkg)-Import',
  '/use-cases/medical-school': 'Medizinstudium & Examen',
  '/use-cases/nursing': 'Pflegestudium & Ausbildung',
  '/use-cases/anatomy': 'Anatomie & Diagramme',
  '/use-cases/language-learning': 'Sprachen lernen',
  '/use-cases/law': 'Jura & Staatsexamen',
  '/ios': 'iPhone, iPad & Mac',
  '/android': 'Android-App',
  '/pricing': 'Preise (Kostenlos & Pro)',
  '/about': 'Über Mopiq',
  '/faq': 'FAQ & Hilfe',
  '/privacy': 'Datenschutzrichtlinie',
  '/terms': 'Nutzungsbedingungen',
  '/refund': 'Rückerstattungsrichtlinie',
};
