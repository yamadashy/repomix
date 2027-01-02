---
title: モノレポと大きなリポジトリ
description: モノレポから1つのパッケージだけをRepomixでパックする方法と、依存パッケージの追加、設定ファイルと除外ファイルの置き場所、トークンの削減、CIでの使い方を説明します。
---

# モノレポと大きなリポジトリ

モノレポのルートでRepomixを実行し、`--include`でパッケージを選びます。

```bash
repomix --include "packages/client/**"
```

このページの例では、pnpmワークスペースを使っている[tRPC](https://github.com/trpc/trpc)のフォルダ名を使います。自分のリポジトリに合わせて読み替えてください。

## 1つのパッケージをパックする

`--include-full-directory-structure`を付けると、そのパッケージがリポジトリのどこにあるかもAIに伝わります。

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

内容が入るのは`packages/client`のファイルだけですが、ディレクトリ構造にはリポジトリ全体が表示されます。大きなリポジトリではディレクトリ構造だけでも多くのトークンを使うので、パッケージの中だけで済む質問なら付けないでください。

`repomix packages/client`でも1つのパッケージをパックできますが、そのフォルダがルートとして扱われます。ファイルのパスは`src/index.ts`のようにそのフォルダからの相対パスになり、リポジトリのほかの部分はディレクトリ構造に表示できません。

クローンしていないGitHubリポジトリなら、`--include`のコマンドに`--remote owner/repo`を追加します。詳しくは[GitHubリポジトリの処理](/ja/guide/remote-repository-processing)を参照してください。

## 依存しているパッケージも一緒にパックする

Repomixはパッケージ間の依存関係をたどりません。必要なフォルダをすべて指定してください。

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

どのパッケージが必要かは、`package.json`の依存関係に同じリポジトリのパッケージ名があるかどうかでわかります。pnpmワークスペースなら、次のコマンドで、対象のパッケージと、直接または間接に依存しているワークスペース内のパッケージのフォルダを一覧できます（[pnpmのフィルタリング](https://pnpm.io/filtering)）。

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### 依存先の内容を減らす

コード全体が必要なのは1つのパッケージだけで、依存先は構造がわかれば足りることもよくあります。その場合は、選んだ内容をルートの設定ファイルに保存します。ここでは`repomix.tanstack.json`という名前にします。

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

内容を省いてディレクトリ構造にだけ載せたいパッケージには、`"compress": true`の代わりに`"directoryStructureOnly": true`を指定します。詳しくは[ファイルごとのインクルードレベル](/ja/guide/configuration#ファイルごとのインクルードレベル)を参照してください。

## 設定ファイルの置き場所を決める

Repomixは、実行したフォルダにある`repomix.config.*`だけを探し、なければグローバル設定を使います。親フォルダや、引数で渡したフォルダの中は探しません。ルートの設定とパッケージの設定がマージされることもありません。

| 置き方 | 実行方法 |
|--------|----------|
| 上の例のように、パッケージごとの設定ファイルをルートに置く | ルートで`repomix --config repomix.tanstack.json` |
| 各パッケージに`repomix.config.json`を置く | パッケージ内で実行：`cd packages/client && repomix` |

複数のパッケージをまとめたいときや、リポジトリ全体のディレクトリ構造が必要なときは、ルートに置いてください。

`--config`で変わるのは、読み込む設定ファイルだけです。パックするフォルダは変わりません。

- `include`、`ignore.customPatterns`、`output.patterns`のパターンは、パックするフォルダを基準に適用されます。`"include": ["src/**"]`という設定は、`packages/client`の中では期待どおりに動きますが、ルートで使うとルート直下の`src`を探します。
- `output.filePath`は、Repomixを実行したフォルダからの相対パスです。

`--include`のパターンは、設定ファイルの`include`を置き換えるのではなく、そこに追加されます。コマンドラインでパッケージを選びたいなら、ルートの`repomix.config.json`には`include`を書かないでください。

### どの除外ファイルが効くか

| 除外ファイル | ルートで`--include`を使う | パッケージ内で実行、または`repomix packages/client` |
|--------------|---------------------------|------------------------------------------------------|
| ルートの`.gitignore` | 効く | 効く |
| ルートの`.repomixignore`と`.ignore` | 効く | **効かない** |
| パッケージ内にある上記のファイル | そのパッケージに効く | 効く |

パッケージ内でRepomixを実行するなら、必要なルールを各パッケージの`.repomixignore`に書いてください。

## トークンを使っている場所を見つけて減らす

まずパッケージのトークン数を測り、質問に必要のないものを外します。

```bash
# 3,000トークン以上のフォルダとファイルを表示
repomix --include "packages/client/**" --token-count-tree 3000

# テストを外し、それでも60,000トークンを超えたらエラーにする
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

まだ大きいときは、質問の対象になっているパッケージより先に、上の方法で依存先を圧縮します。`--compress`や`--split-output`が役立つ場面など、ほかの手順は[生成ファイルが大きすぎます](/ja/guide/faq#生成ファイルが大きすぎます。どうすればよいですか)で説明しています。

## パッケージ内の変更したファイルだけをパックする

ルートで次のコマンドを実行すると、1つのパッケージの中で`main`と異なるファイルの内容全体をパックします。

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

パックする変更ファイルがなければ、Repomixはエラーで終了します。新しいファイルや、`include`のある設定ファイルの扱いは、[変更した部分だけを出力](/ja/guide/usage#変更した部分だけを出力)を参照してください。

`--include-diffs`と`--include-logs`は、1つのパッケージだけをパックするときも、リポジトリ全体の差分とログを出力します。

## CIで1つのパッケージをパックする

次のGitHub Actionsワークフローは、プルリクエストでパッケージが変更されたときに動き、出力がトークンの上限を超えると失敗します。

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

ここで`npx`を使っているのは、[Repomixのアクション](/ja/guide/github-actions)が最初にルートで`npm install`を実行するためです。多くのpnpmワークスペースのように、ルートの`package.json`に`workspace:`や`catalog:`の依存関係があると、この`npm install`が失敗します。それ以外のリポジトリなら、アクションに同じ`include`を指定しても構いません。アクションはデフォルトで圧縮するので、コード全体が必要なら`compress: false`を指定してください。

## 関連リソース

- [設定](/ja/guide/configuration) - すべての設定項目と除外ルール
- [コマンドラインオプション](/ja/guide/command-line-options) - CLIの完全なリファレンス
- [コード圧縮](/ja/guide/code-compress) - `--compress`で残るものと省かれるもの
