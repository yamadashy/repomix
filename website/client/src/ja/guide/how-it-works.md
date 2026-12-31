---
title: Repomixの仕組み
description: コマンドを実行してから出力ファイルができるまでに、Repomixがコードに対して行うこと。ファイルの選別、機密情報のチェック、圧縮、トークン数の計測、分割までを順に説明します。
---

# Repomixの仕組み

Repomixは、プロジェクトからテキストファイルを探し、不要なものを除き、必要に応じて内容を短くしてから、1つのファイルにまとめます。読み込んだ内容のコピーを加工するので、元のファイルは変わりません。

ローカルのフォルダをまとめる場合、処理はすべて手元のパソコンで完結します。Repomix自体がコードを外部に送ることも、AIモデルを呼び出すこともありません。

## 処理の流れ

1. **[設定を読み込む](#load-settings)**：デフォルト値、設定ファイル、コマンドラインの指定を合わせます。
2. **[ファイルを探す](#find-files)**：除外ルールに当てはまるものを外します。
3. **[ファイルを読み込む](#read-files)**：バイナリファイルや大きすぎるファイルの内容は外します。
4. **[機密情報をチェックする](#check-secrets)**：機密情報が見つかったファイルの内容を外します。
5. **[内容を加工する](#process-contents)**：コメントの削除やコードの圧縮などを行います。
6. **[出力を書き出す](#write-output)**：1つのファイルに書き出します。指定すれば、複数に分割できます。
7. **[トークン数を数える](#count-tokens)**：結果の概要を表示します。

一部の手順は同時に進みます。たとえば、トークン数は出力の書き出しと並行して数え始め、合計は書き出しのあとに決まります。

## 実行例

次の小さなプロジェクトで、ファイルがそれぞれどう扱われるかを見てみます。

```text
shop/
├── .gitignore            「debug.log」と書かれている
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     秘密鍵が入っている
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts`の内容は次のとおりです。

```typescript
import { Item } from './item';

// 価格の単位はセント
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

コードを短くするオプションを2つ付けて、`shop`フォルダで実行します。

```bash
repomix --remove-comments --compress
```

できた`repomix-output.xml`から、先頭の概要を除いたものがこちらです。

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| ファイル | 結果 | 手順 |
|---|---|---|
| `node_modules/`、`debug.log` | 除外ルールに当てはまるので、どこにも出てこない | 2 |
| `assets/logo.png` | バイナリファイルなので、パスだけが載る | 3 |
| `config/deploy.pem` | 秘密鍵が見つかったので、内容は省かれる | 4 |
| `src/cart.ts` | コメントと関数の中身が省かれる | 5 |
| `src/item.ts` | 型は圧縮しても残るので、元のまま | 5 |

2つのオプションを付けなければ、`src/cart.ts`も全文が出力されます。

## 各手順の詳細

### 1. 設定を読み込む {#load-settings}

デフォルト値に設定ファイルの内容を重ね、さらにコマンドラインの指定を重ねます。設定ファイルは現在のディレクトリにあるものを使い、なければグローバル設定を使います。設定ファイルとコマンドラインで同じ項目を指定した場合は、コマンドラインが優先されます。`--include`と`--ignore`のパターンは、設定ファイルのパターンに追加されます。

詳しくは[設定](/ja/guide/configuration)と[コマンドラインオプション](/ja/guide/command-line-options)を参照してください。

### 2. ファイルを探す {#find-files}

フォルダの中からファイルを探します。`--include`や設定ファイルでインクルードパターンを指定した場合は、どれかに一致するものだけが対象です。そこから、次のどれかに当てはまるものを外します。

- `node_modules`やロックファイルなど、最初から用意されている除外リスト
- `.gitignore`、`.ignore`、`.repomixignore`
- 自分で指定した除外パターン

インクルードパターンに一致するファイルにも、除外ルールは適用されます。Gitにコミットしていないファイルも対象になります。Repomix自身の出力ファイルも外れます。ただし`--include-diffs`を使うと、除外したファイルの変更も差分に含まれることがあります。

詳しくは[インクルードパターン](/ja/guide/configuration#インクルードパターン)と[除外パターン](/ja/guide/configuration#除外パターン)を参照してください。

### 3. ファイルを読み込む {#read-files}

次のファイルの内容は出力されません。

- 画像やアーカイブなどのバイナリファイル
- 50MBを超えるファイル（上限は`input.maxFileSize`で変更できます）
- テキストとして読み取れないファイル

ローカルのフォルダなら、こうしたファイルのパスもディレクトリ構造には載ります。

設定ファイルで[ファイルプロセッサー](/ja/guide/configuration#ファイルプロセッサー)を指定していると、一致するファイルはこの段階で、機密情報のチェックより先に、指定したコマンドで変換されます。`--include-diffs`や`--include-logs`を付けた場合は、Gitから変更の差分やコミット履歴も読み込みます。

詳しくは[バイナリファイルの処理](/ja/guide/configuration#バイナリファイルの処理)を参照してください。

### 4. 機密情報をチェックする {#check-secrets}

[Secretlint](https://github.com/secretlint/secretlint)を使って、APIキーやアクセストークン、秘密鍵などを探します。見つかった場合は、そのファイルの内容を出力から外し、ファイル名をターミナルに表示します。Gitの差分とログは、警告を表示するだけで、出力には残ります。

チェックはデフォルトで有効です。それでも、出力を共有する前には自分で中身を確認してください。

詳しくは[セキュリティ](/ja/guide/security)を参照してください。

### 5. 内容を加工する {#process-contents}

何も指定しなければ、ファイルの先頭と末尾の空白を取り除くだけで、本文はそのまま残ります。次のオプションを付けると、この順に加工します。

1. `--remove-comments`：対応している言語の[コメントを削除](/ja/guide/comment-removal)します。
2. `--compress`：Tree-sitterでコードを解析し、構造を残して、関数の中身をほとんど省きます。コードのトークン数を最大70%減らせます。対応していない言語のファイルは圧縮されません。詳しくは[コード圧縮](/ja/guide/code-compress)を参照してください。
3. `--truncate-base64`：長いBase64データを短くします。
4. `--remove-empty-lines`：空行を削除します。
5. `--output-show-line-numbers`：行番号を付けます。圧縮の対象にしたファイルには付きません。

一部のフォルダだけを圧縮したり、内容を省いてパスだけを載せたりするには、[ファイルごとのインクルードレベル](/ja/guide/configuration#ファイルごとのインクルードレベル)を使います。

### 6. 出力を書き出す {#write-output}

出力には、短い概要、ディレクトリ構造、各ファイルの内容がこの順に並びます。Gitの差分とログを指定した場合は、ファイルの内容のあとに入ります。Gitの履歴を参照できるときは、よく変更されるファイルほど後ろに並びます。

デフォルトではXML形式で`repomix-output.xml`に書き出します。ほかの[出力フォーマット](/ja/guide/output)も選べます。`--stdout`を付けるとファイルの代わりにターミナルへ出力し、`--copy`を付けるとクリップボードにもコピーします。

`--split-output 1mb`のように指定すると、それぞれが指定サイズに収まる番号付きのファイルに分かれます。できるだけフォルダ単位でまとめ、1つのファイルを途中で切ることはありません。1つのファイルだけで指定サイズを超える場合は、エラーで終了します。分割されたファイルにはそれぞれ概要が付き、ディレクトリ構造にはそこに含まれるファイルだけが載ります。詳しくは[出力を複数ファイルに分割](/ja/guide/usage#出力を複数ファイルに分割)を参照してください。

### 7. トークン数を数える {#count-tokens}

トークン数は手元のパソコンで数えます。デフォルトではOpenAIのエンコーディング`o200k_base`を使うので、ClaudeやGeminiなどほかのモデルでは目安の値です。合計には、概要やディレクトリ構造も含めた出力全体が入ります。

`--token-budget`の上限は、出力を書き出したあとに確認します。合計が上限を超えるとコマンドはエラーで終わりますが、出力ファイルは残ります。

詳しくは[トークン数最適化](/ja/guide/usage#トークン数最適化)と[生成ファイルが大きすぎます](/ja/guide/faq#生成ファイルが大きすぎます。どうすればよいですか)を参照してください。

## リモートリポジトリの場合

`--remote`を付けると、まずリポジトリを手元のパソコンの一時フォルダにダウンロードし、そこで同じ手順を実行します。ローカルのフォルダとは、次の点が違います。

- **通信**：GitHubからは、できるだけアーカイブをダウンロードします。それ以外の場合はGitでクローンします。そのあとの処理は手元のパソコンで行います。
- **設定**：リポジトリに含まれる`repomix.config.*`は、[信頼すると指定](/ja/guide/security#remote-repository-config-trust)しない限り読み込みません。コマンドラインの指定は有効です。自分のグローバル設定は、リポジトリの設定を読み込まない場合にだけ使います。
- **ファイルプロセッサー**：[ファイルプロセッサー](/ja/guide/configuration#ファイルプロセッサー)は、自分のグローバル設定に書いたものも含めて、リポジトリの設定を信頼したときだけ動きます。
- **Gitの情報**：差分、ログ、変更頻度による並べ替えは使えません。
- **バイナリファイル**：GitHubのアーカイブを使う場合、`.png`など拡張子でバイナリとわかるファイルは、ディレクトリ構造にも載りません。
- **出力**：結果は現在のディレクトリに保存され、一時フォルダは削除されます。

詳しくは[GitHubリポジトリを1つのテキストファイルにまとめる](/ja/guide/remote-repository-processing)を参照してください。

[repomix.com](https://repomix.com/ja/)では、処理はサーバーで行われます。ファイルの扱いは[プライバシーポリシー](/ja/guide/privacy)を参照してください。

## 関連リソース

- [基本的な使い方](/ja/guide/usage) - 目的別のコマンド
- [FAQとトラブルシューティング](/ja/guide/faq) - ファイルが出力されない原因や、出力を小さくする方法
- [ライブラリとしての使用](/ja/guide/development/using-repomix-as-a-library) - 自分のコードからRepomixを実行する方法
