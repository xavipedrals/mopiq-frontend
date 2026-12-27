/**
 * Japanese (ja) GEO web pages locale pack.
 * Plain ESM JS exporting:
 * - PAGES_BY_BASE_PATH (all 27 comparison, roundup, feature, use-case & platform pages)
 * - ABOUT_PAGE
 * - FAQ_PAGE
 * - FOOTER_LABELS (all 33 links in FOOTER_LINK_GROUPS)
 */

export const PAGES_BY_BASE_PATH = {
  '/compare/mopiq-vs-anki': {
    path: '/compare/mopiq-vs-anki',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs Anki',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs Anki（2026年比較）：あなたに合うフラッシュカードアプリはどっち？',
    description:
      'MopiqとAnkiを正直に比較。PDF・スライド・音声・YouTubeからのAIカード生成、最大500 MBの.apkgインポート、自動画像穴埋め、間隔反復、対応端末、料金まで詳しく解説。',
    h1Before: 'Mopiq vs Anki：',
    h1Highlight: 'どちらのフラッシュカードアプリ',
    h1After: 'があなたの学習に合う？',
    quickAnswer:
      '最大300ページのPDF・スライド・講義音声・YouTubeからのAIフラッシュカード生成、自動検出の画像穴埋め（Image Occlusion）、AIクイズ、iPhone・iPad・Mac・Android・Webの無料同期に加え、既存のAnki（.apkg）デッキもそのまま取り込みたいならMopiqが最適です。PC・Androidの無料オープンソース環境、今すぐ使えるFSRSスケジュール、豊富なコミュニティ製アドオンを重視するならAnkiが向いています。',
    competitorName: 'Anki',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'Anki（PC / モバイル）'],
    tableRows: [
      ['対応端末・クラウド同期', 'iPhone・iPad・Mac・Android・Web（無料同期）', 'PC・Androidは無料 · iOS版は買い切り$24.99'],
      ['PDF・スライド・音声・YouTubeからAI生成', '✓ 標準搭載（300P PDF、PPT、Word、4時間音声、OCR）', '— 手動作成または外部アドオンが必要'],
      ['Anki（.apkg）互換性', '✓ 最大500 MBまでインポート（画像・穴埋め・画像穴埋め対応）', '✓ ネイティブ形式・エクスポート対応'],
      ['画像穴埋め（Image Occlusion）', '✓ ワンタップ自動ラベル検出＋手動編集', '✓ 手動マスク標準搭載・アドオン対応'],
      ['AIクイズ・AIチューター', '✓ 4択模擬クイズ＋カードごとにAsk AIで質問', '— 標準搭載なし'],
      ['間隔反復アルゴリズム', '適応型SM-2＋AI最適化スケジュール（Pro）', 'SM-2・FSRS標準搭載'],
      ['導入のしやすさ・UI', 'モダンなネイティブUI、数秒で学習開始', '上級者向けUI・初期設定の学習コストが高め'],
      ['料金', 'ずっと無料（1日30枚）· 任意でMopiq Pro', 'PC・Android無料 · iOSは$24.99買い切り'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: '移行もスムーズ',
        heading: '今あるAnkiデッキをそのまま持ち込める',
        body: 'Ankiからデッキを.apkgファイル（最大500 MB）として書き出し、モバイルやWebから取り込むだけ。画像、穴埋めカード、画像穴埋めカードもそのまま引き継げるため、最初から作り直す必要はありません。',
      },
      {
        tone: 'sky',
        pill: 'AI標準搭載',
        heading: '何時間もかかる手入力をスキップ',
        body: '最大300ページのPDF、PowerPointスライド、Word文書、教科書の写真、YouTube講義、録音音声をアップロードするだけで、自分の授業教材から通常・穴埋め・クイズ形式のカードを数秒で生成します。',
      },
      {
        tone: 'mint',
        pill: '5プラットフォーム対応',
        heading: 'iPhoneでも$24.99の初期課金なしで始められる',
        body: '1つの同期アカウントでiPhone・iPad・Mac・Android・ブラウザから無料でスタート。1日の復習枚数無制限、AIクイズ無制限、最大4時間の音声文字起こしが必要になった時だけMopiq Proへアップグレードできます。',
      },
    ],
    pickMopiq: [
      '自分のPDF・スライド・講義音声・YouTube動画からフラッシュカードや模擬クイズを自動作成したい。',
      'iPhone・iPad・Mac・Android・Webのすべてで快適に同期し、iOSの$24.99買い切りなしで始めたい。',
      'ワンタップの自動画像穴埋めや、カードごとのAsk AI解説を学習画面の中でそのまま使いたい。',
      '既存のAnki（.apkg）デッキを、より洗練された高速なUIで復習したい。',
    ],
    pickCompetitor: [
      'PC版Ankiのアドオン（AnKingワークフロー、独自JavaScriptテンプレート、AnkiConnectなど）に大きく依存している。',
      '今すぐFSRSスケジュールを使いたい、またはクラウドアカウント不要の完全オフライン・ローカル保存が必要。',
      '月額・年額のProサブスクリプションより、iOS版の$24.99買い切りを好む。',
    ],
    steps: [
      { n: '1', title: 'Ankiから.apkgを書き出す', body: 'Ankiを開き「ファイル → 書き出す」から、メディアを含めたAnkiデッキパッケージ（.apkg）として保存します。' },
      { n: '2', title: 'Mopiqにインポート（最大500 MB）', body: 'iPhone・iPad・Mac・Android・mopiq.appから.apkgをアップロード。画像・穴埋め・画像穴埋めも崩れず取り込めます。' },
      { n: '3', title: 'すべての端末で自動同期して学習', body: '間隔反復での復習やAIクイズを行いながら、5つのプラットフォームすべてで学習進捗を自動同期できます。' },
    ],
    faqs: [
      {
        q: 'Anki（.apkg）のデッキをMopiqにインポートできますか？',
        a: 'はい。Ankiから最大500 MBまでの.apkgファイルとして書き出し、iOS・Android・Web版のMopiqに取り込めます。画像、穴埋めカード、画像穴埋めカードもきれいに移行されます。',
      },
      {
        q: 'MopiqもAnkiと同じ間隔反復を使っていますか？',
        a: 'はい。Mopiqはアクティブリコールと適応型SM-2による間隔反復（「もう一度」「難しい」「良い」「簡単」の4段階評価）を採用し、忘れる直前にカードを再表示します。Mopiq ProではAI最適化スケジュールも利用できます。',
      },
      {
        q: 'AnkiMobileと違い、MopiqはiPhoneでも無料ですか？',
        a: 'はい。MopiqはiPhone・iPad・Mac・Android・Webすべて無料でダウンロードして利用できます（1日30枚までの復習、最大300ページのPDF、最大60分の音声、.apkgインポートに対応）。Mopiq Proで1日の上限が解除されます。',
      },
      {
        q: '従来のAnkiを使い続けたほうがいいのはどんな人ですか？',
        a: 'PC向けの外部プラグインやカスタムHTML/JSテンプレート、今すぐ使えるFSRS、あるいはAI生成不要でiOS買い切りを求める方には、従来のAnkiも引き続き有力な選択肢です。',
      },
    ],
    relatedPaths: ['/anki-import', '/best-anki-alternatives', '/compare/mopiq-vs-noji', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'MopiqとAnkiの比較：AIカード生成、最大500 MBの.apkgインポート、料金、それぞれに向くユーザー像を解説。',
  },
  '/compare/mopiq-vs-quizlet': {
    path: '/compare/mopiq-vs-quizlet',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs Quizlet',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs Quizlet（2026年比較）：間隔反復とAIフラッシュカードの違い',
    description:
      'MopiqとQuizletを間隔反復、PDF・スライド・YouTube・音声からのAIカード作成、画像穴埋め、Anki .apkgインポート、5端末同期、料金で徹底比較。',
    h1Before: 'Mopiq vs Quizlet：',
    h1Highlight: '一夜漬けではなく長期定着',
    h1After: 'のための学習設計',
    quickAnswer:
      '本格的な適応型間隔反復、自分のPDF（最大300ページ）・スライド・音声・YouTube講義からのAIフラッシュカード生成、自動画像穴埋め、Anki .apkgインポート、そして5プラットフォーム対応を求めるならMopiqが最適です。他の学生が公開している膨大な学習セットを検索して使いたい場合はQuizletが向いています。',
    competitorName: 'Quizlet',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'Quizlet（無料 / Plus）'],
    tableRows: [
      ['適応型間隔反復', '✓ コア機能として標準搭載（もう一度 / 難しい / 良い / 簡単）', '— 従来の長期学習は廃止・学習モードに制限あり'],
      ['PDF・スライド・音声・YouTubeからAI生成', '✓ 全9ソース対応（300P PDF、4時間音声、OCR）', '一部対応（テキスト・資料からのMagic Notes、無料上限が厳しめ）'],
      ['画像穴埋め（Image Occlusion）', '✓ 図表ラベルの自動検出マスク', '基本的な手動図表セット（Plus限定）'],
      ['Anki（.apkg）インポート', '✓ 最大500 MB（画像・穴埋め対応）', '— 非対応'],
      ['AIクイズ・Ask AIチューター', '✓ 模擬試験クイズ＋カードごとのAsk AI', '模擬テスト・Q-Chat（Plus限定）'],
      ['ユーザー公開学習セット', 'Apple版に既製デッキ収録＋リンク共有', '✓ 世界最大級のユーザー公開ライブラリ'],
      ['無料プランの広告と制限', '完全広告なし · 1日30枚＋5プラットフォーム同期', '広告あり · 学習モード・テストモードは有料制限が強い'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: '本格的なSRS',
        heading: '明日の小テストだけでなく期末・資格試験まで記憶を残す',
        body: 'Quizletは手軽な単語チェックに便利ですが、Mopiqはすべてのカードを間隔反復で管理。苦手なカードは早めに再出題し、定着したカードは忘れる直前まで間隔を自動で広げます。',
      },
      {
        tone: 'lilac',
        pill: '自分のシラバス準拠',
        heading: '自分の講義資料・教科書から100%作成',
        body: '他人の公開セットが教授の試験範囲と合っているか悩む必要はありません。自分のPDF、PowerPoint、講義録音をアップロードすれば、テストに出る要点だけを正確に学習できます。',
      },
      {
        tone: 'mint',
        pill: '完全広告なし',
        heading: '集中を途切れさせるバナー広告ゼロ',
        body: 'Mopiqは無料プランでもMopiq Proでも広告を一切表示しません。iPhone・iPad・Mac・Android・Webのどこでも快適に集中できます。',
      },
    ],
    pickMopiq: [
      '医学・看護・法律・理系・語学など、長期的な定着が求められる試験のために本格的な間隔反復を使いたい。',
      '自分のPDF・スライド・講義録音・YouTube動画からフラッシュカードとクイズを作りたい。',
      '解剖学や図表向けの画像穴埋め、あるいはAnki .apkgインポートが必要。',
      'iOS・Mac・Android・Webで広告なしの落ち着いた学習画面を使いたい。',
    ],
    pickCompetitor: [
      '世界中の学生が公開している既存の学習セットを検索してすぐ使いたい。',
      'クラスメイトとQuizlet Liveやマッチゲームで遊びながら復習するのが好き。',
    ],
    steps: [
      { n: '1', title: 'Quizletの学習セットをエクスポート', body: 'Quizletのセット画面で「•••」メニューから「エクスポート」を選び、タブ区切りまたはカンマ区切りのテキストをコピーします。' },
      { n: '2', title: 'Mopiqのインポーターに貼り付け', body: 'Web版またはアプリのMopiqを開き、スプレッドシート取り込み画面に貼り付けるだけで数秒でデッキ化できます。' },
      { n: '3', title: '広告なしの間隔反復で復習開始', body: 'iPhone・iPad・Mac・Android・Webのどこからでも適応型間隔反復とAI模擬クイズで効率よく定着させましょう。' },
    ],
    faqs: [
      {
        q: 'QuizletからMopiqへ乗り換える人が多いのはなぜですか？',
        a: '基本学習モードの有料化や広告を避け、広告なしの間隔反復、長文PDF・スライド・音声・YouTubeからの高精度なAI生成、自動画像穴埋め、.apkg互換性を求めて乗り換える学生が多くいます。',
      },
      {
        q: 'Quizletのテストモードのような模擬テスト機能はありますか？',
        a: 'はい。MopiqのAIクイズ作成機能を使えば、自分のデッキから解説付きの4択クイズや模擬試験をすぐに生成できます。',
      },
      {
        q: 'Quizletで作ったカードをMopiqに移行できますか？',
        a: 'はい。Quizletのセットをタブ区切りまたはカンマ区切りのテキストとして書き出し、Mopiqのスプレッドシートインポーターから貼り付け・取り込みできます。Ankiの.apkg取り込みにも対応しています。',
      },
    ],
    relatedPaths: ['/quizlet-alternatives', '/compare/mopiq-vs-knowt', '/compare/mopiq-vs-gizmo', '/spaced-repetition'],
    llmsSummary: 'MopiqとQuizletの比較：間隔反復、広告なしの学習体験、AI入力ソース、料金の違いを整理。',
  },
  '/compare/mopiq-vs-gizmo': {
    path: '/compare/mopiq-vs-gizmo',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs Gizmo',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs Gizmo（2026年比較）：集中できる間隔反復 vs ハート制ゲーミフィケーション',
    description:
      'MopiqとGizmo AIを比較。ハート（ライフ）制限なし、最大500 MBのAnki .apkgインポート、自動画像穴埋め、300ページPDF、4時間講義音声、5プラットフォーム同期を解説。',
    h1Before: 'Mopiq vs Gizmo：',
    h1Highlight: 'ハート制限ゼロで集中できる',
    h1After: '本格的なアクティブリコール',
    quickAnswer:
      '間違えても「ハート（ライフ）」が減って学習が止まることのない落ち着いた間隔反復、最大500 MBのAnki .apkgインポート、自動画像穴埋め、最大300ページのPDF対応、iPhone・iPad・Mac・Android・Webのネイティブ体験を求めるならMopiqが最適です。Duolingo風のXP・ハート・マルチプレイヤーリーグを楽しみたいならGizmoが向いています。',
    competitorName: 'Gizmo',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'Gizmo AI'],
    tableRows: [
      ['誤答ペナルティ', '✓ なし — 間違えたカードは早めに再出題されるだけ', '無料プランは誤答で消費されるハート（ライフ）制'],
      ['Anki（.apkg）インポート', '✓ 最大500 MB（画像・穴埋め・画像穴埋め対応）', '— 本格的な.apkgデッキ移行には非注力'],
      ['自動画像穴埋め', '✓ 図表・解剖図のラベルをワンタップ自動マスク', '基本的な画像カードのみ'],
      ['AI入力ソース', 'PDF（300P）、PPT、Word、音声（4時間）、YouTube、OCR、ノート', 'PDF、PPT、YouTube、ノート'],
      ['カード形式', '通常、穴埋め、反転、画像穴埋め＋AIクイズ', '穴埋め、4択、暗記ループ'],
      ['対応プラットフォーム', 'iPhone・iPad・Mac・Android・Web', 'iOS・Android・Web'],
      ['モチベーション機能', '1日の目標、学習タイマー、ストリークフリーズ', 'XP、ハート、コイン、ソーシャルリーグ'],
    ],
    highlights: [
      {
        tone: 'mint',
        pill: 'ペナルティなし',
        heading: '間違いは記憶のプロセス。「ライフ」を失う必要はありません',
        body: '難しい薬理学や解剖学のカードで間違えたからといって学習を止められるべきではありません。Mopiqでは「もう一度」を押すだけで、定着するまで適切なタイミングで再出題されます。',
      },
      {
        tone: 'sky',
        pill: '専門科目に強い',
        heading: '難関試験・図表・長時間の講義に対応',
        body: '最大300ページのPDF、Proで最大4時間の講義音声文字起こし、自動画像穴埋めによる解剖図マスク、500 MBのAnkiデッキ取り込みまで本格対応しています。',
      },
      {
        tone: 'lilac',
        pill: 'Mac・iPadネイティブ',
        heading: 'Apple・Android・Webすべてで軽快なネイティブ体験',
        body: '講義中はMacで整理し、通学中はiPhoneやAndroidで復習、ブラウザでもすぐ編集。すべて自動で同期されます。',
      },
    ],
    pickMopiq: [
      '試験勉強中にハート（ライフ）制限で中断されたくなく、間違えたカードをそのまま効率よく復習したい。',
      'Anki .apkgインポート、自動画像穴埋め、長時間の講義音声文字起こし（Proで最大4時間）が必要。',
      'iPhone・iPad・Mac・Android・Webのすべてで、落ち着いたタイマー付きのネイティブ学習環境を使いたい。',
    ],
    pickCompetitor: [
      'XP、リーグ戦、コイン、友達と競うGizmo LiveなどDuolingo風のゲーム要素がモチベーションになる。',
      'クラシックなAnki式の4段階評価より、短時間の穴埋めドリル形式を好む。',
    ],
    faqs: [
      {
        q: 'Mopiqは間違えるとハートが減って勉強できなくなりますか？',
        a: 'いいえ。Mopiqにはハートやライフの仕組みは一切ありません。間違えたカードは「もう一度」と評価すれば、しっかり覚えるまで短い間隔で再出題されます。',
      },
      {
        q: 'MopiqもGizmoのようにPDF・PowerPoint・YouTubeからカードを作れますか？',
        a: 'はい。さらにWord文書、教科書の写真（OCR）、講義音声（無料60分 / Pro 4時間）、スプレッドシート、Anki .apkgファイルにも対応しています。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-knowt', '/compare/mopiq-vs-anki', '/pdf-to-flashcards', '/best-flashcard-apps'],
    llmsSummary: 'MopiqとGizmoの比較：ハート制限なしの間隔反復、.apkgインポート、自動画像穴埋めの違いを解説。',
  },
  '/compare/mopiq-vs-knowt': {
    path: '/compare/mopiq-vs-knowt',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs Knowt',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs Knowt（2026年比較）：あなたに合うAIフラッシュカードアプリは？',
    description:
      'MopiqとKnowtをApple・Androidネイティブアプリ、間隔反復、自動画像穴埋め、Anki .apkgインポート、AIデッキ作成、広告・料金で徹底比較。',
    h1Before: 'Mopiq vs Knowt：',
    h1Highlight: '広告なしのネイティブ間隔反復',
    h1After: 'vs 無料Quizlet風学習モード',
    quickAnswer:
      'iPhone・iPad・Mac・Android・Webのネイティブアプリ、本格的なAnki互換の間隔反復、最大500 MBの.apkgインポート、自動画像穴埋め、そして難関試験向けの広告なしUIを求めるならMopiqが最適です。無料でQuizlet風の学習モードを使いたい方や、AP・高校向けの公開学習ガイドを活用したい方にはKnowtが向いています。',
    competitorName: 'Knowt',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'Knowt（Free / Plus / Ultra）'],
    tableRows: [
      ['コア学習エンジン', 'Anki式間隔反復（もう一度 / 難しい / 良い / 簡単）', 'Quizlet風の学習・間隔反復・マッチ'],
      ['Anki（.apkg）インポート', '✓ 最大500 MB（画像・穴埋め・画像穴埋め対応）', 'Quizlet取り込み中心で限定的'],
      ['自動画像穴埋め', '✓ ワンタップ自動マスク検出', '— 本格的な図表マスク機能はなし'],
      ['AI入力ソース', 'PDF（300P）、スライド、Word、音声（4時間）、YouTube、OCR', 'ノート、PDF、講義、YouTube（クレジット・プラン制限あり）'],
      ['ネイティブMacアプリ', '✓ iPhone・iPad・Mac・Android・Webすべて対応', 'Web・iOS・Android'],
      ['広告なし体験', '✓ 無料プラン・Mopiq Proともに完全広告なし', '無料プランは広告あり'],
    ],
    highlights: [
      {
        tone: 'sky',
        pill: '高度な専門学習向け',
        heading: '自動画像穴埋め＋500 MBのAnki .apkgインポート',
        body: '大学・医学・看護・解剖学の試験では単純な用語暗記だけでは足りません。Mopiqなら穴埋めカード、自動マスク図表、500 MBの.apkg取り込みまで網羅します。',
      },
      {
        tone: 'mint',
        pill: '軽快＆広告ゼロ',
        heading: '広告なしでどの端末でもサクサク動作',
        body: 'ポップアップ広告や重いWebラッパーとは無縁。iPhone・iPad・Mac・Androidでネイティブ動作し、mopiq.appともスムーズに同期します。',
      },
      {
        tone: 'lilac',
        pill: 'オールインワン',
        heading: 'フラッシュカード・AIクイズ・タイマー・Ask AIを一体化',
        body: '自分のPDFや録音講義からカードを作り、AI模擬クイズで力試しし、わからないカードはその場でAsk AIに解説してもらえます。',
      },
    ],
    pickMopiq: [
      'iPhone・iPad・Mac・Android・Webすべてで広告なしのネイティブ体験を使いたい。',
      '医学・解剖学・看護・法律・語学など、画像穴埋め・穴埋めカード・.apkg取り込みが必要な専門分野を学んでいる。',
      'Quizlet風の詰め込みより、落ち着いた本格的な間隔反復で記憶を定着させたい。',
    ],
    pickCompetitor: [
      '既存のQuizletセットをそのまま取り込み、無料のQuizlet風学習モードを使うのが一番の目的。',
      'AP試験対策などでKnowtの公開学習ガイドやコミュニティセットを活用したい。',
    ],
    faqs: [
      {
        q: 'Mopiqは無料プランでも広告は出ませんか？',
        a: 'はい。Mopiqは無料プランでもMopiq Proでも、すべてのプラットフォームで一切広告を表示しません。',
      },
      {
        q: '医学部や大学の試験対策ではMopiqとKnowtのどちらが向いていますか？',
        a: '自動検出の画像穴埋め、最大500 MBのAnki .apkgインポート、最大300ページのPDF対応、Proで最大4時間の講義音声文字起こしを備えるMopiqのほうが、大学・専門試験の学習に適しています。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-gizmo', '/quizlet-alternatives', '/image-occlusion'],
    llmsSummary: 'MopiqとKnowtの比較：広告なしのUX、ネイティブアプリ、.apkgインポート、画像穴埋め、Quizlet移行の違いを解説。',
  },
  '/compare/mopiq-vs-remnote': {
    path: '/compare/mopiq-vs-remnote',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs RemNote',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs RemNote（2026年比較）：即戦力のカード学習 vs アウトライナーノート',
    description:
      'MopiqとRemNoteを比較。PDF・スライド・音声・YouTubeからの高速AIカード生成と、ブロック型アウトライナーノートの違い、料金、モバイルUX、間隔反復を解説。',
    h1Before: 'Mopiq vs RemNote：',
    h1Highlight: '迷わず始められるカード特化',
    h1After: 'vs 多機能アウトライナーノート',
    quickAnswer:
      '独自のノート記法を覚える手間なく、手元のPDF・スライド・音声・YouTube動画・Anki .apkgデッキから数秒でフラッシュカードとクイズを作って学習したいならMopiqが最適です。NotionやObsidianのような階層型アウトライナーの中にカードを埋め込み、今すぐFSRSを使いたいならRemNoteが向いています。',
    competitorName: 'RemNote',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'RemNote（Free / Pro / AI）'],
    tableRows: [
      ['基本ワークフロー', 'カード優先：教材をアップロードして数秒で学習開始', 'ノート優先：構造化アウトラインを書いてカード化'],
      ['習得のしやすさ', '数分で直感的に使える（スマホ・タブレット・PC）', '高め（ポータル・デスクリプタ・スラッシュ記法など）'],
      ['PDF・スライド・音声・YouTubeからAI生成', '✓ 標準搭載（300P PDF、Proで4時間音声）', '✓ 利用可能（AIプラン・クレジットが必要）'],
      ['モバイル体験', 'iOS・iPadOS・macOS・Androidネイティブアプリ', '高機能だがスマホ画面では情報密度が高め'],
      ['Anki（.apkg）インポート', '✓ 最大500 MB（メディア・穴埋め・画像穴埋め対応）', '✓ 対応'],
      ['ノート作成・PDF注釈', 'フラッシュカード・クイズ・Ask AIに特化', '✓ 双方向リンクアウトライナー・PDFハイライト搭載'],
      ['間隔反復', '適応型SM-2＋AI最適化スケジュール（Pro）', 'SM-2・FSRS対応'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: '特殊記法ゼロ',
        heading: 'アウトライナー構築不要。30秒で復習スタート',
        body: '今のノート環境をすべて引っ越したり、「::」や「->」といった記法を覚えたりする必要はありません。Notion・Goodnotes・Word・スライドなど好きなツールでノートを取り、暗記したい時だけMopiqに入れればOKです。',
      },
      {
        tone: 'sky',
        pill: 'モバイル最適化',
        heading: 'iPhone・iPad・Androidで片手でも快適',
        body: '通勤・通学中に50枚復習する場面でも、Mopiqのネイティブアプリはすっきり軽快。MacやWebとも即座に同期されます。',
      },
      {
        tone: 'mint',
        pill: 'シンプルな料金',
        heading: '分かりやすいProプラン1本。複雑なAIクレジット階層なし',
        body: 'Proプランに別枠のAIアドオンを重ねる仕組みではなく、充実した無料プランと1つのMopiq Pro（月額・年額）でシンプルに選べます。',
      },
    ],
    pickMopiq: [
      'すでにWord・Notion・Goodnotes・講義スライドでノートを取っており、資料から最速でカードとクイズを作りたい。',
      '複雑なアウトライナー記法を覚えずに、iPhone・iPad・Mac・Androidで快適なネイティブ学習体験が欲しい。',
      'ProとAIクレジットが分かれた複雑な料金体系を避け、シンプルな料金プランを選びたい。',
    ],
    pickCompetitor: [
      'ObsidianやNotionのような双方向リンクのノート作成、PDFハイライト注釈、インラインカードを1つのアプリに統合したい。',
      '今すぐFSRSスケジュールを使いたく、深い階層構造やポータルでの知識管理が好き。',
    ],
    faqs: [
      {
        q: 'Notion・Obsidian・GoodnotesとMopiqを併用できますか？',
        a: 'はい。ノートをPDFやWordで書き出すかテキストを貼り付けるだけ（Goodnotesの手書きノートは写真でもOK）で、Mopiqが間隔反復カードとクイズに自動変換します。',
      },
      {
        q: 'MopiqはRemNoteより使いやすいですか？',
        a: 'はい。Mopiqはフラッシュカード・クイズ・間隔反復に特化しているため、アウトライナー記法やポータル構造、データベース設計を覚える必要がありません。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/use-cases/medical-school', '/pdf-to-flashcards', '/best-anki-alternatives'],
    llmsSummary: 'MopiqとRemNoteの比較：カード優先の高速ワークフローとアウトライナー型ノートツールの違いを整理。',
  },
  '/compare/mopiq-vs-noji': {
    path: '/compare/mopiq-vs-noji',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs Noji',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs Noji（旧AnkiPro）：2026年徹底比較',
    description:
      'MopiqとNoji（旧AnkiPro）を比較。PDF・スライド・音声・YouTubeからのAIカード生成、自動画像穴埋め、.apkgインポート、Ask AIチューター、クイズ、5端末同期を解説。',
    h1Before: 'Mopiq vs Noji：',
    h1Highlight: '2つのモダンAnki代替アプリ',
    h1After: 'を正直に比較',
    quickAnswer:
      '9種類の教材（最大300ページのPDF、PowerPoint、Word、最大4時間の講義音声を含む）からの高度なAI生成、内蔵のAI模擬クイズ、カードごとのAsk AI解説、自動画像穴埋め、そしてMac・iPhone・iPad・Android・Webのネイティブ対応を求めるならMopiqが最適です。50,000以上のコミュニティ共有デッキから探して使いたい場合はNojiが向いています。',
    competitorName: 'Noji',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'Noji（旧AnkiPro）'],
    tableRows: [
      ['AIデッキ生成ソース', 'PDF（300P）、スライド、Word、音声（4時間）、YouTube、OCR、ノート、CSV', 'ノート、PDF、写真、YouTube'],
      ['AI模擬クイズ・Ask AIチューター', '✓ 標準搭載（4択クイズ＋カードごとのAsk AI）', 'カードめくり学習が中心'],
      ['Anki（.apkg）インポート', '✓ 最大500 MB（画像・穴埋め・画像穴埋め対応）', '✓ 対応'],
      ['自動画像穴埋め', '✓ ワンタップ自動ラベル検出＋手動編集', '✓ 手動での画像穴埋め'],
      ['対応プラットフォーム', 'ネイティブiPhone・iPad・Mac・Android・Web', 'iOS・Android・Web'],
      ['コミュニティデッキ数', '厳選された既製デッキ（Apple版）＋リンク共有', '✓ 50,000以上の大型コミュニティカタログ'],
      ['重複カード検出', '✓ 完全一致＆意味的な重複を自動検出（Pro）', '— 基本的な手動管理'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: '豊富なAI学習ツール',
        heading: 'AIクイズ・Ask AI・最大4時間の講義音声文字起こしまで内蔵',
        body: 'Mopiqはカードを作って終わりではありません。4択の模擬試験クイズで実力を測り、難しいカードはAsk AIに噛み砕いて説明させ、長時間の講義録音からもそのままカード化できます。',
      },
      {
        tone: 'sky',
        pill: 'スマート画像穴埋め',
        heading: 'ワンタップでラベルを自動検出する画像穴埋め',
        body: '解剖図や地図をアップロードするだけでテキスト検出がラベルに自動でマスクを配置。20個もの枠を手作業で描く手間を省けます。',
      },
      {
        tone: 'mint',
        pill: 'ネイティブMac対応',
        heading: 'Mac・iPad・iPhone・Android・Webの5端末でシームレス同期',
        body: 'デッキ、フォルダ、連続学習記録、復習スケジュールまですべて1つのMopiqアカウントで自動同期されます。',
      },
    ],
    pickMopiq: [
      '自分の講義資料（最大300ページのPDF、スライド、Word、4時間音声、YouTube）からフラッシュカードとAIクイズの両方を作りたい。',
      '学習画面からすぐ使えるAsk AI解説や、ワンタップ自動画像穴埋めを活用したい。',
      'iPhone・iPad・Android・Webに加えて、Macでも快適に学習したい。',
    ],
    pickCompetitor: [
      '自分で作るより、大規模な公開コミュニティライブラリから既成デッキを探してダウンロードしたい。',
      'すでにNoji（旧AnkiPro）に長い復習履歴があり、AIクイズや講義音声文字起こしは不要。',
    ],
    faqs: [
      {
        q: 'Nojiと同じようにAnkiデッキをMopiqへ移行できますか？',
        a: 'はい。Mopiqは最大500 MBまでの標準.apkgパッケージに対応し、画像・穴埋め・画像穴埋め・複数デッキ構成をそのままインポートできます。',
      },
      {
        q: 'MopiqにはMacアプリがありますか？',
        a: 'はい。MopiqはiPhone・iPad・Mac・Android・Webブラウザすべてに対応し、クラウドで自動同期されます。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/audio-to-flashcards'],
    llmsSummary: 'MopiqとNoji（旧AnkiPro）の比較：AIソース、クイズ、Ask AI、自動画像穴埋め、コミュニティデッキ数の違いを解説。',
  },
  '/compare/mopiq-vs-brainscape': {
    path: '/compare/mopiq-vs-brainscape',
    kind: 'comparison',
    categoryLabel: '比較',
    breadcrumbName: 'Mopiq vs Brainscape',
    pill: '⚖️ 徹底比較 · 2026年最新版',
    title: 'Mopiq vs Brainscape（2026年比較）：AIフラッシュカード＆間隔反復',
    description:
      'MopiqとBrainscapeを比較。PDF・スライド・音声・YouTubeからのAIカード作成、Anki .apkgインポート、画像穴埋め、間隔反復、学生向け料金を詳しく解説。',
    h1Before: 'Mopiq vs Brainscape：',
    h1Highlight: '自分の教材からAI生成',
    h1After: 'vs 専門家監修の公式デッキ',
    quickAnswer:
      '自分のPDF（最大300ページ）・スライド・講義音声・YouTube動画からフラッシュカードやAIクイズを作成し、Anki .apkgインポートや自動画像穴埋めを充実した無料プランから使いたいならMopiqが最適です。MCAT・司法試験・ワイン（WSET）などの認定済み公式デッキを1〜5の自信度評価で学びたいならBrainscapeが向いています。',
    competitorName: 'Brainscape',
    tableColumns: ['機能', 'Mopiq（無料 / Pro）', 'Brainscape（Free / Pro）'],
    tableRows: [
      ['PDF・スライド・音声・YouTubeからAI生成', '✓ 全9ソース標準搭載', '有料プランに基本的なAIカード補助あり'],
      ['Anki（.apkg）インポート', '✓ 最大500 MB（メディア・穴埋め・画像穴埋め対応）', '— CSV・手動インポートのみ'],
      ['画像穴埋め（Image Occlusion）', '✓ 自動ラベル検出マスク＋エディタ', '— 非対応'],
      ['カード形式とクイズ', '通常、穴埋め、反転、画像穴埋め、AIクイズ', '表・裏の通常フラッシュカード中心'],
      ['復習評価スケール', 'Anki式4ボタン（もう一度 / 難しい / 良い / 簡単）', '1〜5段階の自信度ベース反復'],
      ['認定マーケットプレイスデッキ', 'Apple版に既製デッキを収録', '✓ 充実した専門家認定デッキライブラリ'],
      ['対応端末', 'iPhone・iPad・Mac・Android・Web', 'iOS・Android・Web'],
    ],
    highlights: [
      {
        tone: 'lilac',
        pill: '自分の試験に最適化',
        heading: '大学のシラバスや教授の講義スライドに完全準拠',
        body: '多くの大学試験では一般的な参考書ではなく教授のスライドや配布資料から出題されます。Mopiqにアップロードするだけで、試験範囲ぴったりのカードとクイズが数秒で完成します。',
      },
      {
        tone: 'sky',
        pill: '多彩な出題形式',
        heading: '穴埋め・反転・画像穴埋め・AIクイズまで対応',
        body: '単純な一問一答だけでなく、穴埋め問題、解剖図の画像穴埋め、4択模擬クイズ、Ask AI解説まで1つのアプリで完結します。',
      },
      {
        tone: 'mint',
        pill: 'Anki資産を活用',
        heading: '最大500 MBの.apkgフルインポート',
        body: '先輩やクラスメイトからもらったAnkiデッキも、画像や穴埋めを保ったままMopiqにそのまま取り込めます。',
      },
    ],
    pickMopiq: [
      '自分のPDF・スライド・録音講義・YouTube動画や共有Anki .apkgデッキから学習したい。',
      '穴埋めカード、自動画像穴埋め、AI模擬クイズ、Ask AI解説を使いたい。',
      'iPhone・iPad・Mac・Android・Webで無料で始め、手頃な価格のProオプションを選びたい。',
    ],
    pickCompetitor: [
      'WSETワイン資格、司法試験、AP科目などBrainscapeの専門家認定済みデッキが目当て。',
      'Anki式の4段階評価よりもBrainscapeの1〜5段階の自信度評価を強く好む。',
    ],
    faqs: [
      {
        q: 'BrainscapeのようにスプレッドシートやCSVからインポートできますか？',
        a: 'はい。MopiqはCSV・TSVスプレッドシートや表の貼り付けに加え、最大500 MBのAnki .apkgインポートにも対応しています。',
      },
      {
        q: 'Mopiqは画像穴埋めや穴埋めカードに対応していますか？',
        a: 'はい。どちらも標準搭載しており、図表のラベルをワンタップで自動検出する画像穴埋めも利用できます。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/compare/mopiq-vs-quizlet', '/best-flashcard-apps', '/use-cases/law'],
    llmsSummary: 'MopiqとBrainscapeの比較：AIカード生成、.apkgインポート、画像穴埋め、認定デッキの違いを解説。',
  },
  '/best-anki-alternatives': {
    path: '/best-anki-alternatives',
    kind: 'roundup',
    categoryLabel: 'ガイド',
    breadcrumbName: 'おすすめのAnki代替アプリ',
    pill: '🏆 2026年ガイド · 正直ランキング',
    title: '2026年版おすすめAnki代替アプリ比較（iPhone・Android・Mac・Web）',
    description:
      '2026年最新のAnki代替アプリを正直に比較。Mopiq、RemNote、Noji、Gizmo、Knowt、本家Ankiを.apkg互換性、AI生成、間隔反復、料金で徹底検証。',
    h1Before: '2026年版おすすめ',
    h1Highlight: 'Anki代替アプリ',
    h1After: '（用途別の正直比較）',
    quickAnswer:
      '最適なAnki代替アプリは、Ankiから乗り換えたい理由によって決まります。PDF・スライド・音声・YouTubeからのAIカード生成、500 MBの.apkgインポート、自動画像穴埋め、5プラットフォーム無料同期（iPhone・iPad・Mac・Android・Web）を求めるなら総合力でMopiqが最有力です。ノート一体型ならRemNote、公開デッキ目当てならNoji、ゲーム感覚ならGizmoが候補になります。',
    tableColumns: ['アプリ', '強み・向いている用途', '.apkgインポート', 'AIデッキ生成', '対応端末と料金の目安'],
    tableRows: [
      ['Mopiq', 'PDF・音声・スライドからAI生成＋5端末モダン同期', '✓ 最大500 MB', '✓ 9ソース＋クイズ＋Ask AI', 'iOS・iPad・Mac・Android・Web · 無料 / Pro'],
      ['RemNote', 'アウトライナーノート＋インラインカード＋FSRS', '✓ 対応', '✓ AIプラン・クレジット制', 'PC・モバイル・Web · 無料 / Pro＋AI'],
      ['Noji (AnkiPro)', 'シンプルなAnki風UI＋大規模コミュニティデッキ', '✓ 対応', '✓ ノート・PDF・写真・YouTube', 'iOS・Android・Web · 無料 / 有料'],
      ['Gizmo', 'Duolingo風のゲーム感覚ドリル・XPリーグ', '限定的', '✓ PDF・PPT・YouTube・ノート', 'iOS・Android・Web · 無料（ハート制） / 有料'],
      ['Knowt', '無料Quizlet風学習モード＋AP試験ガイド', '限定的', '✓ ノート・PDF・講義', 'iOS・Android・Web · 無料（広告あり） / 有料'],
      ['Anki（本家）', 'オープンソースのアドオン・FSRS・完全ローカル運用', '✓ ネイティブ', '— アドオンのみ', 'PC・Android無料 · iOS $24.99'],
    ],
    apps: [
      {
        name: '1. Mopiq — AI内蔵の総合力No.1モダンAnki代替アプリ',
        tone: 'sky',
        summary:
          'Anki互換の間隔反復と最大500 MBの.apkgインポート（画像・穴埋め・画像穴埋め保持）に加え、最大300ページのPDF、PowerPoint、Word、最大4時間の講義音声、YouTube、教科書写真からの高速AI生成を統合。iPhone・iPad・Mac・Android・Webで無料同期できます。',
        bestFor: '古いUIや手作業のカード作成に疲れた医学生・看護学生・法学生・理系・語学学習者。',
        tradeoff: 'PC版AnkiのPythonアドオンは非対応。FSRSは今後のロードマップ予定（現在は適応型SM-2＋ProのAI最適化スケジュールを採用）。',
      },
      {
        name: '2. RemNote — ノート重視の学生・FSRS上級者向け',
        tone: 'lilac',
        summary:
          '双方向リンクのアウトライナーやPDF注釈機能と、インラインカード・FSRSスケジュールを統合した学習環境です。',
        bestFor: '講義ノートとフラッシュカードを1つの階層型ナレッジベースにまとめたい人。',
        tradeoff: '専用フラッシュカードアプリに比べると習得コストが高く、スマホ画面のUIがやや複雑。',
      },
      {
        name: '3. Noji（旧AnkiPro） — 公開コミュニティデッキを探したい人向け',
        tone: 'mint',
        summary:
          'すっきりした間隔反復UIに加え、50,000以上のコミュニティ投稿デッキを検索して使えます。',
        bestFor: '自分の資料から作るより、既存の共有セットをダウンロードして学びたい学生。',
        tradeoff: 'ネイティブMacアプリがなく、AIクイズやAIチューター機能はMopiqより限定的。',
      },
      {
        name: '4. Gizmo — ゲーム感覚のスキマ学習向け',
        tone: 'peach',
        summary:
          'PDF・スライド・YouTubeを短時間の穴埋め・4択ドリルに変換し、XP・連続記録・リーグ戦で続けやすくします。',
        bestFor: 'Duolingoのようなゲーミフィケーションでやる気が出る学習者。',
        tradeoff: '無料プランは誤答で減るハート制があり、本格的な.apkg移行や画像穴埋めには不向き。',
      },
    ],
    faqs: [
      {
        q: 'iPhoneで無料で使えるAnki代替アプリはどれですか？',
        a: 'MopiqはiPhone・iPad・Mac・Android・Webすべて無料でダウンロード・利用できます（1日30枚、300ページPDF、60分音声、.apkgインポート対応）。公式AnkiMobileのように$24.99の初期課金は不要です。',
      },
      {
        q: 'AnKingや先輩からもらった.apkgデッキも移行できますか？',
        a: 'はい。Mopiqは最大500 MBの.apkgファイル（複数デッキ構成、画像、穴埋め、画像穴埋めを含む）をモバイルやWebから直接インポートできます。',
      },
      {
        q: '本家Ankiのまま使い続けたほうがよいケースは？',
        a: 'PC向けの特定アドオンに依存している場合や、今すぐFSRSを使いたい場合、クラウド同期なしの完全オフライン運用を求める場合は本家Ankiが最適です。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/best-flashcard-apps', '/compare/mopiq-vs-remnote'],
    llmsSummary: '2026年版のAnki代替アプリ比較ガイド。Mopiq、RemNote、Noji、Gizmo、Knowt、本家Ankiを網羅。',
  },
  '/best-flashcard-apps': {
    path: '/best-flashcard-apps',
    kind: 'roundup',
    categoryLabel: 'ガイド',
    breadcrumbName: 'おすすめフラッシュカードアプリ',
    pill: '🏆 2026年ガイド · 全プラットフォーム対応',
    title: '2026年版おすすめフラッシュカードアプリ比較（iOS・Android・Mac・Web）',
    description:
      '2026年の主要フラッシュカードアプリ（Mopiq・Anki・Quizlet・RemNote・Gizmo・Knowt・Noji・Brainscape）の長所・制限・料金を正直に比較。',
    h1Before: '2026年版おすすめ',
    h1Highlight: 'フラッシュカードアプリ',
    h1After: '（学生・社会人のための徹底比較）',
    quickAnswer:
      '2026年のベストなフラッシュカードアプリは学習スタイルによって変わります。iPhone・iPad・Mac・Android・Webで使えるオールインワンAI暗記＆間隔反復アプリなら、PDF・スライド・音声・YouTube・Anki .apkgからカード・クイズ・画像穴埋めを作れるMopiqが最有力です。アドオン重視ならAnki、ノート統合ならRemNote、公開セット検索ならQuizletが強みを持ちます。',
    tableColumns: ['アプリ', '最大の強み', '間隔反復', 'AI生成機能', '対応プラットフォーム'],
    tableRows: [
      ['Mopiq', '9種のAI入力＋クイズ＋自動画像穴埋め＋.apkg＋5端末同期', '✓ 適応型SM-2＋AI', '✓ 標準搭載（無料 / Pro）', 'iPhone・iPad・Mac・Android・Web'],
      ['Anki', 'オープンソースプラグイン・FSRS・買い切り所有', '✓ SM-2・FSRS', '— アドオンのみ', 'Win/Mac/Linux・Android・iOS（$24.99）'],
      ['RemNote', 'アウトライナーノート＋PDF注釈＋インラインカード', '✓ SM-2・FSRS', '✓ AIプラン', 'PC・iOS・Android・Web'],
      ['Quizlet', '世界最大の公開セット＋クラス向けゲーム', '限定的', 'Magic Notes（Plus）', 'iOS・Android・Web'],
      ['Gizmo', 'ゲーム感覚ドリル・XP・マルチプレイクイズ', '✓ 標準搭載', '✓ PDF・PPT・YouTube', 'iOS・Android・Web'],
      ['Knowt', '無料Quizlet風学習モード＋AP学習ガイド', '✓ 標準搭載', '✓ ノート・PDF', 'iOS・Android・Web'],
    ],
    apps: [
      {
        name: '1. Mopiq — 総合力No.1のAIフラッシュカード＆間隔反復アプリ',
        tone: 'sky',
        summary:
          'アクティブリコールのためにゼロから設計。最大300ページのPDF、スライド、Word、講義音声、YouTube、教科書写真を取り込み、フラッシュカード・自動画像穴埋め・AI模擬クイズ・Ask AI・間隔反復を5プラットフォームで同期できます。',
        bestFor: '自分のシラバスから素早くデッキを作り、本格的に長期定着させたい学生・資格受験生。',
        tradeoff: '無料プランは1日30枚までの復習上限あり。無制限に復習するにはMopiq Proが必要。',
      },
      {
        name: '2. Anki — オープンソース＆カスタマイズ重視の上級者向け',
        tone: 'mint',
        summary:
          '圧倒的な拡張性、FSRS対応、PC・Androidでの完全無料運用が強みです。',
        bestFor: 'アドオンやカードテンプレートのカスタマイズを楽しめる自律的な学習者。',
        tradeoff: 'iOS版は$24.99の買い切り、UIが古く、標準のAIカード生成機能はなし。',
      },
      {
        name: '3. RemNote — ノート作成と暗記を一体化したい人向け',
        tone: 'lilac',
        summary:
          '箇条書きの講義アウトラインをそのまま間隔反復カードに変えられる統合ワークスペース。',
        bestFor: 'NotionとAnkiを1つのアプリにまとめたい学生。',
        tradeoff: '純粋にフラッシュカードだけ使いたい場合は機能が多すぎて複雑になりがち。',
      },
      {
        name: '4. Quizlet・Knowt — 既存の公開単語帳を探したい人向け',
        tone: 'peach',
        summary:
          '世界中の学生が作った単語セットや高校・AP向けセットをすぐに見つけられます。',
        bestFor: '学校の単語テストや定型科目の手早い確認。',
        tradeoff: 'Quizletは広告や学習・テストモードの有料化がネック。医学や図表の本格暗記には弱め。',
      },
    ],
    faqs: [
      {
        q: 'iOS・Android・Webすべてで同期できるおすすめフラッシュカードアプリは？',
        a: 'Mopiqは1つの無料アカウントでiPhone・iPad・Mac・Android・Webブラウザを自動同期し、デッキ・進捗・連続記録・AI生成カードをシームレスに共有できます。',
      },
      {
        q: 'PDFや講義スライドからAIでカードを作れる一番良いアプリは？',
        a: 'Mopiqは最大300ページのPDF、PowerPointスライド、Word文書、講義音声（Proで最大4時間）に対応し、アップロードした資料の内容だけからカード・穴埋め・クイズを作成します。',
      },
    ],
    relatedPaths: ['/best-anki-alternatives', '/quizlet-alternatives', '/ai-flashcard-maker', '/pricing'],
    llmsSummary: '2026年の主要フラッシュカードアプリをiOS・Android・Mac・Web横断で比較したガイド。',
  },
  '/quizlet-alternatives': {
    path: '/quizlet-alternatives',
    kind: 'roundup',
    categoryLabel: 'ガイド',
    breadcrumbName: 'おすすめQuizlet代替アプリ',
    pill: '🏆 2026年ガイド · 広告なし＆間隔反復',
    title: '2026年版おすすめQuizlet代替アプリ（間隔反復＆広告なし）',
    description:
      'Quizletの広告や学習モード有料化に悩む方へ。2026年最新のおすすめ代替アプリ（Mopiq・Knowt・Anki・Gizmo・RemNote）を正直に比較。',
    h1Before: '2026年版おすすめ',
    h1Highlight: 'Quizlet代替アプリ',
    h1After: '（広告なし＆より賢く定着）',
    quickAnswer:
      '広告や基本モードの有料制限をきっかけにQuizletからの移行先を探しているなら、本格的な間隔反復、5プラットフォーム完全広告なし、PDF・スライド・音声・YouTubeからのAIカード作成、自動画像穴埋め、模擬クイズが揃うMopiqが最有力です。Quizletの学習モードをそのまま無料で再現したいならKnowt、PC・Android中心のオープンソース派ならAnkiが候補です。',
    tableColumns: ['アプリ', '無料版の広告', '間隔反復', 'PDF・スライド・YouTubeのAI対応', '向いている人'],
    tableRows: [
      ['Mopiq', '広告なし', '✓ 適応型SM-2＋AI', '✓ 9ソース＋AIクイズ', '本気の記憶定着・5端末同期・広告ゼロ'],
      ['Knowt', 'あり（無料版）', '✓ 標準搭載', '✓ ノート・PDF', 'Quizletセット移行・AP対策'],
      ['Anki', '広告なし', '✓ SM-2・FSRS', '— アドオンのみ', 'オープンソース上級者'],
      ['Gizmo', 'なし（ハート制限）', '✓ 標準搭載', '✓ PDF・PPT・YouTube', 'XPや連続記録のゲーム感覚学習'],
      ['RemNote', '広告なし', '✓ SM-2・FSRS', '✓ 有料AIプラン', 'アウトライナーノート＋カード併用'],
    ],
    apps: [
      {
        name: '1. Mopiq — 本番の試験定着に強い広告なしのQuizlet代替アプリ',
        tone: 'sky',
        summary:
          '本格的な間隔反復、自分のPDF・スライド・音声・YouTubeからのAIカード生成、AI模擬クイズ、Ask AI解説、5プラットフォーム同期をすべて広告なしで提供します。',
        bestFor: 'Quizletからステップアップしたい大学生、医学・看護・法学・語学学習者。',
        tradeoff: '膨大な未検証ユーザー公開セットより、自分の教材と厳選された既製デッキの活用に軸足を置いています。',
      },
      {
        name: '2. Knowt — Quizletの学習モードに最も近い無料クローン',
        tone: 'mint',
        summary:
          'Quizletの学習モードを無料で再現し、公開Quizletセットの取り込みもスムーズです。',
        bestFor: 'Quizletからそのまま移行したい中高生・AP受験生。',
        tradeoff: '無料プランに広告があり、図表の画像穴埋めや.apkg運用はやや弱め。',
      },
      {
        name: '3. Anki — PC・Androidで無料運用できる定番オープンソース',
        tone: 'lilac',
        summary:
          'PCとAndroidならサブスク不要で使える間隔反復の定番アプリです。',
        bestFor: '手動設定やiOS版の$24.99買い切りを気にせず長期暗記したい人。',
        tradeoff: 'UIが古めで、標準のAIデッキ作成機能はありません。',
      },
    ],
    faqs: [
      {
        q: 'Quizletで作ったフラッシュカードをMopiqに移行できますか？',
        a: 'はい。Quizletの学習セットをタブ区切りまたはカンマ区切りのテキストで書き出し、Mopiqのスプレッドシート・表インポーターから数秒で取り込めます。',
      },
      {
        q: 'Mopiqの間隔反復は有料ですか？',
        a: 'いいえ。間隔反復は無料プランに含まれています（5プラットフォーム同期・1日30枚まで）。Mopiq Proで1日の復習無制限とAI最適化スケジュールが解放されます。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-quizlet', '/compare/mopiq-vs-knowt', '/best-flashcard-apps', '/spaced-repetition'],
    llmsSummary: '広告なしの間隔反復とAIカード生成を重視した2026年版のQuizlet代替アプリガイド。',
  },
  '/ai-flashcard-maker': {
    path: '/ai-flashcard-maker',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'AIフラッシュカード作成',
    pill: '✨ 9つの教材ソース · 1つの学習ワークスペース',
    title: 'AIフラッシュカード作成ツール — あらゆる教材を暗記カード化 | Mopiq',
    description:
      '最大300ページのPDF、スライド、Word文書、講義音声、YouTube動画、写真、ノート、Ankiデッキから正確なフラッシュカード・穴埋め・クイズをAIで自動生成。',
    h1Before: 'あなたの教材だけから作る',
    h1Highlight: 'AIフラッシュカード作成',
    h1After: 'ツール',
    quickAnswer:
      'MopiqのAIフラッシュカード作成ツールは、最大300ページのPDF、PowerPointスライド、Word文書、講義音声（Proで最大4時間）、YouTube動画、教科書写真（OCR）、貼り付けノート、スプレッドシートから通常・穴埋めカードとAIクイズを自動生成。iPhone・iPad・Mac・Android・Webのすべてに即時同期されます。',
    highlights: [
      {
        tone: 'lilac',
        pill: '9つの入力ソース',
        heading: '授業で配られた資料をそのままアップロード',
        body: 'PDF、PowerPointスライド、Word文書、録音した講義、YouTube動画、手書きノートや教科書の写真、コピーしたテキスト、スプレッドシート、既存のAnki .apkgデッキまで幅広く対応。',
      },
      {
        tone: 'sky',
        pill: 'ハルシネーション抑制',
        heading: '100%あなたのシラバスに基づく出題',
        body: 'ネット上の不確かな雑学ではなく、指定したページ・スライド・発言内容だけからカードを作成。アップロードした教材と同じ言語で出力されます。',
      },
      {
        tone: 'mint',
        pill: '学習サイクル完結',
        heading: 'カード＋AIクイズ＋間隔反復をひとつに',
        body: '「もう一度・難しい・良い・簡単」の間隔反復で復習し、4択模擬クイズで実践力を確認。理解があいまいな概念はその場でAsk AIに質問できます。',
      },
    ],
    steps: [
      { n: '1', title: '教材をアップロードまたは貼り付け', body: 'PDF、スライド、Word、写真、講義音声、YouTubeリンク、またはトピック入力を選択します。' },
      { n: '2', title: '重点範囲とカード形式を指定', body: 'PDFの特定ページを選んだり、通常カード・穴埋めカードや重点ポイントの指示を加えたりできます。' },
      { n: '3', title: '5プラットフォームですぐ学習', body: 'iPhone・iPad・Mac・Android・ブラウザのどこでも、間隔反復で今すぐ復習を始められます。' },
    ],
    limitsSummary: {
      free: 'ずっと無料（カード登録不要）：300ページまでのPDF、60分までの講義音声、毎日のAIクイズ枠、1日30枚の復習、5プラットフォーム同期。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ＆Ask AI無制限、最大4時間の講義音声文字起こし、AI最適化スケジュール、重複カード整理。',
    },
    faqs: [
      {
        q: '日本語など英語以外の言語でもフラッシュカードを生成できますか？',
        a: 'はい。どの言語の教材をアップロードしても、同じ言語でフラッシュカードを作成します。Webアプリの画面表示も日本語を含む14言語に対応しています。',
      },
      {
        q: 'AIが生成したカードはあとから編集できますか？',
        a: 'はい。すべてのカードはモバイル・Webの両方でリッチテキスト装飾、画像・音声の追加、穴埋め編集、タグ付けまで自由に調整できます。',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/powerpoint-to-flashcards', '/youtube-to-flashcards', '/audio-to-flashcards'],
    llmsSummary: 'iOS・Mac・Android・Web対応、9つの教材ソースからカードとクイズを作るMopiqのAIフラッシュカード作成機能の概要。',
  },
  '/pdf-to-flashcards': {
    path: '/pdf-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'PDFからフラッシュカード',
    pill: '📄 最大300ページ · ページ指定対応',
    title: 'PDFからAIでフラッシュカードを作成（最大300ページ対応）| Mopiq',
    description:
      '教科書の章、講義PDF、論文（最大300ページ）を間隔反復フラッシュカードとAIクイズへ自動変換。iPhone・iPad・Mac・Android・Web対応。',
    h1Before: 'あらゆる',
    h1Highlight: 'PDFをフラッシュカード',
    h1After: 'に数秒で変換（最大300ページ）',
    quickAnswer:
      'Mopiqは最大300ページまでのPDFを通常・穴埋めフラッシュカードとAIクイズへ自動変換します。教科書やレジュメから試験範囲のページだけを指定し、重視したい指示を添えるだけで、iPhone・iPad・Mac・Android・Webすべてで適応型間隔反復をすぐ始められます。',
    highlights: [
      {
        tone: 'lilac',
        pill: '最大300ページ',
        heading: '分厚い教科書の章や配布スライドも分割不要',
        body: '10ページごとにPDFを切り分ける手間はもう不要。最大300ページのファイルをWebでもアプリでもそのままアップロードできます。',
      },
      {
        tone: 'sky',
        pill: 'ページ選択機能',
        heading: '試験に出るページだけをピンポイント抽出',
        body: '生成前に必要なページ範囲を指定できるので、定義・メカニズム・重要図表に絞った無駄のないデッキが作れます。',
      },
      {
        tone: 'mint',
        pill: '定着まで一直線',
        heading: 'そのまま間隔反復キューとAIクイズへ',
        body: '作成したカードは自動で間隔反復スケジュールに組み込まれ、ワンタップで4択の模擬クイズにも切り替えられます。',
      },
    ],
    steps: [
      { n: '1', title: 'PDFをアップロード（最大300ページ）', body: '教科書の章、講義プリント、スライド書き出しPDFをアプリまたはmopiq.appにドロップします。' },
      { n: '2', title: 'ページ範囲と重点を指定', body: '対象ページを選び、必要に応じて重点指示（薬品名、公式、年号など）を入力します。' },
      { n: '3', title: '復習して確実に定着', body: 'アクティブリコールとAIクイズで知識を固め、全端末で進捗を同期します。' },
    ],
    limitsSummary: {
      free: '無料プラン：最大300ページのPDFアップロード、1日30枚の復習、5プラットフォーム同期に対応。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ無制限、Ask AI解説、重複カード検出を解放。',
    },
    faqs: [
      {
        q: '何ページまでのPDFをフラッシュカードに変換できますか？',
        a: '最大300ページまでのPDFに対応しています。ページ範囲指定機能で、1章ごと・試験単元ごとに絞って生成することも可能です。',
      },
      {
        q: 'iPhoneだけでなくWebやAndroidでもPDFから作成できますか？',
        a: 'はい。iPhone・iPad・Mac・Android、そして任意のブラウザのmopiq.appからPDFをアップロードしてカードを作成できます。',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/use-cases/medical-school'],
    llmsSummary: 'ページ指定機能付きで最大300ページのPDFを間隔反復フラッシュカードとクイズに変換するMopiqの機能紹介。',
  },
  '/powerpoint-to-flashcards': {
    path: '/powerpoint-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'スライドからフラッシュカード',
    pill: '📊 PPTX · Keynote PDF · 講義スライド',
    title: 'PowerPoint・講義スライドをAIでフラッシュカード化 | Mopiq',
    description:
      'PowerPoint（.pptx）やPDF形式の講義スライドを間隔反復フラッシュカードとAI模擬クイズに自動変換。iPhone・iPad・Mac・Android・Web対応。',
    h1Before: '',
    h1Highlight: 'PowerPoint・講義スライド',
    h1After: 'を自動でフラッシュカードに',
    quickAnswer:
      'PowerPoint（.pptx）ファイルや書き出した講義スライドPDFをMopiqにアップロードするだけで、要点を押さえた通常・穴埋めフラッシュカードとAIクイズを数秒で作成。iPhone・iPad・Mac・Android・Webのすべてで適応型間隔反復により復習できます。',
    highlights: [
      {
        tone: 'peach',
        pill: '.pptx直接対応',
        heading: '講義スライドをそのまま投入、コピペ不要',
        body: 'Canvas・Blackboard・Moodleなどから落とした.pptxやスライドPDFをそのままアップロード。80枚のスライドも1分未満で整理されたデッキになります。',
      },
      {
        tone: 'sky',
        pill: '図表にも対応',
        heading: '解剖図やグラフは画像穴埋めと組み合わせ',
        body: 'ラベル付きの図表スライドがあれば、Mopiqの自動検出画像穴埋めエディタに入れてすべての名称をテストできます。',
      },
      {
        tone: 'mint',
        pill: '模擬テスト対応',
        heading: '講義スライドからそのまま4択クイズを生成',
        body: 'カード暗記からAIの4択模擬クイズへ切り替え、試験本番で応用できる理解度をチェックできます。',
      },
    ],
    steps: [
      { n: '1', title: '.pptxまたはスライドPDFをアップロード', body: 'PC・iPad・iPhone・Androidから講義プレゼンファイルを選択します。' },
      { n: '2', title: '要点を抽出したカードを生成', body: '箇条書きや講義の重要ポイントを、すっきりした一問一答や穴埋めカードに整理します。' },
      { n: '3', title: '間隔反復で試験日まで定着', body: '「もう一度・難しい・良い・簡単」で評価するだけで、苦手な講義内容が試験前に自動で再出題されます。' },
    ],
    limitsSummary: {
      free: '無料プラン：スライドアップロード、1日30枚の復習、5プラットフォーム同期に対応。',
      pro: 'Mopiq Pro：1日の復習数・AIクイズの上限解除とAI最適化スケジュールを利用可能。',
    },
    faqs: [
      {
        q: '.pptxファイルをそのままアップロードできますか？',
        a: 'はい。PowerPoint（.pptx）、Word文書（.docx）、およびPDF形式のスライドにそのまま対応しています。',
      },
      {
        q: 'PCで作ったカードはスマホと自動同期されますか？',
        a: 'はい。授業中にMacやWebからスライドをアップロードし、通学中の電車でiPhoneやAndroidからそのまま復習できます。',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/audio-to-flashcards', '/image-occlusion', '/ai-flashcard-maker'],
    llmsSummary: 'PowerPoint（.pptx）や講義スライドをMopiqで間隔反復フラッシュカードとクイズへ変換する手順と特徴。',
  },
  '/youtube-to-flashcards': {
    path: '/youtube-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'YouTubeからフラッシュカード',
    pill: '🎥 URLを貼るだけ · 多言語対応',
    title: 'YouTube動画をAIでフラッシュカード化 | Mopiq',
    description:
      'YouTubeの講義動画、解説動画、試験対策URLをMopiqに貼り付けるだけで、間隔反復フラッシュカードとAIクイズを自動生成。',
    h1Before: 'あらゆる',
    h1Highlight: 'YouTube動画',
    h1After: 'を間隔反復フラッシュカードに',
    quickAnswer:
      'YouTubeの講義・解説・試験対策動画のURLをMopiqに貼り付けるだけで、動画内の重要ポイントを通常・穴埋めフラッシュカードとAIクイズに変換。iPhone・iPad・Mac・Android・Webのすべてで適応型間隔反復により確実に定着させられます。',
    highlights: [
      {
        tone: 'rose',
        pill: 'URLを貼るだけ',
        heading: '45分の解説動画を受動的に見返すのはもう終わり',
        body: 'わかりやすい動画を見て「分かった気」になっても、2日後には8割を忘れてしまいがち。URLをMopiqに貼るだけで、記憶に残るアクティブリコールへ変えられます。',
      },
      {
        tone: 'sky',
        pill: '幅広い科目に対応',
        heading: '医学・資格・プログラミング・歴史・語学まで',
        body: '生化学の代謝経路、英語やスペイン語の文法解説、システム設計講義まで、動画の言語のままテストに出る質問を抽出します。',
      },
      {
        tone: 'mint',
        pill: 'Ask AI連携',
        heading: '動画を巻き戻さず疑問点をその場で解消',
        body: '生成されたカードでつまずいたらAsk AIをタップ。わかりやすい例え話や補足解説、覚え方のコツをすぐ確認できます。',
      },
    ],
    steps: [
      { n: '1', title: 'YouTube動画のリンクをコピー', body: '学習動画、収録セミナー、語学レッスンなど任意の動画URLをコピーします。' },
      { n: '2', title: 'Mopiqでフラッシュカードを生成', body: 'アプリまたはmopiq.appにリンクを貼り付けると、重要な問題と解答を自動で抽出します。' },
      { n: '3', title: '間隔反復でしっかり定着', body: '1日わずかな時間の復習で、動画で学んだ知識を試験当日まで忘れずにキープできます。' },
    ],
    limitsSummary: {
      free: '無料プランで利用可能（1日30枚の復習、5プラットフォーム同期付き）。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ無制限、Ask AI解説無制限を解放。',
    },
    faqs: [
      {
        q: 'iPhoneだけでなくAndroidやWebでもYouTubeからカードを作れますか？',
        a: 'はい。YouTubeからのフラッシュカード生成はiPhone・iPad・Mac・Android・Webアプリのすべてで利用できます。',
      },
      {
        q: 'YouTubeから作ったデッキを編集したり他の資料と統合したりできますか？',
        a: 'はい。独自のカードや画像、穴埋めを追加したり、講義スライドから作ったカードと同じデッキにまとめたりできます。',
      },
    ],
    relatedPaths: ['/audio-to-flashcards', '/ai-flashcard-maker', '/ai-quiz-generator', '/compare/mopiq-vs-gizmo'],
    llmsSummary: 'YouTubeの講義・解説動画をMopiqで間隔反復フラッシュカードとクイズに変換する方法。',
  },
  '/audio-to-flashcards': {
    path: '/audio-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: '音声からフラッシュカード',
    pill: '🎧 無料60分 · Pro最大4時間対応',
    title: '講義音声をAIでフラッシュカード化（最大4時間対応）| Mopiq',
    description:
      '録音した講義やボイスメモ（無料プランは最大60分、Mopiq Proは最大4時間）を文字起こしし、間隔反復フラッシュカードとAIクイズへ自動変換。',
    h1Before: '録音した',
    h1Highlight: '講義音声',
    h1After: 'をフラッシュカード＆クイズに',
    quickAnswer:
      'Mopiqに講義音声をアップロードまたは録音するだけで、無料プランでは最大60分、Mopiq Proでは最大4時間まで文字起こしし、間隔反復フラッシュカードとAIクイズを自動作成。iPhone・iPad・Mac・Android・Webすべてにスムーズに同期されます。',
    highlights: [
      {
        tone: 'lilac',
        pill: '長時間講義に対応',
        heading: '無料プランで最大60分、Mopiq Proなら最大4時間',
        body: '数分のボイスメモだけでなく、大学の90分講義や連続ゼミ、医学部の長時間レクチャーにも余裕で対応する設計です。',
      },
      {
        tone: 'sky',
        pill: '口頭ヒントを逃さない',
        heading: 'スライドに載っていない教授の口頭解説もカード化',
        body: '試験に出る重要ヒントはスライドに書かれず口頭だけで語られることがよくあります。音声を文字起こししてそのまま暗記カードにできます。',
      },
      {
        tone: 'mint',
        pill: '講義直後に復習開始',
        heading: '教室を出るころには復習用デッキが完成',
        body: '生成したデッキは即座に間隔反復キューへ入り、iPhone・iPad・Mac・Android・Webのどれでも復習できます。',
      },
    ],
    steps: [
      { n: '1', title: '講義音声をアップロードまたは録音', body: '授業の録音ファイルやボイスメモをMopiqに追加します（無料最大60分 / Pro最大4時間）。' },
      { n: '2', title: '文字起こし＆カード自動生成', body: 'Mopiqが講義内容を文字起こしし、試験に出やすい要点を整理したカードを作成します。' },
      { n: '3', title: '間隔反復とAIクイズで総仕上げ', body: '日々の間隔反復と4択模擬クイズで、テスト前に確実に定着させます。' },
    ],
    limitsSummary: {
      free: '無料プラン：1ファイル最大60分までの講義音声文字起こし＋1日30枚の復習に対応。',
      pro: 'Mopiq Pro：最大4時間までの講義音声文字起こし＋1日の復習・AIクイズ無制限。',
    },
    faqs: [
      {
        q: 'どれくらいの長さの講義録音まで処理できますか？',
        a: '無料アカウントでは最大60分まで、Mopiq Proでは1講義あたり最大4時間までの音声文字起こしに対応しています。',
      },
      {
        q: '日本語やその他の言語の音声にも対応していますか？',
        a: 'はい。録音内で話されている言語のまま文字起こしし、同じ言語でフラッシュカードを生成します。',
      },
    ],
    relatedPaths: ['/powerpoint-to-flashcards', '/youtube-to-flashcards', '/pdf-to-flashcards', '/pricing'],
    llmsSummary: '無料最大60分・Mopiq Pro最大4時間の講義音声を文字起こししてフラッシュカードとクイズを作る機能紹介。',
  },
  '/notes-to-flashcards': {
    path: '/notes-to-flashcards',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'ノート・写真からカード作成',
    pill: '📸 ノート · Word · 写真OCR · スプレッドシート',
    title: 'ノート・Word文書・教科書の写真からフラッシュカード作成 | Mopiq',
    description:
      '貼り付けたノート、Word（.docx）、教科書や手書きノートの写真（OCR）、CSVスプレッドシートをMopiqで間隔反復フラッシュカードへ変換。',
    h1Before: '',
    h1Highlight: 'ノート・Word文書・写真',
    h1After: 'を数秒でフラッシュカードに',
    quickAnswer:
      'Mopiqはコピー＆ペーストしたテキスト、Word（.docx）文書、教科書ページや手書きノートの写真（OCR読み取り）、スプレッドシート・CSV表を間隔反復フラッシュカードとAIクイズへ変換。iPhone・iPad・Mac・Android・Webのすべてに同期されます。',
    highlights: [
      {
        tone: 'peach',
        pill: '写真OCR読み取り',
        heading: '教科書ページや手書きノートを撮るだけ',
        body: '紙の教科書やノートを撮影するだけで、Mopiqが文字をOCRで読み取り、見やすいフラッシュカードを自動生成します。',
      },
      {
        tone: 'sky',
        pill: 'Word・Notion連携',
        heading: '.docxのまとめノートや貼り付けテキストを取り込み',
        body: '普段どおりWord、Googleドキュメント、Notionでノートを取り、要約を貼り付けるか.docxをアップロードするだけでアクティブリコール化できます。',
      },
      {
        tone: 'mint',
        pill: 'スプレッドシート一括作成',
        heading: 'CSV/TSVで単語帳やQuizlet書き出しを一括インポート',
        body: 'Excel、Googleスプレッドシート、Quizletから書き出したタブ・カンマ区切りの一覧を貼り付け、数百枚のカードを一気に作成できます。',
      },
    ],
    steps: [
      { n: '1', title: '入力方法を選ぶ', body: 'Wordのアップロード、写真撮影、ノート貼り付け、CSV・スプレッドシート投入から選択します。' },
      { n: '2', title: 'カードを生成・取り込み', body: '通常カード・穴埋めカード・反転カードとしてすぐ復習できる形に整えます。' },
      { n: '3', title: 'すべての端末で復習', body: 'iPhone・iPad・Mac・Android・Webへ自動同期され、いつでも続きから学習できます。' },
    ],
    limitsSummary: {
      free: '無料プランで利用可能（1日30枚の復習、5プラットフォーム同期付き）。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ無制限、重複カード検出を利用可能。',
    },
    faqs: [
      {
        q: '手書きノートや教科書の写真からでもフラッシュカードを作れますか？',
        a: 'はい。MopiqのOCR機能が教科書ページやノートの写真から文字を読み取り、抽出した内容からフラッシュカードを自動作成します。',
      },
      {
        q: 'Excel・Googleスプレッドシート・Quizletのデータを取り込めますか？',
        a: 'はい。タブ区切りまたはカンマ区切りの行を貼り付けるかCSV・スプレッドシートをアップロードするだけで一括作成できます。',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/ai-flashcard-maker', '/anki-import', '/compare/mopiq-vs-remnote'],
    llmsSummary: 'ノート貼り付け、Word（.docx）、写真OCR、CSVスプレッドシートからMopiqでフラッシュカードを作る機能紹介。',
  },
  '/ai-quiz-generator': {
    path: '/ai-quiz-generator',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'AIクイズ作成',
    pill: '📝 模擬試験 · 即時解説付き',
    title: 'ノート・PDFから作るAIクイズ作成＆模擬試験ツール | Mopiq',
    description:
      'フラッシュカード、PDF、スライド、ノートから解説付きの本番形式4択クイズ・模擬試験を自動生成。iPhone・iPad・Mac・Android・Web対応。',
    h1Before: '自分のデッキを',
    h1Highlight: 'AI模擬クイズ',
    h1After: '＆本番テストに変換',
    quickAnswer:
      'MopiqのAIクイズ作成機能は、自分のデッキ・PDF・スライド・ノートから4択クイズと模擬試験を自動生成します。すべての問題に正解の根拠となる解説が付くため、フラッシュカードの想起練習とあわせて本番形式の識別力を5プラットフォームすべてで鍛えられます。',
    highlights: [
      {
        tone: 'lilac',
        pill: '本番に近い演習',
        heading: '試験前に4択問題で実践力をチェック',
        body: 'フラッシュカードで基礎記憶を固め、AIクイズで紛らわしい選択肢を見抜く力と応用力を養えます。',
      },
      {
        tone: 'mint',
        pill: 'わかりやすい即時解説',
        heading: '1問ごとに正解の理由をしっかり解説',
        body: 'なぜその選択肢が正しいのかを即座に確認でき、さらに疑問が残ればAsk AIに追加質問できます。',
      },
      {
        tone: 'sky',
        pill: '自分の教材に厳密準拠',
        heading: '手元のデッキ・ファイルだけから出題',
        body: 'すべてのクイズ問題はあなたのMopiqデッキに基づいて作られるため、試験範囲外の問題に時間を奪われません。',
      },
    ],
    steps: [
      { n: '1', title: 'デッキを開く（またはPDF・スライドをアップロード）', body: '既存のフラッシュカード、取り込んだAnkiデッキ、または新しくアップロードした資料から始められます。' },
      { n: '2', title: 'クイズモードを起動', body: '出題数を選び、AIが生成した4択問題で自分の理解度を試します。' },
      { n: '3', title: 'スコアと解説を確認して弱点克服', body: '結果と解説を振り返り、間違えたカードを次の間隔反復セッションで重点復習できます。' },
    ],
    limitsSummary: {
      free: '無料プラン：5プラットフォームすべてで毎日のAIクイズ利用枠が使えます。',
      pro: 'Mopiq Pro：AIクイズ問題数無制限、模擬試験無制限、Ask AI解説無制限を解放。',
    },
    faqs: [
      {
        q: 'PDFや講義スライドから直接クイズを作れますか？',
        a: 'はい。最大300ページのPDF、PowerPoint、Word、講義音声からデッキを作成し、そのままAIクイズモードをすぐ実行できます。',
      },
      {
        q: 'AIクイズはiPhone・Android・Webすべてで使えますか？',
        a: 'はい。クイズモードはiPhone・iPad・Mac・Android・mopiq.appのすべてで同期して利用できます。',
      },
    ],
    relatedPaths: ['/ai-flashcard-maker', '/pdf-to-flashcards', '/spaced-repetition', '/pricing'],
    llmsSummary: 'ユーザーのデッキや教材ファイルから解説付き4択模擬試験を生成するMopiqのAIクイズ作成機能。',
  },
  '/image-occlusion': {
    path: '/image-occlusion',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: '画像穴埋め（Image Occlusion）',
    pill: '🫁 ワンタップ自動検出 · 解剖図・地図対応',
    title: '画像穴埋め（Image Occlusion）フラッシュカード（自動ラベル検出）| Mopiq',
    description:
      'ラベルの自動検出で画像穴埋めカードをワンタップ作成。Ankiの画像穴埋めデッキもインポート可能。解剖学、図表、代謝経路、地図の暗記に最適。',
    h1Before: 'ワンタップで完成する',
    h1Highlight: '画像穴埋め（Image Occlusion）',
    h1After: '— 解剖図・図表・地図に最適',
    quickAnswer:
      'Mopiqの画像穴埋め（Image Occlusion）は、解剖図・生化学経路・図表・地図のテキストラベルを自動検出してマスクを配置するため、手作業で何十個も枠を描く手間なく数秒で暗記カード化できます。既存のAnki画像穴埋め（.apkg）デッキの取り込みにも対応し、iOS・Mac・Android・Webで同期されます。',
    highlights: [
      {
        tone: 'peach',
        pill: '自動ラベル検出',
        heading: '面倒な枠引きを自動化。微調整も自在',
        body: '心臓の解剖図、脳の断面図、地図をアップロードするだけでMopiqが各テキストラベルを自動検出。枠の調整・統合・手動追加もいつでも可能です。',
      },
      {
        tone: 'sky',
        pill: 'Anki互換',
        heading: 'Ankiの画像穴埋めデッキもそのまま取り込み',
        body: 'Ankiで使っていた解剖学や医学部の.apkgデッキも、マスク情報を保持したままモバイルやWebでスムーズに復習できます。',
      },
      {
        tone: 'mint',
        pill: '柔軟な表示切替',
        heading: '出題箇所だけを隠し、裏返して全体像も確認',
        body: '解答時にターゲットのラベルを表示し、必要に応じて全マスクを一括解除して周辺構造との関係も復習できます。',
      },
    ],
    steps: [
      { n: '1', title: '図表や写真を追加', body: '解剖図、教科書の図、スライドのスクリーンショット、地図などをアップロードします。' },
      { n: '2', title: 'ワンタップでラベルを自動マスク', body: 'Mopiqが自動でラベル枠を作成。必要に応じて枠を編集・追加できます。' },
      { n: '3', title: '間隔反復で全構造をマスター', body: '各マスクが独立した間隔反復カードになり、5プラットフォームすべてで同期学習できます。' },
    ],
    limitsSummary: {
      free: '無料プラン：画像穴埋めカードの作成、.apkgインポート、学習（1日30枚まで）を利用可能。',
      pro: 'Mopiq Pro：1日の復習無制限と大容量の解剖学.apkgデッキ取り込みを解放。',
    },
    faqs: [
      {
        q: '解剖図のラベルを自動で検出して隠してくれますか？',
        a: 'はい。Mopiqが図表上のテキストラベルを自動検出してマスクを配置します。枠の移動・追加・削除も手動で細かく調整できます。',
      },
      {
        q: 'Ankiの.apkgをインポートした時、画像穴埋めカードも正常に動きますか？',
        a: 'はい。最大500 MBまでの.apkgデッキに含まれるAnkiの画像穴埋めカードをそのまま保持して取り込めます。',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/medical-school', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: '解剖図・図表・Anki .apkgデッキに対応するMopiqのワンタップ自動検出画像穴埋め機能。',
  },
  '/spaced-repetition': {
    path: '/spaced-repetition',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: '間隔反復（SRS）',
    pill: '🧠 アクティブリコール · 適応型スケジュール',
    title: '記憶に合わせて最適化する間隔反復フラッシュカード | Mopiq',
    description:
      'Mopiqの適応型間隔反復（もう一度・難しい・良い・簡単）が、忘れる直前にカードを自動出題する仕組みを解説。iPhone・iPad・Mac・Android・Web対応。',
    h1Before: '短い時間でより多く記憶する',
    h1Highlight: '間隔反復',
    h1After: '',
    quickAnswer:
      'Mopiqはアクティブリコールと適応型間隔反復（「もう一度」「難しい」「良い」「簡単」の4段階評価）を組み合わせ、忘れる直前のタイミングで各カードを再表示します。苦手なカードは早く、定着したカードは数日・数週間・数か月先へ自動で間隔が広がり、Mopiq ProではAI最適化スケジュールも利用できます。',
    highlights: [
      {
        tone: 'sky',
        pill: 'Anki互換の4段階評価',
        heading: '実証済みの「もう一度・難しい・良い・簡単」方式',
        body: '答えを頭の中で思い出してからカードを裏返し、覚えやすさを4段階で評価するだけ。次の復習間隔はMopiqがすべて自動計算します。',
      },
      {
        tone: 'lilac',
        pill: '計画いらず',
        heading: 'デッキを開くだけで今日やるべきカードが揃う',
        body: '手動で復習計画を立てる必要はありません。試験前日にまとめて確認したい時は、カスタム・絞り込み学習モードで先取り復習も可能です。',
      },
      {
        tone: 'mint',
        pill: '習慣化をサポート',
        heading: '学習タイマー・日次目標・ストリークフリーズ搭載',
        body: '1日の目標設定、復習履歴グラフ、自動ストリークフリーズ（無料1枠・Pro 2枠）により、無理なく毎日の学習リズムを守れます。',
      },
    ],
    steps: [
      { n: '1', title: 'めくる前に思い出す', body: 'ノートを読み返すよりも、記憶から答えを引き出すアクティブリコールのほうが圧倒的に定着します。' },
      { n: '2', title: '記憶度を4段階で評価', body: '「もう一度・難しい・良い・簡単」を選ぶと、記憶の定着に合わせて復習間隔が自動で伸びます。' },
      { n: '3', title: '毎日少しずつ復習を続ける', body: '短時間の継続で、数千件の知識を学期末や国家試験まで鮮明に維持できます。' },
    ],
    limitsSummary: {
      free: '無料プラン：1日30枚までの間隔反復復習＋ストリークフリーズ1枠（全5プラットフォーム同期）。',
      pro: 'Mopiq Pro：1日の復習枚数無制限、AI最適化スケジュール、ストリークフリーズ2枠。',
    },
    faqs: [
      {
        q: 'Mopiqの間隔反復はAnkiとどう違いますか？',
        a: 'MopiqもAnkiと同じ4ボタン式のアクティブリコール（「もう一度・難しい・良い・簡単」）とAnki互換の容易度ベース間隔を採用し、ProではAI最適化スケジュールも提供します。複雑なデッキ設定をいじる手間なくすぐ使い始められます。',
      },
      {
        q: '試験前日に、まだ復習期限が来ていないカードもまとめて見直せますか？',
        a: 'はい。カスタム・絞り込み学習やAIクイズモードを使えば、期限前の先取り復習や苦手・フラグ付きカードの集中対策ができます。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/anki-import', '/ai-quiz-generator', '/pricing'],
    llmsSummary: '5プラットフォーム対応のMopiq適応型間隔反復（もう一度・難しい・良い・簡単）とカスタム学習モードの解説。',
  },
  '/anki-import': {
    path: '/anki-import',
    kind: 'feature',
    categoryLabel: 'AI学習ツール',
    breadcrumbName: 'Anki（.apkg）インポート',
    pill: '📦 最大500 MB · 画像・穴埋め・画像穴埋め対応',
    title: 'Anki（.apkg）デッキをMopiqにインポート — iPhone・Android・Web',
    description:
      '最大500 MBまでのAnki .apkgファイル（画像、音声、穴埋め、画像穴埋め、複数デッキ構成を含む）をiOS・Android・Web版のMopiqへ簡単に取り込む方法。',
    h1Before: '手持ちの',
    h1Highlight: 'Anki（.apkg）デッキ',
    h1After: 'を画像・穴埋めごとそのまま移行',
    quickAnswer:
      'Mopiqは最大500 MBまでの標準Anki .apkgファイルをiPhone・iPad・Mac・Android・mopiq.appから直接インポートできます。画像、音声、穴埋めカード、画像穴埋めマスク、複数デッキパッケージまで崩れず移行でき、PCアドオン不要で5プラットフォームすべてへ即時同期されます。',
    highlights: [
      {
        tone: 'sky',
        pill: '最大500 MB対応',
        heading: '医学部や語学の大容量.apkgファイルも安心',
        body: '画像や音声が豊富なデッキや複数デッキ入りパッケージも、メディア崩れなく取り込めます。複数デッキ構成の.apkgはサブデッキごとに見やすく展開されます。',
      },
      {
        tone: 'lilac',
        pill: '高い再現性',
        heading: '穴埋め・画像・音声・画像穴埋めをしっかり保持',
        body: '穴埋め削除、埋め込み音声クリップ、HTML表組み、画像穴埋めマスクがMopiqの見やすいカードビューアでネイティブに表示されます。',
      },
      {
        tone: 'mint',
        pill: '取り込み後にAI強化',
        heading: 'AnkiデッキでAIクイズ・Ask AI・重複整理が使える',
        body: '移行したAnkiデッキをそのまま4択模擬クイズにしたり、難しいカードをAsk AIに解説させたり、Mopiq Proの重複検出で完全一致・言い換え重複を整理したりできます。',
      },
    ],
    steps: [
      { n: '1', title: 'Ankiから.apkg形式で書き出す', body: 'Ankiで「ファイル → 書き出す」を開き、メディアを含めたAnkiデッキパッケージ（.apkg）を選択します。' },
      { n: '2', title: 'Mopiq（アプリまたはWeb）でアップロード', body: 'iPhone・iPad・Mac・Android・mopiq.appで「Ankiデッキをインポート」から.apkgファイルを選びます。' },
      { n: '3', title: 'すべての端末で自動同期して復習', body: '取り込んだカードは5つのプラットフォームすべてへ即座に同期され、手動同期ボタンを押す必要もありません。' },
    ],
    limitsSummary: {
      free: '無料プラン：無料プランの上限内での.apkgインポートと1日30枚の復習に対応。',
      pro: 'Mopiq Pro：大容量.apkgインポート（最大500 MB）、1日の復習無制限、AI重複カード整理を解放。',
    },
    faqs: [
      {
        q: '.apkgをMopiqにインポートしても画像・音声・穴埋めカードは残りますか？',
        a: 'はい。埋め込み画像、音声、穴埋め削除、画像穴埋めマスクを保持したまま取り込めます。',
      },
      {
        q: '1つの.apkgの中に複数のトップレベルデッキが入っている場合はどうなりますか？',
        a: 'Mopiqが複数デッキ構成の.apkgをきれいに展開するため、それぞれのデッキを個別に開いて学習できます。',
      },
      {
        q: 'AnkiMobile（$24.99）を買わずにiPhoneで.apkgをインポートできますか？',
        a: 'はい。MopiqはiPhoneでも無料でダウンロードでき、.apkgデッキを取り込んでiPhone・iPad・Mac・Android・Webで学習できます。',
      },
    ],
    relatedPaths: ['/compare/mopiq-vs-anki', '/best-anki-alternatives', '/image-occlusion', '/use-cases/medical-school'],
    llmsSummary: '画像・穴埋め・画像穴埋めを含む最大500 MBのAnki（.apkg）デッキをMopiqへ取り込む手順と対応仕様。',
  },
  '/use-cases/medical-school': {
    path: '/use-cases/medical-school',
    kind: 'feature',
    categoryLabel: '用途・分野別',
    breadcrumbName: '医学部・USMLE対策',
    pill: '🩺 医学部 · USMLE · MCAT',
    title: '医学部・USMLE・MCAT対策向けAIフラッシュカード | Mopiq',
    description:
      '医学の勉強を効率化：最大300ページの講義PDFや4時間講義からカード作成、Anki .apkgインポート、解剖図の自動画像穴埋め、5端末同期に対応。',
    h1Before: '膨大な知識を定着させる',
    h1Highlight: '医学部・USMLE・MCAT',
    h1After: '対策のための設計',
    quickAnswer:
      '医学生や予備校生はMopiqを使い、最大300ページの講義PDF・PowerPoint・録音講義（Proで最大4時間）を間隔反復カード、ワンタップ自動検出の解剖学画像穴埋め、試験形式の4択クイズに変換しています。既存のAnki .apkgデッキもiPhone・iPad・Mac・Android・Webへそのまま持ち込めます。',
    highlights: [
      {
        tone: 'peach',
        pill: '解剖学・病理学',
        heading: 'ワンタップ自動検出の画像穴埋め',
        body: '動脈・神経・組織像・代謝経路のラベルを自動でマスク。枠を描く作業に何時間も費やさず、すぐ暗記に入れます。',
      },
      {
        tone: 'sky',
        pill: 'Anki資産をそのまま活用',
        heading: '先輩や定番の.apkgデッキを最大500 MBまで取り込み',
        body: '穴埋め・画像・画像穴埋めを保ったまま.apkgをインポートでき、Mopiq Proなら重複カードの整理も自動で行えます。',
      },
      {
        tone: 'lilac',
        pill: '国試・USMLE形式演習',
        heading: 'AI模擬クイズ＋Ask AIによる機序解説',
        body: '薬理学や病理学をAIの4択クイズで演習し、複雑な作用機序や2剤の違いはカード画面からそのままAsk AIに確認できます。',
      },
    ],
    steps: [
      { n: '1', title: 'ブロック講義資料または.apkgを投入', body: '講義PDF、PowerPointスライド、録音音声、または共有Ankiパッケージをアップロードします。' },
      { n: '2', title: '毎朝のスキマ時間で期限カードを消化', body: '薬理・微生物・解剖の復習を、スマホとPCの高速な間隔反復で毎日積み上げます。' },
      { n: '3', title: 'AIクイズで本番さながらの総点検', body: '苦手な単元を4択クイズでテストし、間違えた概念はAsk AIで腑に落とします。' },
    ],
    limitsSummary: {
      free: '無料プラン：1日30枚、300ページPDF、60分音声、画像穴埋め、5プラットフォーム同期。',
      pro: 'Mopiq Pro：試験前の大量復習を支える無制限レビュー、AIクイズ無制限、4時間音声、500 MB .apkg取り込み、重複整理。',
    },
    faqs: [
      {
        q: '医学部向けの大容量AnkiデッキもMopiqにインポートできますか？',
        a: 'はい。最大500 MBまでの.apkgパッケージに対応し、穴埋めカード・画像・音声・画像穴埋めマスクをそのまま移行できます。',
      },
      {
        q: '解剖図や生化学の経路図の暗記にも役立ちますか？',
        a: 'はい。Mopiqの画像穴埋めは図表のテキストラベルを自動検出するため、あらゆる図版を数秒で暗記カード化できます。',
      },
    ],
    relatedPaths: ['/use-cases/anatomy', '/use-cases/nursing', '/anki-import', '/compare/mopiq-vs-anki'],
    llmsSummary: '医学部・USMLE・MCAT対策でのMopiq活用法：PDF・スライド生成、.apkg移行、画像穴埋め、AIクイズ。',
  },
  '/use-cases/nursing': {
    path: '/use-cases/nursing',
    kind: 'feature',
    categoryLabel: '用途・分野別',
    breadcrumbName: '看護学校・NCLEX対策',
    pill: '🏥 看護学 · 国家試験・NCLEX対策',
    title: '看護学校・看護国家試験・NCLEX対策向けAIフラッシュカード | Mopiq',
    description:
      '看護学の講義スライド、薬理学PDF、実習対策ノートを間隔反復フラッシュカードと根拠解説付き4択クイズへ自動変換。',
    h1Before: '燃え尽きずに攻略する',
    h1Highlight: '看護学校・国家試験',
    h1After: '＆NCLEX対策',
    quickAnswer:
      '看護学生はMopiqを使って薬理学PDF、講義PowerPoint、録音授業をアクティブリコールカードと根拠解説付きの4択クイズに変換。Ask AIで看護介入の理由を噛み砕いて理解しながら、実習の合間にスマホとWebで効率よく復習できます。',
    highlights: [
      {
        tone: 'mint',
        pill: '薬理学・基準値',
        heading: '薬剤分類・副作用・検査基準値を確実にキープ',
        body: '間隔反復により、重要な検査値や拮抗薬、看護介入のポイントを学期ごとの試験から国家試験・NCLEXまで忘れずに保てます。',
      },
      {
        tone: 'sky',
        pill: '根拠まで理解する演習',
        heading: '明確な根拠解説付きの4択模擬クイズ',
        body: '自分の講義スライドや教科書から生成したAIクイズで、臨床判断力と選択肢の見極めを鍛えられます。',
      },
      {
        tone: 'lilac',
        pill: '実習の合間に5分学習',
        heading: 'iPhone・Androidでスキマ時間にサクッと復習',
        body: '病棟実習や移動中の5分間で重要カードを消化し、帰宅後はiPad・Mac・PCへそのまま同期して続きを進められます。',
      },
    ],
    steps: [
      { n: '1', title: '看護スライドや教科書PDFをアップロード', body: '成人看護・薬理・小児などのPDF（最大300ページ）やPowerPointをMopiqに入れます。' },
      { n: '2', title: 'クイズ＆Ask AIで根拠をわかりやすく整理', body: 'AIクイズモードとAsk AIを使い、すべての看護介入の「なぜ」を自分の言葉で納得します。' },
      { n: '3', title: '無理なく学習ストリークを維持', body: '忙しい実習週間でも、自動ストリークフリーズが学習リズムを守ってくれます。' },
    ],
    limitsSummary: {
      free: 'ずっと無料：1日30枚、300ページPDF、60分音声、ストリークフリーズ1枠、5プラットフォーム同期。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ無制限、4時間講義音声、ストリークフリーズ2枠。',
    },
    faqs: [
      {
        q: '看護学のPowerPointスライドや教科書から4択模擬クイズを作れますか？',
        a: 'はい。.pptxやPDFの章をアップロードしてフラッシュカードを生成し、そのままAIクイズモードで解説付き4択演習を行えます。',
      },
      {
        q: 'iPhoneとAndroidの両方で使えますか？',
        a: 'はい。さらにiPad・Mac・Webブラウザも含め、1つのアカウントですべて同期できます。',
      },
    ],
    relatedPaths: ['/use-cases/medical-school', '/use-cases/anatomy', '/ai-quiz-generator', '/powerpoint-to-flashcards'],
    llmsSummary: '看護学生・NCLEX対策でのMopiq活用：薬理・スライドからのカード化、AIクイズ、間隔反復。',
  },
  '/use-cases/anatomy': {
    path: '/use-cases/anatomy',
    kind: 'feature',
    categoryLabel: '用途・分野別',
    breadcrumbName: '解剖学・図表暗記',
    pill: '🫁 自動画像穴埋め · 視覚記憶に特化',
    title: '解剖学フラッシュカード＆自動画像穴埋め | Mopiq',
    description:
      'ラベル付き解剖図、画像診断、実習図表をワンタップで自動マスクの画像穴埋めカードに変換。iPhone・iPad・Mac・Android・Web対応。',
    h1Before: '半分の時間で覚える',
    h1Highlight: '解剖学＆図表暗記',
    h1After: '',
    quickAnswer:
      'Mopiqのワンタップ自動検出「画像穴埋め（Image Occlusion）」なら、ラベル付きの解剖図・筋神経チャート・実習図表をアップロードするだけで全ラベルを自動でマスク。間隔反復で各構造を定着させられるほか、Ankiの解剖学.apkgデッキも5プラットフォームへ取り込めます。',
    highlights: [
      {
        tone: 'peach',
        pill: 'ワンタップ自動マスク',
        heading: '20個以上のラベルも数秒で一括マスク',
        body: '勉強を始める前に1時間も小さな四角を描き続ける必要はありません。自動検出後に必要な箇所だけ微調整してすぐ演習に入れます。',
      },
      {
        tone: 'sky',
        pill: '起始・停止・支配神経も一緒に',
        heading: '視覚マスクと穴埋め・一問一答を同じデッキで管理',
        body: '図表の画像穴埋めカードと、筋の起始・停止・支配神経・血管支配のテキストカードを同じデッキでまとめて復習できます。',
      },
      {
        tone: 'mint',
        pill: 'Anki解剖学デッキ対応',
        heading: '最大500 MBの.apkg画像穴埋めインポート',
        body: 'クラスメイトと共有している解剖学の.apkgデッキも、マスクを崩さずそのまま取り込めます。',
      },
    ],
    steps: [
      { n: '1', title: '解剖図を撮影またはアップロード', body: 'アトラスの写真、講義スライドのスクショ、実習書の図版を取り込みます。' },
      { n: '2', title: 'ラベルを自動検出してマスク', body: 'Mopiqが各ラベルを自動検出。タップで微調整したり複数枠をグループ化したりできます。' },
      { n: '3', title: '実習テスト前に徹底反復', body: '普段は間隔反復で定着させ、実技試験の前夜は絞り込み学習で総仕上げできます。' },
    ],
    limitsSummary: {
      free: '無料プラン：画像穴埋め機能と1日30枚の復習を全5プラットフォームで利用可能。',
      pro: 'Mopiq Pro：実技試験前の無制限復習と大容量.apkgインポートを解放。',
    },
    faqs: [
      {
        q: '解剖学アトラスをスマホで撮った写真からも画像穴埋めを作れますか？',
        a: 'はい。アプリ内で直接撮影するかWebから画像をアップロードすれば、Mopiqがラベルを自動で検出してマスクします。',
      },
      {
        q: '復習中にすべてのラベルを一時的に表示することはできますか？',
        a: 'はい。カードをめくって出題部位を確認したあと、全マスクを一括解除して周囲のランドマークも合わせて見直せます。',
      },
    ],
    relatedPaths: ['/image-occlusion', '/use-cases/medical-school', '/use-cases/nursing', '/anki-import'],
    llmsSummary: 'ワンタップ自動検出の画像穴埋めとAnki .apkgインポートを活用した解剖学フラッシュカード学習。',
  },
  '/use-cases/language-learning': {
    path: '/use-cases/language-learning',
    kind: 'feature',
    categoryLabel: '用途・分野別',
    breadcrumbName: '語学学習',
    pill: '🗣️ あらゆる言語 · 反転カード · 音声読み上げ',
    title: '語学学習のための間隔反復フラッシュカード | Mopiq',
    description:
      '英語・スペイン語・フランス語・ドイツ語・中国語・韓国語・日本語などの語彙・漢字・文法を、反転カード、発音音声、穴埋め例文、間隔反復で定着。',
    h1Before: '本当に使える語学力を育てる',
    h1Highlight: '語学フラッシュカード',
    h1After: '（長期定着に特化）',
    quickAnswer:
      '語学学習者はMopiqを使い、双方向で覚える反転カード、文脈で学ぶ穴埋め例文、カード音声・テキスト読み上げ（TTS）発音、YouTube・スプレッドシート取り込み、適応型間隔反復を組み合わせて、単語・漢字・イディオム・文法をiPhone・iPad・Mac・Android・Webで効率よく定着させています。',
    highlights: [
      {
        tone: 'sky',
        pill: '双方向で定着',
        heading: '反転カード＆文脈で覚える穴埋め例文',
        body: '外国語を見て意味を答える練習と、母語から外国語を思い出す練習の両方に対応。自然な例文の中で重要語を隠す穴埋め学習も可能です。',
      },
      {
        tone: 'lilac',
        pill: '耳からも覚える',
        heading: '音声クリップ＆テキスト読み上げ（TTS）再生',
        body: 'カードに音声を添付したりTTS読み上げを再生したりして、読み書きと同時にリスニングと発音も鍛えられます。',
      },
      {
        tone: 'mint',
        pill: 'あらゆる文字体系に対応',
        heading: '世界中の言語に対応＋Webアプリは14言語ローカライズ',
        body: '日本語・韓国語・中国語・アラビア語・ヘブライ語・キリル文字・ラテン文字すべてに対応。語学向けAnki .apkgデッキや単語スプレッドシートも数秒で取り込めます。',
      },
    ],
    steps: [
      { n: '1', title: '単語リストを取り込むか教材から生成', body: '単語表の貼り付け、語学Anki .apkgデッキの移行、YouTubeレッスンや記事PDFからのAI生成に対応します。' },
      { n: '2', title: '音声付きで双方向に復習', body: '反転カード、穴埋め例文、音声再生を組み合わせて発音と想起力を同時に固めます。' },
      { n: '3', title: 'ニュアンスや追加例文をAsk AIに質問', body: 'イディオムや文法の違いで迷ったら、Ask AIで直訳・使い分け・追加の例文をすぐ確認できます。' },
    ],
    limitsSummary: {
      free: 'ずっと無料：1日30枚、反転・穴埋めカード、スプレッドシート＆.apkgインポート、5プラットフォーム同期。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ＆Ask AIニュアンス解説無制限、ストリークフリーズ2枠。',
    },
    faqs: [
      {
        q: '英語・スペイン語・フランス語・日本語などのAnki語学デッキをインポートできますか？',
        a: 'はい。音声クリップ・画像・穴埋めカードを含む最大500 MBまでの語学.apkgデッキを取り込めます。',
      },
      {
        q: '語学カードの音声読み上げ（TTS）には対応していますか？',
        a: 'はい。カード音声の再生およびテキスト読み上げ（TTS）に対応しているため、復習しながら発音を確認できます。',
      },
    ],
    relatedPaths: ['/anki-import', '/spaced-repetition', '/youtube-to-flashcards', '/compare/mopiq-vs-quizlet'],
    llmsSummary: '反転カード、穴埋め例文、音声・TTS、Anki .apkgインポートを備えたMopiqの語学学習機能。',
  },
  '/use-cases/law': {
    path: '/use-cases/law',
    kind: 'feature',
    categoryLabel: '用途・分野別',
    breadcrumbName: '法科大学院・司法試験対策',
    pill: '⚖️ 法学部・ロースクール · 司法試験 · 判例整理',
    title: '法科大学院・司法試験・Bar Exam対策向けAIフラッシュカード | Mopiq',
    description:
      '判例要約、まとめノート、最大300ページの法令・テキストPDFを条文・規範フラッシュカードと論点確認クイズへ自動変換。',
    h1Before: '期末・司法試験に向けて定着させる',
    h1Highlight: '条文・判例規範',
    h1After: 'と要件の正確な暗記',
    quickAnswer:
      '法学生や司法試験・Bar Exam受験生はMopiqを使い、膨大なアウトライン、判例集PDF（最大300ページ）、Word文書、録音講義を明快な規範カード、要件の穴埋めカード、AI 4択クイズへ変換。Mac・iPhone・iPad・Android・Webのすべてで同期学習できます。',
    highlights: [
      {
        tone: 'lilac',
        pill: '要件・判断基準の暗記',
        heading: '複数要件のある法的基準を穴埋めカードで徹底記憶',
        body: '憲法の審査基準、伝聞例外、不法行為の要件など、論文や口頭試問で1つも落とせない要件を穴埋め形式で正確に覚えられます。',
      },
      {
        tone: 'sky',
        pill: '自分のまとめノートから生成',
        heading: '100ページのWord・PDFアウトラインを高速カード化',
        body: '学期のまとめ資料や講義音声をアップロードし、原則・例外・重要判例に焦点を絞ってAIでカード化できます。',
      },
      {
        tone: 'mint',
        pill: '短答・MBE形式の演習',
        heading: 'AI 4択クイズ＋Ask AIによる論点・事例チェック',
        body: 'AIクイズで規範の当てはめを練習し、多数説・少数説の違いや紛らわしい区別はAsk AIに噛み砕いて解説させられます。',
      },
    ],
    steps: [
      { n: '1', title: 'アウトラインや判例集PDFをアップロード', body: 'Word（.docx）のまとめ、最大300ページのPDF、録音講義を取り込みます。' },
      { n: '2', title: '間隔反復で毎日少しずつ規範を維持', body: '試験直前に詰め込むのではなく、契約法・不法行為法・民事訴訟法・憲法・証拠法を学期中ずっと鮮明に保てます。' },
      { n: '3', title: '試験本番を意識した演習', body: 'AIクイズモードと内蔵の学習タイマーで、制限時間内に正確に思い出すスピードを磨きます。' },
    ],
    limitsSummary: {
      free: 'ずっと無料：1日30枚、300ページPDF、Word取り込み、60分音声、5プラットフォーム同期。',
      pro: 'Mopiq Pro：試験直前期の無制限復習、AIクイズ無制限、最大4時間の講義音声文字起こし。',
    },
    faqs: [
      {
        q: '長文のWord（.docx）アウトラインや法律テキストPDFも処理できますか？',
        a: 'はい。Word文書と最大300ページのPDFに対応しており、ページ指定機能で科目・単元ごとにデッキを作成できます。',
      },
      {
        q: 'アップロードしたまとめノートや判例メモのプライバシーは守られますか？',
        a: 'はい。アップロードされた資料はあなた専用の非公開教材を作るためだけに使用され、第三者への販売や公開は一切行いません。',
      },
    ],
    relatedPaths: ['/pdf-to-flashcards', '/notes-to-flashcards', '/ai-quiz-generator', '/compare/mopiq-vs-brainscape'],
    llmsSummary: '法科大学院・司法試験対策でのWord/PDFアウトライン活用、要件穴埋めカード、間隔反復の使い方。',
  },
  '/ios': {
    path: '/ios',
    kind: 'feature',
    categoryLabel: 'プラットフォーム',
    breadcrumbName: 'iPhone・iPad・Mac版',
    pill: '🍎 App Store 4.7★ · 米国1,407件以上の評価',
    title: 'iPhone・iPad・Mac版Mopiq — ネイティブAIフラッシュカードアプリ',
    description:
      'iPhone・iPad・MacでMopiqを無料ダウンロード（App Store 4.7★）。PDF・スライド・音声・YouTubeからのAI生成、自動画像穴埋め、.apkgインポート、クラウド同期対応。',
    h1Before: 'ネイティブ設計の',
    h1Highlight: 'iPhone・iPad・Mac版Mopiq',
    h1After: '（無料スタート・4.7★）',
    quickAnswer:
      'Appleデバイス向けMopiqは、米国App Storeで1,407件以上の評価・総合4.7★を獲得しているネイティブフラッシュカード＆間隔反復アプリです。iPhone・iPad・Macで無料ダウンロードでき、9ソースからのAI生成、Apple Visionによるワンタップ画像穴埋め、最大500 MBの.apkgインポート、Proの既製デッキ、さらにAndroid・Webとの即時同期に対応します。',
    highlights: [
      {
        tone: 'sky',
        pill: 'Appleネイティブ',
        heading: 'iOS・iPadOS・macOS向けにネイティブ最適化',
        body: '軽快なSwiftUI操作、iPadの分割表示ライブラリ、Mac・iPadのキーボードショートカット、ダークモード、端末内Apple Visionによる画像穴埋め文字検出を搭載。',
      },
      {
        tone: 'lilac',
        pill: '無料ダウンロード',
        heading: '$24.99の初期買い切りなしで今すぐ開始',
        body: 'iPhone・iPad・Macで無料から学習スタート（1日30枚、300ページPDF、60分音声、.apkgインポート対応）。必要に応じていつでもMopiq Proへアップグレードできます。',
      },
      {
        tone: 'mint',
        pill: '既製デッキ＋完全同期',
        heading: 'すぐ使える既製デッキとマルチプラットフォーム同期',
        body: 'Apple版ではMopiq Proで厳選された既製デッキを利用でき、個人デッキはすべてAndroidやmopiq.appと自動同期されます。',
      },
    ],
    steps: [
      { n: '1', title: 'App Storeから無料ダウンロード', body: 'iPhone・iPad・MacにMopiqをインストールし、Apple・Google・メールでサインインします。' },
      { n: '2', title: '最初のデッキを作成またはインポート', body: 'PDF、スライド、写真、講義音声、YouTubeリンク、またはAnki .apkgファイルを取り込みます。' },
      { n: '3', title: 'どの端末からでも続きを学習', body: 'カード・連続記録・復習スケジュールはMac・iPad・iPhone・Android・Webのすべてで自動同期されます。' },
    ],
    limitsSummary: {
      free: 'iPhone・iPad・Mac無料プラン：1日30枚、300ページPDF、60分音声、.apkgインポート、5プラットフォーム同期。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ無制限、既製デッキ、4時間音声、重複カード整理。',
    },
    faqs: [
      {
        q: '1つのMopiq Pro契約でiPhone・iPad・Mac・Android・Webすべて使えますか？',
        a: 'はい。同じMopiqアカウントでログインすれば、すべての端末でMopiq Proが有効になります。二重購入の必要はありません。',
      },
      {
        q: 'iPhoneやiPadでオフライン学習はできますか？',
        a: 'はい。Apple版アプリはデッキを端末内に保持し、オンラインに戻ったタイミングで復習進捗を自動同期します。',
      },
    ],
    relatedPaths: ['/android', '/compare/mopiq-vs-anki', '/image-occlusion', '/pricing'],
    llmsSummary: 'App Store 4.7★のネイティブiPhone・iPad・Mac版Mopiq：Apple Vision画像穴埋めと5端末クラウド同期。',
  },
  '/android': {
    path: '/android',
    kind: 'feature',
    categoryLabel: 'プラットフォーム',
    breadcrumbName: 'Androidアプリ',
    pill: '🤖 Google Play · ネイティブMaterial 3',
    title: 'Android版Mopiq — AIフラッシュカード＆間隔反復アプリ',
    description:
      'Google PlayでMopiqを無料ダウンロード。PDF・スライド・音声・YouTubeからAIカード生成、Anki .apkg取り込み、iOS・Mac・Webとのシームレス同期に対応。',
    h1Before: '',
    h1Highlight: 'Android版Mopiq',
    h1After: '— Mac・iPad・Webとシームレス同期',
    quickAnswer:
      'Android版Mopiqは、Google Playで配信されているKotlin＆Jetpack Compose製のネイティブフラッシュカードアプリです。PDF・スライド・Word・音声・YouTube・写真からのAIカード作成、間隔反復、AIクイズ、Ask AI、画像穴埋めに対応し、1つのアカウントでMac・iPad・iPhone・Webブラウザと同期できます。',
    highlights: [
      {
        tone: 'mint',
        pill: 'ネイティブAndroid',
        heading: 'Kotlin＆Jetpack Composeによる高速で洗練された操作感',
        body: 'Androidスマホ・タブレットのライト／ダークモードに美しく対応しつつ、iOSやWebと同じ落ち着いたMopiqの学習体験を提供します。',
      },
      {
        tone: 'sky',
        pill: 'OSの壁を越えて同期',
        heading: 'Androidスマホ＋Mac・iPad・Webパソコンの併用も快適',
        body: 'パソコンで講義PDFやAnki .apkgファイルからデッキを作り、移動中はAndroidスマホでスムーズに復習。クラウドで即座に同期されます。',
      },
      {
        tone: 'lilac',
        pill: 'フルAIツール搭載',
        heading: 'フラッシュカード・AIクイズ・Ask AI・学習タイマーを網羅',
        body: 'アクティブリコールカード、4択クイズ、音声再生、連続記録、Ask AI解説まで、計画どおり学習を続けるための機能がすべて揃っています。',
      },
    ],
    steps: [
      { n: '1', title: 'Google PlayからMopiqをインストール', body: 'Androidスマホまたはタブレットに無料ダウンロードし、Googleまたはメールでログインします。' },
      { n: '2', title: 'デッキを作成または同期', body: 'PDF・スライド・YouTube・音声からAIで作成するか、mopiq.appで同期済みのデッキをそのまま開きます。' },
      { n: '3', title: '毎日の間隔反復で記憶を定着', body: 'Android・Web・Appleデバイスのどこからでも連続学習記録をキープできます。' },
    ],
    limitsSummary: {
      free: 'Google Play無料プラン：1日30枚、300ページPDF、60分音声、5プラットフォーム同期。',
      pro: 'Mopiq Pro：1日の復習無制限、AIクイズ＆Ask AI無制限、最大4時間の音声文字起こし、ストリークフリーズ2枠。',
    },
    faqs: [
      {
        q: 'AndroidスマホとMacやiPadの間でアカウントは同期されますか？',
        a: 'はい。Android・iPhone・iPad・Mac・mopiq.appで同じアカウントにサインインすれば、すべてのデッキと復習履歴が同期されます。',
      },
      {
        q: 'WebやAppleで購入したMopiq ProをAndroidスマホでも使えますか？',
        a: 'はい。Mopiq ProはMopiqアカウントに紐づくため、5つのプラットフォームすべてで利用できます。',
      },
    ],
    relatedPaths: ['/ios', '/ai-flashcard-maker', '/compare/mopiq-vs-anki', '/pricing'],
    llmsSummary: 'Google Play配信のネイティブAndroid版Mopiq：AIフラッシュカード、クイズ、Ask AI、5プラットフォーム同期。',
  },
};

export const ABOUT_PAGE = {
  title: 'Mopiqについて — AIフラッシュカード＆間隔反復学習アプリ',
  description:
    'Mopiq Flashcardsのミッション、プライバシー方針、iPhone・iPad・Mac・Android・Webの5プラットフォーム設計、App Store評価、サポート情報をご案内します。',
  breadcrumbName: 'Mopiqについて',
  pill: '🧠 Mopiqについて · 独立系学習アプリ',
  h1Before: '学んだことが',
  h1Highlight: 'しっかり記憶に残る',
  leadText:
    'Mopiqは、iPhone・iPad・Mac・Android・Web（mopiq.app）のすべてで使えるAIフラッシュカード＆間隔反復アプリです。米国App Storeで1,407件以上の評価・4.7★を獲得しており、最大300ページのPDF、PowerPointスライド、Word文書、講義音声（Proで最大4時間）、YouTube動画、教科書の写真、ノート、スプレッドシート、Anki（.apkg）デッキを、フラッシュカード・自動検出の画像穴埋めカード・AIクイズへと変えることができます。',
  whyHeading: '💡 Mopiqを作った理由',
  whyBody:
    '間隔反復はこれまでに発明された中でも最も効率の高い学習法のひとつです。しかし従来の学生は、高機能でもとっつきにくい古いソフトか、広告と課金壁だらけのゲーム系暗記アプリの二択を迫られてきました。Mopiqは最新のAIデッキ生成、洗練されたネイティブデザイン、本格的なアクティブリコールを1つの落ち着いたワークスペースにまとめています。',
  privacyHeading: '🔒 プライバシーとデータ所有権を最優先に',
  privacyBodyBefore:
    'アップロードされたノート、PDF、スライド、録音講義はすべてあなた自身のものです。Mopiqはあなたの専用デッキとクイズを生成するためだけに教材を使用し、データの販売や第三者への公開は一切行いません。選択したデータやアカウント全体はいつでも ',
  privacyLinkLabel: 'mopiq.app/delete-account',
  privacyBodyAfter: ' から削除できます。',
  stats: [
    { strong: '4.7★', span: 'App Store評価（米国1,407件以上）' },
    { strong: '5プラットフォーム', span: 'iPhone・iPad・Mac・Android・Web同期' },
    { strong: '9つの教材ソース', span: 'PDF・スライド・Word・音声・YouTube・OCR・ノート・CSV・Anki' },
    { strong: '14言語対応', span: 'Webアプリ多言語対応＋あらゆる言語でカード生成' },
  ],
  contactHeading: '💬 サポート・取材・フィードバック',
  contactBodyBefore: 'ご質問、機能のご要望、レビュー・取材のお問い合わせは、',
  faqLinkLabel: 'FAQ・ヘルプ一覧',
  contactBodyMid: 'や',
  pricingLinkLabel: '無料プラン・Mopiq Pro料金ページ',
  contactBodyMid2: 'をご覧いただくか、',
  helpLinkLabel: 'Mopiqヘルプセンター',
  contactBodyAfter: 'よりお気軽にお問い合わせください。',
  llmsSummary: 'Mopiqについて：ミッション、5プラットフォーム構成、プライバシー方針、App Store 4.7★評価、サポート案内。',
};

export const FAQ_PAGE = {
  title: 'Mopiq よくある質問（FAQ）— 料金・無料上限・Anki移行・AI・対応端末',
  description:
    'Mopiq Flashcardsのよくある質問を網羅：無料プランの上限、Mopiq Pro、Anki .apkgインポート、PDF・音声の上限、間隔反復、プライバシー、対応デバイス。',
  breadcrumbName: 'FAQ・ヘルプ',
  pill: '❓ Mopiq FAQ · 2026年最新版',
  h1Before: 'Mopiqの疑問に',
  h1Highlight: '率直にお答えします。',
  summaryText:
    'MopiqはiPhone・iPad・Mac・Android・Webで無料スタート可能（1日30枚の間隔反復復習、最大300ページのPDF、最大60分の講義音声文字起こし、Anki .apkgインポート、ストリークフリーズ1枠）。Mopiq Proでは1日の復習無制限、AIクイズ＆Ask AI解説無制限、AI最適化スケジュール、最大4時間の音声文字起こし、重複カード整理、ストリークフリーズ2枠が解放されます。',
  productHeading: '📚 機能・AI・学習方法に関する質問',
  billingHeading: '💎 料金・Mopiq Proに関する質問',
  helpHeading: '💬 まだお困りですか？',
  helpBefore: '詳しくは',
  helpCenterLabel: 'ヘルプセンター',
  helpMid: 'や',
  refundLabel: '返金ポリシー',
  helpAfter: 'をご確認いただくか、そのままWeb版でデッキを開いて学習を始められます。',
  openWebCta: 'Mopiq Webを開く',
  homeFaqs: [
    {
      q: 'Mopiqとは何ですか？どのように学習に役立ちますか？',
      a: 'Mopiqは、講義スライド、PDF、ノート、教科書の写真、録音した講義、YouTube動画など、今使っている教材をそのまま実際に身につくフラッシュカードとクイズへ変換するアプリです。つまずいたカードはAsk AIがわかりやすく解説します。\n\nさらに、覚えた知識が抜けないように管理します。カードを復習するたびに覚えやすさを評価すると、難しいカードは早めに、簡単なカードは間隔を空けて忘れる直前に再出題されるため、本当に必要な学習に時間を使えます。',
    },
    {
      q: 'ChatGPTやGeminiなどの汎用AIと何が違うのですか？',
      a: '汎用LLMは質問に答えるツールですが、Mopiqは学習サイクル全体を支える専用アプリです。間隔反復フラッシュカード、クイズ・模擬試験、画像穴埋め、学習タイマー、AI解説がすべて自分の教材ベースでひとつに統合されています。\n\nChatGPTに要約を頼んでも「読むだけの文章」が増えるだけですが、同じ章をMopiqにアップロードすれば、すぐ復習できる教材と最適な復習スケジュールが手に入ります。',
    },
    {
      q: 'Mopiqのアクティブリコールと間隔反復はどのように機能しますか？',
      a: 'アクティブリコールとは、読み返すのではなく自分の記憶から答えを引き出してテストする学習法です。各カードではまず問題が表示され、頭の中で答えてからめくり、「もう一度」「難しい」「良い」「簡単」の4段階で評価します。思い出そうとする行為そのものが記憶を強固にし、弱点を即座に可視化します。\n\n間隔反復は、それぞれのカードを次にいつ出すかを決める仕組みです。新しいカードは数分後、翌日、数日後、数週間後へと、思い出しやすさに応じて間隔が自動で広がります。忘れたカードは短いステップに戻るため、記憶から抜ける前に確実に拾い直せます。Ankiでも実証されている学習法です。\n\nMopiqはそのスケジュール管理を全自動で行います。デッキを開くだけで今日復習すべきカードが揃うため、手動で計画を組む必要はありません。',
    },
    {
      q: 'すべて自分の教材だけから作成されますか？',
      a: 'はい、それがMopiqの核心です。自分のノート、教科書、スライド、録音講義をアップロードすれば、ネット上の無関係な情報ではなく、まさにあなたの試験に出る内容だけからカードとクイズを作成します。\n\nPDF（最大300ページ）、スライド、Word文書、ノートや教科書の写真、講義音声、YouTube動画、貼り付けテキスト、スプレッドシートに対応。既存のAnkiデッキのインポートや、教材が手元にない時はトピック名から始めることもできます。',
    },
    {
      q: 'Ankiのデッキをインポートできますか？',
      a: 'はい。Ankiから最大500 MBまでの.apkgファイルとしてデッキを書き出し、アプリまたはWeb版のMopiqにインポートできます。画像、穴埋めカード、画像穴埋めカードも含めて移行されるため、手持ちのデッキをそのまま学習し続けられます。',
    },
    {
      q: 'あらゆる科目や言語で使えますか？',
      a: 'はい、両方に対応しています。医学、看護、法律、理科・STEM、プログラミング、語学、歴史など、ノート・スライド・教科書があるあらゆる分野で使われています。解剖図・図表・地図には画像穴埋め機能も最適です。\n\n言語も問いません。勉強している言語の教材をアップロードすれば、その同じ言語でカードが生成されます。MopiqのWebサイト自体も14言語に対応しています。',
    },
    {
      q: '無料で使えますか？料金プランと上限を教えてください。',
      a: 'はい、クレジットカード登録なしでずっと無料で使えます。無料アカウントには、デッキ作成、iPhone・iPad・Mac・Android・Webの5プラットフォーム同期、1日30枚までの間隔反復学習、毎日のAIクイズ枠、最大300ページのPDFアップロード、最大60分の講義音声文字起こし、ストリークフリーズ1枠が含まれます。\n\n1日の上限を気にせず学びたい場合は、Mopiq Proで毎日の復習無制限、AIクイズ無制限、AI最適化スケジュール、Apple版の既製デッキ、最大4時間の講義音声文字起こし、ストリークフリーズ2枠が解放されます。ProはApp Store、Google Play、または mopiq.app/pricing にて現地通貨の月額・お得な年額プランで提供しています。\n\nサブスクリプションは解約するまで自動更新されます。更新日前にApp Store、Google Play、またはPaddleの領収書リンクからいつでも解約でき、支払い済み期間の終了までPro機能を利用できます。',
    },
    {
      q: 'Mopiqはなぜ手頃な価格なのですか？',
      a: '予算にかかわらず、すべての学生が優れた学習ツールを使えるようにしたいからです。そのため、継続して使える無料プランを用意し、Mopiq Proも学生の手が届きやすい価格設定とさらにお得な年額プランにしています。',
    },
    {
      q: '学習の進捗を記録したり、友達と一緒に勉強したりできますか？',
      a: 'はい。Mopiqは連続学習記録（自動ストリークフリーズ付き）、復習履歴、各デッキの進捗を自動で記録します。クラスメイトと勉強したい時はリンクでデッキを共有でき、同じカードを使いながら各自の学習進捗は非公開のまま保てます。',
    },
    {
      q: 'どのデバイスで動作しますか？',
      a: 'iPhone、iPad、Mac、Android、そしてWebブラウザの5プラットフォームに対応しています。どこでも同じアカウントでサインインすれば、デッキ・カード・学習進捗が自動で同期されます。',
    },
    {
      q: '自分のデータのプライバシーと安全性は守られますか？',
      a: 'アップロードされた資料や学習教材はあなた自身の所有物です。安全に保管され、あなた専用の学習教材を作成するためだけに使用され、販売されることは決してありません。アカウントと全データはいつでも削除可能です。詳細はプライバシーポリシーページをご覧ください。',
    },
  ],
  pricingFaqs: [
    {
      q: '課金はいつ行われますか？',
      a: '初回のお支払いはチェックアウト時に発生します。解約するまで月額プランは毎月、年額プランは毎年自動更新されます。なお、Web版サブスクリプションに無料トライアルは含まれません。',
    },
    {
      q: '後からプラン変更や解約はできますか？',
      a: 'はい。月額・年額プランはPaddleの領収書メール内にあるリンクからいつでも解約できます。解約後も、すでにお支払い済みの期間が終了するまでMopiq Proを引き続き利用できます。',
    },
    {
      q: 'すでにiPhoneアプリでサブスクリプションを契約しています。',
      a: 'まず同じMopiqアカウントでログインしてください。Mopiq Proがすでに有効になっているため、Webで再度購入する必要はありません。',
    },
    {
      q: '決済は安全ですか？',
      a: '決済処理は提携パートナーのPaddleが安全に行います。Mopiqがお客様のカード情報を閲覧・保存することは一切ありません。',
    },
  ],
  llmsSummary: '無料プランの上限、Mopiq Pro、.apkgインポート、AIソース、対応端末、プライバシーを網羅したMopiqの公式FAQハブ。',
};

export const FOOTER_LABELS = {
  '/compare/mopiq-vs-anki': 'Mopiq vs Anki',
  '/compare/mopiq-vs-quizlet': 'Mopiq vs Quizlet',
  '/compare/mopiq-vs-gizmo': 'Mopiq vs Gizmo',
  '/compare/mopiq-vs-knowt': 'Mopiq vs Knowt',
  '/compare/mopiq-vs-remnote': 'Mopiq vs RemNote',
  '/compare/mopiq-vs-noji': 'Mopiq vs Noji',
  '/compare/mopiq-vs-brainscape': 'Mopiq vs Brainscape',
  '/best-anki-alternatives': 'おすすめのAnki代替アプリ',
  '/best-flashcard-apps': 'おすすめフラッシュカードアプリ',
  '/quizlet-alternatives': 'おすすめQuizlet代替アプリ',
  '/ai-flashcard-maker': 'AIフラッシュカード作成',
  '/pdf-to-flashcards': 'PDFからフラッシュカード',
  '/powerpoint-to-flashcards': 'スライドからフラッシュカード',
  '/youtube-to-flashcards': 'YouTubeからフラッシュカード',
  '/audio-to-flashcards': '音声からフラッシュカード',
  '/notes-to-flashcards': 'ノート・写真からカード作成',
  '/ai-quiz-generator': 'AIクイズ作成',
  '/image-occlusion': '画像穴埋め（Image Occlusion）',
  '/spaced-repetition': '間隔反復（SRS）',
  '/anki-import': 'Anki（.apkg）インポート',
  '/use-cases/medical-school': '医学部・USMLE対策',
  '/use-cases/nursing': '看護学校・NCLEX対策',
  '/use-cases/anatomy': '解剖学・図表暗記',
  '/use-cases/language-learning': '語学学習',
  '/use-cases/law': '法科大学院・司法試験対策',
  '/ios': 'iPhone・iPad・Mac版',
  '/android': 'Androidアプリ',
  '/pricing': '料金プラン（無料・Pro）',
  '/about': 'Mopiqについて',
  '/faq': 'FAQ・ヘルプ',
  '/privacy': 'プライバシーポリシー',
  '/terms': '利用規約',
  '/refund': '返金ポリシー',
};
