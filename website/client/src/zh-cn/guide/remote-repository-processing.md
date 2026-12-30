---
title: 将 GitHub 仓库转换为单个文本文件
description: 将 GitHub 仓库转换成一个文件，附加到 ChatGPT、Claude 或 Gemini。在 repomix.com 粘贴仓库 URL 即可，私有仓库运行一条命令就能打包。
---

# 将 GitHub 仓库转换为单个文本文件

Repomix 会将 GitHub 仓库中的代码和其他文本文件放进一个文件，你可以将它附加到 ChatGPT、Claude、Gemini 或其他 AI 工具。该文件以简短摘要和目录树开头，随后是各个文件的内容，每份内容都列在其路径下。

有两种方式可以获得它：

- **在浏览器中**：打开 [repomix.com](https://repomix.com/zh-cn/)，粘贴仓库 URL，点击 **Pack**，然后点击 **Download**。此方式适用于公开仓库。
- **在你的计算机上**：运行以下命令。需要 Node.js，对你有访问权限的私有仓库同样适用。如果你只能通过 SSH 访问，请使用 [SSH 地址](#私有仓库)。

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  结果是当前目录中的 `repomix-output.xml`。

## 无需安装，直接使用 repomix.com

输入框旁的三个按钮用于选择要打包的内容：

| 输入方式 | 需要提供的内容 | 限制 |
|---|---|---|
| 仓库 URL | `https://github.com/owner/repo`，或只写 `owner/repo` | 仅限公开仓库 |
| 文件夹 | 你计算机上的文件夹 | 压缩后 10 MB |
| ZIP 文件 | `.zip` 文件 | 10 MB |

- **分支或标签**：粘贴分支页面的地址，例如 `https://github.com/owner/repo/tree/develop`。如果要指定提交，或分支、标签的名称中包含 `/`，请使用[命令行](#分支和提交选择)。
- **仓库的一部分**：在 **Include Patterns** 中输入 `src/**` 之类的模式。URL 中的文件夹会被忽略，整个仓库都会被打包。
- **打包 URL 之后**：打开 **File Selection** 标签页，取消勾选不需要的文件，然后点击 **Re-pack Selected**。
- **文件夹大小**：浏览器会先压缩文件夹再发送，限制针对的是压缩后的大小。文件夹中的所有内容都计算在内，包括 `node_modules`。如果超出限制，请选择更小的文件夹或使用命令行。
- **文件夹和 ZIP 文件的内容**：文件和文件夹合计最多 10,000 个，压缩前最大 100 MB。
- **大型仓库**：打包可能超时。请用 **Include Patterns** 缩小范围。如果缩小范围后仍然超时，请使用命令行。

文件夹和 ZIP 文件会上传到 Repomix 服务器，并在处理后删除。如果代码不能离开你的计算机，请使用命令行。请参阅[隐私政策](/zh-cn/guide/privacy)。

repomix.com 会对文件夹和 ZIP 文件运行[敏感信息检查](/zh-cn/guide/security)，但不会对仓库 URL 运行，因为这些仓库本来就是公开的。

### 直接打开仓库的链接

在地址后添加 `?repo=`。页面一打开就会开始打包：

```text
https://repomix.com/zh-cn/?repo=owner/repo
```

可以用 `&` 添加选项：

```text
https://repomix.com/zh-cn/?repo=owner/repo&format=markdown&include=src/**
```

| 参数 | 值 |
|---|---|
| `repo` | `owner/repo` 或完整 URL |
| `format` | `xml`（默认）、`markdown` 或 `plain` |
| `include` | 要包含的文件，以逗号分隔 |
| `ignore` | 要排除的文件，以逗号分隔 |
| `compress` | 设为 `true` 时主要保留代码结构，参见[代码压缩](/zh-cn/guide/code-compress) |
| `removeComments` | 设为 `true` 时移除注释 |

其他选项请在页面上设置，然后从浏览器复制地址。地址会随你的修改而变化。在 **File Selection** 中取消勾选的文件不会保存在地址中。

## 用一条命令完成

```bash
# 使用 GitHub 简写
npx repomix@latest --remote owner/repo

# 使用完整 URL
npx repomix@latest --remote https://github.com/owner/repo
```

如果你已[安装 Repomix](/zh-cn/guide/installation)，请像下面的示例那样，用 `repomix` 代替 `npx repomix@latest`。

你也可以直接传入 `owner/repo` 简写，而无需 `--remote`：

```bash
repomix yamadashy/repomix
```

由于 `owner/repo` 看起来也像相对本地路径，因此只有当不存在同名的本地文件或目录、且该仓库在 GitHub 上可访问时，Repomix 才会将其视为远程仓库。已存在的本地路径始终优先；若要强制将 `owner/repo` 形式的路径作为本地路径处理，请在前面加上 `./`（例如 `repomix ./owner/repo`）。如果参数匹配该格式但仓库无法访问（例如私有仓库或拼写错误），Repomix 会回退为将其作为本地路径处理。

## 如何使用生成的文件

在新对话中附加该文件，并说明你想了解什么。[将代码库交给 ChatGPT、Claude 或 Gemini](/zh-cn/guide/#give-your-codebase-to-an-ai) 介绍了第一条消息该怎么写，[提示示例](/zh-cn/guide/prompt-examples)中有可以直接复制的提示。

## 文件太大时

按照下一节的方法，只打包与你的问题相关的文件夹。缩小文件的其他方法请参阅[生成文件太大](/zh-cn/guide/faq#生成文件太大怎么办)。

## 只打包仓库的一部分

使用 `--include`，并给模式加上引号：

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

URL 中的文件夹（例如 `/tree/main/src`）不会缩小结果范围。Repomix 只从中获取分支，并打包整个仓库。

## 分支和提交选择

```bash
# 指定分支
repomix --remote user/repo --remote-branch main

# 指定标签
repomix --remote user/repo --remote-branch v1.0.0

# 指定提交哈希
repomix --remote user/repo --remote-branch 935b695
```

Repomix 优先使用 GitHub 归档文件，否则会克隆仓库（深度通常为 1）并删除 `.git`。无论哪种方式，生成的文件都只包含仓库的一个版本，不含 Git 历史记录。使用 `--remote` 时，按更改频率排序、`--include-diffs` 和 `--include-logs` 都不起作用，即使加上 `--remote-trust-config` 也是如此。要使用这些功能，请克隆仓库并在其中运行 `repomix`。这时，默认在最近 100 次提交中更改越频繁的文件越靠后。要包含差异和日志，请加上 `--include-diffs` 和 `--include-logs`。请只对你信任的仓库这样做：在克隆的仓库中运行时，Repomix 会加载该仓库的 `repomix.config.*` 文件，而该文件可以在你的计算机上执行代码。

## 私有仓库

如果你计算机上的 Git 已经可以通过 SSH 或已保存的凭据访问某个私有仓库，命令行就能打包它：

```bash
repomix --remote git@github.com:owner/private-repo.git
```

如果 Git 已经可以通过 HTTPS 克隆该仓库，也可以使用 `owner/repo`。否则，请像上面那样使用 SSH 地址。Repomix 不会要求输入密码。如果你已经有仓库的副本，请直接在该文件夹中运行 `repomix`。

## GitHub 以外的仓库

`--remote` 也支持 GitLab、Bitbucket 和 Codeberg，以及自托管的 GitLab。请使用完整 URL，因为 `owner/repo` 始终指 GitHub：

```bash
repomix --remote https://gitlab.com/owner/repo

# 分支、标签或提交
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

对于 GitLab 和 Bitbucket，你也可以粘贴某个分支或标签的文件列表页面地址：

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix 会克隆这些仓库，因此必须安装 Git。

repomix.com 也接受这些平台上公开仓库的 `https://` URL。

## 输出控制

```bash
# 自定义输出位置
repomix --remote user/repo -o custom-output.xml

# 使用 Markdown 格式
repomix --remote user/repo --style markdown

# 移除注释
repomix --remote user/repo --remove-comments
```

## Docker 使用方法

```bash
# 在当前目录处理并输出
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# 输出到指定目录
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## 系统要求

- Node.js，参见[安装](/zh-cn/guide/installation#系统要求)
- 网络连接
- Git，用于私有仓库、GitHub 以外的托管平台、不带 `--remote` 的 `owner/repo`，以及从 GitHub 直接下载失败时

## 安全性

出于安全考虑，远程仓库中的配置文件（`repomix.config.*`）默认不会被加载。这可以防止不受信任的仓库通过 `repomix.config.ts` 等配置文件执行代码。

你的全局配置和 CLI 选项仍然会正常生效。

如需信任远程仓库的配置：

```bash
# 使用 CLI 标志
repomix --remote user/repo --remote-trust-config

# 使用环境变量
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` 会让远程仓库的配置获得与本机同等的信任。被信任的配置可以（通过 `input.processors`）**执行任意命令**，也可以（例如通过 `output.instructionFilePath` 或使用 `../` 的 include 模式）**读取仓库之外的本地文件**。请仅在你完全信任并已审查过的仓库中使用它，这应与运行来自陌生来源的 `npm install` 或 `Makefile` 之前保持的谨慎程度相同。
:::

### 确认提示

当你在交互式终端中信任某个仓库的配置时，repomix 会显示即将运行的配置，并在加载前要求你确认：

- **仅本次同意**：仅信任这一次运行。
- **同意，且不再询问此仓库**：会一直记住，直到清除临时文件为止，且仅在该配置文件保持不变时有效（配置文件被修改后会再次提示）。请注意，此检查仅针对配置文件本身：`.ts` / `.js` 配置可以导入其他文件，这些文件不在检查范围内。
- **否**：中止操作，不运行该配置。

当你传入 `--force`、在 CI 等非交互式 shell 中运行（配置会像以前一样被信任，从而保持现有自动化正常工作），或者你已经选择始终信任该仓库时，将跳过此提示。

关于完整的信任模型 —— 受信任的配置能做什么、展示的配置如何防止被篡改，以及“不再询问”的决定保存在哪里 —— 请参阅[安全性](/zh-cn/guide/security#remote-repository-config-trust)。

在 `--remote` 模式下使用 `--config` 时，必须指定绝对路径：

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## 常见问题

### 访问问题

- 检查所有者和仓库名称的拼写
- 在 repomix.com 上，确认仓库是公开的
- 对于私有仓库，确认 `git ls-remote <仓库 URL>` 在你的计算机上可以正常运行

## 相关资源

- [Repomix 入门指南](/zh-cn/guide/) - 打包本地项目并交给 AI 工具
- [提示示例](/zh-cn/guide/prompt-examples) - 可与该文件搭配使用的提示
- [命令行选项](/zh-cn/guide/command-line-options) - 完整的 CLI 参考，包括 `--remote` 选项
- [配置](/zh-cn/guide/configuration) - 为远程处理设置默认选项
- [代码压缩](/zh-cn/guide/code-compress) - 为大型仓库减少输出大小
- [安全](/zh-cn/guide/security) - Repomix 如何处理敏感数据检测
