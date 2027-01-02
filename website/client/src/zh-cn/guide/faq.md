---
title: 常见问题和故障排除
description: 解答 Repomix 关于私有仓库、远程 GitHub 仓库、C# 和 Python 支持、MCP 兼容 agent、输出格式、减少 token、安全检查和 AI 工作流的常见问题。
---

# 常见问题和故障排除

本页帮助你选择合适的 Repomix 工作流，减少过大的输出，并为 AI 助手准备代码库上下文。

## 常见问题

### Repomix 用来做什么？

Repomix 将仓库打包成一个便于 AI 阅读的文件，让 AI 助手了解代码库的整体情况，无需手动复制文件。它适用于代码审查、缺陷排查、制定重构计划、新成员入门、编写文档、安全分析和架构评审。

### 有了 Claude Code、Grok Build（原 Cursor）或 GitHub 连接器，还需要 Repomix 吗？

很多时候不需要。Claude Code 和 Grok Build（原 Cursor）等编程 agent 会在工作过程中自行搜索和读取项目文件，日常编辑和调试无需事先打包。如果代码在 GitHub 上，而你使用的 AI 聊天工具可以连接 GitHub，那么连接器可能也够用。

以下情况适合使用 Repomix：

- **AI 无法访问代码。** 例如，你使用的是没有连接器的聊天工具或本地模型，或者代码不在 GitHub 上。
- **你想精确决定模型读取哪些内容**，或者把同样的输入交给多个模型或多个人。
- **问题涉及整个代码库**，例如它的架构，并且打包后的文件能放进上下文窗口。

打包后的文件只反映打包时的代码，代码更改后请重新打包。

两者也可以一起使用：借助 [MCP 服务器](/zh-cn/guide/mcp-server)或 [Claude Code 插件](/zh-cn/guide/claude-code-plugins)，agent 可以自行运行 Repomix，例如读取你没有克隆的 GitHub 仓库。

### Repomix 和 gitingest 有什么区别？

两者都能把仓库或本地文件夹转换成供 LLM 使用的文本，区别在于运行方式和其他功能。如果只是快速查看一个公开的 GitHub 仓库，用哪个都可以。

