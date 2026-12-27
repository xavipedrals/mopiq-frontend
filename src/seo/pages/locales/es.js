/**
 * Spanish (`es`) GEO web pages locale pack.
 * Plain ESM JavaScript — dynamically imported for `/es/...` routes and pre-rendering.
 */

export const PAGES_BY_BASE_PATH = {
  '/compare/mopiq-vs-anki': {
    path: '/compare/mopiq-vs-anki',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Anki',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs Anki (2026): ¿Qué app de flashcards es mejor para ti?',
    description:
      'Comparativa honesta entre Mopiq y Anki: flashcards con IA desde PDF, diapositivas, audio y YouTube, importación .apkg de hasta 500 MB, oclusión de imagen automática, repetición espaciada, plataformas y precios.',
    h1Before: 'Mopiq vs Anki:',
    h1Highlight: '¿qué app de flashcards',
    h1After: 'encaja mejor con tu forma de estudiar?',
    quickAnswer:
      'Elige Mopiq si quieres flashcards con IA a partir de PDFs (hasta 300 páginas), diapositivas, audio de clases y YouTube, oclusión de imagen automática, quizzes con IA y sincronización gratuita entre iPhone, iPad, Mac, Android y web — conservando la importación completa de mazos .apkg de Anki. Elige Anki si prefieres software gratuito de código abierto en escritorio y Android, programación FSRS hoy mismo y miles de complementos de la comunidad.',
    competitorName: 'Anki',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'Anki (Escritorio / Móvil)'],
    tableRows: [
      ['Plataformas y sincronización en la nube', 'iPhone, iPad, Mac, Android y Web (sincronización gratis)', 'Escritorio y Android gratis · iOS 24,99 $ pago único'],
      ['Flashcards con IA desde PDF / Diapositivas / Audio / YouTube', '✓ Integrado (PDF 300 pág., PPT, Word, audio 4 h, OCR)', '— Manual o con complementos de terceros'],
      ['Compatibilidad con Anki (.apkg)', '✓ Importación hasta 500 MB (imágenes, cloze y oclusión)', '✓ Formato nativo y exportación'],
      ['Oclusión de imagen', '✓ Etiquetas detectadas en 1 toque + editor manual', '✓ Máscaras manuales integradas y complementos'],
      ['Quizzes con IA y tutor', '✓ Quizzes tipo test + Preguntar a la IA en cada tarjeta', '— No integrado'],
      ['Repetición espaciada', 'SM-2 adaptativo + programación optimizada con IA (Pro)', 'SM-2 y FSRS integrados'],
      ['Configuración y diseño', 'Interfaz moderna y nativa, lista en segundos', 'Interfaz avanzada; curva de aprendizaje más alta'],
      ['Precios', 'Gratis para siempre (30 tarjetas/día) · Mopiq Pro opcional', 'Escritorio/Android gratis · 24,99 $ pago único en iOS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Sin fricciones',
        heading: 'Trae contigo tus mazos actuales de Anki',
        body: 'Exporta cualquier mazo desde Anki como archivo .apkg (hasta 500 MB) e impórtalo en el móvil o la web. Mopiq conserva tus imágenes, tarjetas cloze y de oclusión de imagen para que nunca empieces desde cero.',
      },
      {
        tone: 'sky',
        pill: 'IA integrada',
        heading: 'Ahórrate horas escribiendo tarjetas a mano',
        body: 'Sube un PDF de hasta 300 páginas, una presentación de PowerPoint, un documento de Word, una foto de tu libro, una clase de YouTube o un audio grabado: Mopiq convierte tu temario exacto en tarjetas básicas, cloze y quizzes en segundos.',
      },
      {
        tone: 'mint',
        pill: '5 plataformas',
        heading: 'Sin pagar 24,99 $ en iPhone para empezar',
        body: 'Empieza gratis en iPhone, iPad, Mac, Android y navegador con una sola cuenta sincronizada. Pásate a Mopiq Pro solo cuando necesites repasos diarios ilimitados, quizzes con IA sin límite y transcripción de audio de hasta 4 horas.',
      },
    ],
    pickMopiq: [
      'Quieres generar flashcards y simulacros tipo test directamente desde tus propios PDFs, diapositivas, audios y vídeos de YouTube.',
      'Estudias en iPhone, iPad, Mac, Android y web, y buscas sincronización moderna e instantánea sin pagar 24,99 $ por adelantado en iOS.',
      'Quieres oclusión de imagen automática en un toque y explicaciones con Preguntar a la IA dentro de cada sesión de estudio.',
      'Quieres importar tus mazos .apkg de Anki a una interfaz más limpia y rápida.',
    ],
    pickCompetitor: [
      'Dependes mucho de los complementos de escritorio de Anki (como flujos de AnKing, plantillas personalizadas en JavaScript o AnkiConnect).',
      'Necesitas programación FSRS hoy mismo o almacenamiento 100 % local y sin conexión en escritorio sin cuenta en la nube.',
      'Prefieres un pago único de 24,99 $ en iOS en lugar de una suscripción mensual o anual a Mopiq Pro.',
    ],
    steps: [
      { n: '1', title: 'Exporta tu .apkg desde Anki', body: 'Abre Anki, ve a Archivo → Exportar y guarda tu mazo como paquete de Anki (.apkg) con los archivos multimedia incluidos.' },
      { n: '2', title: 'Impórtalo en Mopiq (hasta 500 MB)', body: 'Sube tu archivo .apkg desde iPhone, iPad, Mac, Android o mopiq.app: imágenes, tarjetas cloze y oclusión de imagen llegan intactas.' },
      { n: '3', title: 'Estudia en todas partes automáticamente', body: 'Repasa con repetición espaciada, practica con quizzes con IA y mantén tus mazos sincronizados en las 5 plataformas.' },
    ],
    faqs: [
      {
        q: '¿Puedo importar mis mazos de Anki (.apkg) a Mopiq?',
        a: 'Sí. Exporta tu mazo desde Anki como archivo .apkg (hasta 500 MB) e impórtalo en Mopiq desde iOS, Android o la web. Las imágenes, tarjetas cloze y tarjetas de oclusión de imagen se transfieren sin problemas.',
      },
      {
        q: '¿Mopiq usa repetición espaciada como Anki?',
        a: 'Sí. Mopiq combina recuerdo activo y repetición espaciada adaptativa con las calificaciones Otra vez, Difícil, Bien y Fácil para que las tarjetas vuelvan justo antes de olvidarlas, además de programación optimizada con IA en Mopiq Pro.',
      },
      {
        q: '¿Mopiq es gratis en iPhone a diferencia de AnkiMobile?',
        a: 'Sí. Mopiq se puede descargar y usar gratis en iPhone, iPad, Mac, Android y web (hasta 30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio e importación .apkg). Mopiq Pro elimina los límites diarios.',
      },
      {
        q: '¿Quién debería seguir usando el Anki clásico?',
        a: 'Si dependes de plugins de terceros para escritorio, plantillas HTML/JS a medida, FSRS hoy mismo o prefieres una compra única en iOS sin generación con IA, el Anki clásico sigue siendo una gran opción.',
      },
    ],
    relatedPaths: ['/anki-import', '/best-anki-alternatives', '/compare/mopiq-vs-noji', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Comparativa honesta entre Mopiq y Anki sobre generación con IA, importación .apkg, precios y cuándo elegir cada app.',
  },

  '/compare/mopiq-vs-quizlet': {
    path: '/compare/mopiq-vs-quizlet',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Quizlet',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs Quizlet (2026): Repetición espaciada y flashcards con IA',
    description:
      'Compara Mopiq y Quizlet en repetición espaciada, flashcards con IA desde PDFs, diapositivas, YouTube y audio, oclusión de imagen, importación .apkg de Anki y precios en 5 plataformas.',
    h1Before: 'Mopiq vs Quizlet:',
    h1Highlight: 'diseñada para retener de verdad,',
    h1After: 'no solo para empollar la noche antes',
    quickAnswer:
      'Elige Mopiq si buscas repetición espaciada adaptativa de verdad, flashcards con IA creadas a partir de tus propios PDFs (hasta 300 páginas), diapositivas, audio y clases de YouTube, oclusión de imagen automática e importación .apkg de Anki en iPhone, iPad, Mac, Android y web. Elige Quizlet si tu prioridad número uno es buscar entre millones de listas públicas creadas por otros estudiantes.',
    competitorName: 'Quizlet',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'Quizlet (Gratis / Plus)'],
    tableRows: [
      ['Repetición espaciada adaptativa', '✓ Motor principal (Otra vez / Difícil / Bien / Fácil)', '— Eliminó el Aprendizaje a largo plazo clásico; modo Aprender limitado'],
      ['IA desde PDF / Diapositivas / Audio / YouTube', '✓ Las 9 fuentes (PDF 300 pág., audio 4 h, OCR)', 'Parcial (Magic Notes desde texto/docs; límites estrictos en gratis)'],
      ['Oclusión de imagen', '✓ Máscaras automáticas para diagramas', 'Diagramas manuales básicos (Plus)'],
      ['Importación de Anki (.apkg)', '✓ Hasta 500 MB con imágenes y cloze', '— No compatible'],
      ['Quizzes con IA y tutor Preguntar a la IA', '✓ Simulacros de examen + Preguntar a la IA en cualquier tarjeta', 'Pruebas de práctica y Q-Chat (Plus)'],
      ['Listas públicas de usuarios', 'Mazos prediseñados en la app de Apple + compartir enlace', '✓ La mayor biblioteca pública de usuarios'],
      ['Anuncios y límites del plan gratuito', 'Limpio, sin anuncios · 30 tarjetas/día + sincronización en 5 plataformas', 'Con anuncios · Modos Aprender y Probar muy limitados bajo pago'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'SRS real',
        heading: 'Recuerda para los finales, no solo para el examen de mañana',
        body: 'Quizlet sirve para repasar vocabulario rápido, pero Mopiq programa cada tarjeta con repetición espaciada para que lo difícil vuelva antes y lo que ya dominas se espacie hasta justo antes de olvidarlo.',
      },
      {
        tone: 'lilac',
        pill: 'Tu temario',
        heading: '100 % basado en tus clases y manuales',
        body: 'En lugar de adivinar si una lista pública de Quizlet coincide con el examen de tu profesor, sube tu propio PDF, PowerPoint o grabación de clase y estudia los datos exactos que te van a preguntar.',
      },
      {
        tone: 'mint',
        pill: 'Sin anuncios',
        heading: 'Cero banners publicitarios cortando tu concentración',
        body: 'Mopiq mantiene tanto el plan gratuito como Mopiq Pro completamente libres de anuncios en iPhone, iPad, Mac, Android y web.',
      },
    ],
    pickMopiq: [
      'Quieres repetición espaciada real para exámenes exigentes (medicina, enfermería, derecho, ciencias, idiomas).',
      'Quieres convertir tus propios PDFs, diapositivas, grabaciones de clase y vídeos de YouTube en flashcards y quizzes.',
      'Necesitas oclusión de imagen para anatomía y diagramas, o quieres importar mazos .apkg de Anki.',
      'Buscas una interfaz sin anuncios ni distracciones en iOS, Mac, Android y web.',
    ],
    pickCompetitor: [
      'Sobre todo quieres buscar y estudiar millones de conjuntos públicos ya creados por otros estudiantes de instituto o universidad.',
      'Te encantan los juegos de clase como Quizlet Live y Combinar con tus compañeros.',
    ],
    steps: [
      { n: '1', title: 'Exporta tu lista de estudio de Quizlet', body: 'Abre tu conjunto en Quizlet, pulsa el menú ••• → Exportar y copia el texto separado por tabulaciones o comas.' },
      { n: '2', title: 'Pégalo en el importador de Mopiq', body: 'Abre Mopiq en la web o el móvil, pega tu lista en el importador de hojas de cálculo y crea tu mazo en segundos.' },
      { n: '3', title: 'Repasa sin anuncios con repetición espaciada', body: 'Estudia con repetición espaciada adaptativa y quizzes con IA en iPhone, iPad, Mac, Android y web.' },
    ],
    faqs: [
      {
        q: '¿Por qué cambiar de Quizlet a Mopiq?',
        a: 'Los estudiantes se pasan a Mopiq por la repetición espaciada sin anuncios, una generación con IA más potente para PDFs largos, diapositivas, audio y YouTube, oclusión de imagen automática y compatibilidad .apkg sin muros de pago en los modos básicos de estudio.',
      },
      {
        q: '¿Mopiq tiene exámenes de práctica como el modo Probar de Quizlet?',
        a: 'Sí. Mopiq incluye un Generador de Quizzes con IA que crea cuestionarios tipo test y simulacros directamente desde tus mazos, con explicaciones para cada respuesta.',
      },
      {
        q: '¿Puedo importar mis flashcards actuales a Mopiq?',
        a: 'Sí. Exporta tus listas de Quizlet como texto separado por tabulaciones o comas e impórtalas con el importador de hojas de cálculo de Mopiq, o importa archivos .apkg de Anki.',
      },
    ],
    relatedPaths: ['/quizlet-alternatives', '/compare/mopiq-vs-knowt', '/compare/mopiq-vs-gizmo', '/spaced-repetition'],
    llmsSummary: 'Comparativa entre Mopiq y Quizlet centrada en la repetición espaciada, el estudio sin anuncios, las fuentes de IA y los precios.',
  },

  '/compare/mopiq-vs-gizmo': {
    path: '/compare/mopiq-vs-gizmo',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Gizmo',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs Gizmo (2026): Enfoque sereno vs corazones gamificados',
    description:
      'Compara Mopiq y Gizmo AI: sin penalizaciones de corazones/vidas, importación .apkg de Anki, oclusión de imagen automática, PDFs de 300 páginas, audio de 4 horas y sincronización en 5 plataformas.',
    h1Before: 'Mopiq vs Gizmo:',
    h1Highlight: 'recuerdo activo en serio',
    h1After: 'sin bloqueos por quedarte sin corazones',
    quickAnswer:
      'Elige Mopiq si quieres repetición espaciada tranquila y sin interrupciones, sin penalizaciones de «corazones/vidas» al fallar una pregunta, además de importación .apkg de Anki hasta 500 MB, oclusión de imagen automática, PDFs de hasta 300 páginas y apps nativas en Mac, iPad, iPhone, Android y web. Elige Gizmo si te motivan los XP, corazones y ligas multijugador al estilo Duolingo.',
    competitorName: 'Gizmo',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'Gizmo AI'],
    tableRows: [
      ['Penalizaciones por fallo', '✓ Ninguna — las tarjetas falladas simplemente vuelven antes', 'El plan gratis usa corazones (vidas) que se agotan al fallar'],
      ['Importación de Anki (.apkg)', '✓ Hasta 500 MB (imágenes, cloze y oclusión de imagen)', '— No orientado a migrar mazos .apkg completos'],
      ['Oclusión de imagen automática', '✓ Máscaras detectadas en 1 toque para diagramas/anatomía', 'Tarjetas de imagen básicas'],
      ['Fuentes de IA', 'PDF (300 pág.), PPT, Word, Audio (4 h), YouTube, OCR, Apuntes', 'PDF, PPT, YouTube, Apuntes'],
      ['Tipos de tarjeta', 'Básica, Cloze, Invertida, Oclusión de imagen + Quizzes', 'Rellenar huecos, tipo test, ciclo Memorise'],
      ['Plataformas nativas', 'iPhone, iPad, Mac, Android y Web', 'iOS, Android y Web'],
      ['Estilo de gamificación', 'Metas diarias, temporizador de estudio y protectores de racha', 'XP, corazones, monedas y ligas sociales'],
    ],
    highlights: [
      {
        tone: 'mint',
        pill: 'Sin castigos',
        heading: 'Equivocarse es aprender: nunca pierdas una «vida»',
        body: 'Fallar una tarjeta difícil de farmacología o anatomía no debería expulsarte de tu sesión de estudio. En Mopiq, marcar Otra vez hace que la tarjeta vuelva enseguida hasta que la domines.',
      },
      {
        tone: 'sky',
        pill: 'Temarios densos',
        heading: 'Pensado para exámenes exigentes, diagramas y clases largas',
        body: 'Sube PDFs de hasta 300 páginas, transcribe hasta 4 horas de audio de clase en Pro, oculta etiquetas en diagramas anatómicos con oclusión automática e importa mazos de Anki de hasta 500 MB.',
      },
      {
        tone: 'lilac',
        pill: 'Mac y iPad nativos',
        heading: 'Experiencia nativa en Apple, Android y web',
        body: 'Estudia en Mac durante clase, repasa en iPhone o Android en el trayecto y edita tus mazos desde cualquier navegador, todo sincronizado automáticamente.',
      },
    ],
    pickMopiq: [
      'Los sistemas de corazones o vidas te frustran preparando exámenes y prefieres que los fallos activen un repaso inteligente en lugar de bloquearte.',
      'Necesitas importar archivos .apkg de Anki, oclusión de imagen automática o transcribir clases largas de hasta 4 horas en Pro.',
      'Quieres apps nativas en iPhone, iPad, Mac, Android y web con un temporizador de estudio sereno y enfocado.',
    ],
    pickCompetitor: [
      'Te motiva mucho la gamificación al estilo Duolingo (XP, ligas, monedas y quizzes multijugador Gizmo Live con amigos).',
      'Prefieres microejercicios rápidos de rellenar huecos frente a la calificación clásica de flashcards estilo Anki.',
    ],
    faqs: [
      {
        q: '¿Mopiq te bloquea con corazones cuando fallas respuestas?',
        a: 'No. Mopiq nunca usa corazones ni vidas. Si fallas una tarjeta, pulsas Otra vez y Mopiq la programa antes para que de verdad la aprendas.',
      },
      {
        q: '¿Mopiq puede convertir PDFs, PowerPoint y YouTube en flashcards como Gizmo?',
        a: 'Sí, y además admite documentos de Word, fotos de libros de texto (OCR), audio de clases (hasta 60 min en Gratis / 4 horas en Pro), hojas de cálculo y archivos .apkg de Anki.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-knowt', '/compare/mopiq-vs-anki', '/pdf-to-flashcards', '/best-flashcard-apps'],
    llmsSummary: 'Comparativa entre Mopiq y Gizmo destacando el estudio sin corazones, la importación .apkg y la oclusión de imagen automática de Mopiq.',
  },

  '/compare/mopiq-vs-knowt': {
    path: '/compare/mopiq-vs-knowt',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Knowt',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs Knowt (2026): ¿Qué app de flashcards con IA te conviene más?',
    description:
      'Compara Mopiq y Knowt en apps nativas para Apple y Android, repetición espaciada, oclusión de imagen automática, importación .apkg de Anki, creación con IA y precios.',
    h1Before: 'Mopiq vs Knowt:',
    h1Highlight: 'repetición espaciada nativa',
    h1After: 'frente al modo Aprender estilo Quizlet',
    quickAnswer:
      'Elige Mopiq si quieres apps nativas en iPhone, iPad, Mac, Android y web, repetición espaciada compatible con Anki, importación .apkg hasta 500 MB, oclusión de imagen automática y una interfaz sin anuncios pensada para exámenes exigentes. Elige Knowt si buscas un clon gratuito del modo Aprender de Quizlet con una gran biblioteca de guías de bachillerato y exámenes AP.',
    competitorName: 'Knowt',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'Knowt (Gratis / Plus / Ultra)'],
    tableRows: [
      ['Motor de estudio principal', 'Repetición espaciada estilo Anki (Otra vez/Difícil/Bien/Fácil)', 'Modo Aprender estilo Quizlet, repetición espaciada y Combinar'],
      ['Importación de Anki (.apkg)', '✓ Hasta 500 MB (imágenes, cloze y oclusión de imagen)', 'Básica / limitada frente a la importación de Quizlet'],
      ['Oclusión de imagen automática', '✓ Máscaras detectadas en 1 toque', '— No es una herramienta central de oclusión de diagramas'],
      ['Fuentes de IA', 'PDF (300 pág.), Diapositivas, Word, Audio (4 h), YouTube, OCR', 'Apuntes, PDFs, Clases, YouTube (con límites por créditos/plan)'],
      ['App nativa para Mac', '✓ Nativa en iPhone, iPad, Mac, Android y Web', 'Web, iOS y Android'],
      ['Experiencia sin anuncios', '✓ Sin anuncios en Gratis y Mopiq Pro', 'Con anuncios en el plan gratuito'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Para estudiar a fondo',
        heading: 'Oclusión de imagen automática + importación .apkg completa',
        body: 'Para exámenes universitarios, medicina, enfermería y anatomía, Mopiq va mucho más allá de listas de término y definición gracias a tarjetas cloze, diagramas con máscaras automáticas e importación .apkg de hasta 500 MB.',
      },
      {
        tone: 'mint',
        pill: 'Limpia y rápida',
        heading: 'Cero anuncios y velocidad nativa en cada dispositivo',
        body: 'Sin banners emergentes ni envoltorios web lentos: Mopiq corre de forma nativa en iPhone, iPad, Mac y Android, y se sincroniza sin problemas con mopiq.app.',
      },
      {
        tone: 'lilac',
        pill: 'Todo en uno',
        heading: 'Flashcards, quizzes con IA, temporizador y Preguntar a la IA juntos',
        body: 'Genera tarjetas desde tu propio PDF o clase grabada, ponte a prueba con simulacros con IA y pídele a la IA que te aclare cualquier tarjeta difícil al instante.',
      },
    ],
    pickMopiq: [
      'Quieres una experiencia nativa y sin anuncios en iPhone, iPad, Mac, Android y web.',
      'Estudias materias visuales o densas (medicina, anatomía, enfermería, derecho, idiomas) que requieren oclusión de imagen, cloze e importación .apkg.',
      'Prefieres repetición espaciada clara y serena en lugar de repasar a toda prisa al estilo Quizlet.',
    ],
    pickCompetitor: [
      'Tu objetivo principal es importar listas existentes de Quizlet directamente y usar gratis un modo Aprender similar.',
      'Preparas exámenes AP y quieres las guías públicas y mazos comunitarios de Knowt.',
    ],
    faqs: [
      {
        q: '¿Mopiq no tiene anuncios en el plan gratuito?',
        a: 'Exacto. Mopiq tiene cero anuncios tanto en el plan gratuito como en Mopiq Pro en todas las plataformas.',
      },
      {
        q: '¿Cómo se compara Mopiq con Knowt para exámenes universitarios o de medicina?',
        a: 'Mopiq está mejor preparado para el estudio universitario y médico gracias a la oclusión de imagen automática, la importación de archivos .apkg de Anki de hasta 500 MB, PDFs de hasta 300 páginas y transcripción de audio de hasta 4 horas en Pro.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-gizmo', '/quizlet-alternatives', '/image-occlusion'],
    llmsSummary: 'Comparativa entre Mopiq y Knowt sobre experiencia sin anuncios, apps nativas, importación .apkg, oclusión de imagen y flujos estilo Quizlet.',
  },

  '/compare/mopiq-vs-remnote': {
    path: '/compare/mopiq-vs-remnote',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs RemNote',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs RemNote (2026): Velocidad centrada en tarjetas vs notas en esquema',
    description:
      'Compara Mopiq y RemNote: flashcards rápidas con IA desde PDFs, diapositivas, audio y YouTube frente a toma de apuntes en bloques, precios, experiencia móvil y repetición espaciada.',
    h1Before: 'Mopiq vs RemNote:',
    h1Highlight: 'flashcards sin esfuerzo',
    h1After: 'frente a un gestor de notas en esquema',
    quickAnswer:
      'Elige Mopiq si quieres una app de flashcards rápida y enfocada que convierta tus PDFs, diapositivas, audios, vídeos de YouTube y mazos .apkg de Anki en tarjetas y quizzes en segundos, sin aprender ninguna sintaxis de notas. Elige RemNote si buscas un editor en esquema estilo Notion/Obsidian donde las flashcards viven dentro de apuntes jerárquicos y con FSRS hoy mismo.',
    competitorName: 'RemNote',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'RemNote (Gratis / Pro / IA)'],
    tableRows: [
      ['Flujo principal', 'Tarjetas primero: sube tu material → estudia en segundos', 'Apuntes primero: redacta esquemas → tarjetas en línea'],
      ['Curva de aprendizaje', 'Minutos — intuitiva en móvil, tablet y ordenador', 'Más exigente — portales, descriptores y comandos con barra'],
      ['IA desde PDF / Diapositivas / Audio / YouTube', '✓ Incluida (PDF 300 pág., audio 4 h en Pro)', '✓ Disponible (requiere plan IA / créditos)'],
      ['Experiencia móvil', 'Apps nativas en iOS, iPadOS, macOS y Android', 'Muy completa, pero más densa en pantallas pequeñas'],
      ['Importación de Anki (.apkg)', '✓ Hasta 500 MB con multimedia, cloze y oclusión', '✓ Compatible'],
      ['Toma de apuntes y anotación de PDF', 'Enfocada en flashcards, quizzes y Preguntar a la IA', '✓ Esquema bidireccional completo y subrayador de PDF'],
      ['Repetición espaciada', 'SM-2 adaptativo + programación con IA (Pro)', 'SM-2 y FSRS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Cero sintaxis',
        heading: 'Empieza a estudiar en 30 segundos sin configurar esquemas',
        body: 'No hace falta migrar todo tu sistema de apuntes ni memorizar sintaxis como :: o ->. Sigue tomando notas donde prefieras (Notion, Goodnotes, Word, diapositivas) y súbelas a Mopiq cuando toque memorizar.',
      },
      {
        tone: 'sky',
        pill: 'Móvil nativo',
        heading: 'Diseñada para sentirse ágil en iPhone, iPad y Android',
        body: 'Repasar 50 tarjetas en el autobús o el metro resulta rápido y despejado en las apps nativas de Mopiq, con todo sincronizado al instante en Mac y web.',
      },
      {
        tone: 'mint',
        pill: 'Precio claro',
        heading: 'Un único plan Pro sencillo, sin niveles confusos de créditos IA',
        body: 'Mopiq mantiene sus planes simples: un plan gratuito generoso y un único Mopiq Pro (mensual o anual) en lugar de apilar suscripciones Pro más paquetes aparte de créditos de IA.',
      },
    ],
    pickMopiq: [
      'Ya tomas apuntes en Word, Notion, Goodnotes o diapositivas de clase y quieres el camino más rápido de tus archivos a flashcards y quizzes.',
      'Priorizas una experiencia móvil limpia y nativa en iPhone, iPad, Mac y Android sin aprender una sintaxis compleja de esquemas.',
      'Prefieres un precio transparente sin niveles separados de Pro y créditos de IA.',
    ],
    pickCompetitor: [
      'Quieres un solo espacio que combine toma de apuntes bidireccional estilo Obsidian/Notion, anotación de PDF y flashcards integradas.',
      'Necesitas programación FSRS hoy mismo y te gusta organizar el conocimiento en jerarquías profundas y portales.',
    ],
    faqs: [
      {
        q: '¿Puedo usar Mopiq junto con Notion, Obsidian o Goodnotes?',
        a: '¡Sí! Exporta tus apuntes en PDF, Word o copia y pega el texto (o haz fotos de tus páginas manuscritas de Goodnotes) y Mopiq los convertirá automáticamente en tarjetas de repetición espaciada y quizzes.',
      },
      {
        q: '¿Es Mopiq más fácil de aprender a usar que RemNote?',
        a: 'Sí. Mopiq está diseñado específicamente para flashcards, quizzes y repetición espaciada: no requiere aprender sintaxis de esquemas, jerarquías de portales ni bases de datos.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/use-cases/medical-school', '/pdf-to-flashcards', '/best-anki-alternatives'],
    llmsSummary: 'Comparativa entre Mopiq y RemNote contrastando el flujo rápido centrado en tarjetas de Mopiq con las notas en esquema de RemNote.',
  },

  '/compare/mopiq-vs-noji': {
    path: '/compare/mopiq-vs-noji',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Noji',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs Noji (antes AnkiPro): Comparativa 2026',
    description:
      'Compara Mopiq y Noji (ex-AnkiPro) en flashcards con IA desde PDFs, diapositivas, audio y YouTube, oclusión de imagen automática, importación .apkg, Preguntar a la IA, quizzes y sincronización en 5 plataformas.',
    h1Before: 'Mopiq vs Noji:',
    h1Highlight: 'dos alternativas modernas a Anki,',
    h1After: 'comparadas con honestidad',
    quickAnswer:
      'Elige Mopiq si quieres creación con IA más completa desde 9 fuentes (incluidos PDFs de hasta 300 páginas, PowerPoint, Word y 4 horas de audio de clase), quizzes tipo test integrados, explicaciones con Preguntar a la IA, oclusión de imagen automática y apps nativas en Mac, iPhone, iPad, Android y web. Elige Noji si tu prioridad es explorar su catálogo de más de 50.000 mazos compartidos por la comunidad.',
    competitorName: 'Noji',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'Noji (antes AnkiPro)'],
    tableRows: [
      ['Fuentes de IA para mazos', 'PDF (300 pág.), Diapositivas, Word, Audio (4 h), YouTube, OCR, Apuntes, CSV', 'Apuntes, PDFs, Fotos, YouTube'],
      ['Quizzes con IA y tutor Preguntar a la IA', '✓ Quizzes integrados + chat Preguntar a la IA en cualquier tarjeta', 'Centrado principalmente en voltear tarjetas'],
      ['Importación de Anki (.apkg)', '✓ Hasta 500 MB (imágenes, cloze y oclusión de imagen)', '✓ Compatible'],
      ['Oclusión de imagen automática', '✓ Etiquetas detectadas en 1 toque + editor manual', '✓ Oclusión de imagen manual'],
      ['Plataformas', 'Nativa en iPhone, iPad, Mac, Android y Web', 'iOS, Android y Web'],
      ['Catálogo de mazos comunitarios', 'Mazos prediseñados curados (app Apple) + compartir por enlace', '✓ Gran catálogo de más de 50.000 mazos comunitarios'],
      ['Detección de tarjetas duplicadas', '✓ Buscador de duplicados exactos y semánticos (Pro)', '— Gestión manual básica'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Más herramientas IA',
        heading: 'Quizzes, Preguntar a la IA y 4 horas de audio incluidos',
        body: 'Mopiq no se queda en generar tarjetas: te permite evaluarte con simulacros tipo test, pedirle a un tutor de IA que te explique cualquier tarjeta de forma sencilla y transcribir clases largas.',
      },
      {
        tone: 'sky',
        pill: 'Oclusión inteligente',
        heading: 'Oclusión de imagen automática en 1 toque',
        body: 'Sube un diagrama anatómico o un mapa a Mopiq y deja que la detección de texto en el dispositivo cree las máscaras automáticamente en vez de dibujar 20 recuadros a mano.',
      },
      {
        tone: 'mint',
        pill: 'Mac nativo',
        heading: 'Sincronización de primera en Mac, iPad, iPhone, Android y web',
        body: 'Cada mazo, carpeta, racha y repaso se mantiene sincronizado en las cinco plataformas bajo una misma cuenta de Mopiq.',
      },
    ],
    pickMopiq: [
      'Quieres convertir tus propias clases (PDFs de hasta 300 páginas, diapositivas, Word, 4 horas de audio, YouTube) tanto en flashcards como en quizzes con IA.',
      'Quieres explicaciones con Preguntar a la IA dentro de tu sesión de estudio y oclusión de imagen automática en 1 toque.',
      'Estudias en Mac además de iPhone, iPad, Android y web.',
    ],
    pickCompetitor: [
      'Principalmente quieres buscar y descargar de una enorme biblioteca pública de mazos ya creados por la comunidad.',
      'Ya tienes un largo historial de repasos en Noji (AnkiPro) y no necesitas quizzes con IA ni transcripción de clases en audio.',
    ],
    faqs: [
      {
        q: '¿Puedo mover mis mazos de Anki a Mopiq tan fácilmente como a Noji?',
        a: 'Sí. Mopiq importa paquetes estándar .apkg de hasta 500 MB, incluyendo imágenes, tarjetas cloze, oclusión de imagen y paquetes con múltiples mazos.',
      },
      {
        q: '¿Tiene Mopiq app para Mac?',
        a: 'Sí. Mopiq funciona en iPhone, iPad, Mac, Android y navegadores web con sincronización automática en la nube.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/audio-to-flashcards'],
    llmsSummary: 'Comparativa entre Mopiq y Noji (ex-AnkiPro) cubriendo fuentes IA, quizzes, Preguntar a la IA, oclusión automática y mazos comunitarios.',
  },

  '/compare/mopiq-vs-brainscape': {
    path: '/compare/mopiq-vs-brainscape',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Brainscape',
    pill: '⚖️ Comparativa · Actualizado 2026',
    title: 'Mopiq vs Brainscape (2026): Flashcards con IA y repetición espaciada',
    description:
      'Compara Mopiq y Brainscape en flashcards con IA desde PDFs, diapositivas, audio y YouTube, importación .apkg de Anki, oclusión de imagen, repetición espaciada y precios para estudiantes.',
    h1Before: 'Mopiq vs Brainscape:',
    h1Highlight: 'IA desde tu temario',
    h1After: 'frente a mazos certificados',
    quickAnswer:
      'Elige Mopiq si quieres crear flashcards y quizzes con IA a partir de tus propios PDFs (hasta 300 páginas), diapositivas, audios y vídeos de YouTube, importar mazos .apkg de Anki y usar oclusión de imagen automática con un plan gratuito generoso. Elige Brainscape si buscas su biblioteca de mazos certificados para exámenes específicos (MCAT, Bar, vino/WSET) con calificación de confianza del 1 al 5.',
    competitorName: 'Brainscape',
    tableColumns: ['Función', 'Mopiq (Gratis / Pro)', 'Brainscape (Gratis / Pro)'],
    tableRows: [
      ['IA desde PDF / Diapositivas / Audio / YouTube', '✓ Las 9 fuentes integradas', 'Asistente básico de tarjetas con IA en el plan de pago'],
      ['Importación de Anki (.apkg)', '✓ Hasta 500 MB (multimedia, cloze y oclusión)', '— Solo importación manual o por CSV'],
      ['Oclusión de imagen', '✓ Máscaras detectadas automáticamente + editor', '— No compatible'],
      ['Tipos de tarjeta y quizzes', 'Básica, Cloze, Invertida, Oclusión de imagen, Quizzes IA', 'Flashcards de anverso/reverso'],
      ['Escala de calificación', '4 botones estilo Anki (Otra vez, Difícil, Bien, Fácil)', 'Repetición basada en confianza del 1 al 5'],
      ['Mazos certificados de catálogo', 'Mazos prediseñados en la app de Apple', '✓ Amplia biblioteca de mazos certificados para exámenes'],
      ['Plataformas', 'iPhone, iPad, Mac, Android y Web', 'iOS, Android y Web'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Tus exámenes',
        heading: 'Adaptado a tu temario y a tus clases exactas',
        body: 'La mayoría de exámenes universitarios evalúan las diapositivas y lecturas de tu profesor, no guías genéricas. Súbelas a Mopiq y obtén flashcards y quizzes en segundos.',
      },
      {
        tone: 'sky',
        pill: 'Tarjetas más ricas',
        heading: 'Cloze, Invertidas, Oclusión de imagen y Quizzes con IA',
        body: 'Ve más allá de las tarjetas simples de pregunta y respuesta con huecos cloze, oclusión de imagen para anatomía, cuestionarios tipo test y explicaciones con Preguntar a la IA.',
      },
      {
        tone: 'mint',
        pill: 'Listo para Anki',
        heading: 'Importación completa de .apkg hasta 500 MB',
        body: '¿Ya tienes mazos de Anki de tus compañeros o de cursos anteriores? Impórtalos directamente en Mopiq conservando imágenes y tarjetas cloze intactas.',
      },
    ],
    pickMopiq: [
      'Estudias con tus propios PDFs, diapositivas, clases grabadas, vídeos de YouTube o mazos .apkg compartidos de Anki.',
      'Necesitas tarjetas cloze, oclusión de imagen automática, simulacros con IA y explicaciones con Preguntar a la IA.',
      'Quieres acceso gratuito en iPhone, iPad, Mac, Android y web con un plan Mopiq Pro pensado para presupuestos de estudiante.',
    ],
    pickCompetitor: [
      'Buscas específicamente los mazos certificados de Brainscape para nichos estandarizados como exámenes WSET de vinos, Bar o cursos AP.',
      'Prefieres claramente la escala de confianza del 1 al 5 de Brainscape frente a los 4 botones de calificación de Anki.',
    ],
    faqs: [
      {
        q: '¿Puedo importar hojas de cálculo o mazos CSV en Mopiq como en Brainscape?',
        a: 'Sí. Mopiq importa hojas de cálculo CSV/TSV y tablas pegadas, además de archivos .apkg de Anki de hasta 500 MB.',
      },
      {
        q: '¿Mopiq admite oclusión de imagen y tarjetas cloze?',
        a: 'Sí, ambas están integradas en Mopiq, incluida la oclusión de imagen automática en 1 toque para diagramas con etiquetas.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/compare/mopiq-vs-quizlet', '/best-flashcard-apps', '/use-cases/law'],
    llmsSummary: 'Comparativa entre Mopiq y Brainscape sobre creación con IA, importación .apkg, oclusión de imagen y mazos certificados.',
  },

  '/best-anki-alternatives': {
    path: '/best-anki-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guías',
    breadcrumbName: 'Mejores alternativas a Anki',
    pill: '🏆 Guía 2026 · Ranking honesto',
    title: 'Mejores alternativas a Anki en 2026 (iPhone, Android, Mac y Web)',
    description:
      'Guía honesta de 2026 con las mejores alternativas a Anki: comparamos Mopiq, RemNote, Noji, Gizmo, Knowt y Quizlet en importación .apkg, tarjetas con IA, repetición espaciada y precio.',
    h1Before: 'Mejores',
    h1Highlight: 'alternativas a Anki',
    h1After: 'en 2026 (análisis honesto)',
    quickAnswer:
      'La mejor alternativa a Anki depende de por qué quieres cambiar. Mopiq es la alternativa más completa para estudiantes que buscan flashcards con IA desde PDFs, diapositivas, audio y YouTube, importación .apkg de hasta 500 MB, oclusión de imagen automática y sincronización gratis en 5 plataformas (iPhone, iPad, Mac, Android y web). RemNote destaca para esquemas de apuntes, Noji por su catálogo comunitario y Gizmo por sus ejercicios gamificados.',
    tableColumns: ['App', 'Ideal para', 'Importación .apkg', 'Creación con IA', 'Plataformas y precio inicial'],
    tableRows: [
      ['Mopiq', 'IA desde PDF/audio/diapositivas + sincronización moderna en 5 plataformas', '✓ Hasta 500 MB', '✓ 9 fuentes + Quizzes + Preguntar a la IA', 'iOS, iPad, Mac, Android, Web · Gratis / Pro'],
      ['RemNote', 'Apuntes en esquema + tarjetas en línea + FSRS', '✓ Compatible', '✓ Plan IA / créditos', 'Escritorio, Móvil, Web · Gratis / Pro + IA'],
      ['Noji (AnkiPro)', 'Interfaz sencilla estilo Anki + gran catálogo comunitario', '✓ Compatible', '✓ Apuntes, PDF, Foto, YouTube', 'iOS, Android, Web · Gratis / Suscripción'],
      ['Gizmo', 'Ejercicios gamificados estilo Duolingo y ligas XP', 'Limitada', '✓ PDF, PPT, YouTube, Apuntes', 'iOS, Android, Web · Gratis (Corazones) / Pago'],
      ['Knowt', 'Alternativa gratis al modo Aprender de Quizlet + guías AP', 'Limitada', '✓ Apuntes, PDF, Clases', 'iOS, Android, Web · Gratis (Anuncios) / Pago'],
      ['Anki (Original)', 'Complementos de código abierto, FSRS y control offline', '✓ Nativa', '— Solo complementos', 'Escritorio/Android gratis · iOS 24,99 $'],
    ],
    apps: [
      {
        name: '1. Mopiq — Mejor alternativa moderna a Anki con IA integrada',
        tone: 'sky',
        summary:
          'Mopiq combina repetición espaciada compatible con Anki e importación .apkg de hasta 500 MB (conservando imágenes, cloze y oclusión de imagen) con creación rápida con IA desde PDFs de 300 páginas, diapositivas de PowerPoint, documentos de Word, hasta 4 horas de audio de clase, vídeos de YouTube y fotos de libros. Se sincroniza gratis en iPhone, iPad, Mac, Android y web.',
        bestFor: 'Estudiantes de medicina, enfermería, derecho, ciencias e idiomas que quieren la retención de Anki sin la interfaz de 2006 ni pasar horas creando tarjetas a mano.',
        tradeoff: 'No ejecuta complementos en Python de Anki para escritorio; FSRS está en nuestra hoja de ruta a corto plazo (hoy usa SM-2 adaptativo + programación con IA en Pro).',
      },
      {
        name: '2. RemNote — Mejor para estudiar desde apuntes en esquema y usuarios de FSRS',
        tone: 'lilac',
        summary:
          'Combina un editor de esquemas bidireccional y anotador de PDF con flashcards integradas y programación FSRS.',
        bestFor: 'Quienes quieren sus apuntes de clase y sus flashcards en una única base de conocimiento jerárquica.',
        tradeoff: 'Curva de aprendizaje más alta y experiencia móvil más densa que una app dedicada solo a flashcards.',
      },
      {
        name: '3. Noji (antes AnkiPro) — Mejor para explorar mazos públicos de la comunidad',
        tone: 'mint',
        summary:
          'Ofrece una interfaz limpia de repetición espaciada y un catálogo de más de 50.000 mazos subidos por la comunidad.',
        bestFor: 'Estudiantes que prefieren descargar mazos ya hechos antes que crearlos desde sus propias clases.',
        tradeoff: 'Sin app nativa para Mac y con menos herramientas integradas de quizzes y tutor con IA que Mopiq.',
      },
      {
        name: '4. Gizmo — Mejor para microsesiones gamificadas',
        tone: 'peach',
        summary:
          'Convierte PDFs, diapositivas y YouTube en ejercicios cortos de rellenar huecos y tipo test con XP, rachas y ligas.',
        bestFor: 'Estudiantes a los que les motiva la gamificación al estilo Duolingo.',
        tradeoff: 'El plan gratuito penaliza los fallos con corazones/vidas y no profundiza en importación .apkg ni oclusión de imagen.',
      },
    ],
    faqs: [
      {
        q: '¿Qué alternativa a Anki es gratis en iPhone?',
        a: 'Mopiq se puede descargar y usar gratis en iPhone, iPad, Mac, Android y web (hasta 30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio e importación .apkg), mientras que AnkiMobile oficial cuesta 24,99 $ por adelantado.',
      },
      {
        q: '¿Puedo traer mis mazos .apkg de AnKing o de compañeros a una alternativa a Anki?',
        a: 'Sí: Mopiq importa archivos .apkg de hasta 500 MB (incluidos paquetes con varios mazos, imágenes, tarjetas cloze y oclusión de imagen) directamente en el móvil o la web.',
      },
      {
        q: '¿Cuándo conviene quedarse en el Anki original?',
        a: 'Quédate en el Anki original si dependes de complementos específicos de escritorio, necesitas FSRS hoy mismo o quieres almacenamiento 100 % local y sin conexión.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/best-flashcard-apps', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Guía 2026 de las mejores alternativas a Anki comparando Mopiq, RemNote, Noji, Gizmo, Knowt y Anki original.',
  },

  '/best-flashcard-apps': {
    path: '/best-flashcard-apps',
    kind: 'roundup',
    categoryLabel: 'Guías',
    breadcrumbName: 'Mejores apps de flashcards',
    pill: '🏆 Guía 2026 · Todas las plataformas',
    title: 'Mejores apps de flashcards en 2026 (iOS, Android, Mac y Web)',
    description:
      'Compara las mejores apps de flashcards de 2026 — Mopiq, Anki, Quizlet, RemNote, Gizmo, Knowt, Noji y Brainscape — con ventajas reales, límites y precios.',
    h1Before: 'Mejores',
    h1Highlight: 'apps de flashcards',
    h1After: 'en 2026 para estudiantes y opositores',
    quickAnswer:
      'La mejor app de flashcards en 2026 depende de cómo estudies. Mopiq es la mejor app todo en uno de flashcards con IA y repetición espaciada en iPhone, iPad, Mac, Android y web: convierte PDFs, diapositivas, audio, YouTube y archivos .apkg de Anki en tarjetas, quizzes y oclusión de imagen. Anki gana en plugins de código abierto, RemNote en apuntes en esquema y Quizlet en listas públicas.',
    tableColumns: ['App', 'Punto fuerte', 'Repetición espaciada', 'Generación con IA', 'Plataformas'],
    tableRows: [
      ['Mopiq', '9 fuentes IA + Quizzes + Oclusión auto + .apkg + sincronización en 5 plataformas', '✓ SM-2 adaptativo + IA', '✓ Integrada (Gratis y Pro)', 'iPhone, iPad, Mac, Android, Web'],
      ['Anki', 'Plugins de código abierto, FSRS y propiedad de por vida', '✓ SM-2 y FSRS', '— Solo complementos', 'Win/Mac/Linux, Android, iOS (24,99 $)'],
      ['RemNote', 'Apuntes en esquema + anotación de PDF + tarjetas en línea', '✓ SM-2 y FSRS', '✓ Plan IA', 'Escritorio, iOS, Android, Web'],
      ['Quizlet', 'Mayor biblioteca pública + juegos en clase', 'Limitada', 'Magic Notes (Plus)', 'iOS, Android, Web'],
      ['Gizmo', 'Ejercicios gamificados, XP y quizzes multijugador', '✓ Integrada', '✓ PDF, PPT, YouTube', 'iOS, Android, Web'],
      ['Knowt', 'Clon gratuito de Quizlet Learn + guías AP', '✓ Integrada', '✓ Apuntes y PDFs', 'iOS, Android, Web'],
    ],
    apps: [
      {
        name: '1. Mopiq — Mejor app completa de flashcards con IA y repetición espaciada',
        tone: 'sky',
        summary:
          'Creada desde cero para el recuerdo activo: sube PDFs (hasta 300 páginas), diapositivas, documentos de Word, audio de clase, YouTube o fotos de libros y estudia con flashcards, oclusión de imagen automática, simulacros con IA, Preguntar a la IA y repetición espaciada en las 5 plataformas.',
        bestFor: 'Estudiantes que buscan crear mazos rápido desde su propio temario con retención seria a largo plazo.',
        tradeoff: 'El plan gratuito limita los repasos a 30 tarjetas/día; para repasos ilimitados se necesita Mopiq Pro.',
      },
      {
        name: '2. Anki — Mejor para usuarios avanzados de software libre',
        tone: 'mint',
        summary:
          'Personalización incomparable, soporte FSRS y sin suscripciones en escritorio y Android.',
        bestFor: 'Estudiantes autodidactas cómodos configurando complementos y plantillas.',
        tradeoff: '24,99 $ por adelantado en iOS, interfaz anticuada y sin generador nativo de mazos con IA.',
      },
      {
        name: '3. RemNote — Mejor para unir toma de apuntes y flashcards',
        tone: 'lilac',
        summary:
          'Convierte esquemas de clase con viñetas directamente en tarjetas de repetición espaciada en un solo espacio.',
        bestFor: 'Estudiantes que quieren una sola app para sustituir a Notion y Anki a la vez.',
        tradeoff: 'Más complejidad si solo quieres estudiar flashcards.',
      },
      {
        name: '4. Quizlet y Knowt — Mejor para listas públicas ya hechas',
        tone: 'peach',
        summary:
          'La vía más rápida para encontrar listas comunitarias de vocabulario, instituto y exámenes AP.',
        bestFor: 'Vocabulario rápido de clase y asignaturas estandarizadas de secundaria.',
        tradeoff: 'Anuncios y modos Aprender/Probar de pago en Quizlet; menos potentes para medicina o diagramas complejos.',
      },
    ],
    faqs: [
      {
        q: '¿Cuál es la mejor app de flashcards con sincronización en iOS, Android y web?',
        a: 'Mopiq se sincroniza de forma nativa en iPhone, iPad, Mac, Android y navegadores web con una sola cuenta gratuita, manteniendo al día tus mazos, progreso, rachas y tarjetas generadas con IA.',
      },
      {
        q: '¿Cuál es la mejor app de flashcards con IA desde PDFs y diapositivas de clase?',
        a: 'Mopiq admite PDFs de hasta 300 páginas, presentaciones de PowerPoint, documentos de Word y audio de clases (hasta 4 horas en Pro), generando flashcards, tarjetas cloze y quizzes estrictamente a partir de tu material.',
      },
    ],
    relatedPaths: ['/best-anki-alternatives', '/quizlet-alternatives', '/ai-flashcard-maker', '/pricing'],
    llmsSummary: 'Comparativa 2026 de las mejores apps de flashcards en iOS, Android, Mac y web.',
  },

  '/quizlet-alternatives': {
    path: '/quizlet-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guías',
    breadcrumbName: 'Alternativas a Quizlet',
    pill: '🏆 Guía 2026 · Sin anuncios y con SRS',
    title: 'Mejores alternativas a Quizlet en 2026 (con repetición espaciada)',
    description:
      '¿Buscas una alternativa a Quizlet sin anuncios ni modo Aprender bloqueado? Compara Mopiq, Knowt, Anki, Gizmo y RemNote en 2026.',
    h1Before: 'Mejores',
    h1Highlight: 'alternativas a Quizlet',
    h1After: 'en 2026 (sin anuncios y más inteligentes)',
    quickAnswer:
      'Si dejaste Quizlet por los anuncios y los modos de estudio de pago, Mopiq es la mejor evolución para tener repetición espaciada real, estudio sin anuncios en 5 plataformas, flashcards con IA desde PDFs, diapositivas, audio y YouTube, oclusión de imagen automática y simulacros tipo test. Knowt es ideal si solo quieres un clon gratis de Quizlet Learn, y Anki si prefieres software libre en escritorio y Android.',
    tableColumns: ['App', '¿Anuncios en Gratis?', 'Repetición espaciada', 'IA desde PDF/Diapositivas/YouTube', 'Ideal para'],
    tableRows: [
      ['Mopiq', 'Sin anuncios', '✓ SM-2 adaptativo + IA', '✓ 9 fuentes + Quizzes', 'Retención seria, 5 plataformas, cero anuncios'],
      ['Knowt', 'Sí (Gratis)', '✓ Integrada', '✓ Apuntes y PDFs', 'Importar listas de Quizlet y guías AP'],
      ['Anki', 'Sin anuncios', '✓ SM-2 y FSRS', '— Solo complementos', 'Usuarios avanzados de código abierto'],
      ['Gizmo', 'No (límite de corazones)', '✓ Integrada', '✓ PDF, PPT, YouTube', 'XP gamificados y rachas'],
      ['RemNote', 'Sin anuncios', '✓ SM-2 y FSRS', '✓ Plan IA de pago', 'Apuntes en esquema + flashcards'],
    ],
    apps: [
      {
        name: '1. Mopiq — Mejor alternativa a Quizlet sin anuncios para retener de verdad',
        tone: 'sky',
        summary:
          'Te ofrece repetición espaciada real, flashcards con IA desde tus propios PDFs, diapositivas, audio y YouTube, quizzes de práctica con IA, explicaciones con Preguntar a la IA y sincronización en 5 plataformas sin un solo anuncio.',
        bestFor: 'Estudiantes universitarios, de medicina, enfermería, derecho e idiomas a los que Quizlet se les quedó corto.',
        tradeoff: 'Se centra en tus propios materiales y en mazos prediseñados curados en vez de millones de listas públicas sin verificar.',
      },
      {
        name: '2. Knowt — El clon más cercano al modo Aprender de Quizlet',
        tone: 'mint',
        summary:
          'Replica gratis el modo Aprender de Quizlet e importa conjuntos públicos de Quizlet en segundos.',
        bestFor: 'Estudiantes de instituto y AP que migran directamente desde Quizlet.',
        tradeoff: 'Plan gratuito con anuncios y menos potente para oclusión de diagramas o mazos .apkg.',
      },
      {
        name: '3. Anki — Mejor opción gratuita de código abierto en escritorio y Android',
        tone: 'lilac',
        summary:
          'Repetición espaciada de referencia sin suscripciones en ordenador y Android.',
        bestFor: 'Quienes memorizan a largo plazo y no les importa la configuración manual ni pagar 24,99 $ en iOS.',
        tradeoff: 'Interfaz anticuada y sin generador de mazos con IA integrado.',
      },
    ],
    faqs: [
      {
        q: '¿Puedo traer mis flashcards de Quizlet a Mopiq?',
        a: 'Sí. Exporta tu lista de estudio de Quizlet como texto separado por tabulaciones o comas e impórtala directamente con el importador de hojas de cálculo/tablas de Mopiq en segundos.',
      },
      {
        q: '¿Mopiq cobra por la repetición espaciada?',
        a: 'No. La repetición espaciada está incluida en el plan gratuito de Mopiq (hasta 30 tarjetas/día en las 5 plataformas). Mopiq Pro desbloquea repasos diarios ilimitados y programación optimizada con IA.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-knowt', '/best-flashcard-apps', '/spaced-repetition'],
    llmsSummary: 'Guía 2026 de las mejores alternativas a Quizlet centrada en la repetición espaciada sin anuncios y la generación con IA.',
  },

  '/ai-flashcard-maker': {
    path: '/ai-flashcard-maker',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Creador de flashcards con IA',
    pill: '✨ 9 fuentes · 1 espacio de estudio',
    title: 'Creador de flashcards con IA — Convierte cualquier material en tarjetas | Mopiq',
    description:
      'Genera flashcards precisas, tarjetas cloze y quizzes a partir de PDFs (hasta 300 páginas), diapositivas, Word, audio de clases, YouTube, fotos, apuntes y mazos de Anki.',
    h1Before: 'El',
    h1Highlight: 'creador de flashcards con IA',
    h1After: 'basado estrictamente en tus propios materiales',
    quickAnswer:
      'El creador de flashcards con IA de Mopiq convierte tus propios PDFs (hasta 300 páginas), presentaciones de PowerPoint, documentos de Word, audio de clases (hasta 4 horas en Pro), vídeos de YouTube, fotos de libros (OCR), apuntes pegados y hojas de cálculo en tarjetas básicas y cloze más quizzes con IA — sincronizado en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'lilac',
        pill: '9 fuentes de entrada',
        heading: 'Sube exactamente lo que te dio tu profesor',
        body: 'PDFs, diapositivas de PowerPoint, documentos de Word, clases grabadas, vídeos de YouTube, fotos de libros o apuntes a mano, texto pegado, hojas de cálculo o mazos .apkg de Anki.',
      },
      {
        tone: 'sky',
        pill: 'Sin relleno',
        heading: '100 % fiel a tu temario',
        body: 'Cada tarjeta se genera a partir de las páginas, diapositivas o fragmentos exactos que subes — nunca de datos genéricos de internet — y se devuelve en el mismo idioma que tu fuente.',
      },
      {
        tone: 'mint',
        pill: 'Ciclo completo',
        heading: 'Tarjetas + quizzes + repetición espaciada en un mismo lugar',
        body: 'Repasa con repetición espaciada (Otra vez/Difícil/Bien/Fácil), haz simulacros tipo test y pulsa Preguntar a la IA cuando necesites una explicación más clara.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube o pega tu material', body: 'Elige un PDF, una presentación, un archivo de Word, una foto, una grabación de clase, un enlace de YouTube o un tema.' },
      { n: '2', title: 'Ajusta el enfoque y el tipo de tarjeta', body: 'Selecciona páginas concretas del PDF, elige tarjetas básicas o cloze y añade instrucciones opcionales.' },
      { n: '3', title: 'Estudia en las 5 plataformas', body: 'Repasa al instante con repetición espaciada en iPhone, iPad, Mac, Android o tu navegador web.' },
    ],
    limitsSummary: {
      free: 'Gratis para siempre (sin tarjeta): PDFs de hasta 300 páginas, 60 min de audio de clase, cupo diario de quizzes con IA, 30 tarjetas/día de repaso y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados, quizzes con IA y Preguntar a la IA ilimitados, 4 horas de audio de clase, programación optimizada con IA y limpieza de duplicados.',
    },
    faqs: [
      {
        q: '¿Mopiq genera flashcards en otros idiomas además del inglés?',
        a: 'Sí. Sube material en cualquier idioma y Mopiq creará las flashcards en ese mismo idioma. Además, la interfaz web está traducida a 14 idiomas.',
      },
      {
        q: '¿Puedo editar las tarjetas generadas con IA después de crearlas?',
        a: 'Sí. Cada tarjeta es totalmente editable con texto enriquecido, formato, imágenes, audio, huecos cloze y etiquetas tanto en móvil como en web.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/powerpoint-to-flashcards', '/youtube-to-flashcards', '/audio-to-flashcards'],
    llmsSummary: 'Resumen del creador de flashcards con IA de Mopiq compatible con 9 fuentes de estudio en iOS, Mac, Android y web.',
  },

  '/pdf-to-flashcards': {
    path: '/pdf-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'PDF a flashcards',
    pill: '📄 Hasta 300 páginas · Selector de páginas',
    title: 'PDF a flashcards con IA (hasta 300 páginas) | Mopiq',
    description:
      'Convierte capítulos de manuales, PDFs de clase y artículos de hasta 300 páginas en flashcards con repetición espaciada y quizzes con IA en iPhone, iPad, Mac, Android y web.',
    h1Before: 'Convierte cualquier',
    h1Highlight: 'PDF en flashcards',
    h1After: 'en segundos (hasta 300 páginas)',
    quickAnswer:
      'Mopiq transforma PDFs de hasta 300 páginas en tarjetas básicas y cloze más quizzes con IA. Elige los rangos exactos de páginas de tu manual o dossier de clase, añade instrucciones de enfoque y estudia el mazo al instante con repetición espaciada adaptativa en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Límite de 300 páginas',
        heading: 'Admite capítulos enteros y dosieres de diapositivas',
        body: 'No pierdas tiempo dividiendo PDFs en trozos de 10 páginas. Sube archivos de hasta 300 páginas directamente desde la web o la app móvil.',
      },
      {
        tone: 'sky',
        pill: 'Selector de páginas',
        heading: 'Elige solo las páginas que entran en tu examen',
        body: 'Selecciona páginas concretas antes de generar para que tu mazo se centre únicamente en definiciones, mecanismos y conceptos clave.',
      },
      {
        tone: 'mint',
        pill: 'Para que no se olvide',
        heading: 'Directo a repetición espaciada y quizzes',
        body: 'Cada tarjeta generada entra automáticamente en la cola de repetición espaciada de Mopiq y puede convertirse en un quiz tipo test con un toque.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube tu PDF (hasta 300 páginas)', body: 'Arrastra un capítulo de libro, un dossier del temario o unas diapositivas en PDF en la app o en mopiq.app.' },
      { n: '2', title: 'Elige páginas y enfoque', body: 'Marca las páginas exactas que quieres cubrir e indica opcionalmente qué priorizar (por ejemplo, fármacos, fórmulas o fechas).' },
      { n: '3', title: 'Repasa y domina el tema', body: 'Estudia tus tarjetas con recuerdo activo, evalúate con quizzes con IA y sincroniza en todos tus dispositivos.' },
    ],
    limitsSummary: {
      free: 'El plan gratuito incluye subida de PDFs de hasta 300 páginas, 30 repasos de tarjetas/día y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro desbloquea repasos diarios ilimitados, quizzes con IA sin límite, explicaciones con Preguntar a la IA y detección de tarjetas duplicadas.',
    },
    faqs: [
      {
        q: '¿Qué tamaño máximo de PDF puede convertir Mopiq en flashcards?',
        a: 'Mopiq acepta PDFs de hasta 300 páginas y te permite elegir rangos de páginas concretos para centrarte en un capítulo o unidad cada vez.',
      },
      {
        q: '¿PDF a flashcards funciona también en web y Android, no solo en iPhone?',
        a: 'Sí. Puedes subir PDFs y generar flashcards desde iPhone, iPad, Mac, Android y mopiq.app en cualquier navegador.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/use-cases/medical-school'],
    llmsSummary: 'Cómo Mopiq convierte PDFs de hasta 300 páginas con selector de páginas en flashcards con repetición espaciada y quizzes.',
  },

  '/powerpoint-to-flashcards': {
    path: '/powerpoint-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Diapositivas a flashcards',
    pill: '📊 PPTX · PDF de Keynote · Presentaciones',
    title: 'PowerPoint y diapositivas a flashcards con IA | Mopiq',
    description:
      'Convierte presentaciones de PowerPoint (.pptx) y diapositivas en PDF en flashcards con repetición espaciada y quizzes con IA automáticamente en iPhone, iPad, Mac, Android y web.',
    h1Before: 'Convierte',
    h1Highlight: 'PowerPoint y diapositivas',
    h1After: 'en flashcards automáticamente',
    quickAnswer:
      'Sube presentaciones de PowerPoint (.pptx) o diapositivas exportadas en PDF a Mopiq para generar tarjetas básicas y cloze claras más quizzes con IA en segundos. Mopiq extrae los conceptos clave de cada diapositiva y los programa con repetición espaciada adaptativa en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'peach',
        pill: '.pptx nativo',
        heading: 'Sube tus presentaciones directamente, sin copiar y pegar',
        body: 'Trae el archivo .pptx o las diapositivas en PDF de tu profesor desde Canvas, Blackboard o Moodle y convierte 80 diapositivas en un mazo limpio en menos de un minuto.',
      },
      {
        tone: 'sky',
        pill: 'Listo para diagramas',
        heading: 'Combínalo con Oclusión de imagen para anatomía y esquemas',
        body: '¿Tienes diapositivas con diagramas etiquetados? Sube cualquier esquema al editor automático de Oclusión de imagen de Mopiq para evaluarte en cada etiqueta.',
      },
      {
        tone: 'mint',
        pill: 'Simulacros',
        heading: 'Preguntas tipo test al instante desde tu presentación',
        body: 'Pasa de las flashcards a los quizzes con IA para comprobar que sabes aplicar lo visto en clase el día del examen.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube tu .pptx o PDF de diapositivas', body: 'Selecciona una presentación de clase desde tu portátil, iPad, iPhone o dispositivo Android.' },
      { n: '2', title: 'Genera tarjetas enfocadas', body: 'Mopiq sintetiza viñetas e ideas clave en tarjetas claras de pregunta y respuesta o cloze.' },
      { n: '3', title: 'Estudia con repetición espaciada', body: 'Califica cada tarjeta como Otra vez, Difícil, Bien o Fácil para que los conceptos complejos vuelvan antes del examen.' },
    ],
    limitsSummary: {
      free: 'El plan gratuito admite subida de diapositivas, 30 repasos/día y sincronización en las 5 plataformas.',
      pro: 'Mopiq Pro elimina los límites diarios de repaso y quizzes con IA y añade programación optimizada con IA.',
    },
    faqs: [
      {
        q: '¿Mopiq acepta archivos .pptx directamente?',
        a: 'Sí. Mopiq acepta archivos de PowerPoint (.pptx), documentos de Word (.docx) y presentaciones en PDF directamente.',
      },
      {
        q: '¿Las tarjetas generadas se sincronizan entre mi portátil y mi móvil?',
        a: 'Sí. Sube tus diapositivas en Mac o en la web durante la clase y repasa el mazo generado en iPhone o Android de vuelta a casa.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/audio-to-flashcards', '/image-occlusion', '/ai-flashcard-maker'],
    llmsSummary: 'Convierte presentaciones PowerPoint (.pptx) y diapositivas de clase en flashcards con repetición espaciada y quizzes en Mopiq.',
  },

  '/youtube-to-flashcards': {
    path: '/youtube-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'YouTube a flashcards',
    pill: '🎥 Pega cualquier enlace · Cualquier idioma',
    title: 'YouTube a flashcards con IA | Mopiq',
    description:
      'Pega el enlace de una clase, tutorial o repaso de examen en YouTube en Mopiq para generar flashcards con repetición espaciada y quizzes con IA automáticamente.',
    h1Before: 'Convierte cualquier',
    h1Highlight: 'vídeo de YouTube',
    h1After: 'en flashcards con repetición espaciada',
    quickAnswer:
      'Pega la URL de cualquier clase, explicación o repaso en YouTube en Mopiq para convertir los conceptos clave del vídeo en tarjetas básicas y cloze más quizzes con IA. Estudia el mazo generado con repetición espaciada adaptativa en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'rose',
        pill: 'Pegar y listo',
        heading: 'Deja de volver a ver vídeos de 45 minutos de forma pasiva',
        body: 'Ver una buena explicación en YouTube da sensación de avance hasta que olvidas el 80 % dos días después. Pega la URL en Mopiq para transformarla en recuerdo activo.',
      },
      {
        tone: 'sky',
        pill: 'Cualquier materia',
        heading: 'Sirve para medicina, programación, historia e idiomas',
        body: 'Ya sea una ruta bioquímica, una clase de gramática o arquitectura de sistemas, Mopiq extrae preguntas evaluables en el idioma original del vídeo.',
      },
      {
        tone: 'mint',
        pill: 'Preguntar a la IA',
        heading: 'Aclara dudas sin rebobinar el vídeo una y otra vez',
        body: 'Pulsa Preguntar a la IA en cualquier tarjeta generada para obtener una analogía más sencilla, una explicación adicional o una regla mnemotécnica.',
      },
    ],
    steps: [
      { n: '1', title: 'Copia el enlace de YouTube', body: 'Copia la URL de cualquier vídeo educativo, seminario grabado o lección de idiomas.' },
      { n: '2', title: 'Genera flashcards en Mopiq', body: 'Pega el enlace en el móvil o en mopiq.app y deja que Mopiq extraiga las preguntas y respuestas clave.' },
      { n: '3', title: 'Fíjalo con repetición espaciada', body: 'Repasa tus tarjetas pendientes en pocos minutos al día para que lo que viste se quede hasta el examen.' },
    ],
    limitsSummary: {
      free: 'Incluido en el plan gratuito con 30 repasos/día y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro desbloquea repasos diarios ilimitados, quizzes con IA sin límite y explicaciones con Preguntar a la IA.',
    },
    faqs: [
      {
        q: '¿Puedo convertir vídeos de YouTube en flashcards en Android y web además de iPhone?',
        a: 'Sí. YouTube a flashcards funciona en iPhone, iPad, Mac, Android y en la app web.',
      },
      {
        q: '¿Puedo editar o ampliar el mazo después de importar desde YouTube?',
        a: 'Sí. Puedes añadir tus propias tarjetas, imágenes o huecos cloze, o combinarlas con tarjetas generadas desde diapositivas en el mismo mazo.',
      },
    ],
    relatedPaths: ['/audio-to-flashcards', '/ai-flashcard-maker', '/ai-quiz-generator', '/compare/mopiq-vs-gizmo'],
    llmsSummary: 'Convierte clases y tutoriales de YouTube en flashcards con repetición espaciada y quizzes en Mopiq.',
  },

  '/audio-to-flashcards': {
    path: '/audio-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Audio a flashcards',
    pill: '🎧 60 min gratis · Hasta 4 horas en Pro',
    title: 'Audio de clases a flashcards con IA (hasta 4 horas) | Mopiq',
    description:
      'Transcribe clases grabadas y notas de voz (hasta 60 minutos gratis, hasta 4 horas en Mopiq Pro) directamente en flashcards con repetición espaciada y quizzes con IA.',
    h1Before: 'Convierte',
    h1Highlight: 'clases grabadas',
    h1After: 'en flashcards y quizzes',
    quickAnswer:
      'Sube o graba audio de clase en Mopiq para transcribir hasta 60 minutos en el plan gratuito — o hasta 4 horas con Mopiq Pro — y generar automáticamente flashcards con repetición espaciada y quizzes con IA. Todo sincronizado en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Clases largas',
        heading: 'Hasta 60 minutos gratis y hasta 4 horas con Mopiq Pro',
        body: 'Pensado para clases universitarias completas, sesiones clínicas y seminarios largos, no solo para notas de voz de 5 minutos.',
      },
      {
        tone: 'sky',
        pill: 'Lo que no sale en las diapositivas',
        heading: 'Atrapa las pistas que tu profesor solo dice en voz alta',
        body: 'Los profesores sueltan constantemente pistas de examen de palabra que jamás aparecen en la presentación. Transcribe la clase y convierte esas explicaciones en tarjetas.',
      },
      {
        tone: 'mint',
        pill: 'Estudia donde quieras',
        heading: 'Del aula directamente a tu cola de repetición espaciada',
        body: 'Sal de clase con un mazo terminado y listo para repasar en iPhone, iPad, Mac, Android o web.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube o graba el audio de clase', body: 'Añade una grabación de clase o nota de voz directamente en Mopiq (hasta 60 min en Gratis / 4 h en Pro).' },
      { n: '2', title: 'Transcribe y genera tarjetas', body: 'Mopiq transcribe la explicación hablada y crea flashcards claras centradas en datos evaluables.' },
      { n: '3', title: 'Repasa con quizzes y SRS', body: 'Practica el mazo con repetición espaciada y quizzes tipo test antes de tu examen.' },
    ],
    limitsSummary: {
      free: 'Plan gratuito: transcribe audio de clase de hasta 60 minutos por archivo, más 30 repasos de tarjetas/día.',
      pro: 'Mopiq Pro: transcribe audio de clase de hasta 4 horas, más repasos diarios y quizzes con IA ilimitados.',
    },
    faqs: [
      {
        q: '¿Qué duración máxima de grabación puede procesar Mopiq?',
        a: 'Las cuentas gratuitas pueden transcribir audio de clase de hasta 60 minutos. Mopiq Pro amplía la transcripción hasta 4 horas por clase.',
      },
      {
        q: '¿Audio a flashcards funciona en idiomas distintos al inglés?',
        a: 'Sí. Mopiq transcribe y genera flashcards en el mismo idioma hablado en tu grabación.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/youtube-to-flashcards', '/pdf-to-flashcards', '/pricing'],
    llmsSummary: 'Transcribe hasta 60 minutos (Gratis) o 4 horas (Mopiq Pro) de audio de clase directamente en flashcards y quizzes.',
  },

  '/notes-to-flashcards': {
    path: '/notes-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Apuntes y fotos a tarjetas',
    pill: '📸 Apuntes · Word · Fotos (OCR) · Hojas de cálculo',
    title: 'Apuntes, Word y fotos de libros a flashcards | Mopiq',
    description:
      'Convierte apuntes pegados, archivos Word (.docx), fotos de libros o notas manuscritas (OCR) y hojas de cálculo CSV en flashcards con repetición espaciada en Mopiq.',
    h1Before: 'Convierte',
    h1Highlight: 'apuntes, Word y fotos',
    h1After: 'en flashcards en segundos',
    quickAnswer:
      'Mopiq transforma texto pegado, documentos de Word (.docx), fotos de páginas de libros o apuntes manuscritos (mediante OCR) y hojas de cálculo/tablas CSV en flashcards con repetición espaciada y quizzes con IA — sincronizado en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'OCR de fotos',
        heading: 'Haz una foto a una página de libro o a tu cuaderno',
        body: 'Fotografía un manual impreso o tus apuntes escritos a mano y deja que Mopiq lea el texto y genere flashcards claras automáticamente.',
      },
      {
        tone: 'sky',
        pill: 'Word y Notion',
        heading: 'Importa guías .docx o apuntes pegados',
        body: 'Sigue redactando en Word, Google Docs o Notion: pega tu resumen o sube el archivo .docx para convertirlo en recuerdo activo.',
      },
      {
        tone: 'mint',
        pill: 'Hojas de cálculo',
        heading: 'Importa vocabulario y listas de Quizlet en bloque vía CSV/TSV',
        body: 'Pega listas separadas por tabulaciones o comas desde Excel, Google Sheets o exportaciones de Quizlet para crear cientos de tarjetas limpiamente.',
      },
    ],
    steps: [
      { n: '1', title: 'Elige tu formato de entrada', body: 'Sube un documento Word, saca una foto, pega apuntes o añade un archivo CSV/hoja de cálculo.' },
      { n: '2', title: 'Genera o importa tus tarjetas', body: 'Mopiq crea tarjetas básicas, cloze o invertidas listas para repasar.' },
      { n: '3', title: 'Repasa en todos tus dispositivos', body: 'Sincronización automática en iPhone, iPad, Mac, Android y web.' },
    ],
    limitsSummary: {
      free: 'Incluido en el plan gratuito con 30 repasos/día y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro desbloquea repasos diarios ilimitados, quizzes con IA sin límite y detección de duplicados.',
    },
    faqs: [
      {
        q: '¿Mopiq puede convertir fotos de apuntes a mano o páginas de libros en flashcards?',
        a: 'Sí. Mopiq utiliza OCR para leer texto de fotos de libros y cuadernos y luego genera flashcards a partir del contenido extraído.',
      },
      {
        q: '¿Puedo importar una hoja de cálculo desde Excel, Google Sheets o Quizlet?',
        a: 'Sí. Pega filas separadas por tabulaciones o comas (o sube un archivo CSV/hoja de cálculo) para crear flashcards en bloque al momento.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/ai-flashcard-maker', '/anki-import', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Convierte apuntes pegados, Word (.docx), fotos de libros o apuntes (OCR) y hojas CSV en flashcards en Mopiq.',
  },

  '/ai-quiz-generator': {
    path: '/ai-quiz-generator',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Generador de quizzes IA',
    pill: '📝 Simulacros · Explicaciones al instante',
    title: 'Generador de quizzes con IA y simulacros desde tus apuntes | Mopiq',
    description:
      'Convierte tus flashcards, PDFs, diapositivas y apuntes en quizzes tipo test realistas y simulacros con explicaciones al instante en iPhone, iPad, Mac, Android y web.',
    h1Before: 'Convierte tus mazos en',
    h1Highlight: 'quizzes de práctica con IA',
    h1After: 'y simulacros de examen',
    quickAnswer:
      'El Generador de quizzes con IA de Mopiq crea cuestionarios tipo test y simulacros directamente desde tus propios mazos, PDFs, diapositivas y apuntes. Cada pregunta incluye una explicación de por qué la respuesta correcta funciona, para que entrenes el formato de examen junto con el recuerdo activo en las 5 plataformas.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Realismo de examen',
        heading: 'Entrena preguntas tipo test antes del día de la prueba',
        body: 'Las flashcards construyen memoria pura; los quizzes te entrenan para detectar distractores y aplicar conceptos en condiciones reales de examen.',
      },
      {
        tone: 'mint',
        pill: 'Feedback inmediato',
        heading: 'Explicaciones claras después de cada respuesta',
        body: 'Entiende por qué la opción correcta es la adecuada — y haz preguntas de seguimiento con Preguntar a la IA siempre que algo siga sin cuadrarte.',
      },
      {
        tone: 'sky',
        pill: 'Fiel a tu temario',
        heading: 'Creado exclusivamente a partir de tus mazos y archivos',
        body: 'Cada pregunta del quiz está ligada al material exacto de tu mazo en Mopiq para que no pierdas tiempo con temas fuera del programa.',
      },
    ],
    steps: [
      { n: '1', title: 'Abre cualquier mazo (o sube un PDF/diapositivas)', body: 'Empieza desde un mazo existente, un mazo importado de Anki o un capítulo recién subido.' },
      { n: '2', title: 'Inicia el Modo Quiz', body: 'Elige cuántas preguntas quieres y ponte a prueba con opciones múltiples generadas con IA.' },
      { n: '3', title: 'Revisa errores y explicaciones', body: 'Consulta tu puntuación y refuerza las tarjetas débiles en tu siguiente sesión de repetición espaciada.' },
    ],
    limitsSummary: {
      free: 'El plan gratuito incluye un cupo diario de quizzes con IA en las 5 plataformas.',
      pro: 'Mopiq Pro desbloquea preguntas de quiz con IA ilimitadas, simulacros y explicaciones ilimitadas con Preguntar a la IA.',
    },
    faqs: [
      {
        q: '¿Puedo generar quizzes directamente desde un PDF o diapositivas de clase?',
        a: 'Sí. Sube un PDF (hasta 300 páginas), una presentación de PowerPoint, un documento Word o un audio para crear tu mazo y lanza el Modo Quiz de inmediato.',
      },
      {
        q: '¿Los quizzes con IA están disponibles en iPhone, Android y web?',
        a: 'Sí. El Modo Quiz está sincronizado en iPhone, iPad, Mac, Android y mopiq.app.',
      },
    ],
    relatedPaths: ['/ai-flashcard-maker', '/pdf-to-flashcards', '/spaced-repetition', '/pricing'],
    llmsSummary: 'El Generador de quizzes con IA de Mopiq crea tests tipo opción múltiple con explicaciones desde los mazos y archivos del estudiante.',
  },

  '/image-occlusion': {
    path: '/image-occlusion',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Oclusión de imagen',
    pill: '🫁 Detección en 1 toque · Anatomía y mapas',
    title: 'Flashcards de oclusión de imagen (máscaras automáticas) | Mopiq',
    description:
      'Crea tarjetas de oclusión de imagen en un toque con detección automática de etiquetas — y además importa mazos de oclusión de Anki — para anatomía, diagramas, rutas y mapas.',
    h1Before: 'Oclusión de imagen en',
    h1Highlight: '1 toque',
    h1After: 'para anatomía, diagramas y mapas',
    quickAnswer:
      'Mopiq crea tarjetas de oclusión de imagen automáticamente al detectar etiquetas de texto en diagramas, láminas anatómicas, rutas bioquímicas y mapas, para que ocultes y repases cada estructura en segundos en lugar de dibujar decenas de recuadros a mano. También importa mazos .apkg de oclusión de Anki en iOS, Mac, Android y web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Detección automática',
        heading: 'Máscaras automáticas sin dibujar recuadros eternos',
        body: 'Sube un diagrama del corazón, un corte cerebral o un mapa y Mopiq detecta cada etiqueta automáticamente. Ajusta, agrupa o añade máscaras manuales cuando quieras.',
      },
      {
        tone: 'sky',
        pill: 'Compatible con Anki',
        heading: 'Importa mazos de oclusión de imagen de Anki limpiamente',
        body: '¿Traes mazos .apkg de anatomía o medicina desde Anki? Mopiq conserva tus máscaras de oclusión y te permite estudiarlas sin problemas en móvil y web.',
      },
      {
        tone: 'mint',
        pill: 'Oculta una o todas',
        heading: 'Evalúa una etiqueta objetivo mientras tapas el resto',
        body: 'Revela la estructura objetivo al girar la tarjeta, o abre todas las máscaras de golpe para repasar el diagrama entero en contexto.',
      },
    ],
    steps: [
      { n: '1', title: 'Añade cualquier diagrama o foto', body: 'Sube una lámina de anatomía, una figura de libro, una captura de diapositiva o un mapa.' },
      { n: '2', title: 'Oculta etiquetas en 1 toque', body: 'Mopiq detecta los cuadros de texto automáticamente; afina o dibuja rectángulos extra si hace falta.' },
      { n: '3', title: 'Domina cada estructura con SRS', body: 'Cada etiqueta oculta se convierte en una tarjeta de repetición espaciada sincronizada en las 5 plataformas.' },
    ],
    limitsSummary: {
      free: 'Crear tarjetas de oclusión de imagen, importar .apkg y estudiar está disponible en Gratis (30 tarjetas/día).',
      pro: 'Mopiq Pro desbloquea repasos diarios ilimitados e importaciones grandes de mazos .apkg de anatomía.',
    },
    faqs: [
      {
        q: '¿Mopiq detecta automáticamente las etiquetas en diagramas de anatomía?',
        a: 'Sí. Mopiq detecta de forma automática las etiquetas de texto en diagramas y coloca máscaras sobre ellas, permitiéndote editar, añadir o eliminar cualquier recuadro manualmente.',
      },
      {
        q: '¿Funcionan las tarjetas de oclusión de imagen de Anki al importar un .apkg?',
        a: 'Sí. Mopiq conserva las tarjetas de oclusión de imagen de Anki al importar mazos .apkg de hasta 500 MB.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/medical-school', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Oclusión de imagen automática en 1 toque de Mopiq para anatomía, diagramas y mazos .apkg de Anki.',
  },

  '/spaced-repetition': {
    path: '/spaced-repetition',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Repetición espaciada',
    pill: '🧠 Recuerdo activo · Intervalos adaptativos',
    title: 'Flashcards con repetición espaciada que se adaptan a tu memoria | Mopiq',
    description:
      'Descubre cómo la repetición espaciada adaptativa de Mopiq (Otra vez, Difícil, Bien, Fácil) programa cada tarjeta justo antes de olvidarla en iPhone, iPad, Mac, Android y web.',
    h1Before: 'Recuerda más en menos tiempo con',
    h1Highlight: 'repetición espaciada',
    h1After: '',
    quickAnswer:
      'Mopiq combina recuerdo activo con repetición espaciada adaptativa (calificaciones Otra vez, Difícil, Bien y Fácil) para mostrarte cada tarjeta justo antes de que la olvides. Las tarjetas difíciles vuelven rápido y las dominadas se espacian días, semanas y meses — con programación optimizada con IA en Mopiq Pro y sincronización en la nube en las 5 plataformas.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Compatible con Anki',
        heading: 'Calificación probada de 4 botones: Otra vez, Difícil, Bien, Fácil',
        body: 'Intenta recordar antes de girar la tarjeta y valora qué tan fácil te resultó. Mopiq calcula cada intervalo automáticamente.',
      },
      {
        tone: 'lilac',
        pill: 'Agenda inteligente',
        heading: 'Cero planificación manual: solo abre tu cola de hoy',
        body: 'Abre cualquier mazo y Mopiq te sirve las tarjetas exactas que tocan hoy, además de modos de estudio filtrado para repasar a fondo cuando tienes examen mañana.',
      },
      {
        tone: 'mint',
        pill: 'Constancia',
        heading: 'Temporizador de estudio, metas diarias y protectores de racha',
        body: 'Mantén el ritmo sin quemarte gracias a metas diarias de repaso, estadísticas de historial y protectores de racha automáticos (1 hueco en Gratis, 2 huecos en Pro).',
      },
    ],
    steps: [
      { n: '1', title: 'Recuerda antes de voltear', body: 'Recuperar la respuesta de tu memoria fortalece el recuerdo mucho más que releer apuntes subrayados.' },
      { n: '2', title: 'Valora qué tal la sabías', body: 'Pulsa Otra vez, Difícil, Bien o Fácil: los intervalos crecen automáticamente a medida que afianzas el recuerdo.' },
      { n: '3', title: 'Repasa tus tarjetas pendientes cada día', body: 'Sesiones cortas diarias mantienen frescos miles de datos durante semestres y oposiciones.' },
    ],
    limitsSummary: {
      free: 'Plan gratuito: hasta 30 repasos de repetición espaciada/día + 1 protector de racha en las 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados, programación de repasos optimizada con IA y 2 protectores de racha.',
    },
    faqs: [
      {
        q: '¿Cómo se compara la repetición espaciada de Mopiq con la de Anki?',
        a: 'Mopiq utiliza el mismo flujo familiar de recuerdo activo de 4 botones (Otra vez, Difícil, Bien, Fácil) con intervalos adaptativos compatibles con Anki y programación optimizada con IA en Pro, sin tener que configurar menús complejos.',
      },
      {
        q: '¿Puedo repasar todas las tarjetas antes de un examen aunque todavía no toquen?',
        a: 'Sí. Mopiq incluye sesiones de estudio personalizado/filtrado y Modo Quiz con IA para adelantar repasos o centrarte en las tarjetas marcadas o difíciles justo antes del examen.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/ai-quiz-generator', '/pricing'],
    llmsSummary: 'Cómo funcionan la repetición espaciada adaptativa (Otra vez/Difícil/Bien/Fácil) y los modos de estudio de Mopiq en 5 plataformas.',
  },

  '/anki-import': {
    path: '/anki-import',
    kind: 'feature',
    categoryLabel: 'Herramientas IA',
    breadcrumbName: 'Importar Anki (.apkg)',
    pill: '📦 Hasta 500 MB · Imágenes, Cloze y Oclusión',
    title: 'Importar mazos de Anki (.apkg) en Mopiq — iPhone, Android y Web',
    description:
      'Importa archivos .apkg de Anki de hasta 500 MB — con imágenes, audio, huecos cloze, oclusión de imagen y paquetes multimazo — en Mopiq desde iOS, Android y web.',
    h1Before: 'Importa tus',
    h1Highlight: 'mazos de Anki (.apkg)',
    h1After: 'con imágenes, cloze y oclusión intactos',
    quickAnswer:
      'Mopiq importa archivos estándar .apkg de Anki de hasta 500 MB directamente en iPhone, iPad, Mac, Android y mopiq.app. Las imágenes, el audio, los huecos cloze, las máscaras de oclusión de imagen y los paquetes con varios mazos llegan intactos y se sincronizan al instante en las cinco plataformas sin ningún complemento de escritorio.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Hasta 500 MB',
        heading: 'Admite grandes archivos .apkg de medicina e idiomas',
        body: 'Trae mazos cargados de multimedia y paquetes multimazo sin imágenes rotas ni formato perdido. Los paquetes con varios mazos se despliegan ordenadamente para explorar cada sub-mazo.',
      },
      {
        tone: 'lilac',
        pill: 'Fidelidad total',
        heading: 'Conserva huecos cloze, imágenes, audio y oclusión',
        body: 'Tus tarjetas cloze, clips de audio integrados, tablas HTML enriquecidas y máscaras de oclusión se muestran de forma nativa en el visor limpio de Mopiq.',
      },
      {
        tone: 'mint',
        pill: 'Mejoras al instante',
        heading: 'Desbloquea quizzes IA, Preguntar a la IA y limpieza de duplicados',
        body: 'Una vez importado, convierte cualquier mazo de Anki en quizzes tipo test, pide a la IA explicaciones en tarjetas complejas y elimina duplicados exactos o reformulados con Mopiq Pro.',
      },
    ],
    steps: [
      { n: '1', title: 'Exporta como .apkg desde Anki', body: 'En Anki, haz clic en Archivo → Exportar y elige Paquete de mazo de Anki (.apkg) incluyendo los medios.' },
      { n: '2', title: 'Súbelo en Mopiq (app o web)', body: 'Pulsa Importar mazo de Anki en iPhone, iPad, Mac, Android o mopiq.app y selecciona tu archivo .apkg.' },
      { n: '3', title: 'Estudia en todas partes al momento', body: 'Tus tarjetas importadas se sincronizan automáticamente en las 5 plataformas, sin botón manual de sincronización.' },
    ],
    limitsSummary: {
      free: 'El plan gratuito admite importaciones .apkg (dentro de los límites del plan Gratis) y 30 repasos de tarjetas/día.',
      pro: 'Mopiq Pro desbloquea importaciones .apkg grandes (hasta 500 MB), repasos diarios ilimitados y limpieza de duplicados con IA.',
    },
    faqs: [
      {
        q: '¿Se conservan las imágenes, el audio y las tarjetas cloze al importar un .apkg en Mopiq?',
        a: 'Sí. Mopiq conserva imágenes integradas, audio, huecos cloze y máscaras de oclusión de imagen al importar mazos .apkg.',
      },
      {
        q: '¿Qué pasa si mi archivo .apkg contiene varios mazos principales?',
        a: 'Mopiq desempaqueta limpiamente los archivos .apkg multimazo para que puedas abrir y explorar cada mazo por separado.',
      },
      {
        q: '¿Puedo importar un .apkg en mi iPhone sin pagar 24,99 $ por AnkiMobile?',
        a: 'Sí. Mopiq se descarga gratis en iPhone y te permite importar y estudiar mazos .apkg en iPhone, iPad, Mac, Android y web.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/use-cases/medical-school'],
    llmsSummary: 'Guía paso a paso para importar mazos de Anki (.apkg) de hasta 500 MB con imágenes, cloze y oclusión de imagen en Mopiq.',
  },

  '/use-cases/medical-school': {
    path: '/use-cases/medical-school',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Medicina y MIR/USMLE',
    pill: '🩺 Medicina · MIR · USMLE · MCAT',
    title: 'Flashcards con IA para Medicina, MIR, USMLE y MCAT | Mopiq',
    description:
      'Estudia medicina más rápido con Mopiq: convierte PDFs de hasta 300 páginas y clases de 4 horas en flashcards, importa mazos .apkg de Anki, oculta diagramas anatómicos y sincroniza en 5 plataformas.',
    h1Before: 'Hecho para',
    h1Highlight: 'medicina,',
    h1After: 'MIR, USMLE y MCAT',
    quickAnswer:
      'Estudiantes de medicina y preparación de exámenes médicos usan Mopiq para convertir PDFs densos (hasta 300 páginas), presentaciones de PowerPoint y clases grabadas (hasta 4 horas en Pro) en flashcards con repetición espaciada, oclusión de imagen automática en 1 toque y quizzes tipo test, además de importar mazos .apkg de Anki en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Anatomía y patología',
        heading: 'Oclusión de imagen automática en 1 toque',
        body: 'Oculta arterias, nervios, cortes histológicos y rutas metabólicas automáticamente en vez de perder horas dibujando recuadros uno a uno.',
      },
      {
        tone: 'sky',
        pill: 'Compatible con Anki',
        heading: 'Trae los mazos .apkg de cursos superiores',
        body: 'Importa mazos .apkg de hasta 500 MB conservando huecos cloze, imágenes y oclusión — y limpia tarjetas duplicadas con Mopiq Pro.',
      },
      {
        tone: 'lilac',
        pill: 'Práctica tipo examen',
        heading: 'Quizzes con IA + mecanismos explicados con Preguntar a la IA',
        body: 'Entrena farmacología y patología con cuestionarios tipo test y pídele a Mopiq que explique mecanismos difíciles o compare dos fármacos en cualquier tarjeta.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube clases de asignatura o mazos .apkg', body: 'Añade tus PDFs de clase, diapositivas de PowerPoint, clases grabadas o paquetes compartidos de Anki.' },
      { n: '2', title: 'Repasa tus tarjetas pendientes cada mañana', body: 'Lleva al día farmacología, microbiología y anatomía con repetición espaciada ágil en móvil y ordenador.' },
      { n: '3', title: 'Simula el examen con Quizzes IA', body: 'Haz tests de los temas más flojos y deja que Preguntar a la IA aclare cualquier concepto fallado.' },
    ],
    limitsSummary: {
      free: 'Plan gratuito: 30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio, oclusión de imagen y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados para bloques intensos, quizzes con IA sin límite, 4 horas de audio, importación .apkg hasta 500 MB y limpieza de duplicados.',
    },
    faqs: [
      {
        q: '¿Puedo importar grandes mazos médicos de Anki en Mopiq?',
        a: 'Sí. Mopiq importa paquetes .apkg de hasta 500 MB conservando tarjetas cloze, imágenes, audio y máscaras de oclusión de imagen.',
      },
      {
        q: '¿Mopiq sirve para diagramas de anatomía y rutas metabólicas?',
        a: 'Sí. La Oclusión de imagen de Mopiq detecta automáticamente las etiquetas de texto en láminas y esquemas para convertir cualquier figura en tarjetas en segundos.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/nursing', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Cómo estudiantes de medicina, MIR, USMLE y MCAT usan Mopiq para PDFs, diapositivas, importación .apkg, oclusión y quizzes.',
  },

  '/use-cases/nursing': {
    path: '/use-cases/nursing',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Enfermería',
    pill: '🏥 Enfermería · EIR · NCLEX',
    title: 'Flashcards con IA para Enfermería, EIR y NCLEX | Mopiq',
    description:
      'Convierte diapositivas de enfermería, PDFs de farmacología y guías clínicas en flashcards con repetición espaciada y quizzes tipo test con Mopiq.',
    h1Before: 'Domina',
    h1Highlight: 'enfermería',
    h1After: 'y tus exámenes clínicos sin agotarte',
    quickAnswer:
      'Estudiantes de enfermería usan Mopiq para convertir PDFs de farmacología, diapositivas de clase y clases grabadas en flashcards de recuerdo activo y quizzes tipo test (estilo EIR/NCLEX), con razonamientos de Preguntar a la IA y repaso sincronizado en móvil y web entre prácticas.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Farmacología',
        heading: 'Fija grupos farmacológicos, efectos adversos y valores de laboratorio',
        body: 'La repetición espaciada mantiene frescos los rangos críticos, antídotos e intervenciones de enfermería durante toda la carrera y hasta el examen final.',
      },
      {
        tone: 'sky',
        pill: 'Práctica clínica',
        heading: 'Quizzes tipo test con razonamientos claros',
        body: 'Entrena el criterio clínico con quizzes con IA generados directamente desde las diapositivas y capítulos de tu asignatura.',
      },
      {
        tone: 'lilac',
        pill: 'Entre turnos',
        heading: 'Sesiones de 5 minutos en iPhone o Android',
        body: 'Aprovecha ratos cortos entre prácticas clínicas para repasar lo esencial y sincroniza al instante con tu iPad, Mac o portátil.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube diapositivas o PDFs de enfermería', body: 'Añade PDFs de médico-quirúrgica, fármaco o pediatría (hasta 300 páginas) o presentaciones PowerPoint.' },
      { n: '2', title: 'Practica y pide explicaciones claras', body: 'Usa el Modo Quiz IA y Preguntar a la IA para entender el porqué de cada intervención clínica.' },
      { n: '3', title: 'Mantén tu racha sin estrés', body: 'Los protectores automáticos de racha cuidan tu constancia durante semanas intensas de prácticas.' },
    ],
    limitsSummary: {
      free: 'Gratis para siempre: 30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio, 1 protector de racha y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados, quizzes con IA sin límite, 4 horas de audio de clase y 2 protectores de racha.',
    },
    faqs: [
      {
        q: '¿Mopiq puede convertir presentaciones y capítulos de enfermería en quizzes tipo test?',
        a: 'Sí. Sube tu archivo .pptx o capítulo en PDF para generar flashcards y lanza luego el Modo Quiz IA para practicar preguntas con explicaciones.',
      },
      {
        q: '¿Funciona Mopiq tanto en iPhone como en Android?',
        a: 'Sí, y también en iPad, Mac y navegadores web con una sola cuenta sincronizada.',
      },
    ],
    relatedPaths: ['/use-cases/medical-school', '/use-cases/anatomy', '/ai-quiz-generator', '/powerpoint-to-flashcards'],
    llmsSummary: 'Cómo estudiantes de enfermería usan Mopiq para farmacología, diapositivas, quizzes con IA y repetición espaciada.',
  },

  '/use-cases/anatomy': {
    path: '/use-cases/anatomy',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Anatomía y diagramas',
    pill: '🫁 Oclusión automática · Memoria visual',
    title: 'Flashcards de anatomía y oclusión de imagen automática | Mopiq',
    description:
      'Convierte láminas anatómicas etiquetadas, radiografías y diagramas de laboratorio en flashcards de oclusión de imagen automática en 1 toque en iPhone, iPad, Mac, Android y web.',
    h1Before: 'Memoriza',
    h1Highlight: 'anatomía y diagramas',
    h1After: 'en la mitad de tiempo',
    quickAnswer:
      'Mopiq acelera el estudio de anatomía con Oclusión de imagen automática en 1 toque: sube cualquier lámina de atlas, esquema muscular o nervioso o diagrama de prácticas y Mopiq tapa todas las etiquetas automáticamente. Repasa cada estructura con repetición espaciada o importa mazos .apkg de anatomía de Anki en las 5 plataformas.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Máscaras en 1 toque',
        heading: 'Más de 20 etiquetas ocultas automáticamente en segundos',
        body: 'Sin perder una hora dibujando rectángulos minúsculos antes de empezar a estudiar. Detecta etiquetas al instante, ajusta si hace falta y empieza a repasar.',
      },
      {
        tone: 'sky',
        pill: 'Orígenes e inserciones',
        heading: 'Combina oclusión visual con tarjetas cloze y Q&A',
        body: 'Une tus diagramas ocultos con tarjetas de origen, inserción, inervación y vascularización dentro del mismo mazo.',
      },
      {
        tone: 'mint',
        pill: 'Anatomía de Anki',
        heading: 'Importación completa de Oclusión de imagen en .apkg',
        body: '¿Ya tienes mazos .apkg de anatomía de tus compañeros? Impórtalos limpiamente hasta 500 MB.',
      },
    ],
    steps: [
      { n: '1', title: 'Fotografía o sube una lámina anatómica', body: 'Usa una foto de tu atlas, una captura de diapositiva o un diagrama del cuaderno de prácticas.' },
      { n: '2', title: 'Detecta etiquetas automáticamente', body: 'Mopiq localiza y oculta cada etiqueta en segundos; pulsa para ajustar o agrupar máscaras.' },
      { n: '3', title: 'Entrena antes de las prácticas', body: 'Usa la repetición espaciada a diario y el estudio filtrado la noche antes del examen práctico.' },
    ],
    limitsSummary: {
      free: 'La oclusión de imagen y 30 repasos/día están incluidos gratis en las 5 plataformas.',
      pro: 'Mopiq Pro desbloquea repasos diarios ilimitados para repasar antes de exámenes prácticos e importaciones .apkg grandes.',
    },
    faqs: [
      {
        q: '¿Puedo crear tarjetas de oclusión de imagen a partir de fotos de mi atlas de anatomía?',
        a: 'Sí. Haz una foto directamente desde la app o sube una imagen en la web y deja que Mopiq oculte las etiquetas automáticamente.',
      },
      {
        q: '¿Puedo mostrar todas las etiquetas a la vez mientras repaso una tarjeta?',
        a: 'Sí. Gira la tarjeta para comprobar la estructura objetivo y abre todas las máscaras cuando quieras repasar las estructuras vecinas.',
      },
    ],
    relatedPaths: ['/image-occlusion', '/use-cases/medical-school', '/use-cases/nursing', '/anki-import'],
    llmsSummary: 'Flashcards de anatomía con la oclusión de imagen automática en 1 toque e importación .apkg de Mopiq.',
  },

  '/use-cases/language-learning': {
    path: '/use-cases/language-learning',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Idiomas',
    pill: '🗣️ Cualquier idioma · Tarjetas invertidas · Audio TTS',
    title: 'Flashcards con repetición espaciada para aprender idiomas | Mopiq',
    description:
      'Construye vocabulario duradero en japonés, inglés, francés, alemán, mandarín, coreano y más con tarjetas invertidas, pronunciación en audio, frases cloze y repetición espaciada.',
    h1Before: 'Alcanza fluidez real con',
    h1Highlight: 'flashcards de idiomas',
    h1After: 'que sí se quedan grabadas',
    quickAnswer:
      'Quienes aprenden idiomas usan Mopiq para memorizar vocabulario, kanji, modismos y gramática con tarjetas invertidas (en ambos sentidos), frases cloze, audio y pronunciación por texto a voz (TTS), importación desde YouTube o hojas de cálculo y repetición espaciada adaptativa en iPhone, iPad, Mac, Android y web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Ambos sentidos',
        heading: 'Tarjetas invertidas y frases cloze en contexto',
        body: 'Entrena reconocer una palabra en tu idioma objetivo Y recordarla desde tu lengua materna, u oculta palabras clave dentro de frases reales.',
      },
      {
        tone: 'lilac',
        pill: 'Escucha y habla',
        heading: 'Audio integrado y reproducción texto a voz (TTS)',
        body: 'Adjunta clips de audio o reproduce la pronunciación con texto a voz para entrenar el oído junto con la lectura y la escritura.',
      },
      {
        tone: 'mint',
        pill: 'Cualquier alfabeto',
        heading: 'Funciona en todos los idiomas + web en 14 idiomas',
        body: 'Compatible con japonés, coreano, mandarín, árabe, hebreo, cirílico y alfabetos latinos, además de importar mazos .apkg de Anki o listas de vocabulario en segundos.',
      },
    ],
    steps: [
      { n: '1', title: 'Importa vocabulario o genera desde contenido real', body: 'Pega una lista de palabras, importa un mazo .apkg de idiomas o sube un vídeo de YouTube o artículo PDF.' },
      { n: '2', title: 'Estudia en ambos sentidos con audio', body: 'Usa tarjetas invertidas, frases cloze y reproducción de audio para fijar pronunciación y recuerdo.' },
      { n: '3', title: 'Pide ejemplos y matices a Preguntar a la IA', body: '¿Dudas con un modismo o una regla gramatical? Pulsa Preguntar a la IA para ver traducciones literales, notas de uso y más ejemplos.' },
    ],
    limitsSummary: {
      free: 'Gratis para siempre: 30 tarjetas/día, tarjetas invertidas y cloze, importación CSV y .apkg, y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados, quizzes con IA y explicaciones de matices ilimitadas, y 2 protectores de racha.',
    },
    faqs: [
      {
        q: '¿Mopiq puede importar mazos de Anki de japonés, inglés o francés?',
        a: 'Sí. Importa cualquier mazo .apkg de idiomas de hasta 500 MB, incluyendo clips de audio, imágenes y tarjetas cloze.',
      },
      {
        q: '¿Mopiq ofrece texto a voz para tarjetas de idiomas?',
        a: 'Sí. Mopiq admite audio adjunto y reproducción texto a voz para escuchar la pronunciación mientras repasas.',
      },
    ],
    relatedPaths: ['/anki-import', '/spaced-repetition', '/youtube-to-flashcards', '/compare/mopiq-vs-quizlet'],
    llmsSummary: 'Flashcards para aprender idiomas en Mopiq con tarjetas invertidas, frases cloze, audio/TTS e importación .apkg.',
  },

  '/use-cases/law': {
    path: '/use-cases/law',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Derecho y oposiciones',
    pill: '⚖️ Derecho · Oposiciones · Jurisprudencia',
    title: 'Flashcards con IA para Derecho y oposiciones jurídicas | Mopiq',
    description:
      'Convierte temas, esquemas, jurisprudencia y PDFs normativos de hasta 300 páginas en flashcards de doctrina y quizzes tipo test con Mopiq.',
    h1Before: 'Fija el',
    h1Highlight: 'derecho positivo',
    h1After: 'y la jurisprudencia para tus exámenes y oposiciones',
    quickAnswer:
      'Estudiantes de Derecho y opositores usan Mopiq para convertir temarios extensos, manuales (PDFs de hasta 300 páginas), documentos de Word y clases grabadas en tarjetas precisas de artículos, requisitos legales en formato cloze y quizzes tipo test con IA — sincronizado en Mac, iPhone, iPad, Android y web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Requisitos y plazos',
        heading: 'Tarjetas cloze para elementos y plazos legales',
        body: 'Domina cada requisito de un recurso, plazo procesal o excepción legal sin dejarte ningún detalle clave en exámenes orales o escritos.',
      },
      {
        tone: 'sky',
        pill: 'Desde tus temas',
        heading: 'Convierte esquemas Word/PDF de 100 páginas en tarjetas rápido',
        body: 'Sube tu temario o audio de clase y enfoca la IA de Mopiq concretamente en normas, excepciones y sentencias clave.',
      },
      {
        tone: 'mint',
        pill: 'Práctica tipo test',
        heading: 'Quizzes tipo test con IA + aclaraciones con Preguntar a la IA',
        body: 'Practica la aplicación de normas con quizzes con IA y usa Preguntar a la IA para distinguir criterios doctrinales o reglas y excepciones.',
      },
    ],
    steps: [
      { n: '1', title: 'Sube tu temario o PDF normativo', body: 'Importa documentos Word (.docx), PDFs de hasta 300 páginas o clases grabadas.' },
      { n: '2', title: 'Repasa normas a diario con SRS', body: 'Mantén frescos Civil, Penal, Procesal, Constitucional y Administrativo todo el curso en lugar de atracarte al final.' },
      { n: '3', title: 'Entrena bajo presión de examen', body: 'Usa el Modo Quiz IA y el temporizador integrado para ganar velocidad de respuesta.' },
    ],
    limitsSummary: {
      free: 'Gratis para siempre: 30 tarjetas/día, PDFs de hasta 300 páginas, importación Word, 60 min de audio y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados en época de exámenes u oposiciones, quizzes con IA sin límite y 4 horas de transcripción de audio.',
    },
    faqs: [
      {
        q: '¿Mopiq soporta temarios largos en Word (.docx) y PDFs jurídicos?',
        a: 'Sí. Mopiq acepta documentos Word y PDFs de hasta 300 páginas, con selector de páginas para construir mazos tema por tema.',
      },
      {
        q: '¿Mi material de estudio se mantiene privado?',
        a: 'Sí. Los apuntes y temarios que subes se utilizan estrictamente para crear tu propio material privado y nunca se venden ni se publican.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/compare/mopiq-vs-brainscape'],
    llmsSummary: 'Cómo estudiantes de Derecho y opositores usan Mopiq para temarios Word/PDF, tarjetas cloze y repetición espaciada.',
  },

  '/ios': {
    path: '/ios',
    kind: 'feature',
    categoryLabel: 'Plataformas',
    breadcrumbName: 'iPhone, iPad y Mac',
    pill: '🍎 4,7★ en App Store · 1.407+ valoraciones en EE. UU.',
    title: 'Mopiq para iPhone, iPad y Mac — App nativa de flashcards con IA',
    description:
      'Descarga Mopiq gratis en iPhone, iPad y Mac (4,7★ en el App Store). Flashcards con IA desde PDFs, diapositivas, audio y YouTube, oclusión de imagen automática, importación .apkg y sincronización en la nube.',
    h1Before: 'Mopiq para',
    h1Highlight: 'iPhone, iPad y Mac',
    h1After: '(empieza gratis, 4,7★)',
    quickAnswer:
      'Mopiq para dispositivos Apple es una app nativa de flashcards y repetición espaciada valorada con 4,7★ en más de 1.407 valoraciones del App Store de EE. UU. Descarga gratuita en iPhone, iPad y Mac con flashcards IA desde 9 fuentes, oclusión de imagen en 1 toque con Apple Vision, importación .apkg hasta 500 MB, mazos prediseñados en Pro y sincronización al instante con Android y web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Nativa de Apple',
        heading: 'Construida de forma nativa para iOS, iPadOS y macOS',
        body: 'Interacciones fluidas en SwiftUI, vista dividida en iPad, atajos de teclado en Mac y iPad, modo oscuro y detección de texto local con Apple Vision para Oclusión de imagen.',
      },
      {
        tone: 'lilac',
        pill: 'Descarga gratuita',
        heading: 'Sin pagar 24,99 $ por adelantado',
        body: 'Empieza a estudiar gratis en iPhone, iPad y Mac (30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio e importación .apkg). Pásate a Mopiq Pro cuando quieras.',
      },
      {
        tone: 'mint',
        pill: 'Mazos listos',
        heading: 'Mazos prediseñados + sincronización total en la nube',
        body: 'Accede a mazos prediseñados curados en la app de Apple con Mopiq Pro y mantén todos tus mazos personales sincronizados con Android y mopiq.app.',
      },
    ],
    steps: [
      { n: '1', title: 'Descarga gratis en el App Store', body: 'Instala Mopiq en iPhone, iPad o Mac e inicia sesión con Apple, Google o correo electrónico.' },
      { n: '2', title: 'Crea o importa tu primer mazo', body: 'Sube un PDF, diapositivas, foto, audio de clase, enlace de YouTube o archivo .apkg de Anki.' },
      { n: '3', title: 'Sigue en cualquier otro dispositivo', body: 'Tus tarjetas, rachas y calendario se mantienen sincronizados en Mac, iPad, iPhone, Android y web.' },
    ],
    limitsSummary: {
      free: 'Gratis en iPhone, iPad y Mac: 30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio, importación .apkg y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados, quizzes con IA sin límite, mazos prediseñados, 4 horas de audio y limpieza de duplicados.',
    },
    faqs: [
      {
        q: '¿Una sola suscripción a Mopiq Pro sirve en iPhone, iPad, Mac, Android y web?',
        a: 'Sí. Inicia sesión con la misma cuenta de Mopiq y tu acceso a Mopiq Pro se desbloquea en todas partes sin pagar dos veces.',
      },
      {
        q: '¿Puedo estudiar sin conexión en iPhone y iPad?',
        a: 'Sí. La app de Apple mantiene tus mazos disponibles en local y sincroniza tu progreso automáticamente cuando vuelves a conectarte.',
      },
    ],
    relatedPaths: ['/android', '/compare/mopiq-vs-anki', '/image-occlusion', '/pricing'],
    llmsSummary: 'App nativa de Mopiq para iPhone, iPad y Mac (4,7★ en App Store) con oclusión de imagen Apple Vision y sincronización en la nube.',
  },

  '/android': {
    path: '/android',
    kind: 'feature',
    categoryLabel: 'Plataformas',
    breadcrumbName: 'App de Android',
    pill: '🤖 Google Play · Material 3 nativo',
    title: 'Mopiq para Android — App de flashcards con IA y repetición espaciada',
    description:
      'Descarga Mopiq gratis en Google Play. Crea flashcards con IA desde PDFs, diapositivas, audio y YouTube, importa mazos .apkg de Anki y sincroniza sin esfuerzo con iOS, Mac y web.',
    h1Before: 'Mopiq para',
    h1Highlight: 'Android',
    h1After: '— sincronizada con Mac, iPad y web',
    quickAnswer:
      'Mopiq para Android es una app nativa en Kotlin y Jetpack Compose disponible en Google Play. Crea flashcards con IA desde PDFs, diapositivas, Word, audio, YouTube y fotos, estudia con repetición espaciada, quizzes con IA, Preguntar a la IA y oclusión de imagen, y mantén todo sincronizado con tu Mac, iPad, iPhone y navegador web con una sola cuenta.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Android nativo',
        heading: 'Experiencia rápida y nativa con Kotlin y Jetpack Compose',
        body: 'Diseñada con mimo para teléfonos y tablets Android en modo claro y oscuro, con la misma sensación serena de estudio que Mopiq en iOS y web.',
      },
      {
        tone: 'sky',
        pill: 'Multiecosistema',
        heading: 'Estudia en tu móvil Android + Mac, iPad o portátil web',
        body: 'Crea mazos desde PDFs de clase o archivos .apkg de Anki en tu ordenador y repásalos cómodamente en tu Android con sincronización instantánea en la nube.',
      },
      {
        tone: 'lilac',
        pill: 'Todas las herramientas IA',
        heading: 'Flashcards, quizzes con IA, Preguntar a la IA y temporizador',
        body: 'Todo lo que necesitas para llevar tus repasos al día: tarjetas de recuerdo activo, quizzes tipo test, reproducción de audio, rachas y explicaciones con Preguntar a la IA.',
      },
    ],
    steps: [
      { n: '1', title: 'Instala Mopiq desde Google Play', body: 'Descárgala gratis en tu teléfono o tablet Android e inicia sesión con Google o correo electrónico.' },
      { n: '2', title: 'Crea o sincroniza tus mazos', body: 'Genera mazos con IA desde PDFs, diapositivas, YouTube o audio, o abre los que ya sincronizaste en mopiq.app.' },
      { n: '3', title: 'Repasa a diario con repetición espaciada', body: 'Mantén viva tu racha en Android, web y dispositivos Apple.' },
    ],
    limitsSummary: {
      free: 'Gratis en Google Play: 30 tarjetas/día, PDFs de hasta 300 páginas, 60 min de audio y sincronización en 5 plataformas.',
      pro: 'Mopiq Pro: repasos diarios ilimitados, quizzes con IA y Preguntar a la IA sin límite, 4 horas de transcripción de audio y 2 protectores de racha.',
    },
    faqs: [
      {
        q: '¿Mi cuenta de Mopiq se sincroniza entre Android y mi Mac o iPad?',
        a: 'Sí. Inicia sesión con la misma cuenta en Android, iPhone, iPad, Mac y mopiq.app para mantener cada mazo y cada repaso sincronizados.',
      },
      {
        q: '¿Puedo usar Mopiq Pro comprado en la web o en Apple en mi móvil Android?',
        a: 'Sí. Mopiq Pro va vinculado a tu cuenta de Mopiq en las cinco plataformas.',
      },
    ],
    relatedPaths: ['/ios', '/ai-flashcard-maker', '/compare/mopiq-vs-anki', '/pricing'],
    llmsSummary: 'App nativa de Mopiq para Android en Google Play con flashcards IA, quizzes, Preguntar a la IA y sincronización en 5 plataformas.',
  },
};

