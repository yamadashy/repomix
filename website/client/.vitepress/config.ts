import type { DefaultTheme, UserConfig, UserConfigFn } from 'vitepress';
import { configDe } from './config/configDe';

// Cloudflare production deploys must inject a real Turnstile site key.
// VitePress's SSR catches in-component throws and exits 0, so a missing env
// var would silently ship the always-passes test sitekey. Throwing at config
// load fails the build immediately so the deploy is surfaced as broken.
//
// Scope: only the production-branch Cloudflare Pages or Workers Builds deploy.
// Preview deploys (PRs, branch builds), local `docs:build`, and CI builds run
// without the env var by design — those use the test sitekey. The runtime throw
// inside useTurnstile() is the second line of defence: any actual production
// page load with the test key fallback fails the form mount loudly.
//
// Cloudflare injects the branch name through provider-specific variables.
const isCfPagesProductionDeploy = process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'main';
const isWorkersProductionDeploy = process.env.WORKERS_CI === '1' && process.env.WORKERS_CI_BRANCH === 'main';
if ((isCfPagesProductionDeploy || isWorkersProductionDeploy) && !process.env.VITE_TURNSTILE_SITE_KEY) {
  throw new Error(
    'VITE_TURNSTILE_SITE_KEY must be set for the Cloudflare production deploy. Configure it in the production build environment and retry.',
  );
}

import { configEnUs } from './config/configEnUs';
import { configEs } from './config/configEs';
import { configFr } from './config/configFr';
import { configHi } from './config/configHi';
import { configId } from './config/configId';
import { configIt } from './config/configIt';
import { configJa, configJaSearch } from './config/configJa';
import { configKo } from './config/configKo';
import { configPtBr } from './config/configPtBr';
import { configRu } from './config/configRu';
import { configShard } from './config/configShard';
import { configTr } from './config/configTr';
import { configVi } from './config/configVi';
import { configZhCn, configZhCnSearch } from './config/configZhCn';
import { configZhTw, configZhTwSearch } from './config/configZhTw';
import { prepareLastUpdated } from './config/lastUpdated';

// VitePress replaces the entire search config for a locale. Inherit the shared
// options and omit the query override so MiniSearch uses the index tokenizer.
const sharedSearch = configShard.themeConfig?.search;
const sharedOptions = sharedSearch?.provider === 'local' ? sharedSearch.options : undefined;
const { tokenize: _defaultTokenizer, ...queryOptions } = sharedOptions?.miniSearch?.searchOptions ?? {};

const withCjkSearch = (
  config: UserConfig<DefaultTheme.Config>,
  locales: DefaultTheme.LocalSearchOptions['locales'],
): UserConfig<DefaultTheme.Config> => ({
  ...config,
  themeConfig: {
    ...config.themeConfig,
    search: {
      provider: 'local',
      options: {
        ...sharedOptions,
        locales,
        miniSearch: {
          ...sharedOptions?.miniSearch,
          // Require every pair to avoid matching 私有仓库 on 仓库 alone.
          searchOptions: { ...queryOptions, combineWith: 'AND' },
        },
      },
    },
  },
});

const config: UserConfigFn<DefaultTheme.Config> = ({ command }) => ({
  ...configShard,
  lastUpdated: prepareLastUpdated(command),
  locales: {
    root: { label: 'English', ...configEnUs },
    'zh-cn': { label: '简体中文', ...withCjkSearch(configZhCn, configZhCnSearch) },
    'zh-tw': { label: '繁體中文', ...withCjkSearch(configZhTw, configZhTwSearch) },
    ja: { label: '日本語', ...withCjkSearch(configJa, configJaSearch) },
    es: { label: 'Español', ...configEs },
    'pt-br': { label: 'Português', ...configPtBr },
    ko: { label: '한국어', ...configKo },
    de: { label: 'Deutsch', ...configDe },
    fr: { label: 'Français', ...configFr },
    it: { label: 'Italiano', ...configIt },
    hi: { label: 'हिन्दी', ...configHi },
    id: { label: 'Indonesia', ...configId },
    vi: { label: 'Tiếng Việt', ...configVi },
    ru: { label: 'Русский', ...configRu },
    tr: { label: 'Türkçe', ...configTr },
  },
});

export default config;
