---
title: 作为库使用 Repomix
description: 将 Repomix 作为 Node.js 库使用，打包本地目录或远程仓库、访问核心 API，并将 AI 就绪的代码库输出集成到应用中。
---

# 作为库使用 Repomix

除了作为 CLI 工具使用 Repomix 外，你还可以将其功能直接集成到 Node.js 应用程序中。

## 安装

在你的项目中安装 Repomix 作为依赖项：

```bash
npm install repomix
```

## 基本用法

调用 `runCli` 时，依次传入要打包的目录路径数组、工作目录和选项。

```typescript
import { runCli, type CliOptions } from 'repomix';

// 使用自定义选项处理当前目录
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

指定 `version: true` 等选项时，`runCli` 不会返回值，因此示例中使用了 `?.`。

`result.packResult` 包含有关处理文件的信息，包括：
- `totalFiles`：处理的文件数量
- `totalCharacters`：总字符数
- `totalTokens`：总 token 数（对 LLM 上下文限制有用）
- `fileCharCounts`：每个文件的字符数
- `fileTokenCounts`：每个文件的 token 数

处理本地目录时，`runCli` 也会像 CLI 一样加载配置文件：默认使用工作目录中的配置文件，如果没有，则使用全局配置文件。配置文件与传入的选项如何结合，请参阅[配置](/zh-cn/guide/configuration)。

## 处理远程仓库

要下载并打包远程仓库，请将 `remote` 设为仓库的 URL。

```typescript
import { runCli, type CliOptions } from 'repomix';

// 下载并处理 GitHub 仓库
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
> 出于安全考虑，远程仓库中的配置文件默认不会被加载。如需信任远程仓库的配置，请在选项中添加 `remoteTrustConfig: true`，或设置环境变量 `REPOMIX_REMOTE_TRUST_CONFIG=true`。

## 使用核心组件

要获得更多控制，你可以直接使用 Repomix 的低级 API：

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // 查找并收集文件
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // 计算 token
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // 返回分析结果
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## 打包

使用 Rolldown 或 esbuild 等工具打包 repomix 时，某些依赖项必须保持为 external，并且需要复制 WASM 文件：

**External 依赖项（无法打包）：**
- `tinypool` - 使用文件路径生成 worker 线程

**需要复制的 WASM 文件：**
- `web-tree-sitter.wasm` → 与打包后的 JS 相同的目录（代码压缩功能需要）
- Tree-sitter 语言文件 → `REPOMIX_WASM_DIR` 环境变量指定的目录

有关实际示例，请参阅 [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs)。

## 实际示例

Repomix 网站（[repomix.com](https://repomix.com)）使用 Repomix 作为库来处理远程仓库。你可以在 [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts) 中查看实现。 