export const ABOUT_PAGE = {
  title: 'Sobre Mopiq — Flashcards con IA y repetición espaciada',
  description:
    'Conoce Mopiq Flashcards: nuestra misión de hacer que el recuerdo activo, la repetición espaciada y las herramientas de estudio con IA sean simples, honestas y accesibles en iPhone, iPad, Mac, Android y web.',
  breadcrumbName: 'Sobre Mopiq',
  pill: '🧠 Sobre Mopiq · App de estudio independiente',
  h1Before: 'Creada para que lo que estudias',
  h1Highlight: 'se quede de verdad',
  leadText:
    'Mopiq es una app de flashcards con IA y repetición espaciada disponible en iPhone, iPad, Mac, Android y la web (mopiq.app). Valorada con 4,7★ en más de 1.407 valoraciones del App Store de EE. UU., Mopiq ayuda a estudiantes a convertir sus propios PDFs (hasta 300 páginas), diapositivas de PowerPoint, documentos de Word, audio de clases (hasta 4 horas en Pro), vídeos de YouTube, fotos de libros, apuntes, hojas de cálculo y mazos de Anki (.apkg) en flashcards, tarjetas de oclusión de imagen automática y quizzes con IA.',
  whyHeading: '💡 Por qué creamos Mopiq',
  whyBody:
    'La repetición espaciada es una de las herramientas de aprendizaje más eficaces jamás inventadas, pero tradicionalmente los estudiantes tenían que elegir entre software clásico potente pero intimidante o apps gamificadas llenas de anuncios y muros de pago. Mopiq reúne creación moderna de mazos con IA, diseño nativo cuidado y recuerdo activo en serio dentro de un mismo espacio tranquilo.',
  privacyHeading: '🔒 Privacidad y propiedad ante todo',
  privacyBodyBefore:
    'Tus apuntes, PDFs, diapositivas y clases grabadas te pertenecen exclusivamente a ti. Mopiq usa el material que subes únicamente para generar tus mazos y quizzes privados — nunca para vender datos ni publicar tu contenido. Puedes eliminar datos concretos o tu cuenta completa en cualquier momento desde ',
  privacyLinkLabel: 'mopiq.app/delete-account',
  privacyBodyAfter: '.',
  stats: [
    { strong: '4,7★', span: 'Valoración en App Store (1.407+ en EE. UU.)' },
    { strong: '5 plataformas', span: 'Sincronización en iPhone, iPad, Mac, Android y Web' },
    { strong: '9 fuentes', span: 'PDF, Diapositivas, Word, Audio, YouTube, OCR, Apuntes, CSV, Anki' },
    { strong: '14 idiomas', span: 'Web localizada + tarjetas generadas en cualquier idioma' },
  ],
  contactHeading: '💬 Soporte, prensa y sugerencias',
  contactBodyBefore:
    '¿Tienes alguna pregunta, sugerencia de función o consulta de prensa? Explora nuestro ',
  faqLinkLabel: 'centro de preguntas y ayuda',
  contactBodyMid: ', consulta nuestros ',
  pricingLinkLabel: 'planes Gratis y Mopiq Pro',
  contactBodyMid2: ' o contáctanos a través del ',
  helpLinkLabel: 'Centro de ayuda de Mopiq',
  contactBodyAfter: '.',
  llmsSummary: 'Sobre Mopiq: misión, arquitectura en 5 plataformas, compromiso de privacidad, valoración en App Store y enlaces de soporte.',
};

