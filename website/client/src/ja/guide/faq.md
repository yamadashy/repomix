---
title: FAQとトラブルシューティング
description: Repomixのプライベートリポジトリ、GitHub上のリモートリポジトリ、C#やPython対応、MCP対応エージェント、出力形式、トークン削減、安全性、AIワークフローに関するよくある質問。
---

# FAQとトラブルシューティング

このページでは、Repomixの使い分け、出力サイズの削減、AIアシスタントに渡すコードベースコンテキストの準備について、よくある質問に答えます。

## よくある質問

### Repomixは何に使いますか？

RepomixはリポジトリをAIが読みやすい1つのファイルにまとめます。ファイルを手作業でコピーせずに、コードベースの全体像をAIアシスタントに伝えられます。コードレビュー、バグ調査、リファクタリングの計画、オンボーディング、ドキュメント作成、セキュリティ分析、アーキテクチャのレビューに役立ちます。

### Claude CodeやGrok Build（旧Cursor）、GitHubコネクタがあっても、Repomixは必要ですか？

不要なことも多いです。Claude CodeやGrok Build（旧Cursor）などのコーディングエージェントは、作業しながらプロジェクト内のファイルを検索して読みます。普段の編集やデバッグのために、先にパックしておく必要はありません。コードがGitHubにあり、使っているAIチャットから接続できるなら、コネクタで足りることもあります。

Repomixが役立つのは、次のような場合です。

- **AIがコードを読みに行けない**：コネクタのないチャットやローカルモデルを使う場合や、コードがGitHubにない場合です。
- **モデルに読ませる範囲を自分で決めたい**：同じ内容を複数のモデルや人に渡したいときにも向いています。
- **コードベース全体について聞きたい**：アーキテクチャの質問などです。パックしたファイルがコンテキストウィンドウに収まることが条件です。

パックしたファイルの内容は、作成した時点のものです。コードを変更したら、パックし直してください。

併用もできます。[MCPサーバー](/ja/guide/mcp-server)や[Claude Codeプラグイン](/ja/guide/claude-code-plugins)を使うと、エージェントが自分でRepomixを実行できます。たとえば、クローンしていないGitHubリポジトリを読ませることができます。

### gitingestとの違いは何ですか？

どちらも、リポジトリやローカルのフォルダを、LLMに渡せるテキストにまとめるツールです。違うのは、使い方と、ほかにできることです。公開GitHubリポジトリをざっと見るだけなら、どちらでも足ります。

