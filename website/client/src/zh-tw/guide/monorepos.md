---
title: Monorepo 與大型儲存庫
description: 用 Repomix 打包 monorepo 中的單一套件，加入它相依的內部套件，準備設定檔和忽略檔案，減少 token，並在 CI 中執行。
---

# Monorepo 與大型儲存庫

在 monorepo 的根目錄執行 Repomix，並用 `--include` 選擇套件：

```bash
repomix --include "packages/client/**"
```

本頁範例使用 [tRPC](https://github.com/trpc/trpc)（一個 pnpm workspace）的資料夾名稱，請換成你自己的資料夾名稱。

## 打包單一套件

加上 `--include-full-directory-structure`，就能讓 AI 看到這個套件位於儲存庫的哪個位置：

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

只有 `packages/client` 裡的檔案會被打包，但目錄樹會列出整個儲存庫。在大型儲存庫中，光是目錄樹就會用掉許多 token，如果問題只和這個套件有關，就不必加上這個選項。

`repomix packages/client` 也能打包單一套件，但會把該資料夾視為根目錄。檔案路徑都以它為基準（例如 `src/index.ts`），目錄樹也無法顯示儲存庫的其餘部分。

如果是 GitHub 上還沒 clone 的儲存庫，請在使用 `--include` 的命令中加上 `--remote owner/repo`。請參閱[將 GitHub 儲存庫轉換為單一文字檔案](/zh-tw/guide/remote-repository-processing)。

## 加入它相依的內部套件

Repomix 不會追蹤套件之間的相依關係，因此需要逐一列出每個資料夾：

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

想知道需要哪些套件，可以在該套件的 `package.json` 中尋找你自己儲存庫裡的套件名稱。在 pnpm workspace 中，以下命令會列出該套件的資料夾，以及它直接或間接相依的所有 workspace 套件的資料夾（[pnpm 篩選](https://pnpm.io/filtering)）：

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### 精簡相依套件的內容

AI 通常只需要其中一個套件的完整程式碼，其他套件只要看結構就夠了。你可以把選好的內容存成根目錄下的設定檔，例如 `repomix.tanstack.json`：

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

如果只想在目錄樹中列出某個套件，而不包含其內容，請把 `"compress": true` 換成 `"directoryStructureOnly": true`。請參閱[每個檔案的包含層級](/zh-tw/guide/configuration#每個檔案的包含層級)。

## 決定設定檔要放在哪裡

Repomix 只會在你執行命令的資料夾中尋找 `repomix.config.*`，找不到時才會尋找全域設定。它不會往上層資料夾找，也不會在以參數傳入的資料夾中尋找，更不會把根目錄的設定和套件的設定合併。

| 配置方式 | 執行方式 |
|----------|----------|
| 如上所述，在根目錄為每個套件放一個設定檔 | 在根目錄執行：`repomix --config repomix.tanstack.json` |
| 在每個套件中放 `repomix.config.json` | 在套件中執行：`cd packages/client && repomix` |

如果需要多個套件或完整的目錄樹，請把設定檔放在根目錄，並在根目錄執行。

`--config` 只決定要使用哪個設定檔，不會改變要打包的資料夾：

- `include`、`ignore.customPatterns` 和 `output.patterns` 以要打包的資料夾為基準。含有 `"include": ["src/**"]` 的設定在 `packages/client` 中可以正常運作，但在根目錄使用時，找的會是根目錄下的 `src` 資料夾。
- `output.filePath` 以你執行 Repomix 的資料夾為基準。

`--include` 指定的模式會加到設定檔的 `include` 中，而不是取代它。如果想在命令列選擇套件，就不要在根目錄的 `repomix.config.json` 中設定 `include`。

### 哪些忽略檔案會生效

| 忽略檔案 | 在根目錄搭配 `--include` 執行 | 在套件中執行，或使用 `repomix packages/client` |
|----------|-------------------------------|------------------------------------------------|
| 根目錄的 `.gitignore` | 生效 | 生效 |
| 根目錄的 `.repomixignore` 或 `.ignore` | 生效 | **不生效** |
| 套件中的上述任一檔案 | 對該套件生效 | 生效 |

如果要在套件中執行 Repomix，請把每個套件需要的規則寫進它自己的 `.repomixignore`。

## 找出並減少 token 用量

先測量套件的 token 數，再去掉問題用不到的內容：

```bash
# 顯示 token 數不少於 3,000 的資料夾和檔案
repomix --include "packages/client/**" --token-count-tree 3000

# 去掉測試，如果結果仍超過 60,000 個 token 就以錯誤結束
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

如果還是太大，請先用上面的方法壓縮相依套件，再考慮壓縮你要詢問的套件。其他步驟，包括 `--compress` 和 `--split-output` 在什麼情況下有幫助，請參閱[產生的檔案太大](/zh-tw/guide/faq#產生的檔案太大怎麼辦)。

## 只打包套件中變更過的檔案

在根目錄執行以下命令，會打包某個套件中與 `main` 不同的檔案的完整內容：

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

如果沒有變更過的檔案可以打包，Repomix 會以錯誤結束。關於新檔案和含有 `include` 的設定，請參閱[僅打包你的變更](/zh-tw/guide/usage#僅打包你的變更)。

即使只打包一個套件，`--include-diffs` 和 `--include-logs` 仍會涵蓋整個儲存庫。

## 在 CI 中打包單一套件

當 pull request 變更了該套件時，以下 GitHub Actions 工作流程就會執行；如果輸出超過 token 上限，工作流程就會失敗：

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

這裡使用 `npx`，是因為 [Repomix Action](/zh-tw/guide/github-actions) 會先在根目錄執行 `npm install`。如果根目錄的 `package.json` 含有 `workspace:` 或 `catalog:` 相依套件，這個步驟就會失敗，而許多 pnpm workspace 都是如此。在其他儲存庫中，你可以使用這個 Action，並設定相同的 `include` 值。它預設會壓縮程式碼，如果需要完整程式碼，請設定 `compress: false`。

## 相關資源

- [設定](/zh-tw/guide/configuration) - 所有設定選項和忽略規則
- [命令列選項](/zh-tw/guide/command-line-options) - 完整的 CLI 參考
- [程式碼壓縮](/zh-tw/guide/code-compress) - `--compress` 會保留和省略哪些內容