以下情况更适合使用 [Gitingest](https://github.com/coderamp-labs/gitingest)：

- 想把 GitHub URL 中的 `hub` 改成 `ingest` 来打开仓库
- 想通过 GitHub 文件夹的 URL 只打包该文件夹（Repomix 会忽略 URL 中的文件夹，需要使用 `--include`）
- 想用 GitHub token 在浏览器中读取私有仓库（repomix.com 只接受公开仓库的 URL）
- 想从 Python 或 Jupyter Notebook 中调用

以下情况更适合使用 Repomix：

- 想用 [`--compress`](/zh-cn/guide/code-compress) 只保留代码的结构，或把输出拆分成多个文件
- 想在运行命令时检查文件中是否有[敏感信息](/zh-cn/guide/security)
- 想在 XML、Markdown、JSON 和纯文本之间选择
- 想让 AI agent 通过 [MCP 服务器](/zh-cn/guide/mcp-server)打包和搜索代码

### Repomix 支持私有仓库吗？

支持。在本机已有访问权限的 checkout 中运行 Repomix：

```bash
repomix
```

Repomix 使用本地文件系统和 Git 配置。在分享给外部 AI 服务前，请先检查生成文件。

### 可以不克隆就处理公开 GitHub 仓库吗？

可以。使用 `--remote` 并传入简写形式 `owner/repo` 或完整 URL：

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

GitHub URL 可以指定分支、标签或提交。如果 URL 包含子文件夹路径，CLI 会发出警告，忽略该路径并打包整个仓库。要选择文件夹，请使用 `--include "path/**"`。

### 应该选择哪种输出格式？

如果不确定该选哪种格式，请先使用默认的 XML 格式。

```bash
repomix
```

XML 适合 Claude 等善于解析标签结构的模型。如果需要人工阅读或编辑打包后的文件，请使用 Markdown。如果要让其他程序处理输出，请使用 JSON。如果只需要最简单的格式，请使用纯文本。

### 如何更改输出格式？

使用 `--style` 选项：

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

详细比较请参见[输出格式](/zh-cn/guide/output)。

### 可以为 AI 助手添加自定义指令吗？

可以。在 `repomix.config.json` 中使用 `output.instructionFilePath`，或提供头部文本，即可在输出中加入项目专属的说明。它适合用来说明编码规范、架构、审查目标和回答要求。

示例请参见[自定义指令](/zh-cn/guide/custom-instructions)。

## 减少 token 使用量

### 生成文件太大怎么办？

只打包与你的问题相关的文件夹，然后再缩小剩下的内容。如果 AI 工具提示 token 过多，或者文件放不进上下文窗口，请按顺序执行以下步骤，放得下就可以停止。

1. **测量。** `repomix --token-count-tree 1000` 会显示 token 数不少于 1,000 的文件夹和文件。总数显示在 **Pack Summary** 中。Repomix 默认使用 OpenAI 的编码（`o200k_base`）计算 token。对于 Claude、Gemini 等其他模型，这个数字只是估算值，请留出一些余量。
2. **缩小范围。** 保留问题所需的内容，去掉测试、自动生成的文件和数据：`repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`
3. **压缩。** `--compress` 会保留代码的结构，省略大部分函数体。它最多可将代码的 token 数量减少 70%，但打包整个仓库时，大多数仓库的降幅都低于 70%。使用不受支持语言编写的文件不会被压缩。如果模型需要阅读具体逻辑，例如查找缺陷或重写函数，请不要使用。你也可以[只压缩部分文件夹](/zh-cn/guide/configuration#按文件设置包含级别)。
4. **移除注释。** 如果注释中没有模型需要的信息，请加上 `--remove-comments`。
5. **拆分。** 当工具因为文件大小（MB）而拒绝文件时，可以使用 `--split-output 1mb`。把所有部分一起发送并不能节省 token。
6. **设置上限。** 使用 `--token-budget 100000` 时，Repomix 会先写入输出，如果总数超过 100,000 个 token，则以错误结束。可以在脚本和 CI 中使用，以便及时发现输出过大。

### `--compress` 做什么？

`--compress` 使用 Tree-sitter 保留 import、export、类、函数、接口、方法签名等重要结构，同时移除实现细节。它适合让模型理解架构和整体关系。

### 应该移除注释吗？

如果注释造成干扰或占用过多 token，请使用 `--remove-comments`。如果注释包含领域知识、API 约定、警告或重要的实现原因，请保留。

支持的行为请参见[注释移除](/zh-cn/guide/comment-removal)。

## 安全和隐私

### CLI 会上传我的代码吗？

Repomix CLI 在本地运行，并在你的机器上写入输出文件。网站和浏览器扩展有不同流程，请查看[隐私政策](/zh-cn/guide/privacy)。

### Repomix 如何避免包含密钥？

Repomix 在打包前使用 Secretlint 检测敏感信息。这只是一项额外的防护措施。将私有代码发送给 AI 提供商之前，请务必亲自检查输出。

### 应该把整个私有代码库发送给 AI 助手吗？

只发送你所在组织允许与该 AI 提供商共享的代码。对于敏感项目，请使用范围更小的 include 模式，移除不必要的文件，并检查生成的输出。如有可能，请使用企业级管控功能或团队批准的本地模型。

## 故障排除

### 为什么输出中缺少文件？

Repomix 会遵守 `.gitignore`、默认 ignore 规则和自定义 ignore 模式。请检查 `repomix.config.json`、`--ignore` 和 git ignore 设置。常见的锁文件默认会被忽略。Repomix 也不会输出二进制文件、超过 50 MB（默认上限，可通过 `input.maxFileSize` 设置）的文件以及安全检查发现敏感信息的文件的内容。

在 Git 的默认设置下，`git ls-files | repomix --stdin` 会跳过文件名包含中文等非 ASCII 字符的文件（例如 `配置.ts`），而且不会给出警告。请改用 `git -c core.quotePath=false ls-files | repomix --stdin`。

### 为什么 Repomix 包含了我不想要的文件？

添加 ignore 模式：

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

如果希望每次都生效，请把 ignore 模式保存到 `repomix.config.json`。

### Repomix 报错 `toSorted is not a function` 或 `No such built-in module`

Node.js 版本太旧。请用 `node --version` 查看版本，然后安装符合[系统要求](/zh-cn/guide/installation#系统要求)的版本。即使终端里的警告提到的是 Node.js 20，也请以该页面为准。

### 为什么 `npx repomix` 运行的是旧版本，或者报错 `Cannot find module`？

- **运行的是旧版本**：如果项目中或全局安装了 Repomix，`npx repomix` 会使用已安装的版本。请运行 `npx repomix@latest`，或更新已安装的版本。
- **`Cannot find module` 的路径中包含 `_npx`**：npx 保存的副本很可能不完整。运行 `npm config get cache`，删除所显示文件夹中的 `_npx` 文件夹，然后重试。`npm cache clean --force` 不会删除 `_npx`。

### `--remote` 报错 `Failed to clone repository`

请查看错误信息下面的几行：

- **`not found` 或 `could not read Username`**：URL 有误，或者你电脑上的 Git 无法访问该仓库。请确认 `git ls-remote <仓库 URL>` 能够成功执行，并且不会要求输入用户名或密码。参见[私有仓库](/zh-cn/guide/remote-repository-processing#私有仓库)。
- **`Cloning into '...'` 之后没有任何内容**：很可能是超过了 30 秒的时限，Repomix 终止了 Git。仓库较大、网络较慢、服务器没有响应，或者 SSH 正在等待输入（例如是否信任新主机）时，都会出现这种情况。请自行克隆仓库，然后在其中运行 Repomix：

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  如需打包特定的分支或标签，请在 `git clone` 中加上 `--branch <名称>`。

  请只对你信任的仓库这样做，因为 Repomix 会[加载运行目录中的配置文件](/zh-cn/guide/remote-repository-processing#安全性)。

### `Output size exceeds JavaScript string limit`

输出内容太多，无法生成单个文件。错误信息会列出最大的几个文件。请用 `--ignore` 排除不需要的文件。如果全部都需要，可以试试 `--split-output 50mb`，它会把输出写入多个文件。如果仍然报错，请逐个文件夹打包。如果要交给 AI 聊天工具，还需要[大幅缩小输出](#生成文件太大怎么办)。

### Repomix 非常慢、像是卡住了，或者以 `Killed` 结束

请先运行 `npx repomix@latest`，因为某些旧版本可能会在特定文件上卡住。如果没有改善：

- **文件太多或太大**：原因通常是数据文件和自动生成的文件。请用 `--ignore` 排除它们，或者只打包一个文件夹，例如 `repomix src`。
- **使用 `--compress` 时很慢**：压缩大文件需要的时间长得多。请排除这些文件，或者不使用 `--compress`。
- **`Killed` 或退出码 137**：进程被外部终止，通常是因为占用了太多内存。这在 Docker 和 CI 中很常见。请减少要打包的文件，或提高内存上限。

进度行中显示的文件不一定就是导致问题的文件。如果找到了真正有问题的文件，请将其排除并[反馈问题](https://github.com/yamadashy/repomix/issues)。

### 如何让团队得到可复现的输出？

将团队共用的输出设置、包含和忽略模式以及自定义指令写入 `repomix.config.json` 并提交该文件。

```bash
repomix --init
```

之后，在本地开发和 CI 中都从同一个项目根目录运行 `repomix`。

### 如何在 CI 中使用 Repomix？

使用 GitHub Actions 集成，可以在工作流中生成打包后的输出。它适合自动审查、创建构件，或在受控流水线中进行 AI 分析。官方 Action 默认会压缩代码，因此大部分函数体会被省略。如需关闭压缩，请设置 `compress: false`，并确认配置文件中的 `output.compress` 和 `output.patterns` 没有重新启用压缩。

参见[在 GitHub Actions 中使用 Repomix](/zh-cn/guide/github-actions)。

## 其他常见问题

### Repomix 支持 C#、Python、Java、Go、Rust 或其他语言的仓库吗？

支持。Repomix 会读取项目文件并将其格式化为适合 AI 工具使用的内容，因此可以打包任何编程语言编写的仓库。CLI 需要 Node.js 22.18.0 或更高版本。一些高级功能，例如基于 Tree-sitter 的代码压缩，会取决于对应语言的解析器支持情况。运行环境要求请参见[安装](/zh-cn/guide/installation)。

### 可以将 Repomix 与 Hermes Agent、OpenClaw 或其他 MCP 兼容 agent 一起使用吗？

可以。将 Repomix 作为 MCP 服务器运行后，agent 可以在会话中直接调用 Repomix 工具来获取打包后的代码。

```bash
npx -y repomix --mcp
```

对于 Hermes Agent，请在 `~/.hermes/config.yaml` 中将 Repomix 添加为 stdio MCP 服务器：

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

在 OpenClaw 或其他兼容 MCP 的 agent 中配置外部 stdio MCP 服务器时，请使用相同的命令和参数。具体格式请查看该 agent 的 MCP 文档。

如果你的助手支持 Agent Skills 格式，也可以安装 [Repomix Explorer Skill](/zh-cn/guide/repomix-explorer-skill)，无需配置 MCP 就能用自然语言探索本地或远程仓库。

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

该指南还提供了适用于 Hermes Agent 的 `hermes skills install` 命令。

对于 Claude Code，请改用专用的 Repomix Explorer 插件：

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

该插件提供 `/repomix-explorer:explore-local` 等斜杠命令。请参阅 [Claude Code 插件](/zh-cn/guide/claude-code-plugins)。

### 如何用 Repomix 帮助 AI 助手理解新的库或框架？

打包该库的仓库或文档，然后把输出作为参考资料交给 AI 助手：

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

如果需要在 Claude 中反复查阅这些资料，可以生成一个可复用的 [Agent Skills](/zh-cn/guide/agent-skills-generation) 目录。

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### 如何排除 CSS、测试、构建输出或其他噪音文件？

一次性命令可以使用 `--ignore`：

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

如果只想保留特定源码或文档路径，请使用 `--include`：

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

将这些模式保存到 `repomix.config.json` 中，以便团队成员生成相同的输出。Repomix 会将 `--include` 指定的模式与配置文件中 `include` 列表里的模式合并。如果想在每次运行时单独限定文件范围，请不要在共享配置中设置 `include`。

### 仓库大小有限制吗？

CLI 没有固定的仓库大小限制，但非常大的仓库可能会受到内存、文件大小，以及 AI 工具上传和上下文限制的影响。对于大型项目，建议先使用目标明确的包含模式，检查 token 数较多的文件，并在需要时拆分输出：

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

快速查看公开仓库或上传小文件时，使用网站更方便。处理大型仓库、私有仓库或需要团队重复执行的工作流时，请使用本地 CLI。

### 为什么 `--include` 不会包含 `node_modules`、构建目录或被忽略路径中的文件？

`--include` 会缩小 Repomix 尝试打包的文件范围，但 ignore 规则仍然生效。文件仍可能被 `.gitignore`、`.ignore`、`.repomixignore`、内置默认模式或 `repomix.config.json` 排除。请先检查是哪条规则排除了你需要的文件。高级场景可以考虑 `--no-gitignore` 或 `--no-default-patterns`，但要谨慎使用，因为它们可能会包含依赖、构建产物或其他噪音文件。

## 相关资源

- [基本用法](/zh-cn/guide/usage)
- [命令行选项](/zh-cn/guide/command-line-options)
- [提示示例](/zh-cn/guide/prompt-examples)
- [使用场景](/zh-cn/guide/use-cases)
- [代码压缩](/zh-cn/guide/code-compress)
- [安全](/zh-cn/guide/security)
