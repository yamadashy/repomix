---
title: Using Repomix as a Library
description: Use Repomix as a Node.js library to pack local directories or remote repositories, access core APIs, and integrate AI-ready codebase output into applications.
---

# Using Repomix as a Library

In addition to using Repomix as a CLI tool, you can integrate its functionality directly into your Node.js applications.

## Installation

Install Repomix as a dependency in your project:

```bash
npm install repomix
```

## Basic Usage

Call `runCli` with an array of directories to pack, the working directory, and your options.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Process current directory with custom options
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

The example uses `?.` because `runCli` returns no value for options such as `version: true`.

The `result.packResult` contains information about the processed files, including:
- `totalFiles`: Number of files processed
- `totalCharacters`: Total character count
- `totalTokens`: Total token count (useful for LLM context limits)
- `fileCharCounts`: Character counts per file
- `fileTokenCounts`: Token counts per file

For local directories, `runCli` also loads a configuration file, as the CLI does: by default the one in the working directory, or the global one if there is none. See [Configuration](/guide/configuration) for how the file combines with the options you pass.

## Processing Remote Repositories

To download and pack a remote repository, set `remote` to its URL.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Download and process a GitHub repo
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
> For security, config files in remote repositories are not loaded by default. To trust a remote repository's config, add `remoteTrustConfig: true` to the options, or set the `REPOMIX_REMOTE_TRUST_CONFIG=true` environment variable.

## Using Core Components

For more control, you can use Repomix's low-level APIs directly:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Find and collect files
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Count tokens
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Return analysis results
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Bundling

When bundling repomix with tools like Rolldown or esbuild, some dependencies must remain external and WASM files need to be copied:

**External dependencies (cannot be bundled):**
- `tinypool` - Spawns worker threads using file paths

**WASM files to copy:**
- `web-tree-sitter.wasm` → Same directory as bundled JS (required for code compression feature)
- Tree-sitter language files → Directory specified by `REPOMIX_WASM_DIR` environment variable

For a working example, see [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Real-World Example

The Repomix website ([repomix.com](https://repomix.com)) uses Repomix as a library to process remote repositories. You can see the implementation in [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts). 
