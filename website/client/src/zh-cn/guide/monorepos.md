---
title: Monorepo 与大型仓库
description: 使用 Repomix 打包 monorepo 中的单个子包，加入它依赖的内部子包，设置配置文件和忽略文件，减少 token，并在 CI 中运行。
---

# Monorepo 与大型仓库

在 monorepo 的根目录运行 Repomix，用 `--include` 选择子包：

```bash
repomix --include "packages/client/**"
```

本页示例使用 [tRPC](https://github.com/trpc/trpc)（一个 pnpm 工作区）的文件夹名称，请替换成你自己的文件夹名称。

## 打包单个子包

加上 `--include-full-directory-structure`，可以让 AI 看到这个子包在仓库中的位置：

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

只有 `packages/client` 中的文件会被打包，但目录树会列出整个仓库。在大型仓库中，目录树本身就会占用大量 token，如果问题只涉及这个子包，就不要加这个选项。

`repomix packages/client` 也能打包单个子包，但会把该文件夹当作根目录。文件路径都相对于它（如 `src/index.ts`），目录树也无法显示仓库的其余部分。

如果是 GitHub 上尚未克隆的仓库，请在带 `--include` 的命令中加上 `--remote owner/repo`。参见[将 GitHub 仓库转换为单个文本文件](/zh-cn/guide/remote-repository-processing)。

## 加入它依赖的内部子包

Repomix 不会追踪子包之间的依赖关系，因此需要逐一列出每个文件夹：

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

要确定需要哪些子包，可以在该子包的 `package.json` 中查找你自己仓库里的包名。在 pnpm 工作区中，以下命令会输出该子包的文件夹，以及它直接或间接依赖的所有工作区子包的文件夹（[pnpm 过滤](https://pnpm.io/filtering)）：

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### 精简依赖的内容

很多时候，AI 只需要一个子包的完整代码，其他子包只看结构就够了。可以把这组选择保存为根目录下的配置文件，例如 `repomix.tanstack.json`：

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

如果只想在目录树中列出某个子包，而不包含其内容，请用 `"directoryStructureOnly": true` 代替 `"compress": true`。参见[按文件设置包含级别](/zh-cn/guide/configuration#按文件设置包含级别)。

## 选择配置文件的位置

Repomix 只在运行命令时所在的文件夹中查找 `repomix.config.*`，找不到时再查找全局配置。它不会在上级文件夹或作为参数传入的文件夹中查找，更不会把根目录的配置与子包的配置合并。

| 方式 | 运行方法 |
|------|----------|
| 像上面那样，在根目录为每个子包放一个配置文件 | 在根目录运行：`repomix --config repomix.tanstack.json` |
| 在每个子包中放 `repomix.config.json` | 在子包中运行：`cd packages/client && repomix` |

如果需要多个子包或完整的目录树，请把配置放在根目录，并在根目录运行。

`--config` 只决定使用哪个配置文件，不会改变要打包的文件夹：

- `include`、`ignore.customPatterns` 和 `output.patterns` 相对于要打包的文件夹。含有 `"include": ["src/**"]` 的配置在 `packages/client` 中可以正常使用，但在根目录使用时，查找的是根目录下的 `src` 文件夹。
- `output.filePath` 相对于运行 Repomix 时所在的文件夹。

`--include` 指定的模式会追加到配置中的 `include`，而不是替换它。如果想在命令行中选择子包，就不要在根目录的 `repomix.config.json` 中设置 `include`。

### 哪些忽略文件会生效

| 忽略文件 | 在根目录使用 `--include` 运行 | 在子包中运行，或使用 `repomix packages/client` |
|----------|-------------------------------|------------------------------------------------|
| 根目录的 `.gitignore` | 生效 | 生效 |
| 根目录的 `.repomixignore` 或 `.ignore` | 生效 | **不生效** |
| 子包中的上述任一文件 | 对该子包生效 | 生效 |

如果在子包中运行 Repomix，请把每个子包需要的规则写进它自己的 `.repomixignore`。

## 找出并减少 token 占用

先测量子包的 token 数，再去掉问题不需要的内容：

```bash
# 显示 token 数不少于 3,000 的文件夹和文件
repomix --include "packages/client/**" --token-count-tree 3000

# 去掉测试，如果结果仍超过 60,000 个 token 则报错退出
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

如果仍然太大，请先按上面的方法压缩依赖，再考虑压缩你要提问的子包。其他步骤，包括 `--compress` 和 `--split-output` 在什么情况下有用，请参见[生成文件太大](/zh-cn/guide/faq#生成文件太大怎么办)。

## 只打包子包中更改过的文件

在根目录运行以下命令，会打包某个子包中与 `main` 不同的文件的完整内容：

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

如果没有可打包的更改文件，Repomix 会报错退出。关于新文件和含有 `include` 的配置，请参见[仅打包你的更改](/zh-cn/guide/usage#仅打包你的更改)。

即使只打包一个子包，`--include-diffs` 和 `--include-logs` 也会涵盖整个仓库。

## 在 CI 中打包单个子包

当 pull request 更改了该子包时，以下 GitHub Actions 工作流就会运行；如果输出超过 token 上限，工作流会失败：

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

这里使用 `npx`，是因为 [Repomix Action](/zh-cn/guide/github-actions) 会先在根目录运行 `npm install`。如果根目录的 `package.json` 中有 `workspace:` 或 `catalog:` 依赖，这一步就会失败，而许多 pnpm 工作区都是如此。在其他仓库中，可以使用该 Action 并设置相同的 `include` 值。它默认会压缩代码，如果需要完整代码，请设置 `compress: false`。

## 相关资源

- [配置](/zh-cn/guide/configuration) - 所有配置选项和忽略规则
- [命令行选项](/zh-cn/guide/command-line-options) - 完整的 CLI 参考
- [代码压缩](/zh-cn/guide/code-compress) - `--compress` 会保留和省略哪些内容
