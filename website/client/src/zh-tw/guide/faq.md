---
title: 常見問題與疑難排解
description: 解答 Repomix 關於私有儲存庫、C# 和 Python 支援、MCP 相容 agent、輸出格式、減少 token、安全檢查與 AI 工作流程的常見問題。
---

# 常見問題與疑難排解

本頁協助你選擇合適的 Repomix 工作流程、減少過大的輸出，並為 AI 助手準備程式碼庫上下文。

## 常見問題

### Repomix 用來做什麼？

Repomix 會將儲存庫打包成一個 AI 友善檔案。你可以把完整程式碼庫上下文交給 ChatGPT、Claude、Gemini 等助手，用於程式碼審查、錯誤排查、重構、文件與入門導覽。

### 有了 Claude Code、Grok Build（原 Cursor）或 GitHub 連接器，還需要 Repomix 嗎？

很多時候不需要。Claude Code 和 Grok Build（原 Cursor）等程式開發 agent 會在工作過程中自行搜尋和讀取專案檔案，日常編輯和除錯不需要事先打包。如果程式碼在 GitHub 上，而你使用的 AI 聊天工具可以連接 GitHub，連接器可能也就夠用了。

以下情況適合使用 Repomix：

- **AI 無法存取程式碼。** 例如，你使用的是沒有連接器的聊天工具或本機模型，或者程式碼不在 GitHub 上。
- **你想精確決定模型讀取哪些內容**，或者把同樣的輸入交給多個模型或多個人。
- **問題涉及整個程式碼庫**，例如它的架構，而且打包後的檔案放得進上下文視窗。

打包後的檔案只反映打包當時的程式碼，程式碼變更後請重新打包。

兩者也可以一起使用：透過 [MCP 伺服器](/zh-tw/guide/mcp-server)或 [Claude Code 外掛](/zh-tw/guide/claude-code-plugins)，agent 可以自行執行 Repomix，例如讀取你沒有 clone 的 GitHub 儲存庫。

### Repomix 和 gitingest 有什麼不同？

兩者都能把儲存庫或本機資料夾轉換成供 LLM 使用的文字，差別在於執行方式和其他功能。如果只是快速查看一個公開的 GitHub 儲存庫，用哪個都可以。

