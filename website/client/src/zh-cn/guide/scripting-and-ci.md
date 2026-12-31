---
title: "脚本与 CI"
description: "在 shell 脚本、Git 钩子和 CI 作业中运行 Repomix：标准输出与标准错误、退出状态码、用 jq 处理 JSON 输出、固定版本、GitLab CI 和 token 上限。"
---

# 脚本与 CI

下面的命令运行时不会询问任何问题，只输出错误，并且始终使用同一版本的 Repomix：

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

文件写入成功时退出状态码为 0，出现问题时为 1，脚本或 CI 作业可以据此停止。在 GitHub 上，请参阅 [GitHub Actions 页面](/zh-cn/guide/github-actions)。

为了简洁，本页其余示例只写 `repomix`。在脚本中，请使用带 `npx` 的完整写法，或者[安装固定版本](#固定版本)。

## 标准输出和标准错误的内容

| 命令 | 标准输出 | 标准错误 | 输出文件 |
|------|----------|----------|----------|
| `repomix` | 进度和摘要 | 错误 | 写入 |
| `repomix --quiet` | 无 | 错误 | 写入 |
| `repomix --stdout` 或 `repomix -o -` | 打包结果 | 错误 | 不写入 |

使用 `--stdout` 时不会混入日志，因此可以把输出直接通过管道传给其他命令：

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

如果打包失败，标准输出中不会有打包结果，错误信息会写到标准错误。shell 通常只返回管道中最后一个命令的状态码，所以很容易忽略打包时发生的错误。在 Bash 中，请启用 `pipefail`：

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

用 `>` 重定向时，请写到仓库之外，或者使用以 `repomix-output.` 开头的文件名，Repomix 默认会忽略这类文件。shell 会在 Repomix 启动之前创建该文件，因此如果用其他名称，它可能会作为空文件被打包进去。

如果要在脚本中选择文件，请通过 [`--stdin`](/zh-cn/guide/usage#文件列表输入-stdin) 传入路径。它可以与 `--stdout` 一起使用：

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

与配置文件中 `include` 匹配的文件也会加入列表。

## 退出状态码

| 结果 | 状态码 | 输出 |
|------|--------|------|
| 打包成功 | 0 | 写入 |
| 失败，例如目录不存在、选项未知或配置文件有误 | 1 | 不写入 |
| 超出 `--token-budget` | 1 | 写入文件。使用 `--stdout` 时，末尾可能缺失 |
| 没有匹配的文件 | 0 | 写入，但不含任何文件 |

打包失败和超出上限都返回 1，可以通过标准错误中的信息区分。如果超出上限时仍需要输出，请用 `-o` 写入文件。

使用 `--stdin` 时，不存在的路径会被跳过，不会报错。列表为空则会报错。

## 用 jq 读取 JSON 输出

不含任何文件的结果也算成功。如果希望在未打包任何文件时停止，请用 [jq](https://jqlang.org/) 检查 JSON 输出：

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

结果为 `false` 时，`jq -e` 以状态码 1 退出。此检查只读取一个文件，因此请不要在配置文件中设置 `output.splitOutput`。

如果要把文件逐个交给其他程序，可以转换成每行一个 JSON 对象：

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

JSON 字段和更多 `jq` 命令请参阅[输出格式](/zh-cn/guide/output#json-格式)。

## 固定版本

新版本可能会改变输出，因此请指定你测试过的版本：

- **npx**：`npx --yes repomix@1.20.0`
- **Node.js 项目**：先运行 `npm install --save-dev --save-exact repomix@1.20.0`，再运行 `npx repomix`
- **Docker**：`ghcr.io/yamadashy/repomix:1.20.0`，用法见[安装](/zh-cn/guide/installation#docker-安装)，但要去掉需要终端的 `-it`

## 避免交互式询问

在终端中，`npx` [下载软件包之前会先询问](https://docs.npmjs.com/cli/v11/commands/npx)。加上 `--yes` 即可跳过。

打包目录时，Repomix 不会询问任何问题，但有以下例外：

- `--init` 总是会提问。请在自己的电脑上运行一次，然后提交配置文件。
- `--skill-generate` 会询问 skill 的保存位置。[请指定 `--skill-output`](/zh-cn/guide/agent-skills-generation#非交互式使用)。如果该目录已存在，命令会失败；加上 `--force` 则会先删除该目录。
- `--remote-trust-config` 可能会要求你确认配置。请参阅[提示会被跳过的情况](/zh-cn/guide/security#提示会被跳过的情况)。
- 如果还留有 Repopack（Repomix 的旧名称）的文件，Repomix 会询问是否迁移。请在终端中处理一次。

## GitLab CI

这个作业会打包仓库，并把结果保存为一周后过期的 artifact。请将它添加到 `.gitlab-ci.yml`：

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

命令中没有使用 `--quiet`，以便在作业日志中保留摘要。仓库中的配置文件同样会生效，可能指定其他格式和文件名，所以这里在命令中明确指定了这两项。

Repomix 会排除[安全检查](/zh-cn/guide/security)发现机密信息的文件，但在分享 artifact 之前，仍请检查输出内容。

默认情况下，即使已经过期，GitLab 也会保留每个分支最新流水线的 artifact。GitLab 文档的 [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) 页面介绍了这一行为和其他设置。

## 输出过大时让命令失败

使用 `--token-budget` 时，如果输出的 token 数超出你允许的上限，命令就会失败。如果只想检查大小而不保留文件，请丢弃标准输出：

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

这适用于任何使用 Unix shell 的 CI 作业。放在 Git `pre-push` 钩子的最后一行，就能在超出上限时阻止推送。由于 `--stdout` 不能与拆分输出同时使用，进行此检查时请不要在配置文件中设置 `output.splitOutput`。

要在上面的 GitLab 作业中检查大小，请在该作业的命令中加上这个选项。GitLab 默认只上传成功作业的 artifact，因此如果想查看超出上限的输出，还要设置 `when: always`：

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

除非你[选择其他编码](/zh-cn/guide/command-line-options#token-计数选项)，否则 token 按 `o200k_base` 计数。缩小输出的方法请参阅[常见问题](/zh-cn/guide/faq#减少-token-使用量)。

## 相关资源

- [命令行选项](/zh-cn/guide/command-line-options) - 集中查看所有选项
- [配置](/zh-cn/guide/configuration) - 把选项保存在本机和 CI 共用的文件中
- [GitHub Actions](/zh-cn/guide/github-actions) - 适用于 GitHub 的 Repomix Action
