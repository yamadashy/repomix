import { type DefaultTheme, defineConfig } from 'vitepress';
import { createEditLink } from './editLink';

export const configJa = defineConfig({
  lang: 'ja',
  description: 'コードベースをAIフレンドリーな形式にパッケージング',
  themeConfig: {
    editLink: createEditLink('このページを編集'),
    nav: [
      // guide
      { text: '使い方', link: '/ja/guide/', activeMatch: '^/ja/guide/' },
      { text: 'Chrome拡張', link: 'https://chromewebstore.google.com/detail/repomix/fimfamikepjgchehkohedilpdigcpkoa' },
      { text: 'Discordに参加', link: 'https://discord.gg/wNYzTwZFku' },
    ],
    sidebar: {
      '/ja/guide/': [
        {
          text: 'はじめに',
          items: [
            { text: 'はじめに', link: '/ja/guide/' },
            { text: 'インストール', link: '/ja/guide/installation' },
            { text: '基本的な使い方', link: '/ja/guide/usage' },
            { text: 'Repomixの仕組み', link: '/ja/guide/how-it-works' },
            { text: 'プロンプト例', link: '/ja/guide/prompt-examples' },
            { text: 'ユースケース', link: '/ja/guide/use-cases' },
            { text: 'FAQとトラブルシューティング', link: '/ja/guide/faq' },
          ],
        },
        {
          text: '使い方',
          items: [
            { text: '出力フォーマット', link: '/ja/guide/output' },
            { text: 'コマンドラインオプション', link: '/ja/guide/command-line-options' },
            { text: 'ウォッチモード', link: '/ja/guide/watch-mode' },
            { text: '設定', link: '/ja/guide/configuration' },
            { text: 'カスタム指示', link: '/ja/guide/custom-instructions' },
            { text: 'GitHubリポジトリの処理', link: '/ja/guide/remote-repository-processing' },
            { text: 'モノレポと大きなリポジトリ', link: '/ja/guide/monorepos' },
            { text: 'コメントの削除', link: '/ja/guide/comment-removal' },
            { text: 'コード圧縮', link: '/ja/guide/code-compress' },
            { text: 'セキュリティ', link: '/ja/guide/security' },
          ],
        },
        {
          text: '高度な使い方',
          items: [
            { text: 'コーディングエージェントで使う', link: '/ja/guide/coding-agents' },
            { text: 'MCPサーバー', link: '/ja/guide/mcp-server' },
            { text: 'Claude Codeプラグイン', link: '/ja/guide/claude-code-plugins' },
            { text: 'Agent Skills生成', link: '/ja/guide/agent-skills-generation' },
            { text: 'Repomix Explorer Skill', link: '/ja/guide/repomix-explorer-skill' },
            { text: 'GitHub Actions', link: '/ja/guide/github-actions' },
            { text: 'スクリプトとCIでの利用', link: '/ja/guide/scripting-and-ci' },
            { text: 'ライブラリとしての使用', link: '/ja/guide/development/using-repomix-as-a-library' },
            { text: 'AI支援開発のヒント', link: '/ja/guide/tips/best-practices' },
          ],
        },
        {
          text: 'コミュニティ',
          items: [
            { text: 'コミュニティプロジェクト', link: '/ja/guide/community-projects' },
            { text: 'Repomixに貢献する', link: '/ja/guide/development/' },
            { text: 'スポンサー', link: '/ja/guide/sponsors' },
            { text: 'プライバシーポリシー', link: '/ja/guide/privacy' },
          ],
        },
      ],
    },
  },
});

export const configJaSearch: DefaultTheme.LocalSearchOptions['locales'] = {
  ja: {
    translations: {
      button: {
        buttonText: '検索',
        buttonAriaLabel: '検索',
      },
      modal: {
        noResultsText: '検索結果がありません',
        resetButtonTitle: '検索をリセット',
        backButtonTitle: '前に戻る',
        displayDetails: '詳細を表示',
        footer: {
          selectText: '選択',
          navigateText: '移動',
          closeText: '閉じる',
        },
      },
    },
  },
};
