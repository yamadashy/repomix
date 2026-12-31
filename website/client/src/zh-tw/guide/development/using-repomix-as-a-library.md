---
title: 作為庫使用 Repomix
description: 將 Repomix 作為 Node.js 函式庫使用，打包本機目錄或遠端儲存庫、存取核心 API，並將 AI 就緒的程式碼庫輸出整合到應用程式。
---

# 作為庫使用 Repomix

除了作為 CLI 工具使用 Repomix 外，您還可以將其功能直接集成到 Node.js 應用程序中。

## 安裝

在您的項目中安裝 Repomix 作為依賴項：

```bash
npm install repomix
```

## 基本用法

呼叫 `runCli` 時，依序傳入要打包的目錄路徑陣列、工作目錄和選項。

```typescript
import { runCli, type CliOptions } from 'repomix';

// 使用自定義選項處理當前目錄
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

指定 `version: true` 等選項時，`runCli` 不會回傳值，因此範例中使用了 `?.`。

`result.packResult` 包含有關處理文件的信息，包括：
- `totalFiles`：處理的文件數量
- `totalCharacters`：總字符數
- `totalTokens`：總令牌數（對 LLM 上下文限制有用）
- `fileCharCounts`：每個文件的字符數
- `fileTokenCounts`：每個文件的令牌數

處理本機目錄時，`runCli` 也會像 CLI 一樣載入設定檔：預設使用工作目錄中的設定檔，如果沒有，則使用全域設定檔。設定檔與傳入的選項如何結合，請參閱[設定](/zh-tw/guide/configuration)。

## 處理遠端倉庫

若要下載並打包遠端倉庫，請將 `remote` 設為倉庫的 URL。

```typescript
import { runCli, type CliOptions } from 'repomix';

// 下載並處理 GitHub 倉庫
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> 基於安全考量，遠端倉庫中的設定檔預設不會被載入。如需信任遠端倉庫的設定，請在選項中加入 `remoteTrustConfig: true`，或設定環境變數 `REPOMIX_REMOTE_TRUST_CONFIG=true`。

## 使用核心組件

要獲得更多控制，您可以直接使用 Repomix 的低級 API：

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // 查找並收集文件
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // 計算令牌
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // 返回分析結果
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## 打包

使用 Rolldown 或 esbuild 等工具打包 repomix 時，某些依賴項必須保持為 external，並且需要複製 WASM 文件：

**External 依賴項（無法打包）：**
- `tinypool` - 使用文件路徑生成 worker 線程

**需要複製的 WASM 文件：**
- `web-tree-sitter.wasm` → 與打包後的 JS 相同的目錄（代碼壓縮功能需要）
- Tree-sitter 語言文件 → `REPOMIX_WASM_DIR` 環境變數指定的目錄

有關實際示例，請參閱 [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs)。

## 實際示例

Repomix 網站（[repomix.com](https://repomix.com)）使用 Repomix 作為庫來處理遠端倉庫。您可以在 [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts) 中查看實現。