以下情況較適合使用 [Gitingest](https://github.com/coderamp-labs/gitingest)：

- 想把 GitHub URL 中的 `hub` 改成 `ingest` 來開啟儲存庫
- 想透過 GitHub 資料夾的 URL 只打包該資料夾（Repomix 會忽略 URL 中的資料夾，需要使用 `--include`）
- 想用 GitHub token 在瀏覽器中讀取私有儲存庫（repomix.com 只接受公開儲存庫的 URL）
- 想從 Python 或 Jupyter Notebook 中呼叫

以下情況較適合使用 Repomix：

- 想用 [`--compress`](/zh-tw/guide/code-compress) 只保留程式碼的結構，或把輸出拆分成多個檔案
- 想在執行命令時檢查檔案中是否有[敏感資訊](/zh-tw/guide/security)
- 想在 XML、Markdown、JSON 和純文字之間選擇
- 想讓 AI agent 透過 [MCP 伺服器](/zh-tw/guide/mcp-server)打包和搜尋程式碼

### Repomix 支援私有儲存庫嗎？

支援。在本機已有存取權限的 checkout 中執行 Repomix：

```bash
repomix
```

分享給外部 AI 服務前，請先檢查產生的檔案。

### 可以不 clone 就處理公開 GitHub 儲存庫嗎？

可以。使用 `--remote` 並傳入短寫或完整 URL：

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

GitHub URL 可以指定分支、標籤或提交。如果 URL 包含子資料夾路徑，CLI 會發出警告，忽略該路徑並打包整個儲存庫。若要選擇資料夾，請使用 `--include "path/**"`。

### 應該選擇哪種輸出格式？

不確定時先使用預設 XML。Markdown 適合可讀對話，JSON 適合自動化，純文字適合最大相容性。

```bash
repomix --style markdown
repomix --style json
```

請參考[輸出格式](/zh-tw/guide/output)。

### 如何變更輸出格式？

使用 `--style` 選項：

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

詳細比較請參考[輸出格式](/zh-tw/guide/output)。

### 可以為 AI 助手加入自訂指令嗎？

可以。在 `repomix.config.json` 中使用 `output.instructionFilePath`，或提供標頭文字，就能在輸出中加入專案專屬的說明。它適合用來說明程式碼規範、架構、審查目標和回答要求。

範例請參考[自訂指令](/zh-tw/guide/custom-instructions)。

## 減少 token 使用量

### 產生的檔案太大怎麼辦？

只打包與你的問題相關的資料夾，然後再縮小剩下的內容。如果 AI 工具提示 token 過多，或者檔案放不進上下文視窗，請依序執行以下步驟，放得下就可以停止。

1. **測量。** `repomix --token-count-tree 1000` 會顯示 token 數不少於 1,000 的資料夾和檔案。總數顯示在 **Pack Summary** 中。Repomix 預設使用 OpenAI 的編碼（`o200k_base`）計算 token。對於 Claude、Gemini 等其他模型，這個數字只是估算值，請留一些餘裕。
2. **縮小範圍。** 保留問題所需的內容，去掉測試、自動產生的檔案和資料：`repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`
3. **壓縮。** `--compress` 會保留程式碼的結構，省略大部分函式主體。它最多可將程式碼的 token 數量減少 70%，但打包整個儲存庫時，大多數儲存庫的降幅都低於 70%。以不支援的語言撰寫的檔案不會被壓縮。如果模型需要閱讀具體邏輯，例如尋找錯誤或重寫函式，請不要使用。你也可以[只壓縮部分資料夾](/zh-tw/guide/configuration#每個檔案的包含層級)。
4. **移除註解。** 如果註解中沒有模型需要的資訊，請加上 `--remove-comments`。
5. **拆分。** 當工具因為檔案大小（MB）而拒絕檔案時，可以使用 `--split-output 1mb`。將所有部分一起傳送並不會節省 token。
6. **設定上限。** 使用 `--token-budget 100000` 時，Repomix 會先寫入輸出，如果總數超過 100,000 個 token，則以錯誤結束。可以在腳本和 CI 中使用，以便及早發現輸出過大。

### `--compress` 做什麼？

`--compress` 會保留 import、export、類別、函式、介面等重要結構，同時移除許多實作細節。它適合讓模型理解架構和整體關係。

### 應該移除註解嗎？

如果註解造成干擾或占用過多 token，請使用 `--remove-comments`。如果註解包含領域知識、API 約定、警告或重要的實作原因，請保留。

支援的行為請參考[註解移除](/zh-tw/guide/comment-removal)。

## 安全與隱私

### CLI 會上傳我的程式碼嗎？

Repomix CLI 在本機執行，並在你的機器上寫入輸出檔案。網站與瀏覽器擴充功能有不同流程，請查看[隱私權政策](/zh-tw/guide/privacy)。

### Repomix 如何避免包含密鑰？

Repomix 使用基於 Secretlint 的安全檢查。請把它視為額外防護，並一律人工檢查輸出。

### 應該把整個私有程式碼庫傳送給 AI 助手嗎？

只傳送你所屬組織允許與該 AI 供應商分享的程式碼。對於敏感專案，請使用範圍更小的 include 模式，移除不必要的檔案，並檢查產生的輸出。可以的話，請使用企業級管控功能或團隊核准的本機模型。

## 疑難排解

### 為什麼輸出中缺少檔案？

Repomix 會遵守 `.gitignore`、預設 ignore 規則和自訂 ignore 模式。請檢查 `repomix.config.json`、`--ignore` 與 git ignore 設定。常見的鎖定檔預設會被忽略。Repomix 也不會輸出二進位檔案、超過 50 MB（預設上限，可透過 `input.maxFileSize` 設定）的檔案，以及安全檢查發現敏感資訊的檔案的內容。

### 為什麼 Repomix 包含了我不想要的檔案？

加入 ignore 模式：

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

如果希望每次都生效，請把 ignore 模式儲存到 `repomix.config.json`。

### 如何讓團隊得到可重現的輸出？

建立並提交共享設定：

```bash
repomix --init
```

### 如何在 CI 中使用 Repomix？

使用 GitHub Actions 整合，可以在工作流程中產生打包後的輸出。它適合自動審查、建立構件，或在受控流水線中進行 AI 分析。官方 Action 預設會壓縮程式碼，因此大部分函式主體會被省略。如需關閉壓縮，請設定 `compress: false`，並確認設定檔中的 `output.compress` 和 `output.patterns` 沒有重新啟用壓縮。

請參考[在 GitHub Actions 中使用 Repomix](/zh-tw/guide/github-actions)。

## 其他常見問題

### Repomix 支援 C#、Python、Java、Go、Rust 或其他語言的 repository 嗎？

支援。Repomix 會讀取專案檔案並將其格式化為適合 AI 工具使用的內容，因此可以打包任何程式語言編寫的 repository。CLI 需要 Node.js 22.18.0 或更高版本。一些進階功能，例如基於 Tree-sitter 的程式碼壓縮，會取決於對應語言的 parser 支援情況。

### 可以將 Repomix 與 Hermes Agent、OpenClaw 或其他 MCP 相容 agent 一起使用嗎？

可以。Repomix 可以作為 MCP server 執行：

```bash
npx -y repomix --mcp
```

對於 Hermes Agent，請在 `~/.hermes/config.yaml` 中將 Repomix 加入為 stdio MCP server：

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

對於 OpenClaw 或其他 MCP 相容 agent，請在其設定外部 stdio MCP server 的位置使用相同的 command 和 args。如果你的助理支援 Agent Skills，也可以使用 [Repomix Explorer Skill](/zh-tw/guide/repomix-explorer-skill)。

對於 Claude Code，請改用專用的 Repomix Explorer 外掛：

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

此外掛提供 `/repomix-explorer:explore-local` 等斜線命令。請參閱 [Claude Code 外掛](/zh-tw/guide/claude-code-plugins)。

### 如何用 Repomix 幫助 AI 助理理解新的 library 或 framework？

打包該 library 的 repository 或文件，然後把輸出作為參考資料交給 AI 助理：

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

如果需要重複使用，也可以產生可重用的 Agent Skills 目錄：

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### 如何排除 CSS、測試、建置輸出或其他噪音檔案？

一次性命令可以使用 `--ignore`：

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

如果只想保留特定 source 或 docs 路徑，請使用 `--include`：

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

### Repository 大小有限制嗎？

CLI 沒有固定的 repository 大小限制，但非常大的 repository 可能會受到記憶體、檔案大小，以及 AI 工具上傳和 context 限制的影響。對於大型專案，建議先使用目標明確的 include pattern，檢查 token 較大的檔案，並在需要時拆分輸出：

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

### 為什麼 `--include` 不會包含 `node_modules`、建置目錄或被忽略路徑中的檔案？

`--include` 會縮小 Repomix 嘗試打包的檔案範圍，但 ignore 規則仍然生效。檔案仍可能被 `.gitignore`、`.ignore`、`.repomixignore`、內建預設模式或 `repomix.config.json` 排除。進階情境可以考慮 `--no-gitignore` 或 `--no-default-patterns`，但要謹慎使用，因為它們可能會包含 dependencies、build artifacts 或其他噪音檔案。

## 相關資源

- [基本用法](/zh-tw/guide/usage)
- [命令列選項](/zh-tw/guide/command-line-options)
- [程式碼壓縮](/zh-tw/guide/code-compress)
- [安全](/zh-tw/guide/security)
