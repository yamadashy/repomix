---
title: Code Review Prompt Examples for Your Whole Codebase
description: Copy code review prompts that work on a whole codebase, covering general review, uncommitted changes, security, performance and architecture, plus prompts for docs and tests.
---

# Code Review Prompt Examples for Your Whole Codebase

These are prompts for reviewing a whole repository with an AI chat such as ChatGPT, Claude or Gemini, along with a few for documentation, dependencies and tests. Pack your code into one file, attach the file to a new chat, and paste a prompt from this page:

```bash
npx repomix@latest
```

This writes `repomix-output.xml`, which contains the directory structure and the contents of your files under their paths. If a prompt below comes with its own command, use that one instead. The review prompts ask for a path and a quote with every finding, so you can check each one against your code. If you have not attached a packed file before, see [Give your codebase to ChatGPT, Claude or Gemini](/guide/#give-your-codebase-to-an-ai).

## Code Review

### General Code Review

Start here if you have no particular concern. Add `--output-show-line-numbers` so that the answer can point to exact lines:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
The attached file contains my repository, packed into one file. After a short summary come the directory structure and the contents of each file under its path.

Review the code for problems that would matter in real use: bugs, unhandled errors, edge cases, race conditions, and code that contradicts its own types, comments or tests.

Start with two or three sentences on what the project does and how it is organized.
Then list your findings, most severe first. For each one, give:
- Severity: high, medium or low
- File path and line number
- The code in question, quoted exactly
- What goes wrong, and the input or situation that triggers it
- The smallest change that would fix it

Before you report a finding, check the code that calls it and the code it calls. Leave it out if another file already handles the case.
Skip formatting, naming and personal style.
If you find nothing serious, say so instead of filling the list.

End with a "Could not determine" section: anything that depends on code, settings or runtime behavior that is not in the file.
```

### Review of Uncommitted Changes

Use this before you commit. The model sees your changes together with the rest of the repository, so it can also look for code that you forgot to update:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` adds your unstaged and staged changes as two separate diffs. Commits you have already made are not in them, and a new file is missing from the diffs until you run `git add` on it.

```text
The attached file contains my repository, packed into one file. The <git_diffs> section holds my uncommitted changes: <git_diff_work_tree> is unstaged, <git_diff_staged> is staged. The file contents show the code after these changes.

Review only these changes. Use the rest of the repository to judge their effect.

1. Say in a few sentences what the changes do.
2. List the problems they introduce, most severe first. For each one, give the severity (high, medium or low), the file path, the changed line quoted from the diff, what breaks and when, and a fix.
3. List the callers, types, tests, settings and docs that these changes affect but do not update. Give the path and quote the line that is now out of date.

If you notice a problem that was there before, put it in a separate list.
If a change looks correct, do not invent a problem with it.

End with a "Could not determine" section: anything you would need to run the code, or see something outside the file, to answer.
```

To review a branch or a few files instead of uncommitted changes, see [Pack Only Your Changes](/guide/usage#pack-only-your-changes).

### Security Review

Pack the full code, without `--compress`, because the model has to follow data through function bodies. If the repository is large, review one area at a time and keep the whole directory tree for context:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` and `src/api` are only examples. Replace them with paths from your own repository.

```text
The attached file contains code from my repository, packed into one file. Do a security review of it.

First, list the places where untrusted input enters: HTTP requests, command-line arguments, uploaded files, environment variables, messages from other services. Give the file path for each.
Then follow that input to where it is used, and look for:
- injection into SQL, shell commands, HTML, file paths or URLs
- missing or inconsistent authentication and permission checks
- secrets in code, logs or error messages
- unsafe deserialization, weak cryptography and unsafe defaults

For each finding, give:
- Severity: high, medium or low, and what an attacker needs in order to use it
- The path from input to use, with the file path and quoted code at each step
- A fix

Keep confirmed problems apart from suspicions. If part of the path is not in the file, treat the finding as a suspicion and say what is missing.
Do not report known vulnerabilities in dependencies from memory.

End with a "Could not determine" section, including any file you needed whose contents are not here.
```

Repomix leaves out the contents of files in which it [detects secrets](/guide/security), so a clean result does not mean that your repository contains none.

### Performance Review

A model cannot measure anything by reading code. Use this prompt to decide what to profile. Tests and docs are rarely needed for it:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
The attached file contains my repository, packed into one file. Find code that is likely to be slow or to use too much memory as the data grows.

Look for work repeated inside loops, queries or requests sent one at a time, whole files or tables loaded into memory, blocking calls on hot paths, and caches that never shrink.

For each finding, give:
- Likely impact: high, medium or low, and how the cost grows with the input
- File path and the code, quoted exactly
- How the code is reached, from the entry point
- A change, and what it costs in complexity
- What to measure to confirm the problem before changing anything

Do not state timings or speedups, because you have not run the code.
Skip micro-optimizations.

End with a "Could not determine" section: for example data sizes, traffic or database indexes that are not in the file.
```

### Architecture Review

The structure matters more than the function bodies here. [`--compress`](/guide/code-compress) keeps mainly imports, signatures and types, and can reduce tokens by up to 70%. `--include-logs` adds the last 50 commits with the files each one changed:

```bash
npx repomix@latest --compress --include-logs
```

```text
The attached file contains the structure of my repository. Most function bodies have been removed. The <git_logs> section lists recent commits and the files each one changed.

1. Describe the main modules, what each one is responsible for, and which ones depend on which. Base this on the directory structure and the imports.
2. Find structural problems: circular dependencies, modules with several unrelated responsibilities, layers that are bypassed, and the same concept defined in more than one place.
3. Use the commits to find files in different modules that often change together.

For each problem, give the severity (high, medium or low), the file paths, the quoted imports or signatures that show it, and what it makes harder to change. For files that change together, name the commits instead.
Suggest the smallest useful step for each one, not a rewrite. Also name what works well and should stay as it is.

Do not judge the logic inside functions, because most of it has been removed.
End with a "Could not determine" section that names the files I should send in full.
```

## Documentation Generation

### API Documentation

```text
The attached file contains my repository, packed into one file. Write reference documentation for its public API: HTTP endpoints, exported functions or CLI commands, whichever apply.

For each item, give the file path where it is defined, its parameters and types, what it returns, the errors it can produce, and a short example. Take examples from the tests where there are any.

Document only what the code shows. If behavior is unclear, write "Unclear" and quote the code instead of guessing.
If existing docs contradict the code, list the differences at the end.
```

### Developer Guide

```text
The attached file contains my repository, packed into one file. Write a guide for a developer who joins the project today.

Cover:
1. Setup, and the commands to build, test and run the project, taken from scripts, configuration and CI files
2. What the main directories are for
3. How one typical request or command runs through the code, step by step, with file paths
4. Conventions the code follows, each with one example file
5. Where to make three common kinds of change

Give the source file for every command. Do not invent steps. List what is missing from the repository as questions for the team.
```

## Analysis and Improvement

### Dependency Analysis

The packed file does not show which versions are current or which security advisories apply. Use `npm outdated` and `npm audit`, or the equivalent for your language, for that. What the model can see is how your code uses each dependency:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

This command suits a Node.js project with its code in `src`. For other projects, change the patterns to match your manifest files and source folders.

```text
The attached file contains my package manifests and source code. Compare the declared dependencies with how the code uses them.

List:
- dependencies that are declared but never imported in the files you can see
- packages that are imported but not declared
- packages that do the same job as another one
- packages used in only one or two places, where a few lines of code could replace them

Give the manifest path, and quote the declaration or the imports with their file paths. A package can also be used by a script, a configuration file or a plugin, so mark "never imported" as something to check, not as safe to remove.
Do not say whether a version is outdated or vulnerable.
```

### Missing Tests {#test-coverage}

Reading the code does not give you a coverage percentage. Use a coverage tool for that, and this prompt to find behavior that no test checks:

```text
The attached file contains my repository, including its tests. Find important behavior that no test checks.

1. Match each test file to the source files it exercises.
2. List untested behavior, starting with what would do the most damage if it broke: error handling, permission checks, data changes and edge cases. For each one, give the source file path and quote the branch or function.
3. Point out tests that would still pass if the code were wrong, for example because they check only a mock. Quote the assertion.
4. Write up to three of the most valuable missing tests, using the test framework and style already in the repository.

Do not estimate a coverage percentage.
```

## Tips for Better Results

- **Say what worries you.** Add a line such as "We are about to open this API to the public" or "Payments were rewritten last month". A review with a purpose is easier to act on than one about everything.
- **Check the quotes.** Search your code, or the diff, for the quoted line. If it is not there, discard the finding.
- **Ask for one kind of review per chat.** Start a new chat for the next one.
- **Reuse your prompt.** Save it to a file and add it to the output with `--instruction-file-path`. See [Custom Instructions](/guide/custom-instructions).
- **If the file is too big**, pack only the folders you want reviewed. [The generated file is too large](/guide/faq#the-generated-file-is-too-large-what-should-i-do) lists the other options.

## Model-Specific Notes

The prompts on this page are the same for every model. These points come from each vendor's documentation:

### Claude

Anthropic recommends putting long documents above your question, and asking Claude to quote the relevant parts before it starts the task. See [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT accepts `.xml` files, so you can attach the default output as it is. See [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Google also recommends giving all the context first and putting your instructions or question at the very end. See [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Related Resources

- [Output Formats](/guide/output) - Details on each output format
- [Custom Instructions](/guide/custom-instructions) - Add context and guidelines to your output
- [Use Cases](/guide/use-cases) - Real-world examples of AI-assisted workflows
- [Code Compression](/guide/code-compress) - Reduce token count for large codebases
- [FAQ and Troubleshooting](/guide/faq) - Answers to common setup, privacy, and token usage questions
