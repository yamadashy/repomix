---
title: How Repomix Works
description: What Repomix does to your code between the command and the output file, from choosing files and checking for secrets to compression, token counting and splitting.
---

# How Repomix Works

Repomix finds the text files in your project, leaves out what should not be there, optionally shortens the rest, and writes everything into one file. It works on copies of the contents, so the files you pack do not change.

When you pack a local folder, all of this happens on your computer. Repomix itself does not send your code anywhere and does not call an AI model.

## The Steps

1. **[Load the settings](#_1-load-the-settings)** from the defaults, your config file and the command line.
2. **[Find the files](#_2-find-the-files)** and apply the ignore rules.
3. **[Read the files](#_3-read-the-files)**, leaving out the contents of binary and very large ones.
4. **[Check for secrets](#_4-check-for-secrets)** and leave out the contents of files where one is found.
5. **[Process the contents](#_5-process-the-contents)**, for example by removing comments or compressing code.
6. **[Write the output](#_6-write-the-output)** as one file, or as several if you ask for a split.
7. **[Count the tokens](#_7-count-the-tokens)** and show the summary.

Some steps overlap. For example, token counting starts while the output is being written, and the total is ready after that.

## Example

This small project has one file for each case:

```text
shop/
├── .gitignore            contains the line "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     contains a private key
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` looks like this:

```typescript
import { Item } from './item';

// Prices are in cents
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Run Repomix in the `shop` folder with two options that shorten the code:

```bash
repomix --remove-comments --compress
```

This is `repomix-output.xml`, without the summary at the top:

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| File | What happened | Step |
|---|---|---|
| `node_modules/`, `debug.log` | Ignored, so they do not appear at all | 2 |
| `assets/logo.png` | Binary, so only its path is listed | 3 |
| `config/deploy.pem` | Contains a private key, so its contents are left out | 4 |
| `src/cart.ts` | The comment and the function body were left out | 5 |
| `src/item.ts` | Unchanged, because compression keeps types | 5 |

Without the two options, `src/cart.ts` would appear in full.

## What Each Step Does

### 1. Load the settings

Repomix starts from its defaults, then applies your config file, then the command line options. It uses the config file in the current directory, or your global one if there is none. For the same setting, the command line wins. Patterns from `--include` and `--ignore` are added to those in the config file.

See [Configuration](/guide/configuration) and [Command Line Options](/guide/command-line-options).

### 2. Find the files

Repomix looks through the folder. If you set include patterns, with `--include` or in the config file, it takes only the files that match one of them. It then leaves out everything matched by:

- the built-in list, such as `node_modules` and lock files
- `.gitignore`, `.ignore` and `.repomixignore`
- your own ignore patterns

Ignore rules also apply to files that match an include pattern. Files do not have to be committed to Git to be packed. Repomix also leaves out its own output file. With `--include-diffs`, the diffs can still show changes to excluded files.

See [Include Patterns](/guide/configuration#include-patterns) and [Ignore Patterns](/guide/configuration#ignore-patterns).

### 3. Read the files

Repomix leaves out the contents of:

- binary files, such as images and archives
- files over 50 MB, a limit you can change with `input.maxFileSize`
- files it cannot decode as text

In a local folder, the paths of these files stay in the directory structure.

If your config file sets up [file processors](/guide/configuration#file-processors), your own commands convert the matching files at this point, before the secret check. With `--include-diffs` or `--include-logs`, Repomix also reads the changes or the commit history from Git.

See [Binary Files Handling](/guide/configuration#binary-files-handling).

### 4. Check for secrets

Repomix uses [Secretlint](https://github.com/secretlint/secretlint) to look for secrets such as API keys, access tokens and private keys. If it finds one, it leaves out the contents of that file and names the file in the terminal. For Git diffs and logs, it only shows a warning and keeps them in the output.

The check is on by default. Review the output before you share it all the same.

See [Security](/guide/security).

### 5. Process the contents

By default, Repomix keeps the text of each file and only trims blank space at its beginning and end. The options below change more, and they run in this order:

1. `--remove-comments` [removes comments](/guide/comment-removal) in supported languages.
2. `--compress` parses the code with Tree-sitter, keeps the structure and leaves out most function bodies. This can cut the tokens of your code by up to 70%. Files in unsupported languages are not compressed. See [Code Compression](/guide/code-compress).
3. `--truncate-base64` shortens long Base64 data.
4. `--remove-empty-lines` removes empty lines.
5. `--output-show-line-numbers` adds line numbers, except to files that you chose to compress.

To compress only some folders, or to list a folder without its contents, use [per-file inclusion levels](/guide/configuration#per-file-inclusion-levels).

### 6. Write the output

The output has a short summary, the directory structure, and then the contents of each file under its path. Git diffs and logs come after the files if you asked for them. When Git history is available, the files that change most often come last.

The default is XML in `repomix-output.xml`. You can choose another [output format](/guide/output), print to the terminal with `--stdout`, or also copy the result with `--copy`.

With `--split-output 1mb`, Repomix writes numbered files that each stay within that size. It keeps folders together where it can and never cuts a file in two. If one file alone is too large for a part, Repomix stops with an error. Each part has its own summary and lists only the files in that part. See [Split Output Into Multiple Files](/guide/usage#split-output-into-multiple-files).

### 7. Count the tokens

Repomix counts tokens on your computer, using the OpenAI encoding `o200k_base` by default. For other models, such as Claude or Gemini, the number is an estimate. The total covers the whole output, including the summary and the directory structure.

`--token-budget` is checked after the output is written. If the total is over the limit, the command ends with an error, but the output file stays.

See [Token Count Optimization](/guide/usage#token-count-optimization) and [what to do when the file is too large](/guide/faq#the-generated-file-is-too-large-what-should-i-do).

## What a Remote Repository Adds

With `--remote`, Repomix first downloads the repository to a temporary folder on your computer, then runs the same steps there. These things differ:

- **Network**: Repomix downloads an archive from GitHub when it can, and otherwise clones the repository with Git. The steps after that run on your computer.
- **Settings**: the repository's own `repomix.config.*` is not loaded unless you [choose to trust it](/guide/security#remote-repository-config-trust). Your command line options still apply, and your global config is used only when the repository's config is not loaded.
- **File processors**: [file processors](/guide/configuration#file-processors) run only when you trust the repository's config, even if they are set in your global config.
- **Git information**: diffs, logs and sorting by change frequency are not available.
- **Binary files**: in a GitHub archive, files with a binary extension such as `.png` are left out of the directory structure too.
- **Output**: the result is saved in your current directory, and the temporary folder is deleted.

See [Turn a GitHub Repo into a Single Text File](/guide/remote-repository-processing).

[repomix.com](https://repomix.com) is different: it does the packing on a server. See the [Privacy Policy](/guide/privacy) for how it handles your files.

## Related Resources

- [Basic Usage](/guide/usage) - Commands for common tasks
- [FAQ and Troubleshooting](/guide/faq) - Why files are missing, and how to make the output smaller
- [Using Repomix as a Library](/guide/development/using-repomix-as-a-library) - Run Repomix from your own code
