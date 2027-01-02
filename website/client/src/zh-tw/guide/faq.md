---
title: 常見問題與疑難排解
description: 解答 Repomix 關於私有儲存庫、遠端 GitHub 儲存庫、C# 和 Python 支援、MCP 相容 agent、輸出格式、減少 token、安全檢查與 AI 工作流程的常見問題。
---

# 常見問題與疑難排解

本頁協助你選擇合適的 Repomix 工作流程、減少過大的輸出，並為 AI 助手準備程式碼庫上下文。

## 常見問題

### Repomix 用來做什麼？

Repomix 將儲存庫打包成一個方便 AI 閱讀的檔案，讓 AI 助手瞭解程式碼庫的全貌，無須手動複製檔案。它適合用於程式碼審查、錯誤排查、規劃重構、協助新成員上手、撰寫文件、安全分析與架構審查。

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

Repomix 使用本機檔案系統和 Git 設定。分享給外部 AI 服務前，請先檢查產生的檔案。

### 可以不 clone 就處理公開 GitHub 儲存庫嗎？

可以。使用 `--remote` 並傳入簡寫形式 `owner/repo` 或完整 URL：

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

GitHub URL 可以指定分支、標籤或提交。如果 URL 包含子資料夾路徑，CLI 會發出警告，忽略該路徑並打包整個儲存庫。若要選擇資料夾，請使用 `--include "path/**"`。

### 應該選擇哪種輸出格式？

如果不確定該選哪種格式，請先使用預設的 XML 格式。

```bash
repomix
```

XML 適合 Claude 等擅長解析標籤結構的模型。如果需要由人閱讀或編輯打包後的檔案，請使用 Markdown。若要讓其他程式處理輸出，請使用 JSON。若只需要最簡單的格式，請使用純文字。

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

`--compress` 使用 Tree-sitter 保留 import、export、類別、函式、介面、方法簽章等重要結構，同時移除實作細節。它適合讓模型理解架構和整體關係。

### 應該移除註解嗎？

如果註解造成干擾或占用過多 token，請使用 `--remove-comments`。如果註解包含領域知識、API 約定、警告或重要的實作原因，請保留。

支援的行為請參考[註解移除](/zh-tw/guide/comment-removal)。

## 安全與隱私

### CLI 會上傳我的程式碼嗎？

Repomix CLI 在本機執行，並在你的機器上寫入輸出檔案。網站與瀏覽器擴充功能有不同流程，請查看[隱私權政策](/zh-tw/guide/privacy)。

### Repomix 如何避免包含密鑰？

Repomix 在打包前使用 Secretlint 偵測敏感資訊。這只是一項額外的防護措施。將私有程式碼傳送給 AI 供應商之前，請務必親自檢查輸出。

### 應該把整個私有程式碼庫傳送給 AI 助手嗎？

只傳送你所屬組織允許與該 AI 供應商分享的程式碼。對於敏感專案，請使用範圍更小的 include 模式，移除不必要的檔案，並檢查產生的輸出。可以的話，請使用企業級管控功能或團隊核准的本機模型。

## 疑難排解

### 為什麼輸出中缺少檔案？

Repomix 會遵守 `.gitignore`、預設 ignore 規則和自訂 ignore 模式。請檢查 `repomix.config.json`、`--ignore` 與 git ignore 設定。常見的鎖定檔預設會被忽略。Repomix 也不會輸出二進位檔案、超過 50 MB（預設上限，可透過 `input.maxFileSize` 設定）的檔案，以及安全檢查發現敏感資訊的檔案的內容。

在 Git 的預設設定下，`git ls-files | repomix --stdin` 會略過檔名含有中文等非 ASCII 字元的檔案（例如 `設定.ts`），而且不會顯示警告。請改用 `git -c core.quotePath=false ls-files | repomix --stdin`。

### 為什麼 Repomix 包含了我不想要的檔案？

加入 ignore 模式：

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

如果希望每次都生效，請把 ignore 模式儲存到 `repomix.config.json`。

### Repomix 出現 `toSorted is not a function` 或 `No such built-in module` 錯誤

