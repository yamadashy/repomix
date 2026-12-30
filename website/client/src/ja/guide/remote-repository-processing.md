---
title: GitHubリポジトリを1つのテキストファイルにまとめる
description: GitHubリポジトリを、ChatGPTやClaude、Geminiに添付できる1つのファイルにまとめる方法。repomix.comにURLを貼るか、コマンドを1つ実行します。プライベートリポジトリはコマンドで扱えます。
---

# GitHubリポジトリを1つのテキストファイルにまとめる

Repomixは、GitHubリポジトリのコードなどのテキストファイルを、1つのファイルにまとめます。できたファイルは、ChatGPTやClaude、GeminiなどのAIツールにそのまま添付できます。先頭に短い概要とディレクトリ構成があり、そのあとに各ファイルの内容がパス付きで並びます。

作り方は2つあります。

- **ブラウザで作る**：[repomix.com](https://repomix.com/ja/)を開き、リポジトリのURLを貼って**Pack**を押し、**Download**で保存します。公開リポジトリで使えます。
- **自分のパソコンで作る**：次のコマンドを実行します。Node.jsが必要です。アクセス権があれば、プライベートリポジトリでも使えます。SSHでしかアクセスできない場合は、[SSHのアドレス](#プライベートリポジトリ)を使ってください。

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  現在のディレクトリに`repomix-output.xml`ができます。

## インストールせずにrepomix.comで使う

入力欄の隣にある3つのボタンで、まとめる対象を選びます。

| 入力 | 渡すもの | 制限 |
|---|---|---|
| リポジトリのURL | `https://github.com/owner/repo`、または`owner/repo`だけ | 公開リポジトリのみ |
| フォルダ | パソコンにあるフォルダ | 圧縮後のサイズで10MBまで |
| ZIPファイル | `.zip`ファイル | 10MBまで |

- **ブランチやタグ**：`https://github.com/owner/repo/tree/develop`のように、ブランチのページのURLを貼ります。コミットを指定するときや、名前に`/`を含むブランチやタグには、[コマンドライン](#ブランチとコミットの選択)を使ってください。
- **リポジトリの一部だけ**：**Include Patterns**に`src/**`のようなパターンを入力します。URLにフォルダが含まれていても無視され、リポジトリ全体がまとめられます。
- **URLからまとめたあと**：**File Selection**タブで不要なファイルのチェックを外し、**Re-pack Selected**を押すと、選んだファイルだけでまとめ直せます。
- **フォルダのサイズ**：フォルダはブラウザで圧縮してから送信され、圧縮後のサイズに制限がかかります。`node_modules`も含め、フォルダ内のすべてが対象です。超える場合は、小さいフォルダを選ぶか、コマンドラインを使ってください。
- **フォルダとZIPファイルの中身**：ファイルとフォルダは合わせて10,000個まで、圧縮前のサイズは100MBまでです。
- **大きなリポジトリ**：時間切れになることがあります。**Include Patterns**で範囲を絞ってください。範囲を絞っても時間切れになる場合は、コマンドラインを使ってください。

フォルダとZIPファイルはRepomixのサーバーに送信され、処理が終わると削除されます。コードをパソコンの外に出せない場合は、コマンドラインを使ってください。詳しくは[プライバシーポリシー](/ja/guide/privacy)を参照してください。

repomix.comで[機密情報のチェック](/ja/guide/security)が行われるのは、フォルダとZIPファイルだけです。リポジトリのURLを指定した場合は、もともと公開されている内容なので、チェックは行われません。

### リポジトリを直接開くリンク

アドレスに`?repo=`を付けます。ページを開くと、すぐに処理が始まります。

```text
https://repomix.com/ja/?repo=owner/repo
```

オプションは`&`でつなげます。

```text
https://repomix.com/ja/?repo=owner/repo&format=markdown&include=src/**
```

| パラメータ | 値 |
|---|---|
| `repo` | `owner/repo`、または完全なURL |
| `format` | `xml`（デフォルト）、`markdown`、`plain` |
| `include` | 含めるファイル（カンマ区切り） |
| `ignore` | 除外するファイル（カンマ区切り） |
| `compress` | `true`で、主にコードの構造だけを残す（[コード圧縮](/ja/guide/code-compress)） |
| `removeComments` | `true`で、コメントを削除する |

ほかのオプションは、ページ上で設定してからブラウザのアドレスをコピーしてください。設定を変えると、アドレスも変わります。**File Selection**で外したファイルは、アドレスには保存されません。

## コマンド1つで作る

```bash
# GitHubのショートハンド形式を使用
npx repomix@latest --remote owner/repo

# 完全なURLを使用
npx repomix@latest --remote https://github.com/owner/repo
```

[Repomixをインストール](/ja/guide/installation)している場合は、以下の例のように、`npx repomix@latest`の代わりに`repomix`と書けます。

`--remote` を付けずに `owner/repo` のショートハンドを直接渡すこともできます。

```bash
repomix yamadashy/repomix
```

`owner/repo` は相対ローカルパスとも見分けがつかないため、Repomix は同名のローカルファイル・ディレクトリが存在せず、かつそのリポジトリが GitHub 上で到達可能な場合にのみリモートリポジトリとして扱います。同名のローカルパスがある場合は常にそちらが優先されます。`owner/repo` 形式のパスを強制的にローカルとして扱わせたい場合は、`./` を付けてください（例: `repomix ./owner/repo`）。引数がこのパターンに一致してもリポジトリに到達できない場合（プライベートリポジトリやタイプミスなど）は、Repomix はそれをローカルパスとして処理するようフォールバックします。

## できたファイルの使い方

新しいチャットにファイルを添付し、知りたいことを書きます。最初のメッセージの書き方は[コードベースをChatGPT、Claude、Geminiに渡す](/ja/guide/#give-your-codebase-to-an-ai)に、そのまま使える例文は[プロンプト例](/ja/guide/prompt-examples)にあります。

## ファイルが大きすぎるとき

次の節の方法で、質問に関係するフォルダだけをまとめます。ほかの減らし方は[生成ファイルが大きすぎます](/ja/guide/faq#生成ファイルが大きすぎます。どうすればよいですか)を参照してください。

## リポジトリの一部だけをまとめる

`--include`を使います。パターンは引用符で囲んでください。

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

`/tree/main/src`のようにURLでフォルダを指定しても、範囲は絞られません。ブランチの指定だけが使われ、リポジトリ全体がまとめられます。

## ブランチとコミットの選択

```bash
# 特定のブランチ
repomix --remote user/repo --remote-branch main

# タグ
repomix --remote user/repo --remote-branch v1.0.0

# コミットハッシュ
repomix --remote user/repo --remote-branch 935b695
```

GitHubのアーカイブが利用できない場合は、Gitでクローン（通常は深さ1）して`.git`を削除します。どちらの場合も、ファイルに入るのは1つの時点の内容だけで、Gitの履歴は含まれません。`--remote`では、`--remote-trust-config`を指定しても、Gitの変更回数による並べ替え、`--include-diffs`、`--include-logs`は効果がありません。使いたい場合は、リポジトリをクローンし、その中で`repomix`を実行してください。デフォルトで、直近100コミットで変更回数の多いファイルほど後に並びます。差分とログも含めるには、`--include-diffs`と`--include-logs`を付けます。クローンの中で実行すると、そのリポジトリの`repomix.config.*`が読み込まれ、パソコン上でコードが実行されることがあります。信頼できるリポジトリでだけ行ってください。

## プライベートリポジトリ

SSHや保存済みの認証情報を使って、パソコンのGitからアクセスできるリポジトリなら、コマンドラインでまとめられます。

```bash
repomix --remote git@github.com:owner/private-repo.git
```

GitがHTTPSでクローンできる状態なら、`owner/repo`でも指定できます。できない場合は、上の例のようにSSHのアドレスを使ってください。Repomixがパスワードを尋ねることはありません。手元にリポジトリがある場合は、そのフォルダの中で`repomix`を実行してください。

## GitHub以外のリポジトリ

`--remote`は、GitLab、Bitbucket、Codebergと、セルフホストのGitLabでも使えます。`owner/repo`は常にGitHubのリポジトリを指すため、完全なURLを指定してください。

```bash
repomix --remote https://gitlab.com/owner/repo

# ブランチ、タグ、コミット
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

GitLabとBitbucketでは、ブランチやタグのファイル一覧ページのURLも、そのまま指定できます。

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

これらのリポジトリはクローンして処理するため、Gitのインストールが必要です。

repomix.comでも、これらのホストにある公開リポジトリの`https://`のURLを指定できます。

## 出力の制御

```bash
# 出力先のカスタマイズ
repomix --remote user/repo -o custom-output.xml

# Markdown形式で出力
repomix --remote user/repo --style markdown

# コメントを削除
repomix --remote user/repo --remove-comments
```

## Docker使用時

```bash
# カレントディレクトリに出力
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# 特定のディレクトリに出力
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## 必要条件

- Node.js（[システム要件](/ja/guide/installation#システム要件)を参照）
- インターネット接続
- Git（プライベートリポジトリ、GitHub以外のホスト、`--remote`なしの`owner/repo`を使う場合と、GitHubからの直接ダウンロードに失敗した場合に必要）

## セキュリティ

セキュリティ上の理由から、リモートリポジトリ内の設定ファイル（`repomix.config.*`）はデフォルトでは読み込まれません。これにより、信頼できないリポジトリが `repomix.config.ts` などの設定ファイルを通じてコードを実行することを防ぎます。

グローバル設定とCLIオプションは通常通り適用されます。

リモートリポジトリの設定を信頼する場合：

```bash
# CLIフラグを使用
repomix --remote user/repo --remote-trust-config

# 環境変数を使用
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` を使うと、リモートリポジトリの設定がローカルマシンと同等の信頼を得ます。信頼した設定は（`input.processors` 経由で）**任意のコマンドを実行**したり、（`output.instructionFilePath` や `../` を使ったincludeパターンなどを介して）**リポジトリ外のローカルファイルを読み取る**ことができます。完全に信頼し、内容を確認済みのリポジトリでのみ使用してください。これは、見知らぬソースの `npm install` や `Makefile` を実行する前に払うべき注意と同じです。
:::

### 確認プロンプト

インタラクティブなターミナルでリポジトリの設定を信頼すると、repomixはこれから実行しようとしている設定を表示し、読み込む前に確認を求めます。

- **はい、今回のみ**：この実行だけを信頼します。
- **はい、このリポジトリでは今後確認しない**：一時ファイルが削除されるまで、かつその設定ファイル自体が変更されない限り記憶されます（設定ファイルが編集されると再度確認が求められます）。なお、この確認の対象は設定ファイル自体のみです。`.ts` / `.js` 形式の設定は他のファイルをインポートできますが、それらはチェックの対象に含まれません。
- **いいえ**：設定を実行せずに中止します。

`--force` を指定した場合、CIのような非インタラクティブなシェルの場合（これまでどおり設定は信頼され、既存の自動化はそのまま動作します）、またはそのリポジトリを常に信頼するとすでに選択している場合は、この確認プロンプトはスキップされます。

完全な信頼モデル（信頼した設定で何ができるか、表示される設定が改ざんからどう保護されているか、「今後確認しない」という選択がどこに保存されるか）については、[セキュリティ](/ja/guide/security#remote-repository-config-trust)を参照してください。

`--remote` と `--config` を併用する場合は、絶対パスを指定する必要があります：

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## 一般的な問題

### アクセスの問題

- 所有者名とリポジトリ名のつづりを確認する
- repomix.comでは、リポジトリが公開されているか確認する
- プライベートリポジトリでは、パソコンで`git ls-remote <リポジトリのURL>`が成功するか確認する

## 関連リソース

- [Repomixとは](/ja/guide/) - 手元のプロジェクトをまとめてAIに渡す
- [プロンプト例](/ja/guide/prompt-examples) - ファイルと一緒に使えるプロンプト
- [コマンドラインオプション](/ja/guide/command-line-options) - `--remote`オプションを含むCLIリファレンス
- [設定](/ja/guide/configuration) - リモート処理のデフォルトオプションを設定
- [コード圧縮](/ja/guide/code-compress) - 大規模リポジトリの出力サイズを削減
- [セキュリティ](/ja/guide/security) - 機密データ検出の仕組み
