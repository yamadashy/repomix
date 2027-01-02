---
title: Repomixとは
description: Repomixでコードベースを1つのファイルにまとめ、ChatGPTやClaude、Geminiに添付して質問するまでの手順を紹介します。ファイルが大きすぎるときの対処も説明します。
---

# Repomixとは

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomixは、リポジトリ全体をAIフレンドリーな単一ファイルにパッケージングするツールです。ChatGPT、Claude、Gemini、Grok、DeepSeek、Perplexity、Gemma、Llamaなどの大規模言語モデル（LLM）にコードベースを提供するために設計されています。

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## クイックスタート

プロジェクトディレクトリで以下のコマンドを実行するだけです。

```bash
npx repomix@latest
```

これだけで、`repomix-output.xml`ファイルにAIが理解しやすい形式でリポジトリ全体がまとめられます。

## コードベースをChatGPT、Claude、Geminiに渡す {#give-your-codebase-to-an-ai}

ファイルを添付できるAIチャットなら、手順はどれも同じです。

1. **コードをまとめる**：プロジェクトのディレクトリで`npx repomix@latest`を実行します。GitHubにあるリポジトリなら、[repomix.comを使う方法やURLを指定する方法](/ja/guide/remote-repository-processing)もあります。
2. **ファイルを添付する**：新しいチャットを開き、repomix.comからダウンロードしたファイル、または`repomix-output.xml`を添付します。コードベース全体は入力欄には長すぎることが多いので、貼り付けずに添付してください。
3. **やりたいことを書く**：作業の内容を具体的に書きます。答えを確かめられるように、ファイルのパスも挙げてもらいましょう。

   ```text
   添付ファイルは、リポジトリ全体を1つにまとめたものです。
   メールでパスワードを再設定する機能を追加したいです。
   どのファイルを、なぜ変更する必要がありますか？ファイルのパスも挙げてください。
   コードはまだ書かないでください。
   ```

`.xml`ファイルを添付できない場合は、`--style plain -o repomix-output.txt`で`.txt`に、`--style markdown -o repomix-output.md`で`.md`にできます。

**小さなファイルが数個だけなら**、貼り付けでもかまいません。`--copy`を付けると、結果がクリップボードにも入ります。

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**ファイルが大きすぎるときは**、`--include`で質問に関係するフォルダだけをまとめます。ほかの減らし方は[生成ファイルが大きすぎます](/ja/guide/faq#生成ファイルが大きすぎます。どうすればよいですか)にあります。

添付できるファイルの種類とサイズは、ツールやプランによって違います。公式ヘルプを確認してください：[ChatGPT](https://help.openai.com/ja-jp/articles/8555545-uploading-files-audio-and-videos-to-chatgpt)、[Claude](https://support.claude.com/ja/articles/8241126)、[Gemini](https://support.google.com/gemini/answer/14903178?hl=ja)。

ファイルを添付すると、その内容は相手のサービスに送信されます。`repomix`コマンドは、既知の形式の機密情報を見つけたファイルを出力から除きますが、すべてを見つけられるわけではありません。非公開のコードを渡す前に、ファイルの中身を確認してください。詳しくは[セキュリティ](/ja/guide/security)を参照してください。

すると、AIはコードベース全体を分析し、包括的な洞察を提供してくれます。

![Repomixの使用例1](/images/docs/repomix-file-usage-1.png)

具体的な変更点を議論する際には、AIはコードの生成をサポートしてくれます。例えば、Claudeのアーティファクト機能などを使用すると、相互に依存する複数のファイルを一度に生成することも可能です。

![Repomixの使用例2](/images/docs/repomix-file-usage-2.png)

## なぜRepomixか？

Repomixの強みは、ChatGPT、Claude、Gemini、Grokなどのお好きなサブスクリプションサービスで料金を気にせずに使えることです。また、コード全体を知っていることで、コードの調査などを行う上でファイルの探索が不要でより早く、時には正確に結果を得ることができます。

コードベース全体がコンテキストとして利用できることで、実装方針の相談、バグの調査、サードパーティライブラリのセキュリティのチェック、ドキュメントの生成など、あらゆることに使えます。

## 主な機能

- **AI最適化**: コードベースをAIが理解しやすい形式にフォーマット化
- **トークンカウント**: LLMのコンテキスト制限に対応するためのトークン数を計測
- **Git対応**: `.gitignore`および`.git/info/exclude`ファイルを自動的に認識してパッケージング対象から除外
- **セキュリティ重視**: [Secretlint](https://github.com/secretlint/secretlint)を使用した機密情報の検出と保護
- **複数の出力形式**: プレーンテキスト、XML、Markdownの出力形式を選択可能

## 次のステップ

- [インストールガイド](/ja/guide/installation): Repomixをインストールするにはこちら
- [使用方法](/ja/guide/usage): 基本的な使い方から高度な使い方まで
- [出力フォーマット](/ja/guide/output): AIモデルに最適な出力形式を選択
- [設定](/ja/guide/configuration): Repomixをカスタマイズするにはこちら
- [セキュリティ機能](/ja/guide/security): セキュリティチェックの詳細はこちら
- [MCPサーバー](/ja/guide/mcp-server): AIアシスタントとRepomixを直接連携

## コミュニティ

[Discordコミュニティ](https://discord.gg/wNYzTwZFku)に参加して、Repomixの使い方について質問したり、経験やノウハウを共有したり、新機能を提案したり、他のユーザーと交流しましょう。

## サポート

バグを見つけた場合や支援が必要な場合は、[GitHubでイシューを作成](https://github.com/yamadashy/repomix/issues)するか、Discordサーバーに参加してください。
