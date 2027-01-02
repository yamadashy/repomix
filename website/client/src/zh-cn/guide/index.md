---
title: Repomix 入门指南
description: 用 Repomix 将代码库打包成一个文件，附加到 ChatGPT、Claude 或 Gemini，然后提出第一个问题。本文还介绍文件太大时该怎么办。
---

# Repomix 入门指南

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix 是一个将代码库打包成单个 AI 友好文件的工具。它专为帮助你将代码提供给大型语言模型（如 ChatGPT、Claude、Gemini、Grok、DeepSeek、Perplexity、Gemma、Llama 等）而设计。

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## 快速开始

在你的项目目录中运行以下命令：

```bash
npx repomix@latest
```

就这么简单！你会在当前目录中找到一个 `repomix-output.xml` 文件，其中包含了以 AI 友好格式整理的整个代码库。

## 将代码库交给 ChatGPT、Claude 或 Gemini {#give-your-codebase-to-an-ai}

任何支持附加文件的 AI 聊天工具，步骤都相同。

1. **打包代码。** 在项目中运行 `npx repomix@latest`。对于 GitHub 上的仓库，你也可以[使用 repomix.com 或仓库 URL](/zh-cn/guide/remote-repository-processing)。
2. **附加文件。** 开始一个新对话，附加从 repomix.com 下载的文件或 `repomix-output.xml`。不要粘贴其内容，因为整个代码库通常太长，消息框装不下。
3. **说明你的需求。** 写明任务，并要求给出文件路径，以便核对回答：

   ```text
   附件是打包成单个文件的整个仓库。
   我想添加通过电子邮件重置密码的功能。
   需要修改哪些文件？为什么？请给出文件路径。
   先不要写代码。
   ```

如果工具不接受 `.xml` 文件，可以用 `--style plain -o repomix-output.txt` 生成 `.txt` 文件，或用 `--style markdown -o repomix-output.md` 生成 `.md` 文件。

**如果只是几个小文件**，也可以改用粘贴。`--copy` 还会将结果复制到剪贴板：

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**如果文件太大**，请用 `--include` 只打包与你的问题相关的文件夹。其他方法见[生成文件太大](/zh-cn/guide/faq#生成文件太大怎么办)。

支持的文件类型和大小限制取决于所用工具和订阅方案。请查看 [ChatGPT](https://help.openai.com/zh-hans-cn/articles/8555545-uploading-files-audio-and-videos-to-chatgpt)、[Claude](https://support.claude.com/zh-CN/articles/8241126) 和 [Gemini](https://support.google.com/gemini/answer/14903178?hl=zh-CN) 的官方帮助。

附加文件会将其内容发送给相应的服务。`repomix` 命令会排除其中发现已知类型敏感信息的文件，但无法找出全部敏感信息，因此在分享私有代码之前请先检查该文件。请参阅[安全性](/zh-cn/guide/security)。

AI 将分析你的整个代码库并提供全面的见解：

![Repomix 使用示例1](/images/docs/repomix-file-usage-1.png)

在讨论具体修改时，AI 可以帮助生成代码。通过像 Claude 的 Artifacts 这样的功能，你甚至可以一次性接收多个相互依赖的文件：

![Repomix 使用示例2](/images/docs/repomix-file-usage-2.png)

## 为什么选择 Repomix？

Repomix 的优势在于能够搭配 ChatGPT、Claude、Gemini、Grok 等任何订阅服务使用，无需额外费用。它提供完整的代码库上下文，省去了逐个查看文件的麻烦，让分析更快速、更准确。

有了整个代码库作为上下文，Repomix 可以应用于各种场景，包括方案设计、Bug 排查、第三方库安全审计、文档生成等。

## 核心功能

- **AI 优化**：以 AI 易于理解的格式整理代码库
- **Token 计数**：统计 Token 使用量，方便管理 LLM 上下文窗口
- **Git 感知**：自动识别并遵循 `.gitignore` 和 `.git/info/exclude` 文件
- **注重安全**：使用 Secretlint 进行敏感信息检测
- **多种输出格式**：可选纯文本、XML 或 Markdown 格式

## 下一步

- [安装指南](/zh-cn/guide/installation)：了解安装 Repomix 的不同方式
- [使用指南](/zh-cn/guide/usage)：学习基本和高级功能
- [配置](/zh-cn/guide/configuration)：根据需求自定义 Repomix
- [安全功能](/zh-cn/guide/security)：了解安全检查详情
- [输出格式](/zh-cn/guide/output)：为 AI 模型选择最合适的输出格式
- [MCP 服务器](/zh-cn/guide/mcp-server)：将 Repomix 与 AI 助手直接集成

## 社区

加入我们的 [Discord 社区](https://discord.gg/wNYzTwZFku)：
- 获取 Repomix 使用帮助
- 分享你的使用经验
- 提出新功能建议
- 与其他用户交流

## 支持

发现问题或需要帮助？
- [在 GitHub 上提交问题](https://github.com/yamadashy/repomix/issues)
- 加入 Discord 服务器
- 查看[文档](https://repomix.com)