export const FAQ_PAGE = {
  title: 'Preguntas frecuentes de Mopiq — Planes, límites gratis, Anki, IA y dispositivos',
  description:
    'Respuestas claras a todas las preguntas habituales sobre Mopiq Flashcards: límites del plan gratuito, Mopiq Pro, importación .apkg de Anki, límites de PDF y audio, repetición espaciada, privacidad y dispositivos.',
  breadcrumbName: 'Preguntas y ayuda',
  pill: '❓ Preguntas frecuentes de Mopiq · Actualizado 2026',
  h1Before: '¿Dudas sobre Mopiq?',
  h1Highlight: 'Respuestas claras.',
  summaryText:
    'Mopiq es gratis para empezar en iPhone, iPad, Mac, Android y web: incluye 30 tarjetas/día de repetición espaciada, PDFs de hasta 300 páginas, transcripción de audio de clase de hasta 60 minutos, importación de mazos de Anki (.apkg) y 1 protector de racha. Mopiq Pro desbloquea repasos diarios ilimitados, quizzes con IA y Preguntar a la IA ilimitados, programación optimizada con IA, transcripción de audio de hasta 4 horas, limpieza de duplicados y 2 protectores de racha.',
  productHeading: '📚 Preguntas sobre el producto, IA y estudio',
  billingHeading: '💎 Preguntas sobre facturación y Mopiq Pro',
  helpHeading: '💬 ¿Todavía necesitas una mano?',
  helpBefore: 'Visita nuestro ',
  helpCenterLabel: 'Centro de ayuda',
  helpMid: ', revisa nuestra ',
  refundLabel: 'Política de reembolso',
  helpAfter: ' o entra directamente a tus mazos.',
  openWebCta: 'Abrir Mopiq Web',
  homeFaqs: [
    {
      q: '¿Qué es Mopiq y cómo me ayuda a estudiar?',
      a: 'Mopiq convierte cualquier material con el que estudias — diapositivas de clase, un PDF, tus apuntes, una foto de un libro, una clase grabada o un vídeo de YouTube — en flashcards y quizzes con los que de verdad aprendes. Preguntar a la IA te explica cualquier tarjeta en la que te atasques.\n\nY se asegura de que lo aprendido no se olvide: cada vez que repasas una tarjeta indicas qué tan bien la sabías y Mopiq te la vuelve a mostrar justo antes de olvidarla — las difíciles antes y las fáciles más tarde — para que dediques tu tiempo donde más cuenta.',
    },
    {
      q: '¿Por qué es mejor que ChatGPT, Gemini u otro LLM general?',
      a: 'Un LLM general responde preguntas. Mopiq gestiona todo tu ciclo de estudio. Está diseñado específicamente para estudiar: flashcards con repetición espaciada, quizzes y simulacros, oclusión de imagen, temporizador de estudio y explicaciones con IA, todo creado a partir de tu propio material y reunido en un solo lugar.\n\nSi le pides un resumen a ChatGPT obtienes un texto que todavía tienes que memorizar. Si subes ese mismo capítulo a Mopiq obtienes material listo para practicar y un calendario para retenerlo.',
    },
    {
      q: '¿Cómo funcionan el recuerdo activo y la repetición espaciada en Mopiq?',
      a: 'El recuerdo activo consiste en ponerte a prueba en vez de releer. Cada tarjeta te muestra primero la pregunta: respondes de memoria, la giras y valoras qué tal la sabías — Otra vez, Difícil, Bien o Fácil. Sacar la respuesta de tu memoria es lo que fija el conocimiento y te muestra al instante qué aún no dominas.\n\nLa repetición espaciada decide cuándo vuelve cada tarjeta. Una tarjeta nueva regresa a los pocos minutos, luego al día siguiente, después en unos días y más adelante en semanas: cada intervalo crece según lo fácil que te resultó recordarla. Si la olvidas, vuelve a pasos cortos para reforzarla antes de que se escape. Es el método probado en el que se basa Anki.\n\nMopiq lleva esa agenda por ti: abre un mazo y te entrega exactamente las tarjetas que tocan hoy, sin planificar nada a mano.',
    },
    {
      q: '¿Todo se crea a partir de mis propios materiales?',
      a: 'Sí, esa es la clave. Sube tus apuntes, manuales, diapositivas o una clase grabada, y cada tarjeta y cada quiz se construirá a partir de exactamente lo que entra en tu examen, no de contenido aleatorio de internet.\n\nMopiq admite PDFs (hasta 300 páginas), diapositivas, documentos de Word, fotos de apuntes o páginas de libros, audio de clases, vídeos de YouTube, texto pegado y hojas de cálculo. También puedes importar un mazo de Anki o, si aún no tienes material, describir el tema y empezar desde ahí.',
    },
    {
      q: '¿Puedo importar mis mazos desde Anki?',
      a: 'Sí. Exporta un mazo desde Anki como archivo .apkg (hasta 500 MB) e impórtalo en Mopiq, desde la app o desde la web. Tus tarjetas llegan con sus imágenes, tarjetas cloze y oclusión de imagen para que sigas estudiando los mazos que ya tienes.',
    },
    {
      q: '¿Puedo usarlo para cualquier asignatura y cualquier idioma?',
      a: 'Sí a ambas cosas. Mopiq se usa en medicina, enfermería, derecho, ciencias, informática, idiomas, historia y más: cualquier materia de la que tengas apuntes, diapositivas o un libro. La oclusión de imagen está pensada para anatomía, diagramas y mapas.\n\nTambién funciona en cualquier idioma: sube material en el idioma en que estudias y tus tarjetas se generarán en ese mismo idioma. Además, la web de Mopiq está disponible en 14 idiomas.',
    },
    {
      q: '¿Es gratis, y cuáles son los planes y límites?',
      a: 'Sí, puedes usar Mopiq gratis todo el tiempo que quieras, sin tarjeta. Una cuenta gratuita incluye crear tus propios mazos, sincronización en iPhone, iPad, Mac, Android y web, estudiar hasta 30 tarjetas al día con repetición espaciada, probar quizzes con IA dentro de tu cupo diario, subir PDFs de hasta 300 páginas, transcribir audio de clase de hasta 60 minutos y contar con 1 protector de racha.\n\nCuando quieras estudiar sin límites diarios, Mopiq Pro desbloquea repasos diarios ilimitados, preguntas de quiz con IA ilimitadas, programación optimizada con IA, mazos prediseñados en la app de Apple, transcripción de audio de clase de hasta 4 horas y 2 protectores de racha. Pro está disponible en plan mensual o anual con descuento en tu moneda local en el App Store, Google Play o en mopiq.app/pricing.\n\nLas suscripciones se renuevan automáticamente hasta que las canceles. Puedes cancelar en cualquier momento desde el App Store, Google Play o tu recibo de Paddle antes de la fecha de renovación, y Pro seguirá activo hasta el final del periodo ya pagado.',
    },
    {
      q: '¿Por qué Mopiq es tan asequible?',
      a: 'Porque queremos que unas buenas herramientas de estudio estén al alcance de cualquier estudiante, sea cual sea su presupuesto. Por eso Mopiq ofrece un plan gratuito que puedes seguir usando y Mopiq Pro tiene un precio pensado para estudiantes con ahorro adicional en el plan anual.',
    },
    {
      q: '¿Puedo seguir mi progreso y estudiar con amigos?',
      a: 'Sí. Mopiq registra tu racha de estudio (con protectores automáticos de racha), tu historial de repasos y el avance de cada mazo. Para estudiar con compañeros, comparte un mazo mediante un enlace: todos estudian las mismas tarjetas y tu progreso personal sigue siendo privado.',
    },
    {
      q: '¿En qué dispositivos funciona Mopiq?',
      a: 'En iPhone, iPad, Mac, Android y la web. Inicia sesión con la misma cuenta en todos ellos y tus mazos, tarjetas y progreso se mantendrán sincronizados.',
    },
    {
      q: '¿Mis datos son privados y seguros?',
      a: 'Tus documentos y materiales de estudio te pertenecen. Se almacenan de forma segura y se utilizan solo para generar tu propio material de estudio, nunca se venden. Puedes eliminar tu cuenta y todos sus datos en cualquier momento. La política completa está disponible en la página de Privacidad.',
    },
  ],
  pricingFaqs: [
    {
      q: '¿Cuándo se me cobrará?',
      a: 'El primer pago se realiza al completar la compra. Los planes mensuales se renuevan cada mes y los anuales una vez al año, hasta que canceles. Las suscripciones web no incluyen prueba gratuita.',
    },
    {
      q: '¿Puedo cambiar de plan o cancelar más adelante?',
      a: 'Sí. Los planes mensuales y anuales se renuevan automáticamente hasta que cancelas desde el enlace de tu recibo de Paddle. Al cancelar, Mopiq Pro sigue activo hasta el final del periodo que ya pagaste.',
    },
    {
      q: 'Ya tengo una suscripción en la app de iPhone.',
      a: 'Inicia sesión primero con la misma cuenta de Mopiq. Si Mopiq Pro ya está activo, ya lo tienes todo listo y no necesitas volver a comprarlo.',
    },
    {
      q: '¿El pago es seguro?',
      a: 'El pago lo gestiona Paddle, nuestro proveedor de pagos. Mopiq nunca ve ni almacena los datos de tu tarjeta.',
    },
  ],
  llmsSummary: 'Centro completo de preguntas frecuentes de mopiq.app sobre límites gratuitos, Mopiq Pro, importación .apkg, fuentes IA, dispositivos y privacidad.',
};

