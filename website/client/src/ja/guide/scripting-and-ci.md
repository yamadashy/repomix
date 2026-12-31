---
title: スクリプトとCIでの利用
description: シェルスクリプト、Gitフック、CIジョブからRepomixを実行する方法。標準出力と標準エラー出力、終了ステータス、jqでのJSON処理、バージョンの固定、GitLab CI、トークン数の上限を説明します。
---

# スクリプトとCIでの利用

次のコマンドは、途中で何も質問せず、エラーだけを表示し、いつも同じバージョンのRepomixを使います。

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

ファイルを書き出せたら終了ステータスは0、問題があれば1です。スクリプトやCIジョブは、この値を見て処理を止められます。GitHubで使う場合は[GitHub Actionsのページ](/ja/guide/github-actions)を参照してください。

以下の例では、短く`repomix`と書きます。スクリプトでは上の`npx`の形で書くか、[バージョンを固定してインストール](#バージョンを固定する)してください。

## 標準出力と標準エラー出力

| コマンド | 標準出力 | 標準エラー出力 | 出力ファイル |
|----------|----------|----------------|--------------|
| `repomix` | 進行状況と結果のまとめ | エラー | 作成する |
| `repomix --quiet` | なし | エラー | 作成する |
| `repomix --stdout`または`repomix -o -` | パックした内容 | エラー | 作成しない |

`--stdout`を付けるとログが混ざらないので、そのまま別のコマンドに渡せます。

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

パックに失敗すると、パックした内容は標準出力に出ず、メッセージは標準エラー出力に出ます。ただし、シェルは通常、パイプの最後のコマンドの終了ステータスしか返しません。失敗を見落とさないよう、Bashでは`pipefail`を有効にしてください。

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

`>`でファイルに書き出すときは、リポジトリの外に置くか、`repomix-output.`で始まる名前にしてください。この名前のファイルは、デフォルトでパックの対象外です。ほかの名前にすると、Repomixが動く前にシェルが作った空のファイルまでパックされることがあります。

パックするファイルをスクリプト側で選ぶには、[`--stdin`](/ja/guide/usage#ファイルリスト入力-stdin)でパスを渡します。`--stdout`と一緒に使えます。

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

設定ファイルに`include`があれば、それに一致するファイルも加わります。

## 終了ステータス

| 結果 | ステータス | 出力 |
|------|------------|------|
| パックできた | 0 | 書き出す |
| 失敗した（ディレクトリがない、オプション名が違う、設定ファイルが壊れているなど） | 1 | 書き出さない |
| `--token-budget`の上限を超えた | 1 | ファイルには全体を書き出す。`--stdout`では末尾が欠けることがある |
| 一致するファイルがなかった | 0 | ファイルを含まない結果を書き出す |

パックの失敗も上限の超過も、ステータスは同じ1です。どちらなのかは、標準エラー出力のメッセージでわかります。上限を超えたときの出力も使いたい場合は、`-o`でファイルに書き出してください。

`--stdin`で渡したパスが存在しない場合、そのパスはエラーなしで飛ばされます。リストが空のときはエラーになります。

## JSON出力をjqで処理する

1つもファイルが入っていなくても、パックは成功として扱われます。その場合に処理を止めたいときは、JSONで出力して[jq](https://jqlang.org/)で確かめます。

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e`は、結果が`false`ならステータス1で終了します。この例は出力が1ファイルであることを前提にしているので、設定ファイルで`output.splitOutput`を指定している場合は外してください。

ファイルを1つずつ別のプログラムに渡すには、1行に1つのJSONオブジェクトが並ぶ形に変換します。

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

JSONの項目と、ほかの`jq`の例は[出力フォーマット](/ja/guide/output#jsonフォーマット)にあります。

## バージョンを固定する

新しいバージョンでは出力が変わることがあります。動作を確かめたバージョンを指定してください。

- **npx**: `npx --yes repomix@1.20.0`
- **Node.jsのプロジェクト**: `npm install --save-dev --save-exact repomix@1.20.0`でインストールし、`npx repomix`で実行
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`を指定（使い方は[インストール](/ja/guide/installation#dockerを使用する方法)を参照。ただし、ターミナルが必要になる`-it`は外す）

## 確認の質問で止まらないようにする

ターミナルで実行した`npx`は、[パッケージをダウンロードする前に確認を求めます](https://docs.npmjs.com/cli/v11/commands/npx)。`--yes`を付けると、この確認を省けます。

ディレクトリをパックするだけなら、Repomixは何も質問しません。例外は次のとおりです。

- `--init`は必ず質問します。手元で一度実行し、できた設定ファイルをコミットしてください。
- `--skill-generate`はスキルの保存先を尋ねます。[`--skill-output`で指定してください](/ja/guide/agent-skills-generation#非インタラクティブ利用)。保存先がすでにあると失敗します。`--force`を付けると、既存のディレクトリを削除してから作り直します。
- `--remote-trust-config`は設定の確認を求めることがあります。[プロンプトがスキップされる場合](/ja/guide/security#プロンプトがスキップされる場合)を参照してください。
- Repomixの旧名であるRepopackのファイルが残っていると、移行するかどうかを尋ねます。ターミナルで一度移行しておいてください。

## GitLab CI

リポジトリをパックし、結果を有効期限1週間のアーティファクトとして保存するジョブです。`.gitlab-ci.yml`に追加してください。

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

ジョブのログに結果のまとめを残すため、`--quiet`は付けていません。リポジトリに設定ファイルがあればその内容も使われるので、出力形式とファイル名はコマンドで指定しています。

[セキュリティチェック](/ja/guide/security)で機密情報が見つかったファイルは出力から除外されますが、アーティファクトを共有する前に内容を確認してください。

デフォルトでは、各ブランチの最新のパイプラインのアーティファクトは、期限を過ぎても残ります。この動作とそのほかの設定は、GitLabの[Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/)で説明されています。

## 大きくなりすぎたら失敗させる

`--token-budget`を付けると、出力のトークン数が上限を超えたときにコマンドが失敗します。ファイルを残さずに大きさだけを調べるには、標準出力を捨てます。

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

このコマンドは、Unix系のシェルを使うCIジョブならどれでも動きます。Gitの`pre-push`フックの最後の行に書けば、上限を超えたときにプッシュを止められます。ただし、出力の分割と`--stdout`は併用できないため、設定ファイルで`output.splitOutput`を指定している場合は外してください。

上のGitLabのジョブで調べるなら、同じオプションを加えます。GitLabがアーティファクトを保存するのは、デフォルトではジョブが成功したときだけです。上限を超えた出力も確認したい場合は、`when: always`も指定してください。

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

トークン数は、[別のエンコーディングを指定](/ja/guide/command-line-options#トークンカウントオプション)しない限り`o200k_base`で数えます。出力を小さくする方法は[FAQ](/ja/guide/faq#トークン使用量の削減)を参照してください。

## 関連リソース

- [コマンドラインオプション](/ja/guide/command-line-options) - すべてのオプションの一覧
- [設定](/ja/guide/configuration) - 手元とCIで同じ設定ファイルを使う
- [GitHub Actions](/ja/guide/github-actions) - GitHub用のRepomixアクション
