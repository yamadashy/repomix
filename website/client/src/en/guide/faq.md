---
title: FAQ and Troubleshooting
description: Answers to common Repomix questions about private repositories, C# and Python support, MCP-compatible agents, output formats, token reduction, remote GitHub repositories, security checks, and AI workflows.
---

# FAQ and Troubleshooting

Use this page when you need a quick answer about choosing the right Repomix workflow, reducing output size, or preparing codebase context for AI assistants.

## General Questions

### What is Repomix used for?

Repomix packs a repository into a single AI-friendly file so you can give an AI assistant broad codebase context without manually copying files. It is useful for code review, bug investigation, refactoring plans, onboarding, documentation, security analysis, and architecture reviews.

### Does Repomix work with C#, Python, Java, Go, Rust, or other languages?

Yes. Repomix can pack repositories written in any programming language because it reads files from your project and formats them for AI tools. Repomix itself runs on Node.js, so you need Node.js 22.18.0 or later when using the CLI. Some advanced features, such as Tree-sitter code compression, depend on language parser support and may vary by language.

See [Installation](/guide/installation) for runtime requirements.

### Do I still need Repomix with Claude Code, Grok Build (formerly Cursor) or a GitHub connector?

Often not. Coding agents such as Claude Code and Grok Build (formerly Cursor) search and read the files in your project as they work, so you do not need to pack it first for everyday editing and debugging. If your code is on GitHub and your AI chat can connect to it, the connector may be enough too.

Repomix is useful when:

- **The AI cannot reach the code.** For example, you use a chat without a connector or a local model, or the code is not on GitHub.
- **You want to choose exactly what the model reads**, or give the same input to several models or people.
- **The question is about the whole codebase**, such as its architecture, and the packed file fits in the context window.

The packed file is a snapshot, so pack again after the code changes.

You can also use both: with the [MCP server](/guide/mcp-server) or the [Claude Code plugins](/guide/claude-code-plugins), an agent can run Repomix itself, for example to read a GitHub repository you have not cloned.

### How is Repomix different from gitingest?

Both turn a repository or a local folder into text for an LLM. They differ in how you run them and in what else they can do. For a quick look at a public GitHub repository, either one does the job.

