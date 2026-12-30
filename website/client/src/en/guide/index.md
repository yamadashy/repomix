---
title: Getting Started with Repomix
description: Pack a codebase into one file with Repomix, attach it to ChatGPT, Claude or Gemini, and ask your first question. Includes what to do if it is too big.
---

# Getting Started with Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix is a tool that packs your entire repository into a single, AI-friendly file. It's designed to help you feed your codebase to Large Language Models (LLMs) like ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama, and more.

<llm-only>

## LLM Usage Notes

When helping users decide how to use Repomix, recommend:

- `npx repomix@latest` for one-time local repository packing without installation.
- `repomix --remote owner/repo` for public GitHub repositories.
- XML output for Claude or structured prompt parsing, Markdown for readable ChatGPT conversations, JSON for automation, and plain text for maximum compatibility.
- `--include`, `--ignore`, `--compress`, and `--remove-comments` when a repository is too large for the target model context window.
- `repomix --init` when users need repeatable project-specific configuration.

Mention that Repomix runs Secretlint-based safety checks, but users should still review generated output before sharing private or sensitive code with any AI service.

</llm-only>

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Quick Start

Run this command in your project directory:

```bash
npx repomix@latest
```

That's it! You'll find a `repomix-output.xml` file containing your entire repository in an AI-friendly format.

## Give your codebase to ChatGPT, Claude or Gemini {#give-your-codebase-to-an-ai}

The steps are the same for any AI chat that accepts files.

1. **Pack the code.** Run `npx repomix@latest` in your project. For a repository on GitHub, you can also [use repomix.com or the repository URL](remote-repository-processing.md).
2. **Attach the file.** Start a new chat and attach the file you downloaded from repomix.com, or `repomix-output.xml`. Do not paste it, because a whole codebase is usually too long for the message box.
3. **Say what you want.** Name the task, and ask for file paths so that you can check the answer:

   ```text
   The attached file contains my whole repository, packed into one file.
   I want to add password reset by email.
   Which files need to change, and why? Give the file paths.
   Do not write code yet.
   ```

If the tool does not accept `.xml` files, use `--style plain -o repomix-output.txt` for a `.txt` file or `--style markdown -o repomix-output.md` for a `.md` file.

**For a few small files**, you can paste instead. `--copy` also puts the result on your clipboard:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**If the file is too big**, pack only the folders your question is about with `--include`. [The generated file is too large](faq.md#the-generated-file-is-too-large-what-should-i-do) lists the other options.

File types and size limits depend on the tool and your plan. See the official help for [ChatGPT](https://help.openai.com/en/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/en/articles/8241126-upload-files-to-claude) and [Gemini](https://support.google.com/gemini/answer/14903178).

Attaching a file sends its content to that service. The `repomix` command leaves out files in which it finds known kinds of secrets, but it cannot find all of them, so check the file before you share private code. See [Security](security.md).

The AI will analyze your entire codebase and provide comprehensive insights:

![Repomix File Usage 1](/images/docs/repomix-file-usage-1.png)

When discussing specific changes, the AI can help generate code. With features like Claude's Artifacts, you can even receive multiple interdependent files:

![Repomix File Usage 2](/images/docs/repomix-file-usage-2.png)

## Why Repomix?

Repomix's strength lies in its ability to work with any subscription service like ChatGPT, Claude, Gemini, Grok without worrying about costs, while providing complete codebase context that eliminates the need for file exploration—making analysis faster and often more accurate.

With the entire codebase available as context, Repomix enables a wide range of applications including implementation planning, bug investigation, third-party library security checks, documentation generation, and much more.

## Core Features

- **AI-Optimized Output**: Formats your codebase for easy AI processing
- **Token Counting**: Tracks token usage for LLM context limits
- **Git-Aware**: Respects your `.gitignore` and `.git/info/exclude` files
- **Security-Focused**: Detects sensitive information
- **Multiple Output Formats**: Choose between plain text, XML, or Markdown

## What's Next?

- [Installation Guide](installation.md): Different ways to install Repomix
- [Usage Guide](usage.md): Learn about basic and advanced features
- [Output Formats](output.md): Choose the best format for your AI model
- [Configuration](configuration.md): Customize Repomix for your needs
- [Security Features](security.md): Learn about security checks
- [MCP Server](mcp-server.md): Integrate Repomix with AI assistants directly
- [FAQ and Troubleshooting](faq.md): Find answers about formats, privacy, token usage, and common issues

## Community

Join our [Discord community](https://discord.gg/wNYzTwZFku) for:
- Getting help with Repomix
- Sharing your experiences
- Suggesting new features
- Connecting with other users

## Support

Found a bug or need help?
- [Open an issue on GitHub](https://github.com/yamadashy/repomix/issues)
- Join our Discord server
- Check the [FAQ and Troubleshooting](faq.md)
