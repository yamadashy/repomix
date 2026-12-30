export const siteUrl = 'https://repomix.com';

// Order matters here: `en/...` is rewritten to the site root, so English
// content emits canonical URLs without a locale prefix. Every other locale
// keeps its folder as the URL prefix. Each entry carries its BCP-47 form
// (used in `hreflang` and Schema.org `inLanguage`) and OpenGraph form
// (underscore-separated, e.g. `en_US`). Keeping all three together prevents
// drift when a new locale is added.
export const localeConfig = {
  en: { bcp47: 'en', og: 'en_US' },
  'zh-cn': { bcp47: 'zh-CN', og: 'zh_CN' },
  'zh-tw': { bcp47: 'zh-TW', og: 'zh_TW' },
  ja: { bcp47: 'ja', og: 'ja_JP' },
  es: { bcp47: 'es', og: 'es_ES' },
  'pt-br': { bcp47: 'pt-BR', og: 'pt_BR' },
  ko: { bcp47: 'ko', og: 'ko_KR' },
  de: { bcp47: 'de', og: 'de_DE' },
  fr: { bcp47: 'fr', og: 'fr_FR' },
  it: { bcp47: 'it', og: 'it_IT' },
  hi: { bcp47: 'hi', og: 'hi_IN' },
  id: { bcp47: 'id', og: 'id_ID' },
  vi: { bcp47: 'vi', og: 'vi_VN' },
  ru: { bcp47: 'ru', og: 'ru_RU' },
  tr: { bcp47: 'tr', og: 'tr_TR' },
} as const;

export type Locale = keyof typeof localeConfig;

export const supportedLocales = Object.keys(localeConfig) as Locale[];

// Keep the slash before index.md to match VitePress's sitemap and Workers' folder URLs.
const stripPageSuffix = (rest: string) =>
  rest
    .replace(/\.md$/, '')
    .replace(/(^|\/)index$/, '$1')
    .replace(/^\/+/, '');

// Resolve the source page (e.g. `ja/guide/installation.md`) into its locale
// and the locale-relative remainder (`guide/installation`). English lives at
// `en/...` on disk but is served from the site root thanks to the `rewrites`
// rule, so the canonical URL omits the locale prefix.
export const resolvePageLocale = (page: string): { locale: Locale; rest: string } => {
  for (const locale of supportedLocales) {
    if (page === `${locale}.md` || page === `${locale}/index.md` || page.startsWith(`${locale}/`)) {
      const remainder = page === `${locale}.md` || page === `${locale}/index.md` ? '' : page.slice(locale.length + 1);
      return { locale, rest: stripPageSuffix(remainder) };
    }
  }
  return { locale: 'en', rest: stripPageSuffix(page) };
};

export const buildLocaleUrl = (locale: Locale, rest: string): string => {
  const prefix = locale === 'en' ? '' : `/${locale}`;
  return `${siteUrl}${prefix}/${rest}`;
};