export const FOOTER_LABELS = {
  '/compare/mopiq-vs-anki': 'Mopiq vs Anki',
  '/compare/mopiq-vs-quizlet': 'Mopiq vs Quizlet',
  '/compare/mopiq-vs-gizmo': 'Mopiq vs Gizmo',
  '/compare/mopiq-vs-knowt': 'Mopiq vs Knowt',
  '/compare/mopiq-vs-remnote': 'Mopiq vs RemNote',
  '/compare/mopiq-vs-noji': 'Mopiq vs Noji',
  '/compare/mopiq-vs-brainscape': 'Mopiq vs Brainscape',
  '/best-anki-alternatives': 'Mejores alternativas a Anki',
  '/best-flashcard-apps': 'Mejores apps de flashcards',
  '/quizlet-alternatives': 'Alternativas a Quizlet',
  '/ai-flashcard-maker': 'Creador de flashcards IA',
  '/pdf-to-flashcards': 'PDF a flashcards',
  '/powerpoint-to-flashcards': 'Diapositivas a flashcards',
  '/youtube-to-flashcards': 'YouTube a flashcards',
  '/audio-to-flashcards': 'Audio a flashcards',
  '/notes-to-flashcards': 'Apuntes y fotos a tarjetas',
  '/ai-quiz-generator': 'Generador de quizzes IA',
  '/image-occlusion': 'Oclusión de imagen',
  '/spaced-repetition': 'Repetición espaciada',
  '/anki-import': 'Importar Anki (.apkg)',
  '/use-cases/medical-school': 'Medicina y MIR/USMLE',
  '/use-cases/nursing': 'Enfermería',
  '/use-cases/anatomy': 'Anatomía y diagramas',
  '/use-cases/language-learning': 'Idiomas',
  '/use-cases/law': 'Derecho y oposiciones',
  '/ios': 'iPhone, iPad y Mac',
  '/android': 'App de Android',
  '/pricing': 'Precios (Gratis y Pro)',
  '/about': 'Sobre Mopiq',
  '/faq': 'Preguntas y ayuda',
  '/privacy': 'Política de privacidad',
  '/terms': 'Términos de servicio',
  '/refund': 'Política de reembolso',
};
