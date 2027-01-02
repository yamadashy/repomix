---
title: Repomix 入門指南
description: 用 Repomix 將程式碼庫打包成一個檔案，附加到 ChatGPT、Claude 或 Gemini，然後提出第一個問題。本文也說明檔案太大時該怎麼辦。
---

# Repomix 入門指南

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix 是一個將程式碼庫打包成單個 AI 友好文件的工具。它專為幫助你將程式碼提供給大型語言模型（如 ChatGPT、Claude、Gemini、Grok、DeepSeek、Perplexity、Gemma、Llama 等）而設計。

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## 快速開始

在你的專案目錄中執行以下命令：

```bash
npx repomix@latest
```

就這麼簡單！你會在當前目錄中找到一個 `repomix-output.xml` 文件，其中包含了以 AI 友好格式整理的整個程式碼庫。

## 將程式碼庫交給 ChatGPT、Claude 或 Gemini {#give-your-codebase-to-an-ai}

任何支援附加檔案的 AI 聊天工具，步驟都相同。

1. **打包程式碼。** 在專案中執行 `npx repomix@latest`。對於 GitHub 上的儲存庫，你也可以[使用 repomix.com 或儲存庫 URL](/zh-tw/guide/remote-repository-processing)。
2. **附加檔案。** 開始一個新對話，附加從 repomix.com 下載的檔案或 `repomix-output.xml`。不要貼上它的內容，因為整個程式碼庫通常太長，訊息框放不下。
3. **說明你的需求。** 寫明任務，並要求列出檔案路徑，方便你核對回答：

   ```text
   附件是打包成單一檔案的整個儲存庫。
   我想加入透過電子郵件重設密碼的功能。
   需要修改哪些檔案？為什麼？請列出檔案路徑。
   先不要寫程式碼。
   ```

如果工具不接受 `.xml` 檔案，可以用 `--style plain -o repomix-output.txt` 產生 `.txt` 檔案，或用 `--style markdown -o repomix-output.md` 產生 `.md` 檔案。

**如果只是幾個小檔案**，也可以改用貼上。`--copy` 還會將結果複製到剪貼簿：

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**如果檔案太大**，請用 `--include` 只打包與你的問題相關的資料夾。其他方法請見[產生的檔案太大](/zh-tw/guide/faq#產生的檔案太大怎麼辦)。

支援的檔案類型和大小限制取決於所用工具和訂閱方案。請查看 [ChatGPT](https://help.openai.com/zh-hant/articles/8555545-uploading-files-audio-and-videos-to-chatgpt)、[Claude](https://support.claude.com/zh-TW/articles/8241126) 和 [Gemini](https://support.google.com/gemini/answer/14903178?hl=zh-TW) 的官方說明。

附加檔案會將其內容傳送給相應的服務。`repomix` 命令會排除其中發現已知類型敏感資訊的檔案，但無法找出所有敏感資訊，因此在分享私有程式碼之前請先檢查該檔案。請參閱[安全性](/zh-tw/guide/security)。

AI 將分析你的整個程式碼庫並提供全面的見解：

![Repomix 使用示例1](/images/docs/repomix-file-usage-1.png)

在討論具體修改時，AI 可以幫助生成程式碼。透過像 Claude 的 Artifacts 這樣的功能，你甚至可以一次性接收多個相互依賴的文件：

![Repomix 使用示例2](/images/docs/repomix-file-usage-2.png)

## 為什麼選擇 Repomix？

Repomix的強項在於可以與ChatGPT、Claude、Gemini、Grok等訂閱服務配合使用而無需擔心成本，同時提供完整的程式碼庫上下文，消除了檔案探索的需要——使分析更快速，往往也更準確。

透過將整個程式碼庫作為上下文，Repomix支援廣泛的應用場景，包括實作規劃、錯誤調查、第三方函式庫安全檢查、文件生成等等。

## 核心功能

- **AI 優化**：以 AI 易於理解的格式整理程式碼庫
- **令牌計數**：為 LLM 上下文限制提供令牌使用統計
- **Git 感知**：自動識別並遵循 `.gitignore` 和 `.git/info/exclude` 文件
- **注重安全**：使用 Secretlint 進行敏感資訊偵測
- **多種輸出格式**：可選純文字、XML 或 Markdown 格式

## 下一步

- [安裝指南](/zh-tw/guide/installation)：了解安裝 Repomix 的不同方式
- [使用指南](/zh-tw/guide/usage)：學習基本和進階功能
- [配置](/zh-tw/guide/configuration)：根據需求自定義 Repomix
- [安全功能](/zh-tw/guide/security)：了解安全檢查詳情
- [輸出格式](/zh-tw/guide/output)：為 AI 模型選擇最合適的輸出格式
- [MCP 伺服器](/zh-tw/guide/mcp-server)：將 Repomix 與 AI 助手直接整合

## 社區

加入我們的 [Discord 社區](https://discord.gg/wNYzTwZFku)：
- 獲取 Repomix 使用幫助
- 分享你的使用經驗
- 提出新功能建議
- 與其他用戶交流

## 支援

發現問題或需要幫助？
- [在 GitHub 上提交問題](https://github.com/yamadashy/repomix/issues)
- 加入 Discord 伺服器
- 查看[文檔](https://repomix.com)
