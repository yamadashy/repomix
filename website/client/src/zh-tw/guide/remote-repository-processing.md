---
title: 將 GitHub 儲存庫轉換為單一文字檔案
description: 將 GitHub 儲存庫轉成一個檔案，附加到 ChatGPT、Claude 或 Gemini。在 repomix.com 貼上儲存庫網址即可，私有儲存庫執行一行命令就能打包。
---

# 將 GitHub 儲存庫轉換為單一文字檔案

Repomix 會將 GitHub 儲存庫中的程式碼和其他文字檔案放進一個檔案，你可以將它附加到 ChatGPT、Claude、Gemini 或其他 AI 工具。該檔案以簡短摘要和目錄樹開頭，接著是各個檔案的內容，每份內容都列在其路徑下。

有兩種方式可以取得它：

- **在瀏覽器中**：開啟 [repomix.com](https://repomix.com/zh-tw/)，貼上儲存庫 URL，點擊 **Pack**，然後點擊 **Download**。此方式適用於公開儲存庫。
- **在你的電腦上**：執行以下命令。需要 Node.js，對你有存取權限的私有儲存庫同樣適用。如果你只能透過 SSH 存取，請使用 [SSH 位址](#私有儲存庫)。

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  結果是目前目錄中的 `repomix-output.xml`。

## 無需安裝，直接使用 repomix.com

輸入欄位旁的三個按鈕用來選擇要打包的內容：

| 輸入方式 | 需要提供的內容 | 限制 |
|---|---|---|
| 儲存庫 URL | `https://github.com/owner/repo`，或只寫 `owner/repo` | 僅限公開儲存庫 |
| 資料夾 | 你電腦上的資料夾 | 壓縮後 10 MB |
| ZIP 檔案 | `.zip` 檔案 | 10 MB |

- **分支或標籤**：貼上分支頁面的網址，例如 `https://github.com/owner/repo/tree/develop`。如果要指定提交，或分支、標籤的名稱中包含 `/`，請使用[命令列](#分支和提交選擇)。
- **儲存庫的一部分**：在 **Include Patterns** 中輸入 `src/**` 之類的模式。URL 中的資料夾會被忽略，整個儲存庫都會被打包。
- **打包 URL 之後**：開啟 **File Selection** 分頁，取消勾選不需要的檔案，然後點擊 **Re-pack Selected**。
- **資料夾大小**：瀏覽器會先壓縮資料夾再傳送，限制針對的是壓縮後的大小。資料夾中的所有內容都計算在內，包括 `node_modules`。如果超出限制，請選擇較小的資料夾或使用命令列。
- **資料夾和 ZIP 檔案的內容**：檔案和資料夾合計最多 10,000 個，壓縮前最大 100 MB。
- **大型儲存庫**：打包可能逾時。請用 **Include Patterns** 縮小範圍。如果縮小範圍後仍然逾時，請使用命令列。

資料夾和 ZIP 檔案會上傳到 Repomix 伺服器，並在處理後刪除。如果程式碼不能離開你的電腦，請使用命令列。請參閱[隱私權政策](/zh-tw/guide/privacy)。

repomix.com 會對資料夾和 ZIP 檔案執行[敏感資訊檢查](/zh-tw/guide/security)，但不會對儲存庫 URL 執行，因為這些儲存庫本來就是公開的。

### 直接開啟儲存庫的連結

在網址後加上 `?repo=`。頁面一開啟就會開始打包：

```text
https://repomix.com/zh-tw/?repo=owner/repo
```

可以用 `&` 加入選項：

```text
https://repomix.com/zh-tw/?repo=owner/repo&format=markdown&include=src/**
```

| 參數 | 值 |
|---|---|
| `repo` | `owner/repo` 或完整 URL |
| `format` | `xml`（預設）、`markdown` 或 `plain` |
| `include` | 要包含的檔案，以逗號分隔 |
| `ignore` | 要排除的檔案，以逗號分隔 |
| `compress` | 設為 `true` 時主要保留程式碼結構，請參閱[程式碼壓縮](/zh-tw/guide/code-compress) |
| `removeComments` | 設為 `true` 時移除註解 |

其他選項請在頁面上設定，再從瀏覽器複製網址。網址會隨你的修改而改變。在 **File Selection** 中取消勾選的檔案不會儲存在網址中。

## 用一行命令完成

```bash
# 使用 GitHub 簡寫
npx repomix@latest --remote owner/repo

# 使用完整 URL
npx repomix@latest --remote https://github.com/owner/repo
```

如果你已[安裝 Repomix](/zh-tw/guide/installation)，請像下面的範例那樣，用 `repomix` 取代 `npx repomix@latest`。

你也可以直接傳入 `owner/repo` 簡寫，而無需 `--remote`：

```bash
repomix yamadashy/repomix
```

由於 `owner/repo` 看起來也像相對本機路徑，因此只有當不存在同名的本機檔案或目錄、且該儲存庫在 GitHub 上可存取時，Repomix 才會將其視為遠端儲存庫。已存在的本機路徑一律優先；若要強制將 `owner/repo` 形式的路徑作為本機路徑處理，請在前面加上 `./`（例如 `repomix ./owner/repo`）。如果參數符合該格式但儲存庫無法存取（例如私有儲存庫或拼字錯誤），Repomix 會回退為將其作為本機路徑處理。

## 如何使用產生的檔案

在新對話中附加該檔案，並說明你想了解什麼。[將程式碼庫交給 ChatGPT、Claude 或 Gemini](/zh-tw/guide/#give-your-codebase-to-an-ai) 說明第一則訊息該怎麼寫，[提示範例](/zh-tw/guide/prompt-examples)中有可以直接複製的提示。

## 檔案太大時

依照下一節的方法，只打包與你的問題相關的資料夾。縮小檔案的其他方法請參閱[產生的檔案太大](/zh-tw/guide/faq#產生的檔案太大怎麼辦)。

## 只打包儲存庫的一部分

使用 `--include`，並為模式加上引號：

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

URL 中的資料夾（例如 `/tree/main/src`）不會縮小結果範圍。Repomix 只會從中取得分支，並打包整個儲存庫。

## 分支和提交選擇

```bash
# 指定分支
repomix --remote user/repo --remote-branch main

# 指定標籤
repomix --remote user/repo --remote-branch v1.0.0

# 指定提交哈希
repomix --remote user/repo --remote-branch 935b695
```

Repomix 優先使用 GitHub 封存檔，否則會複製儲存庫（深度通常為 1）並刪除 `.git`。無論哪種方式，產生的檔案都只包含儲存庫的一個版本，不含 Git 歷史記錄。使用 `--remote` 時，依變更頻率排序、`--include-diffs` 和 `--include-logs` 都不會生效，即使加上 `--remote-trust-config` 也一樣。要使用這些功能，請複製儲存庫並在其中執行 `repomix`。這時，預設在最近 100 次提交中變更越頻繁的檔案越靠後。要包含差異和記錄，請加上 `--include-diffs` 和 `--include-logs`。請只對你信任的儲存庫這樣做：在複製的儲存庫中執行時，Repomix 會載入該儲存庫的 `repomix.config.*` 檔案，而該檔案可以在你的電腦上執行程式碼。

## 私有儲存庫

如果你電腦上的 Git 已經可以透過 SSH 或已儲存的憑證存取某個私有儲存庫，命令列就能打包它：

```bash
repomix --remote git@github.com:owner/private-repo.git
```

如果 Git 已經可以透過 HTTPS 複製該儲存庫，也可以使用 `owner/repo`。否則，請像上面那樣使用 SSH 位址。Repomix 不會要求輸入密碼。如果你已經有儲存庫的副本，請直接在該資料夾中執行 `repomix`。

## GitHub 以外的儲存庫

`--remote` 也支援 GitLab、Bitbucket 和 Codeberg，以及自行託管的 GitLab。請使用完整 URL，因為 `owner/repo` 一律指 GitHub：

```bash
repomix --remote https://gitlab.com/owner/repo

# 分支、標籤或提交
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

對於 GitLab 和 Bitbucket，你也可以貼上某個分支或標籤的檔案列表頁面位址：

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix 會複製這些儲存庫，因此必須安裝 Git。

repomix.com 也接受這些平台上公開儲存庫的 `https://` URL。

## 輸出控制

```bash
# 自定義輸出位置
repomix --remote user/repo -o custom-output.xml

# 使用 Markdown 格式
repomix --remote user/repo --style markdown

# 移除註釋
repomix --remote user/repo --remove-comments
```

## Docker 使用方法

```bash
# 在當前目錄處理並輸出
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# 輸出到指定目錄
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## 系統要求

- Node.js，請參閱[安裝](/zh-tw/guide/installation#系統要求)
- 網路連線
- Git，用於私有儲存庫、GitHub 以外的託管平台、不帶 `--remote` 的 `owner/repo`，以及從 GitHub 直接下載失敗時

## 安全性

基於安全考量，遠端倉庫中的設定檔（`repomix.config.*`）預設不會被載入。這可以防止不受信任的倉庫透過 `repomix.config.ts` 等設定檔執行程式碼。

您的全域設定和 CLI 選項仍然會正常生效。

如需信任遠端倉庫的設定：

```bash
# 使用 CLI 旗標
repomix --remote user/repo --remote-trust-config

# 使用環境變數
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` 會讓遠端倉庫的設定獲得與本機同等的信任等級。受信任的設定可以（透過 `input.processors`）**執行任意命令**，也可以（例如透過 `output.instructionFilePath` 或使用 `../` 的 include 模式）**讀取倉庫之外的本機檔案**。請僅在您完全信任且已審查過的倉庫中使用，這應與執行來自陌生來源的 `npm install` 或 `Makefile` 之前所抱持的謹慎程度相同。
:::

### 確認提示

當您在互動式終端機中信任某個倉庫的設定時，repomix 會顯示即將執行的設定，並在載入前要求您確認：

- **僅本次同意**：僅信任這一次執行。
- **同意，且不再詢問此倉庫**：會持續記住，直到清除暫存檔案為止，且僅在該設定檔保持不變時有效（設定檔被修改後會再次提示）。請注意，此檢查僅針對設定檔本身：`.ts` / `.js` 設定可以匯入其他檔案，這些檔案不在檢查範圍內。
- **否**：中止操作，不執行該設定。

當您傳入 `--force`、在 CI 等非互動式 shell 中執行（設定會如以往一樣被信任，讓現有自動化保持正常運作），或是您已經選擇一律信任該倉庫時，此提示將被跳過。

關於完整的信任模型 —— 受信任的設定能做什麼、顯示的設定如何防止被竄改，以及「不再詢問」的決定儲存在哪裡 —— 請參閱[安全性](/zh-tw/guide/security#remote-repository-config-trust)。

在 `--remote` 模式下使用 `--config` 時，必須指定絕對路徑：

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## 常見問題

### 訪問問題

- 檢查擁有者和儲存庫名稱的拼寫
- 在 repomix.com 上，確認儲存庫是公開的
- 若是私有儲存庫，確認 `git ls-remote <儲存庫 URL>` 在你的電腦上可以正常執行

## 相關資源

- [Repomix 入門指南](/zh-tw/guide/) - 打包本機專案並交給 AI 工具
- [提示範例](/zh-tw/guide/prompt-examples) - 可搭配該檔案使用的提示
- [命令列選項](/zh-tw/guide/command-line-options) - 完整的 CLI 參考，包括 `--remote` 選項
- [設定](/zh-tw/guide/configuration) - 為遠端處理設定預設選項
- [程式碼壓縮](/zh-tw/guide/code-compress) - 為大型倉庫減少輸出大小
- [安全](/zh-tw/guide/security) - Repomix 如何處理敏感資料偵測