[Gitingest](https://github.com/coderamp-labs/gitingest)が向いているのは、次のような場合です。

- GitHubのURLの `hub` を `ingest` に変えるだけで開きたい
- GitHubのフォルダのURLを指定して、そのフォルダだけをまとめたい（RepomixはURL内のフォルダを無視するので、`--include` が必要です）
- GitHubのトークンを使って、ブラウザでプライベートリポジトリを読み込みたい（repomix.comでURLを指定できるのは公開リポジトリだけです）
- PythonやJupyter Notebookから呼び出したい

Repomixが向いているのは、次のような場合です。

- [`--compress`](/ja/guide/code-compress) でコードを構造だけに減らしたい、または出力を複数のファイルに分けたい
- コマンドの実行時に、[機密情報](/ja/guide/security)が含まれていないかチェックしたい
- XML、Markdown、JSON、プレーンテキストから形式を選びたい
- [MCPサーバー](/ja/guide/mcp-server)を通じて、AIエージェントにコードのパックや検索をさせたい

### プライベートリポジトリでも使えますか？

はい。ローカルでアクセスできるチェックアウト内でRepomixを実行します。

```bash
repomix
```

RepomixはローカルのファイルシステムとGitの設定を使います。外部のAIサービスに渡す前に、生成されたファイルを必ず確認してください。

### クローンせずに公開GitHubリポジトリを処理できますか？

はい。`--remote` に短縮形式の `owner/repo` または完全なURLを指定します。

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

GitHubのURLでは、ブランチ、タグ、コミットを指定できます。URLにサブフォルダのパスが含まれている場合、CLIは警告を出してそのパスを無視し、リポジトリ全体をパックします。フォルダを選ぶには `--include "path/**"` を使ってください。

### どの出力形式を選べばよいですか？

迷ったらデフォルトのXMLを使ってください。

```bash
repomix
```

XMLは、Claudeなど、タグで構造化した情報を読み取るのが得意なモデルに向いています。人がファイルを読んだり編集したりする場合はMarkdown、別のプログラムで処理する場合はJSON、最もシンプルな形式が必要な場合はプレーンテキストを選んでください。

### 出力形式を変えるには？

`--style` オプションを使います。

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

各形式の違いは[出力フォーマット](/ja/guide/output)を参照してください。

### AIアシスタントへの指示を出力に追加できますか？

はい。`repomix.config.json` の `output.instructionFilePath` で指示を書いたファイルを指定するか、ヘッダーテキストを設定すると、プロジェクト固有の指示が出力に入ります。コーディング規約、アーキテクチャの説明、レビューの目的、回答の条件などを伝えるのに便利です。

例は[カスタム指示](/ja/guide/custom-instructions)を参照してください。

## トークン使用量の削減

### 生成ファイルが大きすぎます。どうすればよいですか？

質問に関係するフォルダだけをパックし、それでも大きければ中身を減らします。AIツールに「トークン数が多すぎる」と表示されたときや、コンテキストウィンドウに収まらないときは、次の順に試し、収まったところで止めてください。

1. **測る**：`repomix --token-count-tree 1000` で、1,000トークン以上のフォルダとファイルがわかります。合計は **Pack Summary** に表示されます。既定ではOpenAIのエンコーディング（`o200k_base`）で数えます。ClaudeやGeminiなどでは目安と考え、余裕を持たせてください。
2. **絞る**：質問に必要なものだけを残し、テスト、自動生成されたファイル、データを外します。例：`repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`
3. **圧縮する**：`--compress` は、コードの構造を残し、関数の中身をほとんど省きます。コードのトークン数を最大70%削減できますが、リポジトリ全体ではこれより小さくなることがほとんどです。対応していない言語のファイルは圧縮されません。バグ探しや関数の書き直しなど、モデルが処理の中身を読む必要があるときは使わないでください。[一部のフォルダだけを圧縮する](/ja/guide/configuration#ファイルごとのインクルードレベル)こともできます。
4. **コメントを削除する**：モデルに必要な情報がコメントになければ、`--remove-comments` を付けます。
5. **分割する**：`--split-output 1mb` は、ファイルのサイズ（MB）が理由でツールに受け付けられないときに使います。すべてまとめて送る場合、トークンの節約にはなりません。
6. **上限を決める**：`--token-budget 100000` を付けると、Repomixは出力を書き出したあと、合計が10万トークンを超えていればエラーで終了します。スクリプトやCIで、出力が大きくなりすぎたことに気づけます。

### `--compress` は何をしますか？

`--compress` はTree-sitterを使い、import、export、クラス、関数、インターフェース、メソッドのシグネチャなどの重要な構造を残しつつ、実装の詳細を省きます。モデルにアーキテクチャや全体像を理解させたい場合に便利です。

### コメントは削除したほうがよいですか？

コメントが多くて邪魔なときや、トークンを使いすぎているときは、`--remove-comments` で削除します。業務知識、APIの仕様、警告、実装の重要な理由が書かれている場合は、残してください。

対応言語などは[コメント削除](/ja/guide/comment-removal)を参照してください。

## セキュリティとプライバシー

### CLIはコードをアップロードしますか？

Repomix CLIはローカルで実行され、出力ファイルを手元のマシンに書き込みます。Webサイトやブラウザ拡張の挙動は異なるため、[プライバシーポリシー](/ja/guide/privacy)を確認してください。

### シークレット混入はどう防ぎますか？

Repomixはパックする前にSecretlintで機密情報をチェックします。これは補助的な対策です。非公開のコードをAIサービスに送る前に、出力内容を必ず自分で確認してください。

### 非公開のコードベース全体をAIアシスタントに送ってもよいですか？

送ってよいのは、そのAIサービスへの共有を所属組織が認めているコードだけです。機密性の高いプロジェクトでは、`--include` で範囲を絞り、不要なファイルを外し、生成されたファイルの中身を確認してください。できれば、企業向けの管理機能か、チームが承認したローカルモデルを使ってください。

## トラブルシューティング

### 出力にファイルが含まれません。

Repomixは`.gitignore`、既定のignoreルール、カスタムignoreパターンを尊重します。`repomix.config.json`、`--ignore`、gitのignore設定を確認してください。一般的なロックファイルは既定で除外されます。バイナリファイル、50MB（既定の上限。`input.maxFileSize` で変更可）を超えるファイル、セキュリティチェックで機密情報が見つかったファイルの内容も出力されません。

Gitの既定の設定では、`git ls-files | repomix --stdin` を使うと、`設定.ts` のように名前に日本語などの非ASCII文字を含むファイルが、警告なしで抜け落ちます。代わりに `git -c core.quotePath=false ls-files | repomix --stdin` を使ってください。

### 不要なファイルまで出力に含まれます。

除外パターンを追加します。

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

毎回同じパターンを使うなら、`repomix.config.json` に保存してください。

### `toSorted is not a function` や `No such built-in module` と表示されて失敗します。

Node.jsのバージョンが古いためです。`node --version` で確認し、[システム要件](/ja/guide/installation#システム要件)を満たすバージョンを入れてください。ターミナルの警告にNode.js 20と書かれていても、システム要件のほうに合わせてください。

### `npx repomix` で古いバージョンが動く、または `Cannot find module` で失敗します。

- **古いバージョンが動く**：プロジェクト内かグローバルにRepomixがインストールされていると、`npx repomix` はそちらを使います。`npx repomix@latest` で実行するか、インストール済みのRepomixを更新してください。
- **`Cannot find module` のパスに `_npx` が含まれている**：npxが保存したファイルの一部が欠けている可能性があります。`npm config get cache` で表示されるフォルダの中の `_npx` を削除して、もう一度実行してください。`npm cache clean --force` では `_npx` は消えません。

### `--remote` が `Failed to clone repository` で失敗します。

エラーに続く行を見てください。

- **`not found` や `could not read Username` とある**：URLが間違っているか、手元のGitからリポジトリにアクセスできていません。ユーザー名やパスワードを聞かれずに `git ls-remote <リポジトリのURL>` が成功するか確認してください。詳しくは[プライベートリポジトリ](/ja/guide/remote-repository-processing#プライベートリポジトリ)を参照してください。
- **`Cloning into '...'` の後に何も出ていない**：30秒の制限時間を超えたため、RepomixがGitを打ち切った可能性があります。リポジトリが大きい、回線が遅い、サーバーが応答しない、SSHが初めて接続するホストの確認などで入力を待っている、といった場合に起こります。自分でクローンしてから、その中で実行してください。

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  特定のブランチやタグをパックするときは、`git clone` に `--branch <名前>` を付けます。

  Repomixは実行したフォルダの[設定ファイルを読み込む](/ja/guide/remote-repository-processing#セキュリティ)ため、信頼できるリポジトリでだけ行ってください。

### `Output size exceeds JavaScript string limit` と表示されます。

出力が大きすぎて、1つのファイルにまとめられません。エラーには大きいファイルの一覧も出るので、不要なものを `--ignore` で除外してください。すべて必要なら、`--split-output 50mb` で複数のファイルに分けてみてください。それでも同じエラーが出るときは、フォルダごとに実行してください。AIチャットに渡すなら、[出力をもっと小さくする](#生成ファイルが大きすぎます。どうすればよいですか)必要があります。

### とても遅い、止まったように見える、または `Killed` で終わります。

まず `npx repomix@latest` で試してください。以前のバージョンには、特定のファイルで止まるものがありました。それでも変わらなければ、次を確認してください。

- **ファイルが多すぎる、または大きすぎる**：多くはデータや自動生成されたファイルが原因です。`--ignore` で除外するか、`repomix src` のようにフォルダを指定して実行してください。
- **`--compress` を付けると遅い**：大きいファイルは圧縮に時間がかかります。そのファイルを除外するか、`--compress` を外してください。
- **`Killed` と表示される、または終了コードが137になる**：プロセスが外から強制終了されています。多くはメモリの使いすぎが原因で、DockerやCIでよく起こります。ファイルを減らすか、メモリの上限を上げてください。

進捗表示に出ているファイルが原因とは限りません。原因のファイルを特定できたら、除外したうえで[報告](https://github.com/yamadashy/repomix/issues)してください。

### チームで同じ出力を再現するには？

チームで共有する出力設定、対象と除外のパターン、カスタム指示を `repomix.config.json` にまとめてコミットします。

```bash
repomix --init
```

その後、ローカル開発でもCIでも、同じプロジェクトルートから `repomix` を実行します。

### CIでRepomixを使うには？

GitHub Actions用のアクションを使うと、ワークフローの中でリポジトリをパックできます。自動レビュー、アーティファクトの作成、管理されたパイプラインでのAI分析に便利です。公式のアクションは既定でコードを圧縮するため、関数の中身はほとんど省かれます。圧縮を止めるには、`compress: false` を指定し、設定ファイルの `output.compress` と `output.patterns` でも有効になっていないことを確認してください。

設定方法は[GitHub ActionsでRepomixを使う](/ja/guide/github-actions)を参照してください。

## 追加のよくある質問

### RepomixはC#、Python、Java、Go、Rustなどのリポジトリでも使えますか？

はい。Repomixはプロジェクト内のファイルを読み取り、AIツール向けに整形するため、任意のプログラミング言語のリポジトリをパックできます。CLIの実行にはNode.js 22.18.0以降が必要です。一部の高度な機能、たとえばTree-sitterベースのコード圧縮は、言語パーサーの対応状況によって結果が異なる場合があります。動作環境は[インストール](/ja/guide/installation)を参照してください。

### Hermes Agent、OpenClaw、その他のMCP対応エージェントで使えますか？

はい。RepomixをMCPサーバーとして実行すると、セッション中にエージェントがRepomixのツールを直接呼び出し、パックしたコードを取得できます。

```bash
npx -y repomix --mcp
```

Hermes Agentでは `~/.hermes/config.yaml` にstdio MCPサーバーとして追加できます。

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

OpenClawなどのMCP対応エージェントでは、外部のstdio MCPサーバーの設定に同じコマンドと引数を指定します。正確な形式は各エージェントのMCPドキュメントで確認してください。

アシスタントがAgent Skills形式に対応していれば、MCPを設定する代わりに[Repomix Explorer Skill](/ja/guide/repomix-explorer-skill)をインストールして、ローカルやリモートのリポジトリを自然言語で調べられます。

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

リンク先には、Hermes Agent用の `hermes skills install` コマンドも載っています。

Claude Codeでは、代わりに専用のRepomix Explorerプラグインを使います。

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

`/repomix-explorer:explore-local` のようなスラッシュコマンドを使えます。詳しくは[Claude Codeプラグイン](/ja/guide/claude-code-plugins)をご覧ください。

### 新しいライブラリやフレームワークをAIアシスタントに理解させるには？

ライブラリのリポジトリやドキュメントをRepomixでパックし、その出力を参照資料としてAIに渡します。

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Claudeで繰り返し参照する場合は、[Agent Skills](/ja/guide/agent-skills-generation)のディレクトリを生成できます。

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### CSS、テスト、ビルド出力などのノイズを除外するには？

一度だけ指定する場合は `--ignore` を使います。

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

特定のソースやドキュメントだけ残したい場合は `--include` を使います。

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

チーム全員が同じ出力を得られるように、これらのパターンを `repomix.config.json` に保存します。Repomix は、設定ファイルの `include` にあるパターンと `--include` で指定したパターンを組み合わせて使います。実行ごとに対象ファイルを絞り込む場合は、共有設定に `include` を指定しないでください。

### リポジトリサイズに制限はありますか？

CLIには固定のリポジトリサイズ制限はありませんが、大きなリポジトリではメモリ、ファイルサイズ、AIツールのアップロード制限やコンテキスト制限に影響されます。大規模プロジェクトでは対象パターンを絞り、トークン数の多いファイルを確認し、必要なら出力を分割してください。

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

公開リポジトリを手早く確認したり、小さなファイルをアップロードしたりするにはWebサイトが便利です。大規模なリポジトリや非公開リポジトリを扱う場合や、チームで同じ手順を繰り返す場合は、ローカルでCLIを使ってください。

### `--include` しても `node_modules` やignore対象のパスが含まれないのはなぜですか？

`--include` はパック対象を絞り込みますが、ignoreルールは引き続き適用されます。`.gitignore`、`.ignore`、`.repomixignore`、組み込みのデフォルトパターン、`repomix.config.json` によって除外される場合があります。まず、必要なファイルを除外しているルールを確認してください。必要な場合は `--no-gitignore` や `--no-default-patterns` を検討できますが、依存関係やビルド成果物まで含まれやすくなるため注意してください。

## 関連リソース

- [基本的な使い方](/ja/guide/usage)
- [コマンドラインオプション](/ja/guide/command-line-options)
- [プロンプト例](/ja/guide/prompt-examples)
- [ユースケース](/ja/guide/use-cases)
- [コード圧縮](/ja/guide/code-compress)
- [セキュリティ](/ja/guide/security)
