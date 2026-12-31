---
title: 在 GitHub Actions 中使用 Repomix
description: 在 GitHub Actions 中自动运行 Repomix，为 AI 分析、CI 流程、构件、代码审查和压缩输出打包仓库。
---

# 在 GitHub Actions 中使用 Repomix

通过将 Repomix 集成到 GitHub Actions 工作流中，可以自动打包代码库以供 AI 分析。这对于持续集成（CI）、代码审查或为 LLM 工具做准备非常有用。

如需在 GitLab CI、其他 CI 系统或 shell 脚本中使用，请参阅[脚本与 CI](/zh-cn/guide/scripting-and-ci)。

## 基本用法

在工作流 YAML 文件中添加以下步骤以打包你的仓库：

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.xml
```

## 使用不同的输出格式

可以使用 `style` 参数指定不同的输出格式（默认为 `xml`）。如何选择格式，请参阅[输出格式](/zh-cn/guide/output)。

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.md
    style: markdown
```

```yaml
- name: Pack repository with Repomix (JSON format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.json
    style: json
```

## 多目录与压缩选项

可以指定多个目录、包含/排除模式，并启用智能压缩：

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src tests
    include: "**/*.ts,**/*.md"
    ignore: "**/*.test.ts"
    output: repomix-output.txt
    compress: true
```

该 Action 默认会压缩代码，因此[大部分函数体会被省略](/zh-cn/guide/code-compress)。如需关闭压缩，请设置 `compress: false`，并确认配置文件中的 `output.compress` 和 `output.patterns` 没有重新启用压缩。

## 上传输出文件为 Artifact

将生成的文件作为 artifact 上传，以便后续步骤或下载：

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src
    output: repomix-output.xml
    compress: true

- name: Upload Repomix output
  uses: actions/upload-artifact@v7
  with:
    name: repomix-output
    path: repomix-output.xml
```

Repomix 会排除[安全检查](/zh-cn/guide/security)发现机密信息的文件，但在分享 artifact 之前，仍请检查输出内容。

## Action 输入参数

| 名称                | 说明                                   | 默认值           |
|---------------------|----------------------------------------|------------------|
| `directories`       | 要打包的目录（空格分隔）               | `.`              |
| `include`           | 包含的 glob 模式（逗号分隔）           | `""`           |
| `ignore`            | 排除的 `.gitignore` 模式（逗号分隔）           | `""`           |
| `output`            | 输出文件路径                            | `repomix-output.xml`    |
| `style`             | 输出样式（xml、markdown、json、plain）        | `xml`            |
| `compress`          | 启用智能压缩                            | `true`           |
| `additional-args`   | 传递给 repomix CLI 的额外参数           | `""`           |
| `repomix-version`   | 要安装的 npm 包版本                     | `latest`         |
| `node-version`      | 要使用的 Node.js 版本                   | `26`             |

## Action 输出

| 名称           | 说明                   |
|----------------|------------------------|
| `output_file`  | 生成的输出文件路径      |

## 完整工作流示例

以下是使用 Repomix 的 GitHub Actions 工作流完整示例：

```yaml
name: Pack repository with Repomix

on:
  workflow_dispatch:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  pack-repo:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Pack repository with Repomix
        uses: yamadashy/repomix/.github/actions/repomix@main
        with:
          output: repomix-output.xml

      - name: Upload Repomix output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output.xml
          path: repomix-output.xml
          retention-days: 30
```

查看[完整工作流示例](https://github.com/yamadashy/repomix/blob/main/.github/workflows/pack-repository.yml)。
