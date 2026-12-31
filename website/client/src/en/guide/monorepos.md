---
title: Monorepos and Large Repositories
description: Pack one package of a monorepo with Repomix, add the internal packages it depends on, set up config and ignore files, reduce tokens, and run it in CI.
---

# Monorepos and Large Repositories

Run Repomix from the root of the monorepo and choose packages with `--include`:

```bash
repomix --include "packages/client/**"
```

The examples on this page use the folder names of [tRPC](https://github.com/trpc/trpc), a pnpm workspace. Replace them with your own.

## Pack One Package

Add `--include-full-directory-structure` to show the AI where the package sits in the repository:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Only the files in `packages/client` are packed, but the directory tree lists the whole repository. In a large repository the tree itself uses many tokens, so leave the option out if the question is only about the package.

`repomix packages/client` also packs one package, but treats that folder as the root. File paths are relative to it (`src/index.ts`), and the tree cannot show the rest of the repository.

For a repository on GitHub that you have not cloned, add `--remote owner/repo` to the `--include` command. See [GitHub Repository Processing](/guide/remote-repository-processing).

## Add the Internal Packages It Depends On

Repomix does not follow dependencies between packages, so list each folder:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

To find them, look for the names of your own packages in the package's `package.json`. In a pnpm workspace, this command prints the folder of the package and of every workspace package it depends on, directly or indirectly ([pnpm filtering](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Keep the Dependencies Short

The AI often needs the full code of one package and only the structure of the others. Save the selection as a config file in the root, for example `repomix.tanstack.json`:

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

To list a package in the tree without its contents, use `"directoryStructureOnly": true` instead of `"compress": true`. See [Per-file Inclusion Levels](/guide/configuration#per-file-inclusion-levels).

## Choose Where to Keep the Config

Repomix looks for `repomix.config.*` only in the folder where you run it, then for your global config. It does not search parent folders or the folder you pass as an argument, and it does not merge a root config with a package config.

| Setup | How to run it |
|-------|---------------|
| One config file per package in the root, as above | From the root: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` in each package | From the package: `cd packages/client && repomix` |

Use the root setup if you need several packages or the full directory tree.

`--config` selects only the config file. It does not change the folder that is packed:

- `include`, `ignore.customPatterns` and `output.patterns` are relative to the packed folder. A config with `"include": ["src/**"]` works inside `packages/client`, but in the root it looks for a `src` folder there.
- `output.filePath` is relative to the folder where you run Repomix.

`--include` adds to the `include` patterns in the config and does not replace them. If you want to pick packages on the command line, leave `include` out of the root `repomix.config.json`.

### Which Ignore Files Apply

| Ignore file | Run from the root with `--include` | Run in the package, or `repomix packages/client` |
|-------------|------------------------------------|--------------------------------------------------|
| `.gitignore` in the root | Applies | Applies |
| `.repomixignore` or `.ignore` in the root | Applies | **Does not apply** |
| Any of these in the package | Applies to that package | Applies |

If you run Repomix inside packages, put the rules each package needs in its own `.repomixignore`.

## Find and Cut What Uses the Tokens

Measure the package first, then leave out what the question does not need:

```bash
# Folders and files with 3,000 or more tokens
repomix --include "packages/client/**" --token-count-tree 3000

# Leave out tests, and fail if the result is still over 60,000 tokens
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

If it is still too large, compress the dependencies as shown above before you compress the package you are asking about. [The generated file is too large](/guide/faq#the-generated-file-is-too-large-what-should-i-do) explains the other steps, including when `--compress` and `--split-output` help.

## Pack Only What Changed in a Package

From the root, this packs the full content of the files in one package that differ from `main`:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

If there are no changed files to pack, Repomix ends with an error. For new files and configs with `include`, see [Pack Only Your Changes](/guide/usage#pack-only-your-changes).

`--include-diffs` and `--include-logs` cover the whole repository, even when you pack one package.

## Pack One Package in CI

This GitHub Actions workflow runs when a pull request changes the package, and fails if the output exceeds the token budget:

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

It uses `npx` because the [Repomix action](/guide/github-actions) runs `npm install` in the root first. That fails if the root `package.json` has `workspace:` or `catalog:` dependencies, as many pnpm workspaces do. In other repositories you can use the action with the same `include` value. It compresses by default, so set `compress: false` if you want the full code.

## Related Resources

- [Configuration](/guide/configuration) - All config options and ignore rules
- [Command Line Options](/guide/command-line-options) - Full CLI reference
- [Code Compression](/guide/code-compress) - What `--compress` keeps and leaves out
