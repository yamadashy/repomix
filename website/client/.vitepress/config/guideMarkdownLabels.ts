import type { Locale } from './pageUrl.js';

type GuideMarkdownLabels = {
  copy: { idle: string; copying: string; copied: string; error: string };
  tooltip: string;
  copyDescription: string;
  view: string;
  viewDescription: string;
  actions: string;
};

export const guideMarkdownLabels: Record<Locale, GuideMarkdownLabels> = {
  en: {
    copy: { idle: 'Copy page', copying: 'Copying…', copied: 'Copied!', error: 'Copy failed' },
    tooltip: 'Copy page as Markdown',
    copyDescription: 'Copy page as Markdown for LLMs',
    view: 'View as Markdown',
    viewDescription: 'View this page as plain text',
    actions: 'Page actions',
  },
  'zh-cn': {
    copy: { idle: '复制页面', copying: '正在复制…', copied: '已复制！', error: '复制失败' },
    tooltip: '以 Markdown 格式复制页面',
    copyDescription: '以 Markdown 格式复制页面，供 LLM 使用',
    view: '查看 Markdown',
    viewDescription: '以纯文本形式查看此页面',
    actions: '页面操作',
  },
  'zh-tw': {
    copy: { idle: '複製頁面', copying: '正在複製…', copied: '已複製！', error: '複製失敗' },
    tooltip: '以 Markdown 格式複製頁面',
    copyDescription: '以 Markdown 格式複製頁面，供 LLM 使用',
    view: '檢視 Markdown',
    viewDescription: '以純文字檢視此頁面',
    actions: '頁面操作',
  },
  ja: {
    copy: { idle: 'ページをコピー', copying: 'コピー中…', copied: 'コピーしました', error: 'コピーに失敗' },
    tooltip: 'ページをMarkdown形式でコピー',
    copyDescription: 'LLMに渡せるようにページをMarkdown形式でコピー',
    view: 'Markdownで表示',
    viewDescription: 'このページをプレーンテキストで表示',
    actions: 'ページの操作',
  },
  es: {
    copy: { idle: 'Copiar página', copying: 'Copiando…', copied: '¡Copiado!', error: 'Error al copiar' },
    tooltip: 'Copiar la página en Markdown',
    copyDescription: 'Copiar la página en Markdown para los LLM',
    view: 'Ver en Markdown',
    viewDescription: 'Ver esta página como texto sin formato',
    actions: 'Acciones de la página',
  },
  'pt-br': {
    copy: { idle: 'Copiar página', copying: 'Copiando…', copied: 'Copiado!', error: 'Falha ao copiar' },
    tooltip: 'Copiar a página em Markdown',
    copyDescription: 'Copiar a página em Markdown para LLMs',
    view: 'Ver em Markdown',
    viewDescription: 'Ver esta página como texto simples',
    actions: 'Ações da página',
  },
  ko: {
    copy: { idle: '페이지 복사', copying: '복사 중…', copied: '복사 완료!', error: '복사 실패' },
    tooltip: '페이지를 Markdown 형식으로 복사',
    copyDescription: 'LLM에 전달할 수 있도록 페이지를 Markdown 형식으로 복사',
    view: 'Markdown으로 보기',
    viewDescription: '이 페이지를 일반 텍스트로 보기',
    actions: '페이지 작업',
  },
  de: {
    copy: { idle: 'Seite kopieren', copying: 'Wird kopiert…', copied: 'Kopiert!', error: 'Kopierfehler' },
    tooltip: 'Seite als Markdown kopieren',
    copyDescription: 'Seite als Markdown für LLMs kopieren',
    view: 'Als Markdown anzeigen',
    viewDescription: 'Diese Seite als Klartext anzeigen',
    actions: 'Seitenaktionen',
  },
  fr: {
    copy: { idle: 'Copier la page', copying: 'Copie en cours…', copied: 'Copié !', error: 'Échec de la copie' },
    tooltip: 'Copier la page au format Markdown',
    copyDescription: 'Copier la page au format Markdown pour les LLM',
    view: 'Afficher en Markdown',
    viewDescription: 'Afficher cette page en texte brut',
    actions: 'Actions de la page',
  },
  it: {
    copy: { idle: 'Copia pagina', copying: 'Copia in corso…', copied: 'Copiato!', error: 'Copia non riuscita' },
    tooltip: 'Copia la pagina in formato Markdown',
    copyDescription: 'Copia la pagina in formato Markdown per gli LLM',
    view: 'Visualizza in Markdown',
    viewDescription: 'Visualizza questa pagina come testo semplice',
    actions: 'Azioni della pagina',
  },
  hi: {
    copy: { idle: 'पेज कॉपी करें', copying: 'कॉपी हो रहा है…', copied: 'कॉपी हो गया!', error: 'कॉपी नहीं हो सका' },
    tooltip: 'पेज को Markdown में कॉपी करें',
    copyDescription: 'LLM के लिए पेज को Markdown में कॉपी करें',
    view: 'Markdown में देखें',
    viewDescription: 'इस पेज को प्लेन टेक्स्ट में देखें',
    actions: 'पेज के विकल्प',
  },
  id: {
    copy: { idle: 'Salin halaman', copying: 'Menyalin…', copied: 'Tersalin!', error: 'Gagal menyalin' },
    tooltip: 'Salin halaman dalam format Markdown',
    copyDescription: 'Salin halaman dalam format Markdown untuk LLM',
    view: 'Lihat sebagai Markdown',
    viewDescription: 'Lihat halaman ini sebagai teks biasa',
    actions: 'Tindakan halaman',
  },
  vi: {
    copy: { idle: 'Sao chép trang', copying: 'Đang sao chép…', copied: 'Đã sao chép!', error: 'Không thể sao chép' },
    tooltip: 'Sao chép trang dưới dạng Markdown',
    copyDescription: 'Sao chép trang dưới dạng Markdown cho LLM',
    view: 'Xem dưới dạng Markdown',
    viewDescription: 'Xem trang này dưới dạng văn bản thuần túy',
    actions: 'Thao tác trên trang',
  },
  ru: {
    copy: {
      idle: 'Копировать страницу',
      copying: 'Копирование…',
      copied: 'Скопировано!',
      error: 'Не удалось скопировать',
    },
    tooltip: 'Копировать страницу в формате Markdown',
    copyDescription: 'Копировать страницу в формате Markdown для LLM',
    view: 'Открыть в формате Markdown',
    viewDescription: 'Показать эту страницу как простой текст',
    actions: 'Действия со страницей',
  },
  tr: {
    copy: { idle: 'Sayfayı kopyala', copying: 'Kopyalanıyor…', copied: 'Kopyalandı!', error: 'Kopyalama başarısız' },
    tooltip: 'Sayfayı Markdown olarak kopyala',
    copyDescription: 'Sayfayı LLM’ler için Markdown olarak kopyala',
    view: 'Markdown olarak görüntüle',
    viewDescription: 'Bu sayfayı düz metin olarak görüntüle',
    actions: 'Sayfa işlemleri',
  },
};
