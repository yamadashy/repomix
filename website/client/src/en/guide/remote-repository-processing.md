---
title: Turn a GitHub Repo into a Single Text File
description: Turn a GitHub repository into one file to attach to ChatGPT, Claude or Gemini. Paste its URL on repomix.com, or run one command for private repos.
---

# Turn a GitHub Repo into a Single Text File

Repomix puts the code and other text files of a GitHub repository into one file that you can attach to ChatGPT, Claude, Gemini or another AI tool. The file starts with a short summary and the directory tree, followed by the content of each file under its path.

There are two ways to get it:

- **In the browser**: open [repomix.com](https://repomix.com), paste the repository URL, click **Pack**, then **Download**. This works for public repositories.
- **On your computer**: run this command. It needs Node.js, and it also works for private repositories you have access to. If you only have SSH access, use the [SSH address](#private-repositories).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  The result is `repomix-output.xml` in the current directory.

## On repomix.com, without installing

The three buttons next to the input field choose what you pack:

| Input | What to give it | Limit |
|---|---|---|
| Repository URL | `https://github.com/owner/repo`, or just `owner/repo` | Public repositories only |
| Folder | A folder on your computer | 10 MB after compression |
| ZIP file | A `.zip` file | 10 MB |

- **Branch or tag**: paste the address of the branch page, such as `https://github.com/owner/repo/tree/develop`. For a commit, or a branch or tag with `/` in its name, use the [command line](#branch-and-commit-selection).
- **Part of a repository**: enter a pattern such as `src/**` under **Include Patterns**. A folder in the URL is ignored, and the whole repository is packed.
- **After packing a URL**: open the **File Selection** tab, untick the files you do not need, and click **Re-pack Selected**.
- **Folder size**: your browser compresses the folder before sending it, and the limit applies to the compressed size. Everything in the folder counts, including `node_modules`. If it is too big, choose a smaller folder or use the command line.
- **Folder and ZIP contents**: at most 10,000 files and folders, and 100 MB before compression.
- **Large repositories**: packing can time out. Narrow it with **Include Patterns**. If it still times out, use the command line.

Folders and ZIP files are uploaded to the Repomix server and deleted after processing. If the code must not leave your computer, use the command line. See the [Privacy Policy](/guide/privacy).

repomix.com runs the [secret check](/guide/security) for folders and ZIP files, but not for repository URLs, because those repositories are already public.

### Link that opens a repository directly

Add `?repo=` to the address. The page starts packing as soon as it opens:

```text
https://repomix.com/?repo=owner/repo
```

You can add options with `&`:

```text
https://repomix.com/?repo=owner/repo&format=markdown&include=src/**
```

| Parameter | Value |
|---|---|
| `repo` | `owner/repo` or a full URL |
| `format` | `xml` (default), `markdown` or `plain` |
| `include` | Files to include, separated by commas |
| `ignore` | Files to leave out, separated by commas |
| `compress` | `true` to keep mainly the code structure, see [Code Compression](/guide/code-compress) |
| `removeComments` | `true` to remove comments |

For the other options, set them on the page and copy the address from your browser. It changes as you edit. Files you untick under **File Selection** are not saved in the address.

## With one command

```bash
# Using GitHub shorthand
npx repomix@latest --remote owner/repo

# Using the full URL
npx repomix@latest --remote https://github.com/owner/repo
```

If you have [installed Repomix](/guide/installation), write `repomix` instead of `npx repomix@latest`, as in the examples below.

You can also pass the `owner/repo` shorthand directly, without `--remote`:

```bash
repomix yamadashy/repomix
```

Since `owner/repo` also looks like a relative local path, Repomix only treats it as a remote repository when no local file or directory of that name exists and the repository is reachable on GitHub. A matching local path always takes precedence; to force local handling for an `owner/repo`-shaped path, prefix it with `./` (for example, `repomix ./owner/repo`). If the argument matches the pattern but the repository cannot be reached (for example, a private repository or a typo), Repomix falls back to handling it as a local path.

## What to do with the file

Attach the file to a new chat and say what you want to know. [Give your codebase to ChatGPT, Claude or Gemini](/guide/#give-your-codebase-to-an-ai) shows what to write in the first message, and [Prompt Examples](/guide/prompt-examples) has prompts to copy.

## If the file is too big

Pack only the folders your question is about, as shown in the next section. For the other ways to make the file smaller, see [The generated file is too large](/guide/faq#the-generated-file-is-too-large-what-should-i-do).

## Pack only part of a repository

Use `--include`, with quotes around the pattern:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

A folder in the URL, such as `/tree/main/src`, does not narrow the result. Repomix takes the branch from it and packs the whole repository.

## Branch and Commit Selection

```bash
# Specific branch
repomix --remote user/repo --remote-branch main

# Tag
repomix --remote user/repo --remote-branch v1.0.0

# Commit hash
repomix --remote user/repo --remote-branch 935b695
```

Repomix uses a GitHub archive when available. Otherwise it clones the repository (usually at depth 1) and removes `.git`. Either way, the file contains one version of the repository, without Git history. Sorting by change frequency, `--include-diffs` and `--include-logs` have no effect with `--remote`, even with `--remote-trust-config`. To use them, clone the repository and run `repomix` inside it. Files changed most often in the last 100 commits then come last by default. For diffs and logs, add `--include-diffs` and `--include-logs`. Do this only with repositories you trust: inside a clone, Repomix loads that repository's `repomix.config.*` file, which can run code on your computer.

## Private repositories

The command line can pack a private repository if Git on your computer can already access it, through SSH or saved credentials:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` also works if Git can already clone the repository over HTTPS. Otherwise, use the SSH address as above. Repomix does not ask for a password. If you already have a copy of the repository, run `repomix` inside that folder instead.

## Repositories outside GitHub

`--remote` also works with GitLab, Bitbucket and Codeberg, and with self-hosted GitLab. Use the full URL, because `owner/repo` always means GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Branch, tag or commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

For GitLab and Bitbucket, you can also paste the address of a branch or tag's file list:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix clones these repositories, so Git must be installed.

repomix.com also accepts the `https://` URL of a public repository on these hosts.

## Output Control

```bash
# Custom output location
repomix --remote user/repo -o custom-output.xml

# With Markdown format
repomix --remote user/repo --style markdown

# Remove comments
repomix --remote user/repo --remove-comments
```

## Docker Usage

```bash
# Process and output to current directory
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# Output to specific directory
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Requirements

- Node.js, see [Installation](/guide/installation#system-requirements)
- Internet connection
- Git, for private repositories, for hosts other than GitHub, for `owner/repo` without `--remote`, and when the direct download from GitHub fails

## Security

For security, config files (`repomix.config.*`) in remote repositories are not loaded by default. This prevents untrusted repositories from executing code via config files such as `repomix.config.ts`.

Your global config and CLI options are still applied.

To trust a remote repository's config:

```bash
# Using CLI flag
repomix --remote user/repo --remote-trust-config

# Using environment variable
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` grants the remote repository's config the same trust as your own machine. A trusted config can **run arbitrary commands** (via `input.processors`) and **read local files outside the repository** (e.g. via `output.instructionFilePath` or include patterns using `../`). Only use it for repositories you fully trust and have reviewed — the same caution you would apply before running `npm install` or a `Makefile` from an unfamiliar source.
:::

### Confirmation prompt

When you trust a repository's config in an interactive terminal, repomix shows the config that is about to run and asks you to confirm before loading it:

- **Yes, once** — trust this run only.
- **Yes, and don't ask again for this repository** — remembered until your temporary files are cleared, and only while that config file is unchanged (an edited config prompts again). Note that this covers the config file itself: a `.ts` / `.js` config can import other files, and those are not part of the check.
- **No** — abort without running the config.

The prompt is skipped when you pass `--force`, in non-interactive shells such as CI (the config is trusted as before, keeping existing automation working), or once you have chosen to always trust that repository.

For the full trust model — what a trusted config can do, how the displayed config is protected from tampering, and where the "don't ask again" decision is stored — see [Security](/guide/security#remote-repository-config-trust).

When using `--config` with `--remote`, an absolute path is required:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Common Issues

### Access Issues

- Check the spelling of the owner and the repository
- On repomix.com, check that the repository is public
- For a private repository, check that `git ls-remote <repository URL>` works on your computer

## Related Resources

- [Getting Started](/guide/) - Pack a local project and give it to an AI tool
- [Prompt Examples](/guide/prompt-examples) - Prompts to use with the file
- [Command Line Options](/guide/command-line-options) - Full CLI reference including `--remote` options
- [Configuration](/guide/configuration) - Set up default options for remote processing
- [Code Compression](/guide/code-compress) - Reduce output size for large repositories
- [Security](/guide/security) - How Repomix handles sensitive data detection