[Gitingest](https://github.com/coderamp-labs/gitingest) is the better choice when you want to:

- open a repository by changing `hub` to `ingest` in its GitHub URL
- pack one folder by giving its GitHub URL (Repomix ignores the folder in a URL and needs `--include`)
- read a private repository in the browser with a GitHub token (repomix.com accepts only public repository URLs)
- call it from Python or a Jupyter notebook

Repomix is the better choice when you want to:

- reduce code to its structure with [`--compress`](/guide/code-compress), or split the output into several files
- have files checked for [secrets](/guide/security) when you run the command
- choose between XML, Markdown, JSON and plain text
- let an AI agent pack and search code through an [MCP server](/guide/mcp-server)

### Can I use Repomix with Hermes Agent, OpenClaw, or other MCP-compatible agents?

Yes. Repomix can run as an MCP server, so MCP-compatible agents can request packed codebase context directly:

```bash
npx -y repomix --mcp
```

For Hermes Agent, add Repomix as a stdio MCP server in `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

For OpenClaw or other MCP-compatible agents, use the same command and arguments wherever the agent lets you configure an external stdio MCP server. Check the agent's current MCP documentation for the exact config format.

If your assistant supports the Agent Skills format, you can also install the Repomix Explorer skill instead of configuring MCP:

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

For Claude Code, use the dedicated Repomix Explorer plugin instead:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Use the MCP server when you want the agent to call Repomix tools during a session. Use [Repomix Explorer Skill](/guide/repomix-explorer-skill) when you want a reusable natural-language workflow for exploring local or remote codebases; that guide also includes the Hermes Agent `hermes skills install` command. Use the Claude Code plugin when you want namespaced slash commands such as `/repomix-explorer:explore-local`.

### Does Repomix work with private repositories?

Yes. For private repositories, run Repomix locally in a checkout that your machine can already access:

```bash
repomix
```

Repomix uses your local filesystem and git configuration. Review the generated output before sharing it with any external AI service.

### Can Repomix process a public GitHub repository without cloning it?

Yes. Use the `--remote` option with a full URL or `owner/repo` shorthand:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

A GitHub URL can specify a branch, tag or commit. If it includes a subfolder path, the CLI warns you, ignores the path and packs the whole repository. Use `--include "path/**"` to select a folder.

### How do I use Repomix to help an AI assistant understand a new library or framework?

Pack the library repository or its documentation, then ask the AI assistant to use the output as reference material:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

For repeated use with Claude, generate a reusable Agent Skills directory:

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

See [Agent Skills Generation](/guide/agent-skills-generation) for reusable library reference workflows.

## Output Formats

### Which output format should I choose?

Start with the default XML output if you are unsure:

```bash
repomix
```

Use XML when you want strong structure for Claude or other models that parse tagged context well. Use Markdown when humans will read or edit the packed file. Use JSON when another program will consume the output. Use plain text when you need the simplest possible format.

### How do I change the output format?

Use the `--style` option:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

See [Output Formats](/guide/output) for a detailed comparison.

### Can I add custom instructions for the AI assistant?

Yes. Use `output.instructionFilePath` in `repomix.config.json` or provide header text so the generated output includes project-specific guidance. This is useful for coding standards, architecture notes, review goals, and response requirements.

See [Custom Instructions](/guide/custom-instructions) for examples.

## Reducing Token Usage

### The generated file is too large. What should I do?

Pack only the folders your question is about, then shrink what is left. If your AI tool reports too many tokens, or the file does not fit in the context window, follow these steps in order and stop as soon as it fits.

1. **Measure.** `repomix --token-count-tree 1000` shows the folders and files with 1,000 or more tokens. The total is under **Pack Summary**. Repomix counts tokens with an OpenAI encoding (`o200k_base`) by default. For Claude, Gemini and other models the number is an estimate, so leave some room.
2. **Narrow.** Keep what the question needs, and leave out tests, generated files and data: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Compress.** `--compress` keeps the structure of the code and leaves out most function bodies. It can cut the tokens of your code by up to 70%, but most whole repositories save less. Files in unsupported languages are not compressed. Do not use it when the model has to read the logic, for example to find a bug or rewrite a function. You can also [compress only some folders](/guide/configuration#per-file-inclusion-levels).
4. **Remove comments.** Add `--remove-comments` if the comments do not tell the model anything it needs.
5. **Split.** `--split-output 1mb` helps when the tool rejects the file because of its size in MB. Sending all parts together does not save tokens.
6. **Set a limit.** With `--token-budget 100000`, Repomix writes the output and then ends with an error if the total exceeds 100,000 tokens. Use it in scripts and CI to notice when the output grows too large.

### How do I exclude CSS, tests, build output, or other noisy files?

Use `--ignore` for one-off commands:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Use `--include` when you want to keep only specific source or documentation paths:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

For team workflows, store these patterns in `repomix.config.json` so everyone generates the same output. Repomix combines `--include` patterns with those in the config file's `include` list. To narrow the selection for each run, omit `include` from the shared config.

### Is there a repository size limit?

The CLI does not have a fixed repository size limit, but very large repositories can be constrained by memory, file size, or the AI tool's upload and context limits. For large projects, start with targeted include patterns, inspect token-heavy files, and split the output when needed:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

The hosted website is better for quick public repository checks or small uploads. For large repositories, private repositories, or repeatable team workflows, use the local CLI.

### What does `--compress` do?

`--compress` uses Tree-sitter-based code compression to keep important structure such as imports, exports, classes, functions, interfaces, and method signatures while removing implementation detail. It is useful when the model needs an architectural overview more than exact line-by-line code.

See [Code Compression](/guide/code-compress) for details.

### Should I remove comments?

Use `--remove-comments` when comments are noisy or consume too many tokens. Keep comments when they contain domain knowledge, API contracts, warnings, or important implementation rationale.

See [Comment Removal](/guide/comment-removal) for the supported behavior.

## Security and Privacy

### Does Repomix upload my code?

The Repomix CLI runs locally and writes an output file on your machine. The website and browser extension have different workflows, so check [Privacy Policy](/guide/privacy) when using hosted or browser-based features.

### How does Repomix avoid including secrets?

Repomix includes Secretlint-based safety checks to detect sensitive values before packing. Treat this as a safety net, not a replacement for reviewing the output yourself. Always inspect generated files before sending private code to an AI provider.

See [Security](/guide/security) for the security model and recommended workflow.

### Should I send a full private codebase to an AI assistant?

Only send code that your organization allows you to share with that AI provider. For sensitive projects, prefer a smaller include pattern, remove unnecessary files, and review the generated output. If possible, use enterprise controls or local models approved by your team.

## Troubleshooting

### Why are files missing from the output?

Repomix respects ignore rules such as `.gitignore`, default ignore patterns, and custom patterns from your configuration. Check your `repomix.config.json`, CLI `--ignore` options, and whether the files are ignored by git. Common lock files are ignored by default. Repomix also leaves out the contents of binary files, files over 50 MB (the default limit, set by `input.maxFileSize`) and files in which the security check finds a secret.

With Git's default settings, `git ls-files | repomix --stdin` skips files with non-ASCII names, such as `café.ts`, without a warning. Use `git -c core.quotePath=false ls-files | repomix --stdin` instead.

### Why does `--include` not include files from `node_modules`, build directories, or ignored paths?

`--include` narrows the files Repomix tries to pack, but ignore rules still apply. Files can still be excluded by `.gitignore`, `.ignore`, `.repomixignore`, built-in default patterns, or `repomix.config.json`.

If you intentionally need files from a normally ignored location, review the ignore source first. For advanced cases, options such as `--no-gitignore` or `--no-default-patterns` can disable parts of the ignore behavior, but use them carefully because they may include dependencies, build artifacts, or other noisy files.

### Why did Repomix include files I did not want?

Add an ignore pattern:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

For repeatable behavior, store ignore patterns in `repomix.config.json`.

### Repomix fails with `toSorted is not a function` or `No such built-in module`

Your Node.js is too old. Check it with `node --version`, then install a version that meets the [system requirements](/guide/installation#system-requirements). Go by that page even if a warning in the terminal mentions Node.js 20.

### Why does `npx repomix` run an old version or fail with `Cannot find module`?

- **Old version**: `npx repomix` uses the copy installed in your project or globally, if there is one. Run `npx repomix@latest`, or update that copy.
- **`Cannot find module` with `_npx` in the path**: the copy that npx saved is probably incomplete. Run `npm config get cache`, delete the `_npx` folder inside the folder it prints, and try again. `npm cache clean --force` does not remove `_npx`.

### `--remote` fails with `Failed to clone repository`

Look at the lines below the error:

- **`not found` or `could not read Username`**: the URL is wrong, or Git on your computer cannot access the repository. Check that `git ls-remote <repository URL>` works without asking for a username or password. See [Private repositories](/guide/remote-repository-processing#private-repositories).
- **Nothing after `Cloning into '...'`**: Repomix probably stopped Git after its 30-second limit. This happens when the repository is large, the connection is slow, the server does not respond, or SSH is waiting for an answer, such as whether to trust a new host. Clone it yourself, then run Repomix inside:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  To pack a specific branch or tag, add `--branch <name>` to `git clone`.

  Do this only with repositories you trust, because Repomix [loads the config file](/guide/remote-repository-processing#security) of the folder it runs in.

### `Output size exceeds JavaScript string limit`

The output is too large to build as one file. The error lists the largest files. Leave out the ones you do not need with `--ignore`. If you need everything, try `--split-output 50mb`, which writes several files. If the error stays, pack one folder at a time. For an AI chat, [make the output much smaller](#the-generated-file-is-too-large-what-should-i-do).

### Repomix is very slow, seems stuck, or ends with `Killed`

First run `npx repomix@latest`, because some older versions could hang on certain files. If that does not help:

- **Too many or too large files**: data and generated files are the usual cause. Leave them out with `--ignore`, or pack one folder, for example with `repomix src`.
- **Slow with `--compress`**: large files take much longer to compress. Leave them out, or run without `--compress`.
- **`Killed` or exit code 137**: the process was stopped from outside, usually because it used too much memory. This is common in Docker and CI. Pack fewer files, or raise the memory limit.

The file name in the progress line is not always the one causing the problem. If you find the file that is, leave it out and [report it](https://github.com/yamadashy/repomix/issues).

### How can I make Repomix output repeatable for a team?

Commit a `repomix.config.json` file with shared output settings, include patterns, ignore patterns, and custom instructions:

```bash
repomix --init
```

Then run `repomix` from the same project root in local development or CI.

### How can I use Repomix in CI?

Use the GitHub Actions integration to generate packed repository output as part of a workflow. This is useful for automated review, artifact creation, or AI analysis in controlled pipelines. The official action compresses code by default, so most function bodies are left out. To turn this off, set `compress: false` and make sure that `output.compress` and `output.patterns` in your config file do not turn it on again.

See [Using Repomix with GitHub Actions](/guide/github-actions).

## Related Resources

- [Basic Usage](/guide/usage) - Common CLI workflows
- [Command Line Options](/guide/command-line-options) - Full CLI option reference
- [Prompt Examples](/guide/prompt-examples) - Prompts for code review, security analysis, and documentation
- [Use Cases](/guide/use-cases) - Practical AI workflows with Repomix
