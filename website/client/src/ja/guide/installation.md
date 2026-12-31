---
title: インストール
description: npx、npm、Yarn、Bun、Homebrew、Docker、VS Code拡張機能、ブラウザ拡張機能でRepomixをインストールし、CLI設定を確認します。
---

# インストール

## npx を使用する方法 (インストール不要)

```bash
npx repomix@latest
```

## グローバルインストール

::: code-group
```bash [npm]
npm install -g repomix
```
```bash [yarn]
yarn global add repomix
```
```bash [pnpm]
pnpm add -g repomix
```
```bash [bun]
bun add -g repomix
```
```bash [Homebrew]
brew install repomix
```
:::

## Dockerを使用する方法

以下のコマンドで Docker イメージをプルして実行できます。

```bash
# カレントディレクトリを処理
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix

# 特定のディレクトリを処理
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix path/to/directory

# リモートリポジトリを処理
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix --remote yamadashy/repomix
```

## VSCode 拡張機能

VSCodeでRepomixを直接実行できるコミュニティメンテナンスの[Repomix Runner](https://marketplace.visualstudio.com/items?itemName=DorianMassoulier.repomix-runner)拡張機能があります。

機能:
- クリック数回でフォルダをパック
- ファイルまたはコンテンツモードでのコピーが可能
- 出力ファイルの自動クリーンアップ
- repomix.config.jsonと連携

[VSCode マーケットプレイス](https://marketplace.visualstudio.com/items?itemName=DorianMassoulier.repomix-runner)からインストールできます。

デスクトップアプリなど、コミュニティが作ったほかのツールは[コミュニティプロジェクト](/ja/guide/community-projects)で紹介しています。

## ブラウザ拡張機能

GitHubリポジトリから直接Repomixにアクセスできます！Chrome拡張機能がGitHubリポジトリページに便利な「Repomix」ボタンを追加します。

![Repomix Browser Extension](/images/docs/browser-extension.png)

### インストール
- Chrome拡張: [Repomix - Chrome Web Store](https://chromewebstore.google.com/detail/repomix/fimfamikepjgchehkohedilpdigcpkoa)
- Firefox アドオン: [Repomix - Firefox Add-ons](https://addons.mozilla.org/firefox/addon/repomix/)

### 機能
- GitHubリポジトリからワンクリックでRepomixにアクセス
- さらなる機能を開発中です！

## システム要件

- Node.js: 22.18.0 以上
- Git: [一部のリモートリポジトリ](/ja/guide/remote-repository-processing#必要条件)を処理する場合と、差分やログを含める場合、変更回数で並べ替える場合にのみ必要

## インストールの確認

インストール後、以下のコマンドで Repomix が正常に動作することを確認できます。

```bash
repomix --version
repomix --help
```

## 関連リソース

- [基本的な使い方](/ja/guide/usage) - Repomixの使い方を学ぶ
- [設定](/ja/guide/configuration) - Repomixをカスタマイズ
- [コマンドラインオプション](/ja/guide/command-line-options) - CLIリファレンス
