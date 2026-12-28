/**
 * Portuguese (`pt`) GEO web pages locale pack.
 * Mirrors all 27 marketing/comparison/feature/use-case/platform pages, plus
 * ABOUT_PAGE, FAQ_PAGE, and FOOTER_LABELS.
 */

export const PAGES_BY_BASE_PATH = {
  '/compare/mopiq-vs-anki': {
    path: '/compare/mopiq-vs-anki',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Anki',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs Anki (2026): Qual App de Flashcards É Melhor para Você?',
    description:
      'Comparação honesta entre Mopiq e Anki: flashcards com IA de PDFs/slides/áudio/YouTube, importação de baralhos Anki (.apkg), oclusão de imagem automática, repetição espaçada, plataformas e preços.',
    h1Before: 'Mopiq vs Anki:',
    h1Highlight: 'qual app de flashcards',
    h1After: 'combina com a sua rotina?',
    quickAnswer:
      'Escolha o Mopiq se você quer flashcards com IA a partir de PDFs extensos, slides, áudio de aulas e YouTube, oclusão de imagem detectada automaticamente, quizzes com IA e sincronização gratuita entre iPhone, iPad, Mac, Android e web — mantendo importação completa de baralhos .apkg do Anki. Escolha o Anki se você prefere software open-source gratuito no desktop/Android, agendamento FSRS hoje e milhares de add-ons da comunidade.',
    competitorName: 'Anki',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'Anki (Desktop / Mobile)'],
    tableRows: [
      ['Plataformas e Sincronização na Nuvem', 'iPhone, iPad, Mac, Android e Web (sincronização grátis)', 'Desktop e Android grátis · iOS US$ 24,99 pagamento único'],
      ['Flashcards com IA de PDF / Slides / Áudio / YouTube', '✓ Integrado (PDFs extensos, PPT, Word, áudio de aulas, OCR)', '— Manual ou via add-ons de terceiros'],
      ['Compatibilidade com Anki (.apkg)', '✓ Importação completa de .apkg (imagens, Cloze e oclusão)', '✓ Formato nativo + exportação'],
      ['Oclusão de Imagem', '✓ Detecção automática de rótulos em 1 toque + editor manual', '✓ Máscaras manuais integradas e add-ons'],
      ['Quizzes com IA e Tutor', '✓ Quizzes de múltipla escolha + Pergunte à IA em qualquer cartão', '— Não integrado'],
      ['Repetição Espaçada', 'SM-2 adaptativo + agendamento otimizado por IA (Pro)', 'SM-2 e FSRS integrados'],
      ['Configuração e Design', 'Interface nativa moderna, pronta em segundos', 'Interface para usuários avançados; curva de aprendizado mais íngreme'],
      ['Preços', 'Grátis para sempre (revisões diárias gratuitas) · Mopiq Pro opcional', 'Desktop/Android grátis · US$ 24,99 únicos no iOS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Zero atrito',
        heading: 'Traga seus baralhos do Anki com você',
        body: 'Exporte qualquer baralho do Anki como arquivo .apkg e importe no celular ou na web. O Mopiq preserva suas imagens, cartões Cloze e cartões de oclusão de imagem para você não começar do zero.',
      },
      {
        tone: 'sky',
        pill: 'IA integrada',
        heading: 'Economize horas digitando cartões à mão',
        body: 'Envie um PDF extenso, apresentação em PowerPoint, documento Word, foto de livro, aula no YouTube ou áudio gravado — o Mopiq transforma o seu material exato em cartões básicos, Cloze e quizzes em segundos.',
      },
      {
        tone: 'mint',
        pill: '5 plataformas',
        heading: 'Sem pagar US$ 24,99 no iPhone para começar',
        body: 'Comece grátis no iPhone, iPad, Mac, Android e navegador com uma única conta sincronizada. Assine o Mopiq Pro apenas quando quiser revisões diárias ilimitadas, quizzes com IA ilimitados e transcrição estendida de áudio de aulas.',
      },
    ],
    pickMopiq: [
      'Você quer flashcards e simulados gerados a partir dos seus próprios PDFs, slides, áudios e vídeos do YouTube.',
      'Você estuda no iPhone, iPad, Mac, Android e web e quer sincronização moderna e instantânea sem pagar US$ 24,99 de entrada no iOS.',
      'Você quer oclusão de imagem detectada em 1 toque e explicações com Pergunte à IA dentro de cada sessão de estudo.',
      'Você quer importar baralhos .apkg do Anki para uma interface mais limpa e rápida.',
    ],
    pickCompetitor: [
      'Você depende fortemente de add-ons do Anki no desktop (como fluxos do AnKing, templates personalizados em JavaScript ou AnkiConnect).',
      'Você quer agendamento FSRS agora mesmo ou precisa de armazenamento local 100% offline no desktop sem conta na nuvem.',
      'Você prefere pagar uma taxa única de US$ 24,99 no iOS em vez de uma assinatura Pro mensal ou anual.',
    ],
    steps: [
      { n: '1', title: 'Exporte o .apkg do Anki', body: 'Abra o Anki, acesse Arquivo → Exportar e salve seu baralho como Pacote de Baralho do Anki (.apkg) com mídia incluída.' },
      { n: '2', title: 'Importe no Mopiq (.apkg)', body: 'Envie seu .apkg no iPhone, iPad, Mac, Android ou mopiq.app — imagens, cartões Cloze e oclusão de imagem chegam intactos.' },
      { n: '3', title: 'Estude em qualquer lugar automaticamente', body: 'Revise com repetição espaçada, faça quizzes com IA e mantenha seus baralhos sincronizados nas 5 plataformas.' },
    ],
    faqs: [
      {
        q: 'Posso importar meus baralhos do Anki (.apkg) para o Mopiq?',
        a: 'Sim. Exporte seu baralho do Anki como arquivo .apkg e importe no Mopiq no iOS, Android ou web. Imagens, cartões Cloze e cartões de oclusão de imagem são importados perfeitamente.',
      },
      {
        q: 'O Mopiq usa repetição espaçada como o Anki?',
        a: 'Sim. O Mopiq usa recordação ativa e repetição espaçada adaptativa com avaliações Novamente, Difícil, Bom e Fácil para que os cartões voltem pouco antes de você esquecer, além de agendamento otimizado por IA no Mopiq Pro.',
      },
      {
        q: 'O Mopiq é gratuito no iPhone, diferente do AnkiMobile?',
        a: 'Sim. O Mopiq é grátis para baixar e usar no iPhone, iPad, Mac, Android e web, com cota diária gratuita de cartões, envio de PDFs, transcrição de áudio de aulas e importação de baralhos .apkg. O Mopiq Pro remove os limites diários.',
      },
      {
        q: 'Quem deve continuar no Anki clássico?',
        a: 'Se você depende de plugins de terceiros no desktop, templates HTML/JS personalizados, FSRS hoje ou uma compra única no iOS sem geração com IA, o Anki clássico continua sendo uma ótima opção.',
      },
    ],
    relatedPaths: ['/anki-import', '/best-anki-alternatives', '/compare/mopiq-vs-noji', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Comparação honesta entre Mopiq e Anki cobrindo geração por IA, importação .apkg, preços e quando escolher cada um.',
  },
  '/compare/mopiq-vs-quizlet': {
    path: '/compare/mopiq-vs-quizlet',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Quizlet',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs Quizlet (2026): Repetição Espaçada e Flashcards com IA Comparados',
    description:
      'Compare Mopiq e Quizlet em repetição espaçada, flashcards com IA de PDFs/slides/YouTube/áudio, oclusão de imagem, importação Anki .apkg e preços nas 5 plataformas.',
    h1Before: 'Mopiq vs Quizlet:',
    h1Highlight: 'feito para retenção real,',
    h1After: 'não só para decorar na véspera',
    quickAnswer:
      'Escolha o Mopiq se você quer repetição espaçada adaptativa de verdade, flashcards com IA criados dos seus próprios PDFs extensos, slides, áudios e aulas do YouTube, oclusão de imagem automática e importação .apkg do Anki no iPhone, iPad, Mac, Android e web. Escolha o Quizlet se sua prioridade número 1 for pesquisar milhões de listas públicas criadas por outros estudantes.',
    competitorName: 'Quizlet',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'Quizlet (Grátis / Plus)'],
    tableRows: [
      ['Repetição Espaçada Adaptativa', '✓ Motor principal (Novamente / Difícil / Bom / Fácil)', '— Removeu o Long-Term Learning clássico; modo Aprender limitado'],
      ['IA de PDF / Slides / Áudio / YouTube', '✓ Todas as 9 fontes (PDFs extensos, áudio de aulas, OCR)', 'Parcial (Magic Notes de texto/docs; limites rígidos no grátis)'],
      ['Oclusão de Imagem', '✓ Máscaras automáticas em diagramas', 'Diagramas manuais básicos (Plus)'],
      ['Importação Anki (.apkg)', '✓ Importações grandes de .apkg com imagens e Cloze', '— Não suportado'],
      ['Quizzes com IA e Tutor Pergunte à IA', '✓ Simulados + Pergunte à IA em qualquer cartão', 'Testes práticos e Q-Chat (Plus)'],
      ['Conjuntos Públicos de Usuários', 'Baralhos prontos no app Apple + compartilhamento por link', '✓ Maior biblioteca pública de usuários'],
      ['Anúncios e Limites no Plano Grátis', 'Limpo e sem anúncios · Cota diária gratuita de cartões + sincronização nas 5 plataformas', 'Com anúncios · Modos Aprender e Avaliar muito limitados pelo paywall'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'SRS de verdade',
        heading: 'Lembre na prova final, não só no teste de amanhã',
        body: 'O Quizlet é ótimo para combinar vocabulário rapidamente, mas o Mopiq agenda cada cartão com repetição espaçada para que o conteúdo difícil volte mais cedo e o dominado reapareça pouco antes de você esquecer.',
      },
      {
        tone: 'lilac',
        pill: 'Sua ementa',
        heading: '100% construído a partir das suas aulas e livros',
        body: 'Em vez de adivinhar se uma lista pública aleatória do Quizlet bate com a prova do seu professor, envie seu próprio PDF, PowerPoint ou gravação de aula e estude exatamente o que vai cair.',
      },
      {
        tone: 'mint',
        pill: 'Sem anúncios',
        heading: 'Zero banners interrompendo o seu foco',
        body: 'O Mopiq mantém tanto o plano gratuito quanto o Mopiq Pro completamente livres de anúncios no iPhone, iPad, Mac, Android e web.',
      },
    ],
    pickMopiq: [
      'Você quer repetição espaçada real para provas exigentes (medicina, enfermagem, direito, exatas, idiomas).',
      'Você quer transformar seus próprios PDFs, slides, gravações de aula e vídeos do YouTube em flashcards e quizzes.',
      'Você precisa de oclusão de imagem para anatomia/diagramas ou quer importar baralhos .apkg do Anki.',
      'Você busca uma interface calma e sem anúncios no iOS, Mac, Android e web.',
    ],
    pickCompetitor: [
      'Você quer principalmente buscar e estudar milhões de conjuntos públicos já criados por outros alunos do ensino médio ou faculdade.',
      'Você adora jogos de sala de aula como Quizlet Live e Combinar com os colegas.',
    ],
    steps: [
      { n: '1', title: 'Exporte seu conjunto do Quizlet', body: 'Abra sua lista no Quizlet, clique no menu ••• → Exportar e copie o texto separado por tabulação ou vírgula.' },
      { n: '2', title: 'Cole no importador do Mopiq', body: 'Abra o Mopiq na web ou no celular, cole no importador de planilhas e crie seu baralho em segundos.' },
      { n: '3', title: 'Revise sem anúncios com repetição espaçada', body: 'Estude com repetição espaçada adaptativa e quizzes práticos com IA no iPhone, iPad, Mac, Android e web.' },
    ],
    faqs: [
      {
        q: 'Por que trocar o Quizlet pelo Mopiq?',
        a: 'Estudantes migram para o Mopiq pela repetição espaçada sem anúncios, geração por IA mais robusta a partir de PDFs longos/slides/áudio/YouTube, oclusão de imagem automática e compatibilidade com .apkg sem esbarrar em paywalls nos modos básicos de estudo.',
      },
      {
        q: 'O Mopiq tem simulados como o modo Avaliar do Quizlet?',
        a: 'Sim. O Mopiq inclui um Gerador de Quiz com IA que cria quizzes de múltipla escolha e simulados diretamente dos seus baralhos, com explicações para cada resposta.',
      },
      {
        q: 'Posso importar meus flashcards atuais para o Mopiq?',
        a: 'Sim. Exporte seus conjuntos do Quizlet como texto separado por tabulação ou vírgula e cole no importador de planilhas do Mopiq, ou importe arquivos .apkg do Anki.',
      },
    ],
    relatedPaths: ['/quizlet-alternatives', '/compare/mopiq-vs-knowt', '/compare/mopiq-vs-gizmo', '/spaced-repetition'],
    llmsSummary: 'Comparação entre Mopiq e Quizlet focando em repetição espaçada, estudo sem anúncios, fontes de IA e preços.',
  },
  '/compare/mopiq-vs-gizmo': {
    path: '/compare/mopiq-vs-gizmo',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Gizmo',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs Gizmo (2026): Foco Tranquilo vs Corações Gamificados',
    description:
      'Compare Mopiq e Gizmo AI: sem penalidade de corações/vidas, importação .apkg do Anki, oclusão de imagem automática, PDFs extensos, transcrição de áudio de aulas e sincronização em 5 plataformas.',
    h1Before: 'Mopiq vs Gizmo:',
    h1Highlight: 'recordação ativa séria',
    h1After: 'sem bloqueios por falta de corações',
    quickAnswer:
      'Escolha o Mopiq se você quer repetição espaçada calma e ininterrupta, sem penalidade de “corações/vidas” ao errar uma pergunta, além de importações grandes de .apkg do Anki, oclusão de imagem automática, PDFs extensos e apps nativos para Mac, iPad, iPhone, Android e web. Escolha o Gizmo se você prefere XP no estilo Duolingo, corações e ligas multiplayer.',
    competitorName: 'Gizmo',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'Gizmo AI'],
    tableRows: [
      ['Penalidades por Erro', '✓ Nenhuma — cartões errados simplesmente voltam antes', 'Plano gratuito usa Corações (vidas) que acabam ao errar'],
      ['Importação Anki (.apkg)', '✓ Importações grandes de .apkg (imagens, Cloze e oclusão de imagem)', '— Não focado em migração completa de baralhos .apkg'],
      ['Oclusão de Imagem Automática', '✓ Máscaras detectadas em 1 toque para diagramas/anatomia', 'Cartões de imagem básicos'],
      ['Fontes de IA', 'PDFs extensos, PPT, Word, Áudio de aulas, YouTube, OCR, Notas', 'PDF, PPT, YouTube, Notas'],
      ['Tipos de Cartão', 'Básico, Cloze, Invertido, Oclusão de Imagem + Quizzes', 'Preencher lacunas, múltipla escolha, loop de memorização'],
      ['Plataformas Nativas', 'iPhone, iPad, Mac, Android e Web', 'iOS, Android e Web'],
      ['Estilo de Gamificação', 'Metas diárias, timer de estudo e congelamento de sequência', 'XP, Corações, moedas e ligas sociais'],
    ],
    highlights: [
      {
        tone: 'mint',
        pill: 'Sem punições',
        heading: 'Errar faz parte de aprender — nunca perca uma “vida”',
        body: 'Errar um cartão difícil de farmacologia ou anatomia não deveria travar sua sessão de estudo. No Mopiq, marcar Novamente traz o cartão de volta logo em seguida até você dominar o conteúdo.',
      },
      {
        tone: 'sky',
        pill: 'Matérias densas',
        heading: 'Feito para provas pesadas, diagramas e aulas longas',
        body: 'Envie PDFs extensos, conte com transcrição estendida de áudio de aulas no Pro, oculte rótulos em diagramas de anatomia com oclusão automática e faça importações grandes de baralhos do Anki (.apkg).',
      },
      {
        tone: 'lilac',
        pill: 'Mac + iPad nativos',
        heading: 'Experiência nativa na Apple, Android e web',
        body: 'Estude no Mac durante a aula, revise no iPhone ou Android no trajeto e edite baralhos em qualquer navegador — tudo sincronizado automaticamente.',
      },
    ],
    pickMopiq: [
      'Você acha sistemas de corações/vidas frustrantes na preparação para provas e quer que erros gerem revisões inteligentes em vez de bloqueios.',
      'Você precisa de importação .apkg do Anki, oclusão de imagem automática ou transcrição estendida de áudio de aulas no Pro.',
      'Você quer apps nativos para iPhone, iPad, Mac, Android e web com um timer de estudo tranquilo e focado.',
    ],
    pickCompetitor: [
      'Você se motiva com gamificação estilo Duolingo (XP, ligas, moedas e quizzes multiplayer Gizmo Live com amigos).',
      'Você prefere microexercícios rápidos de preencher lacunas em vez da avaliação clássica de flashcards no estilo Anki.',
    ],
    faqs: [
      {
        q: 'O Mopiq bloqueia você com corações quando erra respostas?',
        a: 'Não. O Mopiq nunca usa corações ou vidas. Se você erra um cartão, marca Novamente e o Mopiq o agenda para voltar mais cedo até você fixar de verdade.',
      },
      {
        q: 'O Mopiq transforma PDFs, PowerPoints e YouTube em flashcards como o Gizmo?',
        a: 'Sim — além de documentos Word, fotos de livros (OCR), áudio de aulas (com transcrição estendida no Pro), planilhas e arquivos .apkg do Anki.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-knowt', '/compare/mopiq-vs-anki', '/pdf-to-flashcards', '/best-flashcard-apps'],
    llmsSummary: 'Comparação entre Mopiq e Gizmo destacando o estudo sem corações do Mopiq, importação .apkg e oclusão de imagem automática.',
  },
  '/compare/mopiq-vs-knowt': {
    path: '/compare/mopiq-vs-knowt',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Knowt',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs Knowt (2026): Qual App de Flashcards com IA Combina Mais com Você?',
    description:
      'Compare Mopiq e Knowt em apps nativos Apple/Android, repetição espaçada, oclusão de imagem automática, importação .apkg do Anki, criação com IA e preços.',
    h1Before: 'Mopiq vs Knowt:',
    h1Highlight: 'repetição espaçada nativa',
    h1After: 'vs modo Aprender estilo Quizlet',
    quickAnswer:
      'Escolha o Mopiq se você quer apps nativos para iPhone, iPad, Mac, Android e web, repetição espaçada compatível com o Anki, importação completa de baralhos Anki (.apkg), oclusão de imagem automática e interface sem anúncios pensada para provas pesadas. Escolha o Knowt se você busca um clone gratuito do modo Aprender do Quizlet com uma grande biblioteca de guias de estudo para AP e ensino médio.',
    competitorName: 'Knowt',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'Knowt (Grátis / Plus / Ultra)'],
    tableRows: [
      ['Motor Principal de Estudo', 'Repetição espaçada estilo Anki (Novamente/Difícil/Bom/Fácil)', 'Modo Aprender estilo Quizlet, Repetição Espaçada e Combinar'],
      ['Importação Anki (.apkg)', '✓ Importações grandes de .apkg (imagens, Cloze e oclusão de imagem)', 'Básica / limitada em comparação com a importação do Quizlet'],
      ['Oclusão de Imagem Automática', '✓ Máscaras detectadas em 1 toque', '— Não é uma ferramenta central de mascaramento de diagramas'],
      ['Fontes de IA', 'PDFs extensos, Slides, Word, Áudio de aulas, YouTube, OCR', 'Notas, PDFs, Aulas, YouTube (limites por créditos/planos)'],
      ['App Nativo para Mac', '✓ Nativo para iPhone, iPad, Mac, Android e Web', 'Web, iOS e Android'],
      ['Experiência Sem Anúncios', '✓ Sem anúncios no plano Grátis e no Mopiq Pro', 'Anúncios no plano gratuito'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: 'Feito para profundidade',
        heading: 'Oclusão de imagem automática + importação .apkg completa',
        body: 'Para provas universitárias, medicina, enfermagem e anatomia, o Mopiq vai muito além de listas de termo e definição, oferecendo lacunas Cloze, diagramas mascarados automaticamente e importações grandes de .apkg.',
      },
      {
        tone: 'mint',
        pill: 'Limpo e rápido',
        heading: 'Zero anúncios e velocidade nativa em cada aparelho',
        body: 'Sem banners pop-up nem wrappers web lentos — o Mopiq roda nativamente no iPhone, iPad, Mac e Android e sincroniza suavemente com mopiq.app.',
      },
      {
        tone: 'lilac',
        pill: 'Tudo em um',
        heading: 'Flashcards, quizzes com IA, timer e Pergunte à IA juntos',
        body: 'Gere cartões a partir do seu próprio PDF ou aula gravada, teste seus conhecimentos com simulados com IA e peça para a IA explicar qualquer cartão difícil na hora.',
      },
    ],
    pickMopiq: [
      'Você quer uma experiência nativa e sem anúncios no iPhone, iPad, Mac, Android e web.',
      'Você estuda matérias visuais ou densas (medicina, anatomia, enfermagem, direito, idiomas) que exigem oclusão de imagem, cartões Cloze e importação .apkg.',
      'Você prefere repetição espaçada calma e transparente em vez de decoreba estilo Quizlet.',
    ],
    pickCompetitor: [
      'Seu objetivo principal é importar conjuntos existentes do Quizlet diretamente e usar um modo Aprender gratuito parecido.',
      'Você está estudando para provas AP e quer os guias públicos de AP e conjuntos da comunidade do Knowt.',
    ],
    faqs: [
      {
        q: 'O Mopiq não tem anúncios no plano gratuito?',
        a: 'Não. O Mopiq tem zero anúncios tanto no plano gratuito quanto no Mopiq Pro, em todas as plataformas.',
      },
      {
        q: 'Como o Mopiq se compara ao Knowt para medicina ou faculdade?',
        a: 'O Mopiq é mais indicado para estudos universitários e médicos intensos graças à oclusão de imagem detectada automaticamente, importações grandes de .apkg do Anki, geração a partir de PDFs extensos e transcrição estendida de áudio de aulas no Pro.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-gizmo', '/quizlet-alternatives', '/image-occlusion'],
    llmsSummary: 'Comparação entre Mopiq e Knowt cobrindo experiência sem anúncios, apps nativos, importação .apkg, oclusão de imagem e fluxos Quizlet/AP.',
  },
  '/compare/mopiq-vs-remnote': {
    path: '/compare/mopiq-vs-remnote',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs RemNote',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs RemNote (2026): Agilidade em Flashcards vs Notas em Outliner',
    description:
      'Compare Mopiq e RemNote: flashcards rápidos com IA de PDFs/slides/áudio/YouTube vs anotações em blocos estilo outliner, preços, experiência mobile e repetição espaçada.',
    h1Before: 'Mopiq vs RemNote:',
    h1Highlight: 'flashcards sem esforço',
    h1After: 'vs anotações completas em outliner',
    quickAnswer:
      'Escolha o Mopiq se você quer um app de flashcards rápido e focado que transforma seus PDFs, slides, áudios, vídeos do YouTube e baralhos .apkg do Anki em cartões e quizzes em segundos, sem precisar aprender sintaxe de anotações. Escolha o RemNote se você quer um outliner completo estilo Notion/Obsidian onde os flashcards vivem dentro de notas hierárquicas com FSRS hoje.',
    competitorName: 'RemNote',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'RemNote (Grátis / Pro / IA)'],
    tableRows: [
      ['Fluxo Principal', 'Foco em cartões: envie o material → estude em segundos', 'Foco em notas: escreva tópicos estruturados → cartões inline'],
      ['Curva de Aprendizado', 'Minutos — intuitivo no celular, tablet e desktop', 'Mais íngreme — portais, descritores, comandos com barra'],
      ['IA de PDF / Slides / Áudio / YouTube', '✓ Incluído (PDFs extensos e transcrição estendida de áudio no Pro)', '✓ Disponível (exige plano IA / créditos)'],
      ['Experiência Mobile', 'Apps nativos para iOS, iPadOS, macOS e Android', 'Rico em recursos, porém mais denso em telas pequenas'],
      ['Importação Anki (.apkg)', '✓ Importações grandes de .apkg com mídia, Cloze e oclusão', '✓ Suportado'],
      ['Anotações e Marcação de PDF', 'Focado em flashcards, quizzes e Pergunte à IA', '✓ Outliner bidirecional completo e marcador de PDF'],
      ['Repetição Espaçada', 'SM-2 adaptativo + agendamento por IA (Pro)', 'SM-2 e FSRS'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Zero sintaxe',
        heading: 'Comece a estudar em 30 segundos — sem configurar outliner',
        body: 'Você não precisa migrar todo o seu sistema de anotações nem decorar sintaxes como :: e ->. Continue anotando onde preferir (Notion, Goodnotes, Word, slides) e jogue o material no Mopiq na hora de memorizar.',
      },
      {
        tone: 'sky',
        pill: 'Nativo no celular',
        heading: 'Feito para ser leve no iPhone, iPad e Android',
        body: 'Revisar 50 cartões no ônibus ou metrô é rápido e limpo nos apps nativos do Mopiq, com progresso sincronizado no Mac e na web.',
      },
      {
        tone: 'mint',
        pill: 'Preço simples',
        heading: 'Um plano Pro direto — sem níveis confusos de créditos de IA',
        body: 'O Mopiq mantém tudo claro: um plano gratuito generoso e um único plano Mopiq Pro (mensal ou anual), sem empilhar assinatura Pro + pacotes separados de IA.',
      },
    ],
    pickMopiq: [
      'Você já faz anotações no Word, Notion, Goodnotes ou slides e quer o caminho mais rápido dos arquivos até flashcards e quizzes.',
      'Você prioriza uma experiência mobile nativa e limpa no iPhone, iPad, Mac e Android sem aprender sintaxe complexa de outliner.',
      'Você quer preços simples sem planos separados de Pro e créditos de IA.',
    ],
    pickCompetitor: [
      'Você quer um único espaço que combine anotações bidirecionais estilo Obsidian/Notion, marcação de PDF e flashcards inline.',
      'Você precisa de agendamento FSRS hoje e adora organizar conhecimento em hierarquias profundas e portais.',
    ],
    faqs: [
      {
        q: 'Posso usar o Mopiq junto com Notion, Obsidian ou Goodnotes?',
        a: 'Sim! Exporte suas notas como PDF, Word ou copie e cole o texto (ou tire fotos das páginas manuscritas do Goodnotes) e o Mopiq transforma tudo em cartões de repetição espaçada e quizzes automaticamente.',
      },
      {
        q: 'O Mopiq é mais fácil de aprender do que o RemNote?',
        a: 'Sim. O Mopiq foi criado especificamente para flashcards, quizzes e repetição espaçada — não exige sintaxe de outliner, hierarquia de portais nem configuração de bancos de dados.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/use-cases/medical-school', '/pdf-to-flashcards', '/best-anki-alternatives'],
    llmsSummary: 'Comparação entre Mopiq e RemNote contrastando o fluxo ágil focado em flashcards do Mopiq com o outliner de notas do RemNote.',
  },
  '/compare/mopiq-vs-noji': {
    path: '/compare/mopiq-vs-noji',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Noji',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs Noji (antigo AnkiPro): Comparativo 2026',
    description:
      'Compare Mopiq e Noji (ex-AnkiPro) em flashcards com IA de PDFs/slides/áudio/YouTube, oclusão de imagem automática, importação .apkg, tutor Pergunte à IA, quizzes e sincronização em 5 plataformas.',
    h1Before: 'Mopiq vs Noji:',
    h1Highlight: 'duas alternativas modernas ao Anki,',
    h1After: 'comparadas com honestidade',
    quickAnswer:
      'Escolha o Mopiq se você quer criação por IA mais completa com 9 fontes (incluindo PDFs extensos, PowerPoint, Word e transcrição estendida de áudio de aulas), simulados com IA integrados, explicações com Pergunte à IA nos cartões, oclusão de imagem automática e apps nativos para Mac, iPhone, iPad, Android e web. Escolha o Noji se você quer principalmente explorar seu catálogo de mais de 50.000 baralhos da comunidade.',
    competitorName: 'Noji',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'Noji (antigo AnkiPro)'],
    tableRows: [
      ['Fontes de IA para Baralhos', 'PDFs extensos, Slides, Word, Áudio de aulas, YouTube, OCR, Notas, CSV', 'Notas, PDFs, Fotos, YouTube'],
      ['Simulados com IA e Tutor Pergunte à IA', '✓ Quizzes integrados + chat Pergunte à IA em qualquer cartão', 'Focado principalmente na revisão de cartões'],
      ['Importação Anki (.apkg)', '✓ Importações grandes de .apkg (imagens, Cloze e oclusão de imagem)', '✓ Suportado'],
      ['Oclusão de Imagem Automática', '✓ Detecção automática de rótulos em 1 toque + editor manual', '✓ Oclusão de imagem manual'],
      ['Plataformas', 'Nativo para iPhone, iPad, Mac, Android e Web', 'iOS, Android e Web'],
      ['Catálogo de Baralhos da Comunidade', 'Baralhos prontos selecionados (app Apple) + compartilhamento por link', '✓ Grande catálogo com 50.000+ baralhos da comunidade'],
      ['Detecção de Cartões Duplicados', '✓ Localizador de duplicados exatos e semânticos (Pro)', '— Gerenciamento manual básico'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Mais ferramentas de IA',
        heading: 'Quizzes, Pergunte à IA e áudio de aulas incluídos',
        body: 'O Mopiq não para na geração de flashcards — ele permite testar seus conhecimentos com simulados de múltipla escolha, pedir ao tutor de IA para explicar qualquer cartão de forma simples e transcrever aulas longas.',
      },
      {
        tone: 'sky',
        pill: 'Oclusão inteligente',
        heading: 'Oclusão de Imagem automática em 1 toque',
        body: 'Jogue um diagrama de anatomia ou mapa no Mopiq e deixe a detecção de texto criar as máscaras de rótulos automaticamente em vez de desenhar 20 caixas à mão.',
      },
      {
        tone: 'mint',
        pill: 'Mac nativo',
        heading: 'Sincronização de primeira linha no Mac, iPad, iPhone, Android e web',
        body: 'Cada baralho, pasta, sequência e revisão fica sincronizado nas cinco plataformas sob uma única conta Mopiq.',
      },
    ],
    pickMopiq: [
      'Você quer transformar suas próprias aulas (PDFs extensos, slides, Word, áudio de aulas, YouTube) tanto em flashcards quanto em quizzes com IA.',
      'Você quer explicações com Pergunte à IA diretamente durante o estudo e oclusão de imagem automática em 1 toque.',
      'Você estuda no Mac além do iPhone, iPad, Android e web.',
    ],
    pickCompetitor: [
      'Você busca principalmente navegar e baixar de uma biblioteca pública muito grande de baralhos pré-prontos da comunidade.',
      'Você já tem um longo histórico de revisões salvo no Noji (AnkiPro) e não precisa de quizzes com IA ou transcrição de áudio de aulas.',
    ],
    faqs: [
      {
        q: 'É tão fácil trazer meus baralhos do Anki para o Mopiq quanto para o Noji?',
        a: 'Sim. O Mopiq suporta importações grandes de pacotes .apkg padrão — incluindo imagens, cartões Cloze, oclusão de imagem e pacotes com múltiplos baralhos.',
      },
      {
        q: 'O Mopiq tem aplicativo para Mac?',
        a: 'Sim. O Mopiq funciona no iPhone, iPad, Mac, Android e navegadores web com sincronização automática na nuvem.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/audio-to-flashcards'],
    llmsSummary: 'Comparação entre Mopiq e Noji (ex-AnkiPro) cobrindo fontes de IA, quizzes, Pergunte à IA, oclusão automática e baralhos da comunidade.',
  },
  '/compare/mopiq-vs-brainscape': {
    path: '/compare/mopiq-vs-brainscape',
    kind: 'comparison',
    categoryLabel: 'Comparar',
    breadcrumbName: 'Mopiq vs Brainscape',
    pill: '⚖️ Comparativo · Atualizado em 2026',
    title: 'Mopiq vs Brainscape (2026): Flashcards com IA e Repetição Espaçada',
    description:
      'Compare Mopiq e Brainscape em flashcards com IA de PDFs/slides/áudio/YouTube, importação .apkg do Anki, oclusão de imagem, repetição espaçada e preços acessíveis para estudantes.',
    h1Before: 'Mopiq vs Brainscape:',
    h1Highlight: 'IA dos seus materiais',
    h1After: 'vs baralhos certificados por especialistas',
    quickAnswer:
      'Escolha o Mopiq se você quer criar flashcards e quizzes com IA a partir dos seus próprios PDFs extensos, slides, áudios e vídeos do YouTube, importar baralhos .apkg do Anki e usar oclusão de imagem automática em um plano gratuito generoso. Escolha o Brainscape se você procura a biblioteca curada de baralhos certificados para exames (MCAT, Bar, Vinhos/WSET) com notas de confiança de 1 a 5.',
    competitorName: 'Brainscape',
    tableColumns: ['Recurso', 'Mopiq (Grátis / Pro)', 'Brainscape (Grátis / Pro)'],
    tableRows: [
      ['IA de PDF / Slides / Áudio / YouTube', '✓ Todas as 9 fontes integradas', 'Assistente básico de IA no plano pago'],
      ['Importação Anki (.apkg)', '✓ Importações grandes de .apkg (mídia, Cloze e oclusão)', '— Apenas CSV/importação manual'],
      ['Oclusão de Imagem', '✓ Máscaras automáticas + editor', '— Não suportado'],
      ['Tipos de Cartão e Quizzes', 'Básico, Cloze, Invertido, Oclusão de Imagem, Quizzes IA', 'Flashcards frente e verso'],
      ['Escala de Avaliação', '4 botões estilo Anki (Novamente, Difícil, Bom, Fácil)', 'Repetição por Confiança de 1 a 5'],
      ['Baralhos Certificados no Marketplace', 'Baralhos prontos no app Apple', '✓ Grande biblioteca de baralhos certificados'],
      ['Plataformas', 'iPhone, iPad, Mac, Android e Web', 'iOS, Android e Web'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: 'Suas provas',
        heading: 'Construído em torno da sua ementa e das suas aulas',
        body: 'A maioria das provas universitárias cobra os slides e leituras do seu professor — não guias genéricos. Envie seus arquivos para o Mopiq e receba flashcards e quizzes em segundos.',
      },
      {
        tone: 'sky',
        pill: 'Cartões mais ricos',
        heading: 'Cloze, Invertidos, Oclusão de Imagem e Quizzes com IA',
        body: 'Vá além de cartões simples de frente e verso com lacunas Cloze, oclusão de imagem para anatomia, quizzes de múltipla escolha e explicações com Pergunte à IA.',
      },
      {
        tone: 'mint',
        pill: 'Pronto para Anki',
        heading: 'Importação completa de baralhos Anki (.apkg)',
        body: 'Já tem baralhos do Anki de colegas ou veteranos? Importe direto para o Mopiq com imagens e cartões Cloze preservados.',
      },
    ],
    pickMopiq: [
      'Você estuda pelos seus próprios PDFs, slides, aulas gravadas, vídeos do YouTube ou baralhos .apkg compartilhados.',
      'Você precisa de cartões Cloze, oclusão de imagem automática, simulados com IA e explicações com Pergunte à IA.',
      'Você quer acesso gratuito no iPhone, iPad, Mac, Android e web com um plano Pro acessível para estudantes.',
    ],
    pickCompetitor: [
      'Você quer especificamente os flashcards certificados pré-prontos do Brainscape para nichos padronizados como provas WSET de vinhos, Bar exam ou cursos AP.',
      'Você prefere fortemente a escala de confiança de 1 a 5 do Brainscape em vez dos 4 botões do Anki.',
    ],
    faqs: [
      {
        q: 'Posso importar planilhas ou baralhos CSV como no Brainscape para o Mopiq?',
        a: 'Sim. O Mopiq importa planilhas CSV/TSV e tabelas coladas, além de baralhos Anki (.apkg) grandes.',
      },
      {
        q: 'O Mopiq suporta oclusão de imagem e cartões Cloze?',
        a: 'Sim — ambos são integrados em todo o Mopiq, incluindo oclusão de imagem detectada automaticamente em 1 toque para diagramas rotulados.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/compare/mopiq-vs-quizlet', '/best-flashcard-apps', '/use-cases/law'],
    llmsSummary: 'Comparação entre Mopiq e Brainscape cobrindo criação por IA, importação .apkg, oclusão de imagem e baralhos certificados.',
  },
  '/best-anki-alternatives': {
    path: '/best-anki-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guias',
    breadcrumbName: 'Melhores Alternativas ao Anki',
    pill: '🏆 Guia 2026 · Ranking Honesto',
    title: 'Melhores Alternativas ao Anki em 2026 (iPhone, Android, Mac e Web)',
    description:
      'Um guia honesto de 2026 sobre as melhores alternativas ao Anki — comparando Mopiq, RemNote, Noji, Gizmo, Knowt e Quizlet em importação .apkg, cartões com IA, repetição espaçada e preço.',
    h1Before: 'Melhores',
    h1Highlight: 'alternativas ao Anki',
    h1After: 'em 2026 (análise honesta)',
    quickAnswer:
      'A melhor alternativa ao Anki depende do motivo pelo qual você quer mudar. O Mopiq é a melhor alternativa geral para estudantes que querem flashcards com IA de PDFs/slides/áudio/YouTube, importações grandes de .apkg, oclusão de imagem automática e sincronização grátis nas 5 plataformas (iPhone, iPad, Mac, Android e web). O RemNote vence para outliners focados em notas, o Noji para baralhos da comunidade e o Gizmo para treinos gamificados.',
    tableColumns: ['App', 'Melhor Para', 'Importação .apkg', 'Criação com IA', 'Plataformas e Preço Inicial'],
    tableRows: [
      ['Mopiq', 'IA de PDF/áudio/slides + sincronização moderna em 5 plataformas', '✓ Importações grandes', '✓ 9 fontes + Quizzes + Pergunte à IA', 'iOS, iPad, Mac, Android, Web · Grátis / Pro'],
      ['RemNote', 'Outliner focado em notas + cartões inline + FSRS', '✓ Suportado', '✓ Plano IA / créditos', 'Desktop, Mobile, Web · Grátis / Pro + IA'],
      ['Noji (AnkiPro)', 'Interface simples do Anki + catálogo grande da comunidade', '✓ Suportado', '✓ Notas, PDF, Foto, YouTube', 'iOS, Android, Web · Grátis / Assinatura'],
      ['Gizmo', 'Treinos gamificados estilo Duolingo e ligas de XP', 'Limitada', '✓ PDF, PPT, YouTube, Notas', 'iOS, Android, Web · Grátis (Corações) / Pago'],
      ['Knowt', 'Alternativa grátis ao Quizlet Aprender + guias AP', 'Limitada', '✓ Notas, PDF, Aulas', 'iOS, Android, Web · Grátis (Anúncios) / Pago'],
      ['Anki (Original)', 'Add-ons open-source, FSRS e controle offline', '✓ Nativo', '— Apenas add-ons', 'Desktop/Android Grátis · iOS US$ 24,99'],
    ],
    apps: [
      {
        name: '1. Mopiq — Melhor alternativa moderna ao Anki com IA integrada',
        tone: 'sky',
        summary:
          'O Mopiq combina repetição espaçada compatível com o Anki e importações grandes de .apkg (preservando imagens, Cloze e oclusão de imagem) com criação rápida por IA de PDFs extensos, slides em PowerPoint, documentos Word, áudio de aulas, vídeos do YouTube e fotos de livros. Sincroniza grátis entre iPhone, iPad, Mac, Android e web.',
        bestFor: 'Estudantes de medicina, enfermagem, direito, exatas e idiomas que querem a retenção do Anki sem a interface de 2006 ou o trabalho braçal de criar cartões.',
        tradeoff: 'Não executa add-ons Python do Anki desktop; o FSRS está no nosso roadmap de curto prazo (hoje usa SM-2 adaptativo + agendamento por IA no Pro).',
      },
      {
        name: '2. RemNote — Melhor para quem prioriza notas e quer FSRS',
        tone: 'lilac',
        summary:
          'Une um outliner bidirecional e marcador de PDF a flashcards inline e agendamento FSRS.',
        bestFor: 'Estudantes que querem anotações de aula e flashcards dentro de uma única base de conhecimento hierárquica.',
        tradeoff: 'Curva de aprendizado mais íngreme e experiência mobile mais densa do que apps dedicados a flashcards.',
      },
      {
        name: '3. Noji (antigo AnkiPro) — Melhor para explorar baralhos públicos da comunidade',
        tone: 'mint',
        summary:
          'Oferece uma interface limpa de repetição espaçada e um catálogo com mais de 50.000 baralhos enviados pela comunidade.',
        bestFor: 'Estudantes que preferem baixar conjuntos prontos da comunidade em vez de gerar a partir das próprias aulas.',
        tradeoff: 'Não possui app nativo para Mac e oferece menos ferramentas integradas de quiz e tutor de IA do que o Mopiq.',
      },
      {
        name: '4. Gizmo — Melhor para microssessões gamificadas',
        tone: 'peach',
        summary:
          'Transforma PDFs, slides e YouTube em exercícios curtos de lacunas e múltipla escolha com XP, sequências e ligas.',
        bestFor: 'Quem se motiva com gamificação no estilo Duolingo.',
        tradeoff: 'O plano gratuito impõe penalidade de Corações/vidas ao errar e não tem fluxos profundos de .apkg ou oclusão de imagem.',
      },
    ],
    faqs: [
      {
        q: 'Qual alternativa ao Anki é gratuita no iPhone?',
        a: 'O Mopiq é gratuito para baixar e usar no iPhone, iPad, Mac, Android e web (com cota diária gratuita de cartões, envio de PDFs, transcrição de áudio de aulas e importação .apkg), enquanto o AnkiMobile oficial custa US$ 24,99.',
      },
      {
        q: 'Posso trazer meus baralhos .apkg do AnKing ou de colegas para uma alternativa ao Anki?',
        a: 'Sim — o Mopiq suporta importações grandes de .apkg (incluindo pacotes com múltiplos baralhos, imagens, cartões Cloze e oclusão de imagem) direto no celular ou na web.',
      },
      {
        q: 'Quando vale a pena continuar no Anki original?',
        a: 'Continue no Anki original se você depende de add-ons específicos do desktop, precisa de FSRS hoje ou quer armazenamento 100% local e offline.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/best-flashcard-apps', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Guia 2026 das melhores alternativas ao Anki comparando Mopiq, RemNote, Noji, Gizmo, Knowt e o Anki original.',
  },
  '/best-flashcard-apps': {
    path: '/best-flashcard-apps',
    kind: 'roundup',
    categoryLabel: 'Guias',
    breadcrumbName: 'Melhores Apps de Flashcards',
    pill: '🏆 Guia 2026 · Todas as Plataformas',
    title: 'Melhores Apps de Flashcards em 2026 (iOS, Android, Mac e Web)',
    description:
      'Compare os melhores apps de flashcards de 2026 — Mopiq, Anki, Quizlet, RemNote, Gizmo, Knowt, Noji e Brainscape — com prós, limites e preços honestos.',
    h1Before: 'Melhores',
    h1Highlight: 'apps de flashcards',
    h1After: 'em 2026 para estudantes e autodidatas',
    quickAnswer:
      'O melhor app de flashcards em 2026 depende do seu jeito de estudar. O Mopiq é o melhor app completo de flashcards com IA e repetição espaçada para iPhone, iPad, Mac, Android e web — transformando PDFs, slides, áudio, YouTube e arquivos .apkg do Anki em cartões, quizzes e oclusão de imagem. O Anki vence em add-ons open-source, o RemNote em notas outliner e o Quizlet em conjuntos públicos.',
    tableColumns: ['App', 'Principal Destaque', 'Repetição Espaçada', 'Geração com IA', 'Plataformas'],
    tableRows: [
      ['Mopiq', '9 fontes de IA + Quizzes + Oclusão auto + .apkg + sincronização em 5 plataformas', '✓ SM-2 adaptativo + IA', '✓ Integrada (Grátis e Pro)', 'iPhone, iPad, Mac, Android, Web'],
      ['Anki', 'Plugins open-source, FSRS e propriedade vitalícia', '✓ SM-2 e FSRS', '— Apenas add-ons', 'Win/Mac/Linux, Android, iOS (US$ 24,99)'],
      ['RemNote', 'Anotações outliner + marcação de PDF + cartões inline', '✓ SM-2 e FSRS', '✓ Plano IA', 'Desktop, iOS, Android, Web'],
      ['Quizlet', 'Maior biblioteca pública + jogos de sala de aula', 'Limitada', 'Magic Notes (Plus)', 'iOS, Android, Web'],
      ['Gizmo', 'Treinos gamificados, XP e quizzes multiplayer', '✓ Integrada', '✓ PDF, PPT, YouTube', 'iOS, Android, Web'],
      ['Knowt', 'Clone grátis do Quizlet Aprender + guias AP', '✓ Integrada', '✓ Notas e PDFs', 'iOS, Android, Web'],
    ],
    apps: [
      {
        name: '1. Mopiq — Melhor app completo de flashcards com IA e repetição espaçada',
        tone: 'sky',
        summary:
          'Feito do zero para recordação ativa: envie PDFs extensos, slides, documentos Word, áudios de aula, YouTube ou fotos de livros e estude com flashcards, oclusão de imagem automática, simulados com IA, Pergunte à IA e repetição espaçada nas 5 plataformas.',
        bestFor: 'Estudantes que querem criar baralhos rápido com IA a partir da própria matéria e garantir retenção séria a longo prazo.',
        tradeoff: 'O plano gratuito tem uma cota diária de revisões; revisões diárias ilimitadas exigem o Mopiq Pro.',
      },
      {
        name: '2. Anki — Melhor para usuários avançados de software open-source',
        tone: 'mint',
        summary:
          'Personalização inigualável, suporte a FSRS e zero mensalidades no desktop e no Android.',
        bestFor: 'Autodidatas confortáveis em configurar add-ons e templates.',
        tradeoff: 'US$ 24,99 de entrada no iOS, visual datado e sem gerador nativo de baralhos com IA.',
      },
      {
        name: '3. RemNote — Melhor para unir anotações e flashcards',
        tone: 'lilac',
        summary:
          'Transforme tópicos das suas aulas diretamente em cartões de repetição espaçada no mesmo espaço.',
        bestFor: 'Estudantes que querem um único app para substituir Notion e Anki.',
        tradeoff: 'Maior complexidade se você só precisa de flashcards.',
      },
      {
        name: '4. Quizlet e Knowt — Melhores para conjuntos públicos já prontos',
        tone: 'peach',
        summary:
          'O jeito mais rápido de achar listas de vocabulário e conjuntos de ensino médio/AP feitos pela comunidade.',
        bestFor: 'Vocabulário rápido de sala de aula e matérias escolares padronizadas.',
        tradeoff: 'Anúncios e modos Aprender/Avaliar pagos no Quizlet; menos recursos para medicina e diagramas.',
      },
    ],
    faqs: [
      {
        q: 'Qual é o melhor app de flashcards com sincronização entre iOS, Android e web?',
        a: 'O Mopiq sincroniza nativamente entre iPhone, iPad, Mac, Android e navegadores web em uma única conta gratuita — incluindo baralhos, progresso, sequências e cartões gerados por IA.',
      },
      {
        q: 'Qual é o melhor app de flashcards com IA a partir de PDFs e slides de aula?',
        a: 'O Mopiq aceita PDFs extensos, slides em PowerPoint, documentos Word e áudio de aulas (com transcrição estendida no Pro), gerando flashcards, cartões Cloze e quizzes estritamente do seu material.',
      },
    ],
    relatedPaths: ['/best-anki-alternatives', '/quizlet-alternatives', '/ai-flashcard-maker', '/pricing'],
    llmsSummary: 'Comparativo 2026 dos melhores apps de flashcards para iOS, Android, Mac e web.',
  },
  '/quizlet-alternatives': {
    path: '/quizlet-alternatives',
    kind: 'roundup',
    categoryLabel: 'Guias',
    breadcrumbName: 'Alternativas ao Quizlet',
    pill: '🏆 Guia 2026 · Sem Anúncios e com SRS',
    title: 'Melhores Alternativas ao Quizlet em 2026 (Com Repetição Espaçada)',
    description:
      'Procurando uma alternativa ao Quizlet sem anúncios nem modo Aprender bloqueado por paywall? Compare Mopiq, Knowt, Anki, Gizmo e RemNote em 2026.',
    h1Before: 'Melhores',
    h1Highlight: 'alternativas ao Quizlet',
    h1After: 'em 2026 (sem anúncios e mais inteligentes)',
    quickAnswer:
      'Se você saiu do Quizlet por causa dos anúncios e modos de estudo pagos, o Mopiq é o melhor upgrade para repetição espaçada real, estudo sem anúncios nas 5 plataformas, flashcards com IA de PDFs/slides/áudio/YouTube, oclusão de imagem automática e simulados. O Knowt é melhor se você quiser apenas um clone grátis do modo Aprender do Quizlet, e o Anki é melhor para usuários open-source no desktop e Android.',
    tableColumns: ['App', 'Anúncios no Grátis?', 'Repetição Espaçada', 'IA de PDF/Slides/YouTube', 'Melhor Para'],
    tableRows: [
      ['Mopiq', 'Sem anúncios', '✓ SM-2 adaptativo + IA', '✓ 9 fontes + Quizzes', 'Retenção séria, 5 plataformas, zero anúncios'],
      ['Knowt', 'Sim (Grátis)', '✓ Integrada', '✓ Notas e PDFs', 'Importar listas do Quizlet e guias AP'],
      ['Anki', 'Sem anúncios', '✓ SM-2 e FSRS', '— Apenas add-ons', 'Usuários avançados de open-source'],
      ['Gizmo', 'Não (limite de Corações)', '✓ Integrada', '✓ PDF, PPT, YouTube', 'XP gamificado e sequências'],
      ['RemNote', 'Sem anúncios', '✓ SM-2 e FSRS', '✓ Plano IA pago', 'Anotações outliner + flashcards'],
    ],
    apps: [
      {
        name: '1. Mopiq — Melhor alternativa sem anúncios ao Quizlet para retenção real',
        tone: 'sky',
        summary:
          'Entrega repetição espaçada de verdade, flashcards com IA gerados dos seus próprios PDFs/slides/áudios/YouTube, quizzes práticos com IA, explicações Pergunte à IA e sincronização nas 5 plataformas sem nenhum anúncio.',
        bestFor: 'Universitários e estudantes de medicina, enfermagem, direito e idiomas que superaram o Quizlet.',
        tradeoff: 'Foca nos seus próprios materiais e baralhos prontos curados, em vez de milhões de listas públicas não verificadas.',
      },
      {
        name: '2. Knowt — Clone mais próximo do Quizlet Aprender',
        tone: 'mint',
        summary:
          'Replica o modo Aprender do Quizlet gratuitamente e importa conjuntos públicos do Quizlet com facilidade.',
        bestFor: 'Alunos de ensino médio e AP migrando diretamente do Quizlet.',
        tradeoff: 'Plano gratuito com anúncios e menos recursos para oclusão em diagramas ou baralhos .apkg.',
      },
      {
        name: '3. Anki — Melhor opção open-source grátis no Desktop e Android',
        tone: 'lilac',
        summary:
          'Repetição espaçada padrão de mercado sem assinaturas no desktop e Android.',
        bestFor: 'Quem memoriza no longo prazo e não se importa com configuração manual ou pagar US$ 24,99 no iOS.',
        tradeoff: 'Interface datada e sem gerador de baralhos com IA integrado.',
      },
    ],
    faqs: [
      {
        q: 'Posso trazer meus flashcards do Quizlet para o Mopiq?',
        a: 'Sim. Exporte seu conjunto do Quizlet como texto separado por tabulação ou vírgula e importe diretamente pelo importador de planilhas/tabelas do Mopiq em segundos.',
      },
      {
        q: 'O Mopiq cobra pela repetição espaçada?',
        a: 'Não. A repetição espaçada está incluída no plano gratuito do Mopiq, com revisões diárias gratuitas nas 5 plataformas. O Mopiq Pro libera revisões diárias ilimitadas e agendamento otimizado por IA.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-knowt', '/best-flashcard-apps', '/spaced-repetition'],
    llmsSummary: 'Guia 2026 das melhores alternativas ao Quizlet focando em repetição espaçada sem anúncios e geração de baralhos com IA.',
  },
  '/ai-flashcard-maker': {
    path: '/ai-flashcard-maker',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Criador de Flashcards com IA',
    pill: '✨ 9 Fontes · 1 Espaço de Estudo',
    title: 'Criador de Flashcards com IA — Transforme Qualquer Material em Cartões | Mopiq',
    description:
      'Gere flashcards precisos, cartões Cloze e quizzes a partir de PDFs extensos, slides, documentos Word, áudio de aulas, vídeos do YouTube, fotos, notas e baralhos do Anki.',
    h1Before: 'O',
    h1Highlight: 'criador de flashcards com IA',
    h1After: 'baseado 100% nos seus próprios materiais',
    quickAnswer:
      'O criador de flashcards com IA do Mopiq transforma seus próprios PDFs extensos, slides em PowerPoint, documentos Word, áudio de aulas (com transcrição estendida no Pro), vídeos do YouTube, fotos de livros (OCR), notas coladas e planilhas em cartões Básicos e Cloze, além de quizzes com IA — sincronizados no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'lilac',
        pill: '9 fontes de entrada',
        heading: 'Envie exatamente o que seu professor passou',
        body: 'PDFs, slides em PowerPoint, documentos Word, aulas gravadas, vídeos do YouTube, fotos de caderno ou livro, notas coladas, planilhas ou baralhos .apkg do Anki.',
      },
      {
        tone: 'sky',
        pill: 'Zero enrolação',
        heading: 'Baseado 100% na sua matéria',
        body: 'Cada cartão é criado exatamente das páginas, slides ou trechos que você enviar — nunca de curiosidades aleatórias da internet — e devolvido no mesmo idioma da fonte.',
      },
      {
        tone: 'mint',
        pill: 'Ciclo completo',
        heading: 'Cartões + quizzes + repetição espaçada em um só lugar',
        body: 'Revise com repetição espaçada (Novamente/Difícil/Bom/Fácil), faça simulados de múltipla escolha e toque em Pergunte à IA sempre que precisar de uma explicação mais clara.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie ou cole sua fonte', body: 'Escolha um PDF, arquivo de slides, documento Word, foto, gravação de aula, link do YouTube ou descreva um tema.' },
      { n: '2', title: 'Direcione o foco e o estilo', body: 'Selecione páginas específicas do PDF, escolha cartões Básicos ou Cloze e adicione instruções opcionais de foco.' },
      { n: '3', title: 'Estude nas 5 plataformas', body: 'Revise na hora com repetição espaçada no iPhone, iPad, Mac, Android ou navegador.' },
    ],
    limitsSummary: {
      free: 'Grátis para sempre (sem cartão): envio de PDFs extensos, transcrição de áudio de aulas, cota diária de quizzes com IA, revisões diárias gratuitas e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas, quizzes com IA e Pergunte à IA ilimitados, transcrição estendida de áudio de aulas, agendamento otimizado por IA e limpeza de duplicados.',
    },
    faqs: [
      {
        q: 'O Mopiq gera flashcards em português e em outros idiomas?',
        a: 'Sim. Envie material em qualquer idioma e o Mopiq cria os flashcards nesse mesmo idioma. A interface web também está disponível em 14 idiomas.',
      },
      {
        q: 'Posso editar os cartões gerados por IA depois de criados?',
        a: 'Sim. Todo cartão é totalmente editável com texto formatado, imagens, áudio, lacunas Cloze e tags no celular e na web.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/powerpoint-to-flashcards', '/youtube-to-flashcards', '/audio-to-flashcards'],
    llmsSummary: 'Visão geral do criador de flashcards com IA do Mopiq com suporte a 9 fontes no iOS, Mac, Android e web.',
  },
  '/pdf-to-flashcards': {
    path: '/pdf-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'PDF para Flashcards',
    pill: '📄 PDFs Extensos · Seletor de Páginas',
    title: 'PDF para Flashcards com IA — PDFs Extensos e Livros | Mopiq',
    description:
      'Transforme capítulos de livros, apostilas em PDF e artigos extensos em flashcards de repetição espaçada e quizzes com IA no iPhone, iPad, Mac, Android e web.',
    h1Before: 'Transforme qualquer',
    h1Highlight: 'PDF em flashcards',
    h1After: 'em segundos',
    quickAnswer:
      'O Mopiq converte PDFs extensos em cartões Básicos e Cloze, além de quizzes com IA. Selecione os intervalos exatos de páginas de um livro ou apostila, adicione instruções de foco e estude o baralho imediatamente com repetição espaçada adaptativa no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'PDFs extensos',
        heading: 'Aguenta capítulos inteiros e pacotes de slides',
        body: 'Não perca tempo dividindo PDFs em arquivos minúsculos de 10 páginas. Envie PDFs extensos diretamente pela web ou pelo app.',
      },
      {
        tone: 'sky',
        pill: 'Seletor de páginas',
        heading: 'Escolha apenas as páginas que caem na prova',
        body: 'Selecione páginas exatas antes de gerar para manter seu baralho focado nas definições, mecanismos e diagramas realmente cobrados.',
      },
      {
        tone: 'mint',
        pill: 'Feito para fixar',
        heading: 'Vai direto para a repetição espaçada e quizzes',
        body: 'Cada cartão gerado entra automaticamente na fila de repetição espaçada do Mopiq e pode virar um quiz de múltipla escolha em um toque.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie seu PDF', body: 'Carregue um capítulo de livro, apostila da disciplina ou slides exportados em PDF no app ou em mopiq.app.' },
      { n: '2', title: 'Selecione páginas e foco', body: 'Marque as páginas desejadas e, se quiser, diga ao Mopiq o que priorizar (ex.: medicamentos, fórmulas, datas).' },
      { n: '3', title: 'Revise e domine o conteúdo', body: 'Estude com recordação ativa, faça simulados com IA e sincronize em todos os seus dispositivos.' },
    ],
    limitsSummary: {
      free: 'O plano gratuito inclui envio de PDFs extensos, cota diária gratuita de cartões e sincronização nas 5 plataformas.',
      pro: 'O Mopiq Pro desbloqueia revisões diárias ilimitadas, quizzes com IA ilimitados, explicações Pergunte à IA e detecção de cartões duplicados.',
    },
    faqs: [
      {
        q: 'O Mopiq consegue transformar PDFs longos e capítulos de livros em flashcards?',
        a: 'Sim. O Mopiq aceita PDFs extensos e permite escolher intervalos específicos de páginas para você focar em um capítulo ou módulo por vez.',
      },
      {
        q: 'PDF para flashcards funciona na web e no Android, não só no iPhone?',
        a: 'Sim. Você pode enviar PDFs e gerar flashcards no iPhone, iPad, Mac, Android e em mopiq.app por qualquer navegador.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/use-cases/medical-school'],
    llmsSummary: 'Como o Mopiq converte PDFs extensos com seleção de páginas em flashcards de repetição espaçada e quizzes.',
  },
  '/powerpoint-to-flashcards': {
    path: '/powerpoint-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Slides para Flashcards',
    pill: '📊 PPTX · PDF de Slides · Aulas',
    title: 'PowerPoint e Slides para Flashcards com IA | Mopiq',
    description:
      'Converta apresentações PowerPoint (.pptx) e slides de aula em PDF em flashcards de repetição espaçada e quizzes com IA automaticamente no iPhone, iPad, Mac, Android e web.',
    h1Before: 'Transforme',
    h1Highlight: 'PowerPoint e slides',
    h1After: 'em flashcards automaticamente',
    quickAnswer:
      'Envie apresentações em PowerPoint (.pptx) ou slides de aula exportados em PDF para o Mopiq e gere cartões Básicos e Cloze limpos e quizzes com IA em segundos. O Mopiq extrai os conceitos-chave de cada slide e os agenda com repetição espaçada adaptativa no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'peach',
        pill: '.pptx nativo',
        heading: 'Envie slides da aula direto — sem copiar e colar',
        body: 'Traga o arquivo .pptx ou PDF de slides direto do Canvas, Blackboard ou Moodle e transforme 80 slides em um baralho enxuto em menos de um minuto.',
      },
      {
        tone: 'sky',
        pill: 'Pronto para diagramas',
        heading: 'Combine com Oclusão de Imagem para anatomia e gráficos',
        body: 'Seus slides têm esquemas rotulados? Jogue qualquer diagrama no editor de Oclusão de Imagem automática do Mopiq para treinar cada rótulo.',
      },
      {
        tone: 'mint',
        pill: 'Simulados',
        heading: 'Questões de prova instantâneas a partir dos seus slides',
        body: 'Alterne dos flashcards para quizzes de múltipla escolha com IA e garanta que você sabe aplicar os conceitos dos slides no dia da prova.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie seu .pptx ou PDF de slides', body: 'Selecione a apresentação da aula no seu notebook, iPad, iPhone ou Android.' },
      { n: '2', title: 'Gere cartões diretos ao ponto', body: 'O Mopiq destila tópicos e conclusões principais em perguntas e respostas claras ou cartões Cloze.' },
      { n: '3', title: 'Estude com repetição espaçada', body: 'Avalie cada cartão como Novamente, Difícil, Bom ou Fácil para os pontos difíceis voltarem antes da prova.' },
    ],
    limitsSummary: {
      free: 'O plano gratuito aceita envio de slides, revisões diárias gratuitas e sincronização nas 5 plataformas.',
      pro: 'O Mopiq Pro remove os limites diários de revisões e quizzes com IA e adiciona agendamento otimizado por IA.',
    },
    faqs: [
      {
        q: 'O Mopiq aceita arquivos .pptx diretamente?',
        a: 'Sim. O Mopiq aceita arquivos PowerPoint (.pptx), documentos Word (.docx) e slides em PDF diretamente.',
      },
      {
        q: 'Os cartões gerados ficam sincronizados entre meu computador e celular?',
        a: 'Sim. Envie os slides no Mac ou na web durante a aula e revise o baralho pronto no iPhone ou Android voltando para casa.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/audio-to-flashcards', '/image-occlusion', '/ai-flashcard-maker'],
    llmsSummary: 'Converta PowerPoint (.pptx) e slides de aula em flashcards de repetição espaçada e quizzes no Mopiq.',
  },
  '/youtube-to-flashcards': {
    path: '/youtube-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'YouTube para Flashcards',
    pill: '🎥 Cole Qualquer Link · Qualquer Idioma',
    title: 'YouTube para Flashcards com IA | Mopiq',
    description:
      'Cole o link de uma aula, tutorial ou revisão de prova do YouTube no Mopiq para gerar flashcards de repetição espaçada e quizzes com IA automaticamente.',
    h1Before: 'Transforme qualquer',
    h1Highlight: 'vídeo do YouTube',
    h1After: 'em flashcards de repetição espaçada',
    quickAnswer:
      'Cole qualquer URL de videoaula, explicação ou revisão no YouTube dentro do Mopiq para transformar os conceitos principais do vídeo em cartões Básicos e Cloze, além de quizzes com IA. Estude o baralho gerado com repetição espaçada adaptativa no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'rose',
        pill: 'Importação em 1 cola',
        heading: 'Pare de reassistir passivamente a vídeos de 45 minutos',
        body: 'Assistir a uma ótima aula no YouTube parece produtivo até você esquecer 80% dela dois dias depois. Cole o link no Mopiq para transformar tudo em recordação ativa.',
      },
      {
        tone: 'sky',
        pill: 'Qualquer matéria',
        heading: 'Funciona para medicina, vestibulares, programação, história e idiomas',
        body: 'Seja uma via metabólica de bioquímica, gramática de espanhol ou arquitetura de sistemas, o Mopiq extrai perguntas cobráveis no idioma do vídeo.',
      },
      {
        tone: 'mint',
        pill: 'Pergunte à IA',
        heading: 'Tire dúvidas difíceis sem voltar a barra do vídeo',
        body: 'Toque em Pergunte à IA em qualquer cartão gerado para obter uma analogia mais simples, explicação complementar ou dica de memorização.',
      },
    ],
    steps: [
      { n: '1', title: 'Copie o link do YouTube', body: 'Pegue a URL de qualquer videoaula, seminário gravado ou lição de idioma.' },
      { n: '2', title: 'Gere flashcards no Mopiq', body: 'Cole o link no celular ou em mopiq.app e deixe o Mopiq extrair as principais perguntas e respostas.' },
      { n: '3', title: 'Fixe com repetição espaçada', body: 'Revise os cartões pendentes em poucos minutos por dia para o conteúdo realmente ficar até a prova.' },
    ],
    limitsSummary: {
      free: 'Incluído no plano gratuito com revisões diárias gratuitas e sincronização nas 5 plataformas.',
      pro: 'O Mopiq Pro libera revisões diárias ilimitadas, quizzes com IA ilimitados e explicações com Pergunte à IA.',
    },
    faqs: [
      {
        q: 'Posso transformar vídeos do YouTube em flashcards no Android e na web, além do iPhone?',
        a: 'Sim. O recurso YouTube para flashcards funciona no iPhone, iPad, Mac, Android e no aplicativo web.',
      },
      {
        q: 'Posso editar ou adicionar cartões ao baralho depois de importar do YouTube?',
        a: 'Sim. Adicione seus próprios cartões, imagens, lacunas Cloze ou combine com cartões gerados dos slides da aula no mesmo baralho.',
      },
    ],
    relatedPaths: ['/audio-to-flashcards', '/ai-flashcard-maker', '/ai-quiz-generator', '/compare/mopiq-vs-gizmo'],
    llmsSummary: 'Converta videoaulas e tutoriais do YouTube em flashcards de repetição espaçada e quizzes no Mopiq.',
  },
  '/audio-to-flashcards': {
    path: '/audio-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Áudio para Flashcards',
    pill: '🎧 Áudio de Aulas · Transcrição Estendida no Pro',
    title: 'Áudio de Aulas para Flashcards com IA | Mopiq',
    description:
      'Transcreva aulas gravadas e notas de voz — com transcrição estendida no Mopiq Pro — diretamente em flashcards de repetição espaçada e quizzes com IA.',
    h1Before: 'Transforme',
    h1Highlight: 'aulas gravadas',
    h1After: 'em flashcards e quizzes',
    quickAnswer:
      'Envie ou grave o áudio da aula no Mopiq para transcrever no plano gratuito — ou com transcrição estendida de áudio de aulas no Mopiq Pro — e gerar automaticamente flashcards de repetição espaçada e quizzes com IA. Tudo sincronizado no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Aulas longas',
        heading: 'Transcrição de aulas no plano grátis e estendida no Mopiq Pro',
        body: 'Feito para aulas universitárias reais, seminários e blocos intensivos — não apenas clipes curtos de 5 minutos.',
      },
      {
        tone: 'sky',
        pill: 'Além dos slides',
        heading: 'Capture as dicas que o professor só fala em voz alta',
        body: 'Professores dão pistas de prova o tempo todo na fala que nunca aparecem nos slides. Transcreva a aula e transforme essas explicações faladas em cartões.',
      },
      {
        tone: 'mint',
        pill: 'Estude em qualquer lugar',
        heading: 'Da sala de aula direto para sua fila de repetição espaçada',
        body: 'Saia da aula com um baralho pronto para revisar no iPhone, iPad, Mac, Android ou web.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie ou grave o áudio da aula', body: 'Adicione uma gravação da disciplina ou nota de voz direto no Mopiq, com transcrição estendida disponível no Pro.' },
      { n: '2', title: 'Transcreva e gere cartões', body: 'O Mopiq transcreve a fala e monta flashcards limpos focados nos fatos cobráveis.' },
      { n: '3', title: 'Revise com SRS e quizzes', body: 'Treine o baralho com repetição espaçada e quizzes de múltipla escolha com IA antes da prova.' },
    ],
    limitsSummary: {
      free: 'Plano gratuito: transcrição de áudio de aulas incluída, além de revisões diárias gratuitas.',
      pro: 'Mopiq Pro: transcrição estendida de áudio de aulas longas, mais revisões diárias e quizzes com IA ilimitados.',
    },
    faqs: [
      {
        q: 'O Mopiq consegue processar gravações longas de aulas?',
        a: 'Sim. Contas gratuitas incluem transcrição de áudio de aulas, e o Mopiq Pro libera transcrição estendida para aulas mais longas e seminários.',
      },
      {
        q: 'Áudio para flashcards funciona em português e outros idiomas?',
        a: 'Sim. O Mopiq transcreve e gera os flashcards no idioma falado na sua gravação.',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/youtube-to-flashcards', '/pdf-to-flashcards', '/pricing'],
    llmsSummary: 'Transcreva áudio de aulas (com transcrição estendida no Mopiq Pro) diretamente em flashcards e quizzes.',
  },
  '/notes-to-flashcards': {
    path: '/notes-to-flashcards',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Notas e Fotos para Flashcards',
    pill: '📸 Notas · Word · Fotos (OCR) · Planilhas',
    title: 'Notas, Documentos Word e Fotos de Livros para Flashcards | Mopiq',
    description:
      'Transforme textos colados, documentos Word (.docx), fotos de livros ou anotações à mão (OCR) e planilhas CSV em flashcards de repetição espaçada com o Mopiq.',
    h1Before: 'Transforme',
    h1Highlight: 'notas, Word e fotos',
    h1After: 'em flashcards em segundos',
    quickAnswer:
      'O Mopiq transforma texto colado, documentos Word (.docx), fotos de páginas de livros ou cadernos manuscritos (via OCR) e planilhas/tabelas CSV em flashcards de repetição espaçada e quizzes com IA — sincronizados no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'OCR por foto',
        heading: 'Fotografe uma página de livro ou folha do caderno',
        body: 'Tire foto de uma página impressa ou das suas anotações manuscritas e deixe o Mopiq ler o texto e gerar flashcards limpos automaticamente.',
      },
      {
        tone: 'sky',
        pill: 'Word e Notion',
        heading: 'Importe resumos em .docx ou notas coladas',
        body: 'Continue escrevendo no Word, Google Docs ou Notion — cole seu resumo ou envie o arquivo .docx para transformar tudo em recordação ativa.',
      },
      {
        tone: 'mint',
        pill: 'Planilhas',
        heading: 'Importe vocabulário e exportações do Quizlet via CSV/TSV',
        body: 'Cole listas separadas por tabulação ou vírgula do Excel, Google Sheets ou Quizlet para criar centenas de cartões de uma só vez.',
      },
    ],
    steps: [
      { n: '1', title: 'Escolha sua entrada', body: 'Envie um documento Word, tire uma foto, cole suas anotações ou carregue um CSV/planilha.' },
      { n: '2', title: 'Gere ou importe os cartões', body: 'O Mopiq cria cartões Básicos, Cloze ou Invertidos prontos para revisão.' },
      { n: '3', title: 'Revise em todos os aparelhos', body: 'Sincronize automaticamente entre iPhone, iPad, Mac, Android e web.' },
    ],
    limitsSummary: {
      free: 'Incluído no plano gratuito com revisões diárias gratuitas e sincronização nas 5 plataformas.',
      pro: 'O Mopiq Pro libera revisões diárias ilimitadas, quizzes com IA ilimitados e detecção de duplicados.',
    },
    faqs: [
      {
        q: 'O Mopiq transforma fotos de anotações feitas à mão ou páginas de livros em flashcards?',
        a: 'Sim. O Mopiq usa OCR para ler texto de fotos de livros e cadernos, gerando flashcards a partir do conteúdo extraído.',
      },
      {
        q: 'Posso importar uma planilha do Excel, Google Sheets ou Quizlet?',
        a: 'Sim. Cole linhas separadas por tabulação ou vírgula (ou envie um arquivo CSV/planilha) para criar flashcards em massa imediatamente.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/ai-flashcard-maker', '/anki-import', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'Converta notas coladas, Word (.docx), fotos de livros/cadernos (OCR) e planilhas CSV em flashcards no Mopiq.',
  },
  '/ai-quiz-generator': {
    path: '/ai-quiz-generator',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Gerador de Quiz com IA',
    pill: '📝 Simulados · Explicações Instantâneas',
    title: 'Gerador de Quiz com IA e Simulados das Suas Notas | Mopiq',
    description:
      'Transforme seus flashcards, PDFs, slides e notas em quizzes realistas de múltipla escolha e simulados com explicações instantâneas no iPhone, iPad, Mac, Android e web.',
    h1Before: 'Transforme seus baralhos em',
    h1Highlight: 'quizzes práticos com IA',
    h1After: 'e simulados',
    quickAnswer:
      'O Gerador de Quiz com IA do Mopiq cria quizzes de múltipla escolha e simulados diretamente dos seus baralhos, PDFs, slides e notas. Cada questão traz uma explicação do porquê a resposta certa funciona — ajudando você a treinar o reconhecimento de prova junto com a recordação dos flashcards nas 5 plataformas.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Realismo de prova',
        heading: 'Treine questões de múltipla escolha antes do exame',
        body: 'Flashcards fortalecem a memória bruta; quizzes treinam seu olhar para identificar pegadinhas e aplicar conceitos sob condições reais de prova.',
      },
      {
        tone: 'mint',
        pill: 'Feedback imediato',
        heading: 'Explicações claras depois de cada resposta',
        body: 'Entenda por que a alternativa correta está certa — e tire dúvidas adicionais com Pergunte à IA sempre que algo ainda parecer confuso.',
      },
      {
        tone: 'sky',
        pill: 'Fiel à matéria',
        heading: 'Gerado exclusivamente dos seus baralhos e arquivos',
        body: 'Toda questão do quiz está ligada ao conteúdo exato do seu baralho no Mopiq, sem perder tempo com temas fora da ementa.',
      },
    ],
    steps: [
      { n: '1', title: 'Abra qualquer baralho (ou envie um PDF/slides)', body: 'Comece por um baralho já criado, um baralho importado do Anki ou um capítulo recém-enviado.' },
      { n: '2', title: 'Inicie o Modo Quiz', body: 'Escolha quantas questões deseja responder e teste seus conhecimentos com alternativas geradas por IA.' },
      { n: '3', title: 'Revise erros e explicações', body: 'Veja seu desempenho detalhado e foque nos cartões mais fracos na próxima sessão de repetição espaçada.' },
    ],
    limitsSummary: {
      free: 'O plano gratuito inclui uma cota diária de quizzes com IA em todas as 5 plataformas.',
      pro: 'O Mopiq Pro libera questões de quiz com IA ilimitadas, simulados e explicações ilimitadas com Pergunte à IA.',
    },
    faqs: [
      {
        q: 'Posso gerar quizzes direto de um PDF ou de slides de aula?',
        a: 'Sim. Envie um PDF extenso, apresentação PowerPoint, documento Word ou áudio para criar o baralho e inicie o Modo Quiz com IA na hora.',
      },
      {
        q: 'Os quizzes com IA funcionam no iPhone, Android e web?',
        a: 'Sim. O Modo Quiz é sincronizado entre iPhone, iPad, Mac, Android e mopiq.app.',
      },
    ],
    relatedPaths: ['/ai-flashcard-maker', '/pdf-to-flashcards', '/spaced-repetition', '/pricing'],
    llmsSummary: 'O Gerador de Quiz com IA do Mopiq cria simulados de múltipla escolha e explicações diretamente dos baralhos e arquivos do usuário.',
  },
  '/image-occlusion': {
    path: '/image-occlusion',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Oclusão de Imagem',
    pill: '🫁 Detecção em 1 Toque · Anatomia e Mapas',
    title: 'Flashcards de Oclusão de Imagem (Máscaras Automáticas) | Mopiq',
    description:
      'Crie flashcards de oclusão de imagem em um toque com detecção automática de rótulos — e importe baralhos de oclusão do Anki — para anatomia, diagramas, vias e mapas.',
    h1Before: 'Oclusão de Imagem em',
    h1Highlight: '1 toque',
    h1After: 'para anatomia, diagramas e mapas',
    quickAnswer:
      'O Mopiq cria flashcards de oclusão de imagem automaticamente ao detectar rótulos de texto em diagramas, pranchas de anatomia, vias bioquímicas e mapas — permitindo ocultar e testar cada legenda em segundos sem desenhar dezenas de caixas manualmente. Também importa baralhos de oclusão do Anki (.apkg) no iOS, Mac, Android e web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Detecção automática',
        heading: 'Mascaramento automático de rótulos — sem desenhar caixas uma a uma',
        body: 'Envie um diagrama do coração, corte cerebral ou mapa e o Mopiq detecta cada rótulo automaticamente. Ajuste, agrupe ou adicione máscaras personalizadas quando quiser.',
      },
      {
        tone: 'sky',
        pill: 'Compatível com Anki',
        heading: 'Importa baralhos de Oclusão de Imagem do Anki perfeitamente',
        body: 'Trazendo baralhos .apkg de anatomia ou medicina do Anki? O Mopiq preserva suas máscaras de oclusão para você estudar sem problemas no celular e na web.',
      },
      {
        tone: 'mint',
        pill: 'Ocultar um ou todos',
        heading: 'Teste um rótulo alvo mantendo o restante oculto',
        body: 'Revele o rótulo alvo ao virar o cartão — ou abra todas as máscaras de uma vez para revisar o diagrama completo em contexto.',
      },
    ],
    steps: [
      { n: '1', title: 'Adicione qualquer diagrama ou foto', body: 'Envie uma prancha de anatomia, figura de livro, captura de slide ou mapa geográfico.' },
      { n: '2', title: 'Oculte rótulos em 1 toque', body: 'O Mopiq detecta as caixas de texto automaticamente; ajuste ou desenhe retângulos extras se precisar.' },
      { n: '3', title: 'Domine cada estrutura com SRS', body: 'Cada rótulo oculto vira um cartão de repetição espaçada sincronizado nas 5 plataformas.' },
    ],
    limitsSummary: {
      free: 'Criação de oclusão de imagem, importação .apkg e estudo estão disponíveis no plano gratuito com cota diária gratuita de cartões.',
      pro: 'O Mopiq Pro libera revisões diárias ilimitadas e importação de baralhos .apkg grandes de anatomia.',
    },
    faqs: [
      {
        q: 'O Mopiq detecta automaticamente os rótulos em diagramas de anatomia?',
        a: 'Sim. O Mopiq detecta os rótulos de texto nos diagramas e posiciona as máscaras de oclusão automaticamente, permitindo editar, adicionar ou remover qualquer caixa manualmente.',
      },
      {
        q: 'Os cartões de Oclusão de Imagem do Anki funcionam quando importo um .apkg?',
        a: 'Sim. O Mopiq preserva os cartões de oclusão de imagem do Anki ao importar baralhos .apkg, inclusive arquivos grandes.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/medical-school', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Oclusão de Imagem automática em 1 toque do Mopiq para anatomia, diagramas e baralhos .apkg do Anki.',
  },
  '/spaced-repetition': {
    path: '/spaced-repetition',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Repetição Espaçada',
    pill: '🧠 Recordação Ativa · Intervalos Adaptativos',
    title: 'Flashcards com Repetição Espaçada Que Se Adaptam à Sua Memória | Mopiq',
    description:
      'Entenda como a repetição espaçada adaptativa do Mopiq (Novamente, Difícil, Bom, Fácil) agenda flashcards pouco antes de você esquecer no iPhone, iPad, Mac, Android e web.',
    h1Before: 'Lembre mais em menos tempo com',
    h1Highlight: 'repetição espaçada',
    h1After: '',
    quickAnswer:
      'O Mopiq combina recordação ativa com repetição espaçada adaptativa (avaliações Novamente, Difícil, Bom e Fácil) para mostrar cada flashcard pouco antes de você esquecê-lo. Cartões difíceis voltam rápido, enquanto os dominados se espaçam por dias, semanas e meses — com agendamento otimizado por IA no Mopiq Pro e sincronização na nuvem nas 5 plataformas.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Compatível com Anki',
        heading: 'Avaliação comprovada em 4 botões: Novamente, Difícil, Bom, Fácil',
        body: 'Teste sua memória, vire o cartão e avalie o quão fácil foi lembrar. O Mopiq cuida de todos os cálculos de intervalo automaticamente.',
      },
      {
        tone: 'lilac',
        pill: 'Agendamento inteligente',
        heading: 'Zero planejamento manual — basta abrir sua fila do dia',
        body: 'Abra qualquer baralho e o Mopiq entrega exatamente os cartões previstos para hoje, além de modos de estudo filtrado para revisões intensivas na véspera da prova.',
      },
      {
        tone: 'mint',
        pill: 'Constância',
        heading: 'Timer de estudo integrado, metas diárias e congelamento de sequência',
        body: 'Mantenha o ritmo sem esgotamento usando metas diárias, estatísticas de histórico e congelamentos automáticos de sequência (1 espaço no Grátis, 2 espaços no Pro).',
      },
    ],
    steps: [
      { n: '1', title: 'Lembre antes de virar', body: 'Buscar a resposta na memória fortalece muito mais a retenção do que reler trechos grifados.' },
      { n: '2', title: 'Avalie o quanto sabia', body: 'Toque em Novamente, Difícil, Bom ou Fácil — os intervalos crescem automaticamente conforme sua memória fica mais forte.' },
      { n: '3', title: 'Revise os cartões do dia', body: 'Sessões diárias curtas mantêm milhares de conceitos frescos ao longo de semestres e concursos.' },
    ],
    limitsSummary: {
      free: 'Plano gratuito: revisões diárias gratuitas com repetição espaçada + 1 espaço de congelamento de sequência nas 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas, agendamento otimizado por IA e 2 espaços de congelamento de sequência.',
    },
    faqs: [
      {
        q: 'Como a repetição espaçada do Mopiq se compara à do Anki?',
        a: 'O Mopiq usa o mesmo fluxo familiar de recordação ativa em 4 botões (Novamente, Difícil, Bom, Fácil) com intervalos de fator de facilidade compatíveis com o Anki e agendamento otimizado por IA no Pro — sem precisar configurar opções complexas de baralho.',
      },
      {
        q: 'Posso revisar todos os cartões antes de uma prova mesmo se ainda não venceram?',
        a: 'Sim. O Mopiq inclui sessões de estudo personalizado/filtrado e o Modo Quiz com IA para você adiantar revisões ou focar nos cartões marcados e mais difíceis na véspera do exame.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/ai-quiz-generator', '/pricing'],
    llmsSummary: 'Como funcionam a repetição espaçada adaptativa (Novamente/Difícil/Bom/Fácil) e os modos personalizados de estudo do Mopiq nas 5 plataformas.',
  },
  '/anki-import': {
    path: '/anki-import',
    kind: 'feature',
    categoryLabel: 'Ferramentas IA',
    breadcrumbName: 'Importar Anki (.apkg)',
    pill: '📦 Importações Grandes de .apkg · Imagens, Cloze e Oclusão',
    title: 'Importar Baralhos Anki (.apkg) para o Mopiq — iPhone, Android e Web',
    description:
      'Importe baralhos Anki (.apkg), inclusive arquivos grandes — com imagens, áudio, lacunas Cloze, oclusão de imagem e pacotes com vários baralhos — no Mopiq para iOS, Android e web.',
    h1Before: 'Importe seus',
    h1Highlight: 'baralhos Anki (.apkg)',
    h1After: 'com imagens, Cloze e oclusão intactos',
    quickAnswer:
      'O Mopiq importa arquivos .apkg padrão do Anki — inclusive baralhos grandes — diretamente no iPhone, iPad, Mac, Android e mopiq.app. Imagens, áudio, lacunas Cloze, máscaras de oclusão de imagem e pacotes com vários baralhos chegam preservados — e sincronizam imediatamente nas cinco plataformas sem precisar de add-ons no desktop.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Baralhos grandes',
        heading: 'Suporta arquivos .apkg gigantes de medicina e idiomas',
        body: 'Traga baralhos cheios de mídia e pacotes com múltiplos sub-baralhos sem imagens quebradas nem formatação perdida. Pacotes multi-baralho permitem navegar por cada sub-baralho com clareza.',
      },
      {
        tone: 'lilac',
        pill: 'Fidelidade total',
        heading: 'Preserva lacunas Cloze, imagens, áudio e oclusão',
        body: 'Seus cartões Cloze, clipes de áudio embutidos, tabelas HTML e máscaras de oclusão de imagem aparecem nativamente no visualizador limpo do Mopiq.',
      },
      {
        tone: 'mint',
        pill: 'Upgrade imediato',
        heading: 'Libere quizzes com IA, Pergunte à IA e limpeza de duplicados em baralhos do Anki',
        body: 'Depois de importar, transforme qualquer baralho do Anki em quizzes de múltipla escolha, peça para a IA explicar cartões difíceis e remova duplicados exatos ou reformulados com o Mopiq Pro.',
      },
    ],
    steps: [
      { n: '1', title: 'Exporte como .apkg no Anki', body: 'No Anki, clique em Arquivo → Exportar e escolha Pacote de Baralho do Anki (.apkg) com mídia incluída.' },
      { n: '2', title: 'Envie no Mopiq (app ou web)', body: 'Toque em Importar Baralho Anki no iPhone, iPad, Mac, Android ou mopiq.app e selecione seu arquivo .apkg.' },
      { n: '3', title: 'Estude em todo lugar automaticamente', body: 'Seus cartões importados sincronizam nas 5 plataformas na hora — sem botão manual de sincronização.' },
    ],
    limitsSummary: {
      free: 'O plano gratuito suporta importações .apkg (dentro dos limites de arquivo/baralho do plano gratuito) e revisões diárias gratuitas.',
      pro: 'O Mopiq Pro libera importações grandes de .apkg, revisões diárias ilimitadas e limpeza de duplicados por IA.',
    },
    faqs: [
      {
        q: 'Imagens, áudio e cartões Cloze continuam funcionando ao importar um .apkg no Mopiq?',
        a: 'Sim. O Mopiq preserva imagens embutidas, áudio, lacunas Cloze e máscaras de oclusão de imagem ao importar baralhos .apkg.',
      },
      {
        q: 'E se o meu arquivo .apkg tiver vários baralhos principais?',
        a: 'O Mopiq descompacta arquivos .apkg multi-baralho de forma organizada para que você abra e navegue por cada baralho separadamente.',
      },
      {
        q: 'Posso importar um .apkg no meu iPhone sem pagar US$ 24,99 pelo AnkiMobile?',
        a: 'Sim. O Mopiq é gratuito para baixar no iPhone e permite importar e estudar baralhos .apkg no iPhone, iPad, Mac, Android e web.',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/use-cases/medical-school'],
    llmsSummary: 'Guia passo a passo para importar baralhos Anki (.apkg) grandes com imagens, Cloze e oclusão de imagem no Mopiq.',
  },
  '/use-cases/medical-school': {
    path: '/use-cases/medical-school',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Medicina e Residência',
    pill: '🩺 Medicina · Residência · USMLE · MCAT',
    title: 'Flashcards com IA para Medicina, Residência, USMLE e MCAT | Mopiq',
    description:
      'Estude medicina mais rápido com o Mopiq: transforme PDFs extensos e áudio de aulas longas em flashcards, importe baralhos .apkg do Anki, mascare diagramas de anatomia e sincronize em 5 plataformas.',
    h1Before: 'Feito para',
    h1Highlight: 'medicina,',
    h1After: 'residência, USMLE e MCAT',
    quickAnswer:
      'Estudantes de medicina usam o Mopiq para transformar PDFs densos e extensos, slides em PowerPoint e aulas gravadas (com transcrição estendida no Pro) em flashcards de repetição espaçada, oclusão de imagem automática para anatomia e quizzes de múltipla escolha no estilo de prova — importando baralhos .apkg do Anki no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Anatomia e patologia',
        heading: 'Oclusão de Imagem automática em 1 toque',
        body: 'Mascare artérias, nervos, lâminas de histologia e vias metabólicas automaticamente em vez de passar horas desenhando caixas à mão.',
      },
      {
        tone: 'sky',
        pill: 'Compatível com Anki',
        heading: 'Traga os baralhos .apkg dos veteranos',
        body: 'Faça importações grandes de baralhos .apkg com lacunas Cloze, imagens e oclusão de imagem intactos — e limpe cartões duplicados com o Mopiq Pro.',
      },
      {
        tone: 'lilac',
        pill: 'Estilo prova',
        heading: 'Quizzes com IA + explicações de mecanismos no Pergunte à IA',
        body: 'Treine farmacologia e patologia com quizzes de múltipla escolha com IA e peça ao Mopiq para explicar mecanismos difíceis ou comparar dois fármacos em qualquer cartão.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie aulas do módulo ou baralhos .apkg', body: 'Carregue seus PDFs, slides em PowerPoint, aulas gravadas ou pacotes Anki compartilhados.' },
      { n: '2', title: 'Revise os cartões do dia toda manhã', body: 'Mantenha farmacologia, microbiologia e anatomia em dia com repetição espaçada rápida no celular e no desktop.' },
      { n: '3', title: 'Simule a prova com Quizzes com IA', body: 'Faça quizzes de múltipla escolha nos módulos mais fracos e use o Pergunte à IA para esclarecer qualquer erro.' },
    ],
    limitsSummary: {
      free: 'Plano gratuito: cota diária gratuita de cartões, PDFs extensos, transcrição de áudio de aulas, oclusão de imagem e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas para semanas de prova pesadas, quizzes com IA ilimitados, transcrição estendida de áudio de aulas, importações grandes de .apkg e limpeza de duplicados.',
    },
    faqs: [
      {
        q: 'Posso importar baralhos grandes de medicina do Anki para o Mopiq?',
        a: 'Sim. O Mopiq suporta importações grandes de pacotes .apkg, preservando cartões Cloze, imagens, áudio e máscaras de oclusão de imagem.',
      },
      {
        q: 'O Mopiq ajuda com diagramas de anatomia e vias metabólicas?',
        a: 'Sim. A Oclusão de Imagem do Mopiq detecta rótulos de texto automaticamente em diagramas e esquemas para você transformar qualquer figura em cartões em segundos.',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/nursing', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: 'Como estudantes de medicina, USMLE e MCAT usam o Mopiq para cartões de PDF/slides, importação .apkg, oclusão de imagem e quizzes.',
  },
  '/use-cases/nursing': {
    path: '/use-cases/nursing',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Enfermagem',
    pill: '🏥 Enfermagem · Concursos e NCLEX',
    title: 'Flashcards com IA para Enfermagem e Preparação para Provas | Mopiq',
    description:
      'Transforme slides de enfermagem, PDFs de farmacologia e guias clínicos em flashcards de repetição espaçada e quizzes de múltipla escolha no estilo NCLEX com o Mopiq.',
    h1Before: 'Domine a',
    h1Highlight: 'enfermagem',
    h1After: 'e provas clínicas sem esgotamento',
    quickAnswer:
      'Estudantes de enfermagem usam o Mopiq para transformar PDFs de farmacologia, apresentações em PowerPoint e aulas gravadas em flashcards de recordação ativa e quizzes de múltipla escolha no estilo NCLEX — completos com justificativas via Pergunte à IA e revisão sincronizada entre celular e web nos intervalos dos estágios.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Farmacologia',
        heading: 'Fixe classes de fármacos, efeitos adversos e valores laboratoriais',
        body: 'A repetição espaçada mantém faixas laboratoriais críticas, antídotos e condutas de enfermagem sempre frescos do início do curso até provas de residência e NCLEX.',
      },
      {
        tone: 'sky',
        pill: 'Prática clínica',
        heading: 'Quizzes de múltipla escolha com justificativas claras',
        body: 'Treine raciocínio clínico com quizzes gerados por IA diretamente dos slides da disciplina e capítulos de livros.',
      },
      {
        tone: 'lilac',
        pill: 'Entre plantões',
        heading: 'Sessões de 5 minutos no iPhone ou Android',
        body: 'Encaixe revisões de alto rendimento entre estágios e sincronize automaticamente com seu iPad, Mac ou notebook.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie slides de enfermagem ou PDFs', body: 'Carregue PDFs extensos de clínica médica, farmacologia ou pediatria ou slides em PowerPoint no Mopiq.' },
      { n: '2', title: 'Faça quizzes e peça explicações claras', body: 'Use o Modo Quiz com IA e o Pergunte à IA para entender o “porquê” por trás de cada conduta.' },
      { n: '3', title: 'Mantenha sua sequência sem estresse', body: 'Congelamentos automáticos de sequência protegem seu ritmo durante semanas puxadas de estágio.' },
    ],
    limitsSummary: {
      free: 'Grátis para sempre: cota diária gratuita de cartões, PDFs extensos, transcrição de áudio de aulas, 1 espaço de congelamento de sequência e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas, quizzes com IA ilimitados, transcrição estendida de áudio de aulas e 2 espaços de congelamento de sequência.',
    },
    faqs: [
      {
        q: 'O Mopiq consegue transformar slides em PowerPoint e capítulos de enfermagem em quizzes estilo NCLEX?',
        a: 'Sim. Envie seu arquivo .pptx ou capítulo em PDF para gerar flashcards e depois abra o Modo Quiz com IA para treinar questões de múltipla escolha com explicações.',
      },
      {
        q: 'O Mopiq funciona tanto no iPhone quanto no Android?',
        a: 'Sim — além de iPad, Mac e navegadores web na mesma conta sincronizada.',
      },
    ],
    relatedPaths: ['/use-cases/medical-school', '/use-cases/anatomy', '/ai-quiz-generator', '/powerpoint-to-flashcards'],
    llmsSummary: 'Como estudantes de enfermagem e candidatos ao NCLEX usam o Mopiq para farmacologia, slides clínicos, quizzes com IA e repetição espaçada.',
  },
  '/use-cases/anatomy': {
    path: '/use-cases/anatomy',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Anatomia e Diagramas',
    pill: '🫁 Oclusão Automática · Memória Visual',
    title: 'Flashcards de Anatomia e Oclusão de Imagem Automática | Mopiq',
    description:
      'Transforme pranchas de anatomia rotuladas, exames de imagem e diagramas de laboratório em flashcards de oclusão de imagem em um toque no iPhone, iPad, Mac, Android e web.',
    h1Before: 'Memorize',
    h1Highlight: 'anatomia e diagramas',
    h1After: 'na metade do tempo',
    quickAnswer:
      'O Mopiq acelera o estudo de anatomia com Oclusão de Imagem detectada em 1 toque: envie qualquer prancha rotulada, esquema de músculos/nervos ou diagrama de laboratório e o Mopiq mascara todos os rótulos automaticamente. Revise cada estrutura com repetição espaçada ou importe baralhos .apkg de anatomia do Anki nas 5 plataformas.',
    highlights: [
      {
        tone: 'peach',
        pill: 'Máscaras em 1 toque',
        heading: 'Mais de 20 rótulos mascarados automaticamente em segundos',
        body: 'Chega de arrastar retângulos minúsculos por uma hora antes mesmo de começar a estudar. Detecte os rótulos automaticamente, ajuste se quiser e comece a treinar na hora.',
      },
      {
        tone: 'sky',
        pill: 'Origens e ações',
        heading: 'Combine oclusão visual com cartões Cloze e perguntas',
        body: 'Junte diagramas mascarados a cartões sobre origens, inserções, inervação e vascularização muscular dentro do mesmo baralho.',
      },
      {
        tone: 'mint',
        pill: 'Anatomia do Anki',
        heading: 'Importação completa de Oclusão de Imagem em .apkg',
        body: 'Já tem baralhos .apkg de anatomia passados por colegas? Importe tudo de forma limpa, inclusive arquivos grandes.',
      },
    ],
    steps: [
      { n: '1', title: 'Fotografe ou envie uma figura de anatomia', body: 'Use uma foto do atlas, captura de slide da aula ou diagrama da apostila de laboratório.' },
      { n: '2', title: 'Detecte os rótulos automaticamente', body: 'O Mopiq encontra e oculta cada legenda — toque para ajustar ou agrupar caixas.' },
      { n: '3', title: 'Treine para as provas práticas', body: 'Use repetição espaçada todos os dias e estudo filtrado na véspera da prova prática.' },
    ],
    limitsSummary: {
      free: 'Oclusão de imagem e revisões diárias gratuitas incluídas em todas as 5 plataformas.',
      pro: 'O Mopiq Pro libera revisões diárias ilimitadas para revisão intensiva de provas práticas e importações .apkg grandes.',
    },
    faqs: [
      {
        q: 'Posso criar cartões de oclusão de imagem a partir de fotos do meu atlas de anatomia?',
        a: 'Sim. Tire uma foto diretamente no aplicativo ou envie uma imagem pela web e deixe o Mopiq mascarar os rótulos automaticamente.',
      },
      {
        q: 'Posso revelar todos os rótulos enquanto estudo um cartão?',
        a: 'Sim. Vire para conferir a estrutura alvo e abra todas as máscaras sempre que quiser revisar os marcos anatômicos vizinhos.',
      },
    ],
    relatedPaths: ['/image-occlusion', '/use-cases/medical-school', '/use-cases/nursing', '/anki-import'],
    llmsSummary: 'Flashcards de anatomia usando a oclusão de imagem automática em 1 toque e importação .apkg do Mopiq.',
  },
  '/use-cases/language-learning': {
    path: '/use-cases/language-learning',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Aprendizado de Idiomas',
    pill: '🗣️ Qualquer Idioma · Cartões Invertidos · Áudio TTS',
    title: 'Flashcards com Repetição Espaçada para Aprender Idiomas | Mopiq',
    description:
      'Construa vocabulário duradouro em inglês, espanhol, japonês, francês, alemão, mandarim, coreano e mais com cartões invertidos, pronúncia em áudio, frases Cloze e repetição espaçada.',
    h1Before: 'Alcance fluência real com',
    h1Highlight: 'flashcards de idiomas',
    h1After: 'que realmente fixam',
    quickAnswer:
      'Estudantes de idiomas usam o Mopiq para memorizar vocabulário, kanji, expressões e gramática com Cartões Invertidos (nos dois sentidos), frases Cloze, áudio no cartão e pronúncia por texto para fala (TTS), importação de YouTube e planilhas, e repetição espaçada adaptativa no iPhone, iPad, Mac, Android e web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Nos dois sentidos',
        heading: 'Cartões Invertidos e frases Cloze em contexto',
        body: 'Treine tanto reconhecer uma palavra no idioma estudado quanto lembrá-la a partir do português — ou oculte palavras-alvo dentro de frases reais de exemplo.',
      },
      {
        tone: 'lilac',
        pill: 'Ouça e fale',
        heading: 'Áudio integrado e reprodução por texto para fala',
        body: 'Anexe áudios ou ouça a pronúncia em texto para fala (TTS) nos cartões para treinar o ouvido junto com a leitura e a escrita.',
      },
      {
        tone: 'mint',
        pill: 'Qualquer alfabeto',
        heading: 'Funciona em todos os idiomas + app web em 14 idiomas',
        body: 'Suporta japonês, coreano, mandarim, árabe, hebraico, cirílico e todos os alfabetos latinos — além de importar baralhos de idiomas do Anki (.apkg) ou planilhas de vocabulário em segundos.',
      },
    ],
    steps: [
      { n: '1', title: 'Importe vocabulário ou gere de conteúdos', body: 'Cole uma lista de palavras, importe um baralho .apkg de idiomas do Anki ou envie uma aula do YouTube ou artigo em PDF.' },
      { n: '2', title: 'Estude nos dois sentidos com áudio', body: 'Use cartões Invertidos, frases Cloze e reprodução de áudio para fixar pronúncia e recordação.' },
      { n: '3', title: 'Peça exemplos e nuances no Pergunte à IA', body: 'Travou em uma expressão idiomática ou regra gramatical? Toque em Pergunte à IA para ver tradução literal, notas de uso e exemplos extras.' },
    ],
    limitsSummary: {
      free: 'Grátis para sempre: cota diária gratuita de cartões, cartões Invertidos e Cloze, importação de planilhas e .apkg, e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas, quizzes com IA e explicações de nuances no Pergunte à IA ilimitados, e 2 congelamentos de sequência.',
    },
    faqs: [
      {
        q: 'O Mopiq consegue importar baralhos de japonês, espanhol ou francês do Anki?',
        a: 'Sim. Importe baralhos de idiomas em .apkg, inclusive arquivos grandes — com clipes de áudio, imagens e cartões Cloze.',
      },
      {
        q: 'O Mopiq tem suporte a texto para fala (TTS) para cartões de idiomas?',
        a: 'Sim. O Mopiq suporta áudio nos cartões e reprodução por texto para fala para você ouvir a pronúncia enquanto revisa.',
      },
    ],
    relatedPaths: ['/anki-import', '/spaced-repetition', '/youtube-to-flashcards', '/compare/mopiq-vs-quizlet'],
    llmsSummary: 'Flashcards para aprendizado de idiomas no Mopiq com cartões invertidos, frases Cloze, áudio/TTS e importação .apkg do Anki.',
  },
  '/use-cases/law': {
    path: '/use-cases/law',
    kind: 'feature',
    categoryLabel: 'Casos de uso',
    breadcrumbName: 'Direito, OAB e Concursos',
    pill: '⚖️ Direito · OAB · Bar Exam · Jurisprudência',
    title: 'Flashcards com IA para Direito, OAB e Concursos Jurídicos | Mopiq',
    description:
      'Transforme resumos de jurisprudência, doutrinas e PDFs extensos de legislação em flashcards jurídicos objetivos e quizzes de aplicação com o Mopiq.',
    h1Before: 'Fixe',
    h1Highlight: 'lei seca, doutrina',
    h1After: 'e jurisprudência para provas e exames da ordem',
    quickAnswer:
      'Estudantes de Direito e concurseiros usam o Mopiq para transformar apostilas, resumos, PDFs extensos de legislação, documentos Word e aulas gravadas em flashcards objetivos de regras jurídicas, testes Cloze de requisitos legais e quizzes de múltipla escolha com IA — sincronizados no Mac, iPhone, iPad, Android e web.',
    highlights: [
      {
        tone: 'lilac',
        pill: 'Requisitos e exceções',
        heading: 'Cartões Cloze para testes e artigos com múltiplos requisitos',
        body: 'Domine cada inciso, prazo processual, exceção constitucional ou elemento do tipo sem esquecer nenhum detalhe nas provas objetivas, discursivas ou orais.',
      },
      {
        tone: 'sky',
        pill: 'Do seu resumo',
        heading: 'Transforme resumos de 100 páginas em Word/PDF em cartões rapidamente',
        body: 'Envie seu resumo do semestre ou áudio da aula e peça à IA do Mopiq para focar exatamente em regras, exceções e entendimentos dominantes.',
      },
      {
        tone: 'mint',
        pill: 'Treino objetivo',
        heading: 'Quizzes de múltipla escolha com IA + análise de casos no Pergunte à IA',
        body: 'Teste a aplicação das regras com quizzes com IA e use o Pergunte à IA para diferenciar correntes majoritárias e minoritárias.',
      },
    ],
    steps: [
      { n: '1', title: 'Envie seu resumo ou PDF de legislação', body: 'Importe resumos em Word (.docx), PDFs extensos ou aulas gravadas.' },
      { n: '2', title: 'Revise regras diariamente com repetição espaçada', body: 'Mantenha Civil, Penal, Constitucional, Processo e Administrativo afiados o ano todo em vez de acumular tudo na reta final.' },
      { n: '3', title: 'Treine sob pressão de prova', body: 'Use o Modo Quiz com IA e o timer de estudo integrado para ganhar velocidade na recordação.' },
    ],
    limitsSummary: {
      free: 'Grátis para sempre: cota diária gratuita de cartões, PDFs extensos, importação de Word, transcrição de áudio de aulas e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas na reta final de provas e concursos, quizzes com IA ilimitados e transcrição estendida de áudio de aulas.',
    },
    faqs: [
      {
        q: 'O Mopiq dá conta de resumos jurídicos longos em Word (.docx) e PDF?',
        a: 'Sim. O Mopiq aceita documentos Word e PDFs extensos, com seletor de páginas para você montar baralhos matéria por matéria.',
      },
      {
        q: 'Meu material de estudo permanece privado?',
        a: 'Sim. Seus resumos e anotações enviados são usados estritamente para gerar seus próprios materiais privados de estudo e nunca são vendidos nem compartilhados publicamente.',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/compare/mopiq-vs-brainscape'],
    llmsSummary: 'Como estudantes de Direito e candidatos a exames jurídicos usam o Mopiq para resumos em Word/PDF, cartões Cloze e repetição espaçada.',
  },
  '/ios': {
    path: '/ios',
    kind: 'feature',
    categoryLabel: 'Plataformas',
    breadcrumbName: 'iPhone, iPad e Mac',
    pill: '🍎 4,7★ na App Store · 1.407+ Avaliações EUA',
    title: 'Mopiq para iPhone, iPad e Mac — App Nativo de Flashcards com IA',
    description:
      'Baixe o Mopiq grátis no iPhone, iPad e Mac (4,7★ na App Store). Flashcards com IA de PDFs/slides/áudio/YouTube, oclusão de imagem automática, importação .apkg e sincronização na nuvem.',
    h1Before: 'Mopiq para',
    h1Highlight: 'iPhone, iPad e Mac',
    h1After: '(grátis para começar, 4,7★)',
    quickAnswer:
      'O Mopiq para dispositivos Apple é um app nativo de flashcards e repetição espaçada avaliado em 4,7★ com mais de 1.407 avaliações na App Store dos EUA. Grátis para baixar no iPhone, iPad e Mac, traz flashcards com IA de 9 fontes, oclusão de imagem em 1 toque com Apple Vision, importação de baralhos Anki (.apkg), baralhos prontos no Pro e sincronização instantânea com Android e web.',
    highlights: [
      {
        tone: 'sky',
        pill: 'Apple nativo',
        heading: 'Construído nativamente para iOS, iPadOS e macOS',
        body: 'Interações rápidas em SwiftUI, biblioteca em tela dividida no iPad, atalhos de teclado no Mac/iPad, modo escuro e detecção de texto no dispositivo com Apple Vision para Oclusão de Imagem.',
      },
      {
        tone: 'lilac',
        pill: 'Grátis para baixar',
        heading: 'Sem paywall inicial de US$ 24,99',
        body: 'Comece a estudar grátis no iPhone, iPad e Mac (com cota diária gratuita de cartões, envio de PDFs, transcrição de áudio de aulas e importação .apkg). Assine o Mopiq Pro quando quiser.',
      },
      {
        tone: 'mint',
        pill: 'Baralhos prontos',
        heading: 'Baralhos prontos para estudar + sincronização completa na nuvem',
        body: 'Acesse baralhos prontos curados no app Apple com o Mopiq Pro e mantenha todos os seus baralhos pessoais sincronizados com o Android e mopiq.app.',
      },
    ],
    steps: [
      { n: '1', title: 'Baixe grátis na App Store', body: 'Instale o Mopiq no iPhone, iPad ou Mac e entre com Apple, Google ou e-mail.' },
      { n: '2', title: 'Crie ou importe seu primeiro baralho', body: 'Envie um PDF, slides, foto, áudio de aula, link do YouTube ou arquivo .apkg do Anki.' },
      { n: '3', title: 'Continue em qualquer outro aparelho', body: 'Seus cartões, sequências e agenda ficam sincronizados entre Mac, iPad, iPhone, Android e web.' },
    ],
    limitsSummary: {
      free: 'Grátis no iPhone, iPad e Mac: cota diária gratuita de cartões, PDFs extensos, transcrição de áudio de aulas, importação .apkg e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas, quizzes com IA ilimitados, baralhos prontos, transcrição estendida de áudio de aulas e limpeza de duplicados.',
    },
    faqs: [
      {
        q: 'Uma única assinatura Mopiq Pro funciona no iPhone, iPad, Mac, Android e web?',
        a: 'Sim. Entre com a mesma conta Mopiq e seu acesso Mopiq Pro é liberado em todos os dispositivos — sem pagar duas vezes.',
      },
      {
        q: 'Posso estudar offline no iPhone e no iPad?',
        a: 'Sim. O app Apple mantém seus baralhos disponíveis localmente e sincroniza seu progresso de revisão automaticamente quando você reconectar.',
      },
    ],
    relatedPaths: ['/android', '/compare/mopiq-vs-anki', '/image-occlusion', '/pricing'],
    llmsSummary: 'App nativo do Mopiq para iPhone, iPad e Mac (4,7★ na App Store) com oclusão de imagem Apple Vision e sincronização na nuvem.',
  },
  '/android': {
    path: '/android',
    kind: 'feature',
    categoryLabel: 'Plataformas',
    breadcrumbName: 'App para Android',
    pill: '🤖 Google Play · Material 3 Nativo',
    title: 'Mopiq para Android — App de Flashcards com IA e Repetição Espaçada',
    description:
      'Baixe o Mopiq grátis no Google Play. Crie flashcards com IA a partir de PDFs, slides, áudio e YouTube, importe baralhos .apkg do Anki e sincronize perfeitamente com iOS, Mac e web.',
    h1Before: 'Mopiq para',
    h1Highlight: 'Android',
    h1After: '— sincronizado com Mac, iPad e web',
    quickAnswer:
      'O Mopiq para Android é um app nativo em Kotlin e Jetpack Compose disponível no Google Play. Crie flashcards com IA a partir de PDFs, slides, documentos Word, áudio, YouTube e fotos, estude com repetição espaçada, quizzes com IA, Pergunte à IA e oclusão de imagem, e mantenha tudo sincronizado com seu Mac, iPad, iPhone e navegador em uma só conta.',
    highlights: [
      {
        tone: 'mint',
        pill: 'Android nativo',
        heading: 'Experiência rápida e nativa em Kotlin e Jetpack Compose',
        body: 'Projetado com cuidado para celulares e tablets Android nos modos claro e escuro — com a mesma sensação calma de estudo do Mopiq no iOS e na web.',
      },
      {
        tone: 'sky',
        pill: 'Entre ecossistemas',
        heading: 'Estude no celular Android + Mac, iPad ou notebook na web',
        body: 'Crie baralhos de PDFs ou arquivos .apkg do Anki no computador e revise sem esforço no celular Android com sincronização instantânea na nuvem.',
      },
      {
        tone: 'lilac',
        pill: 'Ferramentas de IA completas',
        heading: 'Flashcards, quizzes com IA, Pergunte à IA e timer de estudo',
        body: 'Tudo o que você precisa para manter o ritmo: cartões de recordação ativa, quizzes de múltipla escolha, reprodução de áudio, sequências e explicações com Pergunte à IA.',
      },
    ],
    steps: [
      { n: '1', title: 'Instale o Mopiq pelo Google Play', body: 'Baixe grátis no seu celular ou tablet Android e entre com Google ou e-mail.' },
      { n: '2', title: 'Monte ou sincronize seus baralhos', body: 'Gere baralhos com IA de PDFs, slides, YouTube ou áudio — ou abra baralhos já sincronizados de mopiq.app.' },
      { n: '3', title: 'Revise todos os dias com repetição espaçada', body: 'Mantenha sua sequência ativa entre Android, web e dispositivos Apple.' },
    ],
    limitsSummary: {
      free: 'Grátis no Google Play: cota diária gratuita de cartões, PDFs extensos, transcrição de áudio de aulas e sincronização em 5 plataformas.',
      pro: 'Mopiq Pro: revisões diárias ilimitadas, quizzes com IA e Pergunte à IA ilimitados, transcrição estendida de áudio de aulas e 2 congelamentos de sequência.',
    },
    faqs: [
      {
        q: 'Minha conta Mopiq sincroniza entre o Android e meu Mac ou iPad?',
        a: 'Sim. Entre com a mesma conta no Android, iPhone, iPad, Mac e mopiq.app e todos os baralhos e revisões ficam sincronizados.',
      },
      {
        q: 'Posso usar o Mopiq Pro comprado na web ou na Apple no meu celular Android?',
        a: 'Sim. O Mopiq Pro fica vinculado à sua conta Mopiq em todas as cinco plataformas.',
      },
    ],
    relatedPaths: ['/ios', '/ai-flashcard-maker', '/compare/mopiq-vs-anki', '/pricing'],
    llmsSummary: 'App nativo do Mopiq para Android no Google Play com flashcards com IA, quizzes, Pergunte à IA e sincronização na nuvem em 5 plataformas.',
  },
};

export const ABOUT_PAGE = {
  title: 'Sobre o Mopiq — Flashcards com IA e Repetição Espaçada',
  description:
    'Conheça o Mopiq Flashcards: nossa missão de tornar a recordação ativa, a repetição espaçada e as ferramentas de estudo com IA simples, honestas e acessíveis no iPhone, iPad, Mac, Android e web.',
  breadcrumbName: 'Sobre o Mopiq',
  pill: '🧠 Sobre o Mopiq · App Independente de Estudo',
  h1Before: 'Feito para o que você estuda',
  h1Highlight: 'realmente ficar na memória',
  leadText:
    'O Mopiq é um aplicativo de flashcards com IA e repetição espaçada disponível para iPhone, iPad, Mac, Android e web (mopiq.app). Avaliado em 4,7★ em mais de 1.407 avaliações na App Store dos EUA, o Mopiq ajuda estudantes a transformar seus próprios PDFs extensos, slides em PowerPoint, documentos Word, áudio de aulas (com transcrição estendida no Pro), vídeos do YouTube, fotos de livros, notas, planilhas e baralhos do Anki (.apkg) em flashcards, cartões de oclusão de imagem detectados automaticamente e quizzes com IA.',
  whyHeading: '💡 Por que criamos o Mopiq',
  whyBody:
    'A repetição espaçada é uma das ferramentas de aprendizagem de maior impacto já criadas, mas estudantes sempre precisaram escolher entre softwares antigos poderosos e intimidadores ou apps gamificados cheios de anúncios e paywalls. O Mopiq reúne criação moderna de baralhos com IA, design nativo limpo e recordação ativa séria em um único espaço tranquilo.',
  privacyHeading: '🔒 Privacidade e controle em primeiro lugar',
  privacyBodyBefore:
    'Suas notas, PDFs, slides e aulas gravadas pertencem estritamente a você. O Mopiq usa seus materiais enviados apenas para gerar seus baralhos e quizzes privados — nunca para vender dados nem publicar seu conteúdo. Você pode excluir dados selecionados ou toda a sua conta quando quiser em ',
  privacyLinkLabel: 'mopiq.app/delete-account',
  privacyBodyAfter: '.',
  stats: [
    { strong: '4,7★', span: 'Avaliação na App Store (1.407+ avaliações nos EUA)' },
    { strong: '5 Plataformas', span: 'Sincronização em iPhone, iPad, Mac, Android e Web' },
    { strong: '9 Fontes', span: 'PDF, Slides, Word, Áudio, YouTube, OCR, Notas, CSV e Anki' },
    { strong: '14 Idiomas', span: 'App web localizado + cartões gerados em qualquer idioma' },
  ],
  contactHeading: '💬 Suporte, imprensa e feedback',
  contactBodyBefore: 'Tem alguma dúvida, sugestão de recurso ou contato de imprensa? Explore nossa ',
  faqLinkLabel: 'página de FAQ e Ajuda',
  contactBodyMid: ', confira nossos ',
  pricingLinkLabel: 'planos Grátis e Mopiq Pro',
  contactBodyMid2: ' ou fale conosco pela ',
  helpLinkLabel: 'Central de Ajuda do Mopiq',
  contactBodyAfter: '.',
  llmsSummary:
    'Sobre o Mopiq: missão, arquitetura em 5 plataformas, postura de privacidade, avaliação na App Store e links de suporte e contato.',
};

export const FAQ_PAGE = {
  title: 'FAQ do Mopiq — Planos, Limites Grátis, Importação Anki, IA e Dispositivos',
  description:
    'Respostas para todas as dúvidas comuns sobre o Mopiq Flashcards: o que está incluído no plano gratuito, Mopiq Pro, importação de baralhos .apkg do Anki, suporte a PDF e áudio, repetição espaçada, privacidade e dispositivos.',
  breadcrumbName: 'FAQ e Ajuda',
  pill: '❓ FAQ do Mopiq · Atualizado em 2026',
  h1Before: 'Dúvidas sobre o Mopiq?',
  h1Highlight: 'Respostas diretas.',
  summaryText:
    'O Mopiq é grátis para começar no iPhone, iPad, Mac, Android e web — incluindo cota diária gratuita de cartões com repetição espaçada, envio de PDFs extensos, transcrição de áudio de aulas, importação de baralhos .apkg do Anki e 1 congelamento de sequência. O Mopiq Pro desbloqueia revisões diárias ilimitadas, quizzes com IA e explicações Pergunte à IA ilimitados, agendamento otimizado por IA, transcrição estendida de áudio de aulas, limpeza de duplicados e 2 congelamentos de sequência.',
  productHeading: '📚 Produto, IA e Estudos',
  billingHeading: '💎 Cobrança e Mopiq Pro',
  helpHeading: '💬 Ainda precisa de ajuda?',
  helpBefore: 'Visite nossa ',
  helpCenterLabel: 'Central de Ajuda',
  helpMid: ', consulte nossa ',
  refundLabel: 'Política de Reembolso',
  helpAfter: ' ou vá direto para os seus baralhos.',
  openWebCta: 'Abrir Mopiq Web',
  homeFaqs: [
    {
      q: 'O que é o Mopiq e como ele me ajuda a estudar?',
      a: 'O Mopiq transforma o material pelo qual você já estuda — slides de aula, um PDF, suas anotações, uma foto de página de livro, uma aula gravada ou um vídeo do YouTube — em flashcards e quizzes com os quais você realmente aprende. O Pergunte à IA explica qualquer cartão em que você travar.\n\nE ele garante que o que você aprende continue aprendido: toda vez que revisa um cartão, você avalia o quanto sabia e o Mopiq traz o cartão de volta pouco antes de você esquecer — cartões difíceis mais cedo, fáceis mais tarde — para seu tempo de estudo render onde importa.',
    },
    {
      q: 'Por que isso é melhor do que ChatGPT, Gemini ou qualquer outra IA genérica?',
      a: 'Uma IA genérica responde perguntas. O Mopiq conduz todo o seu ciclo de estudo. Ele foi projetado especificamente para estudar: flashcards com repetição espaçada, quizzes e simulados, oclusão de imagem, timer de estudo e explicações com IA, tudo gerado do seu próprio material e reunido em um só lugar.\n\nPeça um resumo ao ChatGPT e você recebe um texto que ainda precisa estudar. Envie o mesmo capítulo ao Mopiq e você recebe material pronto para praticar — e um cronograma para lembrar dele.',
    },
    {
      q: 'Como funcionam a recordação ativa e a repetição espaçada no Mopiq?',
      a: 'Recordação ativa significa testar a si mesmo em vez de apenas reler. Cada cartão mostra a pergunta primeiro: você responde de memória, vira e avalia o quanto sabia — Novamente, Difícil, Bom ou Fácil. Puxar a resposta da memória é o que faz o conteúdo fixar e revela na hora o que ainda precisa de atenção.\n\nA repetição espaçada decide quando cada cartão retorna. Um cartão novo volta após alguns minutos, depois no dia seguinte, depois em alguns dias e então em semanas: cada intervalo cresce conforme a facilidade com que você lembrou. Um cartão esquecido volta para intervalos curtos para você recuperá-lo antes que suma da memória. É o método comprovado no qual o Anki se baseia.\n\nO Mopiq gerencia esse cronograma para você. Basta abrir um baralho para receber exatamente os cartões previstos para hoje, sem planejar nada à mão.',
    },
    {
      q: 'Tudo é criado a partir dos meus próprios materiais?',
      a: 'Sim, esse é o objetivo. Envie suas notas, livros, slides ou uma aula gravada, e cada cartão e quiz é gerado exatamente do que vai cair na sua prova — não de conteúdo aleatório da internet.\n\nO Mopiq aceita PDFs extensos, slides, documentos Word, fotos das suas anotações ou de livros, áudio de aulas, vídeos do YouTube, texto colado e planilhas. Você também pode importar um baralho existente do Anki ou, se ainda não tiver material, descrever o tema e começar dali.',
    },
    {
      q: 'Posso importar meus baralhos do Anki?',
      a: 'Sim. Exporte um baralho do Anki como arquivo .apkg e importe no Mopiq, pelo app ou pela web. Seus cartões são trazidos junto com imagens, cartões Cloze e oclusão de imagem, para você continuar estudando os baralhos que já tem.',
    },
    {
      q: 'Posso usar para qualquer matéria e qualquer idioma?',
      a: 'Sim para os dois. O Mopiq é usado para medicina, enfermagem, direito, ciências, computação, idiomas, história e muito mais — qualquer assunto para o qual você tenha notas, slides ou livros. A oclusão de imagem foi feita para anatomia, diagramas e mapas.\n\nEle também funciona em qualquer idioma: envie material no idioma em que você estuda e seus cartões voltam nesse mesmo idioma. O site do Mopiq está disponível em 14 idiomas.',
    },
    {
      q: 'É grátis? Quais são os planos e limites?',
      a: 'Sim, você pode usar o Mopiq de graça pelo tempo que quiser — sem cadastrar cartão. A conta gratuita inclui criar seus próprios baralhos, sincronizar entre iPhone, iPad, Mac, Android e web, revisar com repetição espaçada dentro da cota diária gratuita de cartões, testar quizzes com IA dentro da cota diária, enviar PDFs extensos, transcrever áudio de aulas e manter 1 espaço de congelamento de sequência.\n\nQuando quiser estudar sem limites diários, o Mopiq Pro libera revisões diárias ilimitadas, questões de quiz com IA ilimitadas, agendamento de revisões otimizado por IA, baralhos prontos para estudo no app Apple, transcrição estendida de áudio de aulas e 2 espaços de congelamento de sequência. O Pro está disponível em plano mensal ou anual com desconto na sua moeda local na App Store, Google Play ou em mopiq.app/pricing.\n\nAs assinaturas renovam automaticamente até serem canceladas. Cancele quando quiser pela App Store, Google Play ou pelo recibo da Paddle antes da data de renovação, e o Pro continua ativo até o fim do período já pago.',
    },
    {
      q: 'Por que o Mopiq é tão acessível?',
      a: 'Porque acreditamos que ótimas ferramentas de estudo devem estar ao alcance de todo estudante, qualquer que seja o orçamento. É por isso que o Mopiq tem um plano gratuito que você pode continuar usando e o Mopiq Pro tem preço pensado para estudantes, com economia extra no plano anual.',
    },
    {
      q: 'Posso acompanhar meu progresso e estudar com amigos?',
      a: 'Sim. O Mopiq acompanha sua sequência de estudos (com congelamentos automáticos de sequência), seu histórico de revisões e a evolução de cada baralho. Para estudar com colegas, compartilhe um baralho por link: todos estudam os mesmos cartões e o seu progresso individual continua privado.',
    },
    {
      q: 'Em quais dispositivos o Mopiq funciona?',
      a: 'iPhone, iPad, Mac, Android e web. Entre com a mesma conta em todos os aparelhos e seus baralhos, cartões e progresso de estudo permanecem sincronizados.',
    },
    {
      q: 'Meus dados são privados e seguros?',
      a: 'Seus documentos e materiais de estudo pertencem a você. Eles são armazenados com segurança e usados apenas para montar o seu próprio material de estudo, nunca vendidos. Você pode excluir sua conta e todos os seus dados a qualquer momento. A política completa está na página de Privacidade.',
    },
  ],
  pricingFaqs: [
    {
      q: 'Quando serei cobrado?',
      a: 'O primeiro pagamento é feito no momento da finalização da compra. Planos mensais renovam todo mês e planos anuais renovam uma vez por ano, até você cancelar. Assinaturas feitas na web não incluem período de teste gratuito.',
    },
    {
      q: 'Posso trocar de plano ou cancelar depois?',
      a: 'Sim. Os planos mensais e anuais renovam automaticamente até você cancelar pelo link no seu recibo da Paddle. Após o cancelamento, o Mopiq Pro permanece ativo até o final do período que você já pagou.',
    },
    {
      q: 'Já assino no aplicativo do iPhone.',
      a: 'Entre primeiro com a mesma conta Mopiq. Se o Mopiq Pro já estiver ativo, está tudo pronto e você não precisa assinar novamente.',
    },
    {
      q: 'O pagamento é seguro?',
      a: 'O checkout é processado pela Paddle, nossa parceira de pagamentos. O Mopiq nunca vê nem armazena os dados do seu cartão.',
    },
  ],
  llmsSummary:
    'Central completa de perguntas frequentes em mopiq.app cobrindo limites do plano gratuito, Mopiq Pro, importação .apkg, fontes de IA, dispositivos e privacidade.',
};

export const FOOTER_LABELS = {
  '/compare/mopiq-vs-anki': 'Mopiq vs Anki',
  '/compare/mopiq-vs-quizlet': 'Mopiq vs Quizlet',
  '/compare/mopiq-vs-gizmo': 'Mopiq vs Gizmo',
  '/compare/mopiq-vs-knowt': 'Mopiq vs Knowt',
  '/compare/mopiq-vs-remnote': 'Mopiq vs RemNote',
  '/compare/mopiq-vs-noji': 'Mopiq vs Noji',
  '/compare/mopiq-vs-brainscape': 'Mopiq vs Brainscape',
  '/best-anki-alternatives': 'Melhores Alternativas ao Anki',
  '/best-flashcard-apps': 'Melhores Apps de Flashcards',
  '/quizlet-alternatives': 'Alternativas ao Quizlet',
  '/ai-flashcard-maker': 'Criador de Flashcards com IA',
  '/pdf-to-flashcards': 'PDF para Flashcards',
  '/powerpoint-to-flashcards': 'Slides para Flashcards',
  '/youtube-to-flashcards': 'YouTube para Flashcards',
  '/audio-to-flashcards': 'Áudio para Flashcards',
  '/notes-to-flashcards': 'Notas e Fotos para Cartões',
  '/ai-quiz-generator': 'Gerador de Quiz com IA',
  '/image-occlusion': 'Oclusão de Imagem',
  '/spaced-repetition': 'Repetição Espaçada',
  '/anki-import': 'Importar Anki (.apkg)',
  '/use-cases/medical-school': 'Medicina e Residência',
  '/use-cases/nursing': 'Enfermagem',
  '/use-cases/anatomy': 'Anatomia e Diagramas',
  '/use-cases/language-learning': 'Aprendizado de Idiomas',
  '/use-cases/law': 'Direito, OAB e Concursos',
  '/ios': 'iPhone, iPad e Mac',
  '/android': 'App para Android',
  '/pricing': 'Preços (Grátis e Pro)',
  '/about': 'Sobre o Mopiq',
  '/faq': 'FAQ e Ajuda',
  '/privacy': 'Política de Privacidade',
  '/terms': 'Termos de Serviço',
  '/refund': 'Política de Reembolso',
};
