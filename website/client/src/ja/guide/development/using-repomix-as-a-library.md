---
title: ライブラリとしての使用
description: RepomixをNode.jsライブラリとして使い、ローカルディレクトリやリモートリポジトリのパック、コアAPIの利用、AI対応コードベース出力のアプリ統合を行います。
---

# ライブラリとしての使用

RepomixはCLIツールとしてだけでなく、Node.jsアプリケーションに直接組み込んで機能を利用することもできます。

## インストール

プロジェクトの依存関係としてRepomixをインストールします：

```bash
npm install repomix
```

## 基本的な使い方

`runCli`には、パックするディレクトリの配列、作業ディレクトリ、オプションを順に渡します。

```typescript
import { runCli, type CliOptions } from 'repomix';

// カスタムオプションで現在のディレクトリを処理
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

`version: true`などを指定すると`runCli`は値を返さないため、この例では`?.`を使っています。

`result.packResult`には、処理されたファイルに関する以下の情報が含まれています：
- `totalFiles`: 処理されたファイル数
- `totalCharacters`: 総文字数
- `totalTokens`: 総トークン数（LLMのコンテキスト制限に役立ちます）
- `fileCharCounts`: ファイルごとの文字数
- `fileTokenCounts`: ファイルごとのトークン数

ローカルのディレクトリを処理するとき、`runCli`はCLIと同じように設定ファイルも読み込みます。デフォルトでは作業ディレクトリの設定ファイルを使い、なければグローバルの設定ファイルを使います。渡したオプションとの関係は、[設定](/ja/guide/configuration)を参照してください。

## リモートリポジトリの処理

リモートリポジトリをダウンロードしてパックするには、`remote`にURLを指定します。

```typescript
import { runCli, type CliOptions } from 'repomix';

// GitHubリポジトリをダウンロードして処理する
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> セキュリティ上の理由から、リモートリポジトリ内の設定ファイルはデフォルトでは読み込まれません。リモートリポジトリの設定を信頼する場合は、オプションに `remoteTrustConfig: true` を追加するか、環境変数 `REPOMIX_REMOTE_TRUST_CONFIG=true` を設定してください。

## コアコンポーネントの使用

より詳細な制御が必要な場合は、Repomixの低レベルAPIを直接使用できます：

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // ファイルを検索して収集
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // トークンをカウント
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // 分析結果を返す
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## バンドル

RolldownやesbuildなどのツールでRepomixをバンドルする場合、一部の依存関係はexternalにする必要があり、WASMファイルのコピーも必要です：

**external必須の依存関係（バンドル不可）：**
- `tinypool` - ファイルパスを使用してワーカースレッドを起動

**コピーが必要なWASMファイル：**
- `web-tree-sitter.wasm` → バンドルされたJSと同じディレクトリ（コード圧縮機能に必要）
- Tree-sitter言語ファイル → `REPOMIX_WASM_DIR`環境変数で指定したディレクトリ

実際の例は[website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs)を参照してください。

## 実世界の例

Repomixウェブサイト（[repomix.com](https://repomix.com)）では、ライブラリとしてRepomixを使用してリモートリポジトリを処理しています。実装は[website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts)で確認できます。 