Node.js 版本太舊。請用 `node --version` 查看版本，然後安裝符合[系統要求](/zh-tw/guide/installation#系統要求)的版本。即使終端機的警告提到的是 Node.js 20，也請以該頁面為準。

### 為什麼 `npx repomix` 執行的是舊版本，或出現 `Cannot find module` 錯誤？

- **執行的是舊版本**：如果專案中或全域已安裝 Repomix，`npx repomix` 會使用已安裝的版本。請執行 `npx repomix@latest`，或更新已安裝的版本。
- **`Cannot find module` 的路徑中含有 `_npx`**：npx 儲存的副本很可能不完整。執行 `npm config get cache`，刪除所顯示資料夾中的 `_npx` 資料夾，然後再試一次。`npm cache clean --force` 不會刪除 `_npx`。

### `--remote` 出現 `Failed to clone repository` 錯誤

請查看錯誤訊息下方的幾行：

- **`not found` 或 `could not read Username`**：URL 有誤，或你電腦上的 Git 無法存取該儲存庫。請確認 `git ls-remote <儲存庫 URL>` 能成功執行，而且不會要求輸入使用者名稱或密碼。請參考[私有儲存庫](/zh-tw/guide/remote-repository-processing#私有儲存庫)。
- **`Cloning into '...'` 之後沒有任何內容**：很可能是超過 30 秒的時限，Repomix 中止了 Git。儲存庫較大、網路較慢、伺服器沒有回應，或 SSH 正在等待輸入（例如是否信任新主機）時，都會發生這種情況。請自行複製（clone）儲存庫，然後在其中執行 Repomix：

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  如需打包特定的分支或標籤，請在 `git clone` 中加上 `--branch <名稱>`。

  請只對你信任的儲存庫這樣做，因為 Repomix 會[載入執行目錄中的設定檔](/zh-tw/guide/remote-repository-processing#安全性)。

### `Output size exceeds JavaScript string limit`

輸出內容太多，無法產生單一檔案。錯誤訊息會列出最大的幾個檔案。請用 `--ignore` 排除不需要的檔案。如果全部都需要，可以試試 `--split-output 50mb`，它會將輸出寫入多個檔案。如果仍然出現錯誤，請逐一打包各個資料夾。如果要交給 AI 聊天工具，還需要[大幅縮小輸出](#產生的檔案太大怎麼辦)。

### Repomix 非常慢、像是卡住了，或以 `Killed` 結束

請先執行 `npx repomix@latest`，因為某些舊版本可能會在特定檔案上卡住。如果沒有改善：

- **檔案太多或太大**：原因通常是資料檔和自動產生的檔案。請用 `--ignore` 排除它們，或只打包一個資料夾，例如 `repomix src`。
- **使用 `--compress` 時很慢**：壓縮大型檔案需要的時間長得多。請排除這些檔案，或不使用 `--compress`。
- **`Killed` 或結束代碼 137**：程序被外部終止，通常是因為使用了太多記憶體。這在 Docker 和 CI 中很常見。請減少要打包的檔案，或提高記憶體上限。

進度列中顯示的檔案不一定就是造成問題的檔案。如果找到真正有問題的檔案，請將其排除並[回報問題](https://github.com/yamadashy/repomix/issues)。

### 如何讓團隊得到可重現的輸出？

將團隊共用的輸出設定、包含與忽略模式以及自訂指令寫入 `repomix.config.json` 並提交該檔案。

```bash
repomix --init
```

之後，在本機開發和 CI 中都從同一個專案根目錄執行 `repomix`。

### 如何在 CI 中使用 Repomix？

使用 GitHub Actions 整合，可以在工作流程中產生打包後的輸出。它適合自動審查、建立構件，或在受控流水線中進行 AI 分析。官方 Action 預設會壓縮程式碼，因此大部分函式主體會被省略。如需關閉壓縮，請設定 `compress: false`，並確認設定檔中的 `output.compress` 和 `output.patterns` 沒有重新啟用壓縮。

請參考[在 GitHub Actions 中使用 Repomix](/zh-tw/guide/github-actions)。

## 其他常見問題

### Repomix 支援 C#、Python、Java、Go、Rust 或其他語言的 repository 嗎？

支援。Repomix 會讀取專案檔案並將其格式化為適合 AI 工具使用的內容，因此可以打包任何程式語言編寫的儲存庫。CLI 需要 Node.js 22.18.0 或更高版本。一些進階功能，例如基於 Tree-sitter 的程式碼壓縮，會取決於對應語言的解析器支援情況。執行環境需求請參閱[安裝](/zh-tw/guide/installation)。

### 可以將 Repomix 與 Hermes Agent、OpenClaw 或其他 MCP 相容 agent 一起使用嗎？

可以。將 Repomix 作為 MCP 伺服器執行後，agent 可以在工作階段中直接呼叫 Repomix 工具來取得打包後的程式碼。

```bash
npx -y repomix --mcp
```

對於 Hermes Agent，請在 `~/.hermes/config.yaml` 中將 Repomix 加入為 stdio MCP 伺服器：

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

在 OpenClaw 或其他相容 MCP 的 agent 中設定外部 stdio MCP 伺服器時，請使用相同的命令和引數。確切格式請參閱該 agent 的 MCP 文件。

如果你的助手支援 Agent Skills 格式，也可以安裝 [Repomix Explorer Skill](/zh-tw/guide/repomix-explorer-skill)，無須設定 MCP 就能用自然語言探索本機或遠端儲存庫。

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

該指南也提供了適用於 Hermes Agent 的 `hermes skills install` 命令。

對於 Claude Code，請改用專用的 Repomix Explorer 外掛：

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

此外掛提供 `/repomix-explorer:explore-local` 等斜線命令。請參閱 [Claude Code 外掛](/zh-tw/guide/claude-code-plugins)。

### 如何用 Repomix 幫助 AI 助理理解新的 library 或 framework？

打包該程式庫的儲存庫或文件，然後把輸出作為參考資料交給 AI 助理：

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

如果需要在 Claude 中反覆查閱這些資料，可以產生一個可重複使用的 [Agent Skills](/zh-tw/guide/agent-skills-generation) 目錄。

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### 如何排除 CSS、測試、建置輸出或其他噪音檔案？

一次性命令可以使用 `--ignore`：

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

如果只想保留特定的原始碼或文件路徑，請使用 `--include`：

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

將這些模式儲存到 `repomix.config.json`，讓團隊成員產生相同的輸出。Repomix 會將 `--include` 指定的模式與設定檔中 `include` 清單裡的模式合併。如需在每次執行時分別限定檔案範圍，請省略共用設定檔中的 `include`。

### Repository 大小有限制嗎？

CLI 沒有固定的儲存庫大小限制，但非常大的儲存庫可能會受到記憶體、檔案大小，以及 AI 工具上傳和上下文限制的影響。對於大型專案，建議先使用目標明確的包含模式，檢查 token 數較多的檔案，並在需要時拆分輸出：

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

快速查看公開儲存庫或上傳小型檔案時，使用網站較方便。處理大型儲存庫、私有儲存庫或團隊需要重複執行的工作流程時，請使用本機 CLI。

### 為什麼 `--include` 不會包含 `node_modules`、建置目錄或被忽略路徑中的檔案？

`--include` 會縮小 Repomix 嘗試打包的檔案範圍，但 ignore 規則仍然生效。檔案仍可能被 `.gitignore`、`.ignore`、`.repomixignore`、內建預設模式或 `repomix.config.json` 排除。請先檢查是哪條規則排除了你需要的檔案。進階情境可以考慮 `--no-gitignore` 或 `--no-default-patterns`，但要謹慎使用，因為它們可能會包含相依套件、建置產物或其他不需要的檔案。

## 相關資源

- [基本用法](/zh-tw/guide/usage)
- [命令列選項](/zh-tw/guide/command-line-options)
- [提示範例](/zh-tw/guide/prompt-examples)
- [使用案例](/zh-tw/guide/use-cases)
- [程式碼壓縮](/zh-tw/guide/code-compress)
- [安全](/zh-tw/guide/security)
