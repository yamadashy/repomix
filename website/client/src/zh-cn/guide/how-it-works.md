---
title: "Repomix 的工作原理"
description: "从运行命令到生成输出文件，Repomix 会对你的代码做什么：选择文件、检查敏感信息、压缩代码、统计 token，以及拆分输出。"
---

# Repomix 的工作原理

Repomix 会找出项目中的文本文件，去掉不该包含的内容，按需精简其余部分，然后全部写入一个文件。它处理的是内容的副本，因此被打包的文件本身不会改变。

打包本地文件夹时，所有步骤都在你的电脑上完成。Repomix 本身不会把代码发送到任何地方，也不会调用 AI 模型。

## 处理步骤

1. **[加载设置](#load-settings)**：合并默认值、配置文件和命令行选项。
2. **[查找文件](#find-files)**：应用忽略规则。
3. **[读取文件](#read-files)**：不包含二进制文件和超大文件的内容。
4. **[检查敏感信息](#check-secrets)**：如果在文件中发现敏感信息，就不包含该文件的内容。
5. **[处理内容](#process-contents)**：例如移除注释或压缩代码。
6. **[写入输出](#write-output)**：写入一个文件，也可以指定拆分成多个文件。
7. **[统计 token](#count-tokens)**：显示摘要。

有些步骤会同时进行。例如，写入输出的同时就会开始统计 token，总数则在写入之后得出。

## 示例

这个小项目中，每种情况各有一个文件：

```text
shop/
├── .gitignore            包含一行 "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     包含私钥
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` 的内容如下：

```typescript
import { Item } from './item';

// 价格以分为单位
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

在 `shop` 文件夹中运行 Repomix，并加上两个精简代码的选项：

```bash
repomix --remove-comments --compress
```

下面是 `repomix-output.xml` 的内容，省略了开头的摘要：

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

| 文件 | 处理结果 | 步骤 |
|---|---|---|
| `node_modules/`、`debug.log` | 已被忽略，因此完全不会出现 | 2 |
| `assets/logo.png` | 二进制文件，因此只列出路径 | 3 |
| `config/deploy.pem` | 包含私钥，因此内容被省略 | 4 |
| `src/cart.ts` | 注释和函数体被省略 | 5 |
| `src/item.ts` | 没有变化，因为压缩会保留类型 | 5 |

如果不加这两个选项，`src/cart.ts` 会完整输出。

## 各步骤详解

### 1. 加载设置 {#load-settings}

Repomix 从默认值开始，先应用配置文件，再应用命令行选项。它使用当前目录中的配置文件，如果没有，则使用全局配置文件。如果配置文件和命令行指定了同一项设置，以命令行为准。`--include` 和 `--ignore` 的模式会添加到配置文件的模式中。

参见[配置](/zh-cn/guide/configuration)和[命令行选项](/zh-cn/guide/command-line-options)。

### 2. 查找文件 {#find-files}

Repomix 会遍历文件夹。如果你通过 `--include` 或配置文件设置了包含模式，则只选取至少匹配其中一个模式的文件。然后排除符合以下任意一项的内容：

- 内置列表，例如 `node_modules` 和锁文件
- `.gitignore`、`.ignore` 和 `.repomixignore`
- 你自己设置的忽略模式

忽略规则同样适用于匹配包含模式的文件。文件无需提交到 Git 也能打包。Repomix 还会排除自己的输出文件。不过，使用 `--include-diffs` 时，diff 中仍可能包含被排除文件的更改。

参见[包含模式](/zh-cn/guide/configuration#包含模式)和[忽略模式](/zh-cn/guide/configuration#忽略模式)。

### 3. 读取文件 {#read-files}

Repomix 不会包含以下文件的内容：

- 二进制文件，例如图片和归档文件
- 超过 50 MB 的文件，可通过 `input.maxFileSize` 修改此上限
- 无法解码为文本的文件

打包本地文件夹时，这些文件的路径仍会保留在目录结构中。

如果配置文件中设置了[文件处理器](/zh-cn/guide/configuration#文件处理器)，你指定的命令会在这一步转换匹配的文件，早于敏感信息检查。使用 `--include-diffs` 或 `--include-logs` 时，Repomix 还会从 Git 读取改动或提交历史。

参见[二进制文件处理](/zh-cn/guide/configuration#二进制文件处理)。

### 4. 检查敏感信息 {#check-secrets}

Repomix 使用 [Secretlint](https://github.com/secretlint/secretlint) 查找 API 密钥、访问令牌和私钥等敏感信息。一旦发现，就会省略该文件的内容，并在终端中显示文件名。对于 Git diff 和日志，它只显示警告，仍会将其保留在输出中。

此检查默认开启。即便如此，分享输出之前仍请自行检查。

参见[安全性](/zh-cn/guide/security)。

### 5. 处理内容 {#process-contents}

默认情况下，Repomix 会保留每个文件的文本，只去掉开头和结尾的空白。以下选项会做更多改动，并按此顺序执行：

1. `--remove-comments`：在支持的语言中[移除注释](/zh-cn/guide/comment-removal)。
2. `--compress`：用 Tree-sitter 解析代码，保留结构，省略大部分函数体。最多可将代码的 token 数量减少 70%。不支持的语言的文件不会被压缩。参见[代码压缩](/zh-cn/guide/code-compress)。
3. `--truncate-base64`：缩短较长的 Base64 数据。
4. `--remove-empty-lines`：移除空行。
5. `--output-show-line-numbers`：添加行号，但你选择压缩的文件除外。

如果只想压缩部分文件夹，或者只列出某个文件夹而不包含其内容，请使用[按文件设置包含级别](/zh-cn/guide/configuration#按文件设置包含级别)。

### 6. 写入输出 {#write-output}

输出依次包含简短的摘要、目录结构，以及每个文件的路径和内容。如果你要求包含 Git diff 和日志，它们会排在文件之后。有 Git 历史可用时，改动最频繁的文件排在最后。

默认以 XML 格式写入 `repomix-output.xml`。你可以选择其他[输出格式](/zh-cn/guide/output)，用 `--stdout` 输出到终端，或者用 `--copy` 将结果同时复制到剪贴板。

使用 `--split-output 1mb` 时，Repomix 会写入多个带编号的文件，每个都不超过该大小。它会尽量让同一文件夹的内容保持在一起，并且绝不会把一个文件切成两半。如果仅单个文件就超过了指定大小，Repomix 会报错并停止。每个部分都有自己的摘要，并且只列出该部分中的文件。参见[将输出拆分为多个文件](/zh-cn/guide/usage#将输出拆分为多个文件)。

### 7. 统计 token {#count-tokens}

Repomix 在你的电脑上统计 token，默认使用 OpenAI 的 `o200k_base` 编码。对于 Claude、Gemini 等其他模型，这个数字是估算值。总数涵盖整个输出，包括摘要和目录结构。

`--token-budget` 会在写入输出之后检查。如果总数超过上限，命令会以错误结束，但输出文件会保留。

参见 [Token 数量优化](/zh-cn/guide/usage#token-数量优化)和[文件太大时怎么办](/zh-cn/guide/faq#生成文件太大怎么办)。

## 远程仓库有什么不同

使用 `--remote` 时，Repomix 会先把仓库下载到你电脑上的临时文件夹，然后在那里执行同样的步骤。不同之处如下：

- **网络**：Repomix 会尽可能从 GitHub 下载归档文件，否则用 Git 克隆仓库。之后的步骤都在你的电脑上运行。
- **设置**：除非你[选择信任](/zh-cn/guide/security#remote-repository-config-trust)，否则不会加载仓库自带的 `repomix.config.*`。命令行选项仍然有效，而你的全局配置只在没有加载仓库配置时使用。
- **文件处理器**：[文件处理器](/zh-cn/guide/configuration#文件处理器)只有在你信任仓库配置时才会运行，即使它们是在你的全局配置中设置的。
- **Git 信息**：无法获取 diff 和提交日志，也无法按改动频率排序。
- **二进制文件**：通过 GitHub 归档下载时，`.png` 等带有二进制扩展名的文件也不会出现在目录结构中。
- **输出**：结果保存在当前目录，临时文件夹会被删除。

参见[将 GitHub 仓库转换为单个文本文件](/zh-cn/guide/remote-repository-processing)。

[repomix.com](https://repomix.com/zh-cn/) 则不同：打包在服务器上进行。它如何处理你的文件，请参见[隐私政策](/zh-cn/guide/privacy)。

## 相关资源

- [基本用法](/zh-cn/guide/usage) - 常见任务的命令
- [常见问题和故障排除](/zh-cn/guide/faq) - 为什么缺少文件，以及如何缩小输出
- [作为库使用 Repomix](/zh-cn/guide/development/using-repomix-as-a-library) - 在自己的代码中运行 Repomix
