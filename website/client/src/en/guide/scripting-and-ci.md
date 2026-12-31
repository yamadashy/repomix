---
title: Scripts and CI
description: Run Repomix from shell scripts, Git hooks and CI jobs. Covers stdout and stderr, exit status, JSON output with jq, version pinning, GitLab CI and token budgets.
---

# Scripts and CI

This command runs without asking anything, prints only errors, and always uses the same version of Repomix:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

It exits with status 0 when the file is written and 1 when something goes wrong, so a script or CI job can stop there. On GitHub, use the [GitHub Actions page](/guide/github-actions) instead.

The other examples on this page write `repomix` for short. In a script, use the full `npx` form or [install a fixed version](#pin-the-version).

## What goes to stdout and stderr

| Command | stdout | stderr | Output file |
|---------|--------|--------|-------------|
| `repomix` | Progress and summary | Errors | Written |
| `repomix --quiet` | Nothing | Errors | Written |
| `repomix --stdout` or `repomix -o -` | The packed output | Errors | Not written |

With `--stdout` you can pipe the output straight into another command, because no log lines are mixed in:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

If packing fails, no packed output is written to stdout and the message goes to stderr. A shell normally reports only the status of the last command in a pipe, so the failure is easy to miss. In Bash, turn on `pipefail`:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

When you redirect with `>`, write outside the repository or use a name that starts with `repomix-output.`, which Repomix ignores by default. The shell creates the file before Repomix starts, so under another name it can end up in the pack as an empty file.

To choose the files in your script, pass their paths with [`--stdin`](/guide/usage#file-list-input-stdin). It can be combined with `--stdout`:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

Files that match `include` in your config file are added to the list.

## Exit status

| Result | Status | Output |
|--------|--------|--------|
| Packed | 0 | Written |
| Failed, for example because of a missing directory, an unknown option or a broken config file | 1 | Not written |
| Larger than `--token-budget` | 1 | Written to the file. With `--stdout`, the end can be missing |
| No file matched | 0 | Written, without any files |

A failed pack and an exceeded budget both give 1. The message on stderr tells them apart. If you need the output even when it is over the budget, write it to a file with `-o`.

With `--stdin`, paths that do not exist are skipped without an error. An empty list is an error.

## Read JSON output with jq

An empty pack counts as a success. To stop when nothing was packed, check the JSON output with [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` exits with status 1 when the answer is `false`. The check reads a single file, so leave `output.splitOutput` out of your config file.

To hand the files to another program one at a time, turn them into one JSON object per line:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

[Output Formats](/guide/output#json-format) lists the JSON fields and more `jq` commands.

## Pin the version

A new release can change the output, so name the version you tested:

- **npx**: `npx --yes repomix@1.20.0`
- **Node.js project**: `npm install --save-dev --save-exact repomix@1.20.0`, then `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, used as shown in [Installation](/guide/installation#docker-installation) but without `-it`, which needs a terminal

## Avoid prompts

In a terminal, `npx` [asks before it downloads a package](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` skips the question.

Packing a directory asks nothing, with these exceptions:

- `--init` always asks. Run it once on your computer and commit the config file.
- `--skill-generate` asks where to save the skill. [Set `--skill-output`](/guide/agent-skills-generation#non-interactive-usage). If that directory already exists, the command fails unless you add `--force`, which deletes the directory first.
- `--remote-trust-config` can ask you to confirm the config. See [when the prompt is skipped](/guide/security#when-the-prompt-is-skipped).
- If files from Repopack, the old name of Repomix, are still there, Repomix asks whether to migrate them. Do that once in a terminal.

## GitLab CI

This job packs the repository and keeps the result as an artifact that expires after a week. Add it to `.gitlab-ci.yml`:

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

The command leaves out `--quiet` to keep the summary in the job log. It names the style and the file because a config file in the repository also applies and could set others.

Repomix leaves out files in which its [security check](/guide/security) finds a secret, but review the output before you share the artifact.

By default, GitLab keeps the artifacts of the latest pipeline on each branch even after they expire. [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) in the GitLab docs explains this and the other settings.

## Fail when the pack is too large

`--token-budget` makes the command fail when the output has more tokens than you allow. To check the size without keeping a file, discard stdout:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

This works in any CI job that runs a Unix shell. As the last line of a `pre-push` Git hook, it stops the push. Leave `output.splitOutput` out of your config file for this check, because `--stdout` cannot be combined with split output.

To check the size in the GitLab job above, add the option there. GitLab uploads artifacts only from successful jobs by default, so also set `when: always` if you want to look at the pack that was too large:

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

Tokens are counted with `o200k_base` unless you [choose another encoding](/guide/command-line-options#token-count-options). For ways to make the output smaller, see the [FAQ](/guide/faq#reducing-token-usage).

## Related Resources

- [Command Line Options](/guide/command-line-options) - Every option in one place
- [Configuration](/guide/configuration) - Keep options in a file shared by your computer and CI
- [GitHub Actions](/guide/github-actions) - The Repomix action for GitHub
