---
title: "コード圧縮：AIに送るトークン数を削減"
description: "AIに送るコードのトークン数を最大70%削減できます。Repomixのコード圧縮は、インポート、シグネチャ、型などの構造を残し、関数の中身をほとんど省きます。"
---

# コード圧縮
コード圧縮は、コードの構造を残して実装の大部分を省き、AIに送るトークン数を減らす機能です。細部まで読ませる必要はないものの、全体の構成はモデルに把握させたい、というときに使います。バグ探しや関数の書き直しなど、モデルが処理の中身を読む必要がある作業には向きません。

> [!NOTE]
> これは実験的な機能であり、ユーザーのフィードバックや実際の使用状況に基づいて積極的に改善を行っています。

## 基本的な使い方

`--compress`フラグを使用してコード圧縮を有効にします：

```bash
repomix --compress
```

リモートリポジトリでも使用できます：

```bash
repomix --remote user/repo --compress
```

## 仕組み

各ファイルをTree-sitterで解析し、宣言を残して、関数の中のコードをほとんど省きます。

残るもの：
- インポート
- 関数やメソッドのシグネチャ
- クラス、インターフェース、型の定義とそのフィールド
- 定数とenumの値
- 配列やオブジェクトなど、複数行にわたる値の1行目
- コメント（関数内のコメントもほとんど残ります）

省かれるもの：
- 関数やメソッドの本体
- ループや条件分岐
- ほとんどのローカル変数
- 複数行にわたる値の2行目以降

`⋮----`は、抜き出した部分どうしの区切りです。

### 言語ごとの違い

上の一覧は一般的な結果です。たとえば、1行で書かれた関数は丸ごと残ることがあります。

- **JavaScript、TypeScript**：トップレベルの定数は、エクスポートされているものだけが残ります。名前の付いた関数宣言とアロー関数は、エクスポートの有無にかかわらず残ります。
- **Python**：ローカル変数への代入もほとんどが残りますが、1行目までです。
- **Go、Elixir**：パッケージ変数やモジュール属性の値は、複数行でも通常はすべて残ります。
- **Kotlin**：定数とプロパティの宣言は残りますが、値は省かれます。
- **Lua**：数値や文字列などの単純なローカル定数は省かれます。
- **CSS**：セレクターは残ります。独立した行に書かれたプロパティの指定は省かれます。

### 例

元のTypeScriptコード：

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

圧縮後：

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## トークンの削減量

コードのトークン数を最大70%削減できます。削減率は言語やコードの書き方によって変わります。70%は大まかな目安で、厳密な上限ではありません。リポジトリ全体では、これより小さくなることがほとんどです。

オープンソースの10リポジトリを丸ごとパックし、`--compress`の有無で比べたところ、9つで35〜65%減りました。残るLocalSendは23%でした。Dartコードの大半が、自動生成された翻訳ファイルだったためです。

テストコードは、ほかのコードより大きく減る傾向があります。対応していない言語のファイルでは、トークン数は減りません。自分のプロジェクトでの効果は、`--compress`を付けたときと付けないときの合計トークン数を比べるとわかります。

## サポートされている言語

C、C++、C#、CSS、Dart、Elixir、Go、Java、JavaScript、Kotlin、Lua、PHP、Python、Ruby、Rust、Solidity、Swift、TSX、TypeScript、Vue

Repomix はファイルの拡張子から言語を判定します。

Vue ファイルでは、`script`、`style`、`template` の各ブロックを個別に処理します。一覧にない言語のファイルは全文が出力されます。

## 設定

設定ファイルで圧縮を有効にすることもできます：

```json
{
  "output": {
    "compress": true
  }
}
```

[GitHub Actions用のアクション](/ja/guide/github-actions)では、圧縮がデフォルトで有効です。圧縮を止めるには、`compress: false`を指定し、設定ファイルの`output.compress`と`output.patterns`でも有効になっていないことを確認してください。

## ユースケース

コード圧縮は以下のような場合に特に有用です：
- コードの構造やアーキテクチャの分析
- LLM処理のためのトークン数削減
- 高レベルなドキュメントの作成
- コードパターンやシグネチャの理解
- APIやインターフェース設計の共有

## 関連オプション

圧縮は以下のオプションと組み合わせることができます：
- `--remove-comments`: コードコメントを削除（[コメント削除](/ja/guide/comment-removal)を参照）
- `--remove-empty-lines`: 空行を削除
- `--output-show-line-numbers`: 出力に行番号を追加

## 関連リソース

- [コメント削除](/ja/guide/comment-removal) - コメント除去によるさらなるトークン数削減
- [設定](/ja/guide/configuration) - 設定ファイルで`output.compress`を設定
- [コマンドラインオプション](/ja/guide/command-line-options) - CLIリファレンス