---
title: "Ausgabeformate"
description: "Vergleichen Sie die Repomix-Ausgabeformate XML, Markdown, JSON und Klartext und wählen Sie die beste Struktur für Claude, ChatGPT, Gemini, APIs und Automatisierung."
---

# Ausgabeformate

Repomix unterstützt vier Ausgabeformate:
- XML (Standard)
- Markdown
- JSON
- Klartext

## XML-Format

```bash
repomix --style xml
```

Das XML-Format ist für die KI-Verarbeitung optimiert:

```xml
This file is a merged representation of the entire codebase...

<file_summary>
(Metadaten und KI-Anweisungen)
</file_summary>

<directory_structure>
src/
  utils/
    helper.ts
  index.ts
</directory_structure>

<files>
<file path="src/index.ts">
// Dateiinhalt hier
</file>
</files>

<git_logs>
<git_log_commit>
<date>2025-08-21 00:09:43 +0900</date>
<message>Merge pull request #795 from yamadashy/chore/ratchet-update-ci</message>
<files>
.github/workflows/ratchet-update.yml
</files>
</git_log_commit>
<git_log_commit>
<date>2025-08-20 00:47:19 +0900</date>
<message>feat(cli): Add --include-logs option for git commit history</message>
<files>
README.md
src/cli/cliRun.ts
src/core/git/gitCommand.ts
src/core/git/gitLogHandle.ts
src/core/output/outputGenerate.ts
</files>
</git_log_commit>
</git_logs>
```

### Warum XML als Standardformat?

Repomix verwendet XML als Standard-Ausgabeformat basierend auf umfangreichen Forschungen und Tests. Diese Entscheidung gründet auf empirischen Belegen und praktischen Überlegungen für KI-unterstützte Codeanalyse.

Unsere Wahl von XML wird hauptsächlich von offiziellen Empfehlungen großer KI-Anbieter beeinflusst:
- **Anthropic (Claude)**: Empfiehlt explizit die Verwendung von XML-Tags zur Strukturierung von Prompts und erklärt, dass "Claude während des Trainings solchen Prompts ausgesetzt war" ([Dokumentation](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags))
- **Google (Gemini)**: Empfiehlt strukturierte Formate einschließlich XML für komplexe Aufgaben ([Dokumentation](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/prompts/structure-prompts))
- **OpenAI (GPT)**: Befürwortet strukturiertes Prompting in komplexen Szenarien ([Ankündigung](https://x.com/OpenAIDevs/status/1890147300493914437), [Cookbook](https://cookbook.openai.com/examples/gpt-5/gpt-5_prompting_guide))

## Markdown-Format

```bash
repomix --style markdown
```

Markdown bietet lesbare Formatierung:

````markdown
This file is a merged representation of the entire codebase...

# File Summary
(Metadaten und KI-Anweisungen)

# Directory Structure
```
src/
  utils/
    helper.ts
  index.ts
```

# Files

## File: src/index.ts
```typescript
// Dateiinhalt hier
```

# Git Logs

## Commit: 2025-08-21 00:09:43 +0900
**Message:** Merge pull request #795 from yamadashy/chore/ratchet-update-ci

**Files:**
- .github/workflows/ratchet-update.yml

## Commit: 2025-08-20 00:47:19 +0900
**Message:** feat(cli): Add --include-logs option for git commit history

**Files:**
- README.md
- src/cli/cliRun.ts
- src/core/git/gitCommand.ts
- src/core/git/gitLogHandle.ts
- src/core/output/outputGenerate.ts
```` 

## JSON-Format

```bash
repomix --style json
```

Das JSON-Format bietet strukturierte, programmatisch zugängliche Ausgabe mit camelCase-Eigenschaftsnamen:

```json
{
  "fileSummary": {
    "generationHeader": "This file is a merged representation of the entire codebase, combined into a single document by Repomix.",
    "purpose": "This file contains a packed representation of the entire repository's contents...",
    "fileFormat": "The content is organized as follows...",
    "usageGuidelines": "- This file should be treated as read-only...",
    "notes": "- Some files may have been excluded based on .gitignore rules..."
  },
  "userProvidedHeader": "Benutzerdefinierter Header-Text falls angegeben",
  "directoryStructure": "src/\n  cli/\n    cliOutput.ts\n    index.ts\n  config/\n    configLoader.ts",
  "files": {
    "src/index.js": "// Dateiinhalt hier",
    "src/utils.js": "// Dateiinhalt hier"
  },
  "instruction": "Benutzerdefinierte Anweisungen aus instructionFilePath"
}
```

### Vorteile des JSON-Formats

Das JSON-Format ist ideal für:
- **Programmatische Verarbeitung**: Einfaches Parsen und Manipulieren mit JSON-Bibliotheken in jeder Programmiersprache
- **API-Integration**: Direkte Nutzung durch Webdienste und Anwendungen
- **KI-Tool-Kompatibilität**: Strukturiertes Format optimiert für maschinelles Lernen und KI-Systeme
- **Datenanalyse**: Unkomplizierte Extraktion spezifischer Informationen mit Tools wie `jq`

### Arbeiten mit JSON-Ausgabe mit `jq`

Das JSON-Format macht es einfach, spezifische Informationen programmatisch zu extrahieren. Hier sind häufige Beispiele:

#### Grundlegende Dateioperationen
```bash
# Alle Dateipfade auflisten
cat repomix-output.json | jq -r '.files | keys[]'

# Gesamtanzahl der Dateien zählen
cat repomix-output.json | jq '.files | keys | length'

# Spezifischen Dateiinhalt extrahieren
cat repomix-output.json | jq -r '.files["README.md"]'
cat repomix-output.json | jq -r '.files["src/index.js"]'
```

#### Dateifilterung und -analyse
```bash
# Dateien nach Erweiterung finden
cat repomix-output.json | jq -r '.files | keys[] | select(endswith(".ts"))'
cat repomix-output.json | jq -r '.files | keys[] | select(endswith(".js") or endswith(".ts"))'

# Dateien mit spezifischem Text finden
cat repomix-output.json | jq -r '.files | to_entries[] | select(.value | contains("function")) | .key'

# Dateiliste mit Zeichenzählung erstellen
cat repomix-output.json | jq -r '.files | to_entries[] | "\(.key): \(.value | length) Zeichen"'
```

#### Metadaten-Extraktion
```bash
# Verzeichnisstruktur extrahieren
cat repomix-output.json | jq -r '.directoryStructure'

# Dateizusammenfassungsinformationen abrufen
cat repomix-output.json | jq '.fileSummary.purpose'
cat repomix-output.json | jq -r '.fileSummary.generationHeader'

# Benutzerdefinierte Header extrahieren (falls vorhanden)
cat repomix-output.json | jq -r '.userProvidedHeader // "Kein Header angegeben"'

# Benutzerdefinierte Anweisungen abrufen
cat repomix-output.json | jq -r '.instruction // "Keine Anweisungen angegeben"'
```

#### Erweiterte Analyse
```bash
# Größte Dateien nach Inhaltslänge finden
cat repomix-output.json | jq -r '.files | to_entries[] | [.key, (.value | length)] | @tsv' | sort -k2 -nr | head -10

# Nach Dateien mit spezifischen Mustern suchen
cat repomix-output.json | jq -r '.files | to_entries[] | select(.value | test("import.*react"; "i")) | .key'

# Dateipfade mit mehreren Erweiterungen extrahieren
cat repomix-output.json | jq -r '.files | keys[] | select(test("\\.(js|ts|jsx|tsx)$"))'
```

## Klartext-Format

```bash
repomix --style plain
```

Ausgabestruktur:
```text
This file is a merged representation of the entire codebase...

================================================================
File Summary
================================================================
(Metadaten und KI-Anweisungen)

================================================================
Directory Structure
================================================================
src/
  utils/
    helper.ts
  index.ts

================================================================
Files
================================================================

================
File: src/index.ts
================
// Dateiinhalt hier

================================================================
Git Logs
================================================================
================
Date: 2025-08-21 00:09:43 +0900
Message: Merge pull request #795 from yamadashy/chore/ratchet-update-ci
Files:
  - .github/workflows/ratchet-update.yml
================

================
Date: 2025-08-20 00:47:19 +0900
Message: feat(cli): Add --include-logs option for git commit history
Files:
  - README.md
  - src/cli/cliRun.ts
  - src/core/git/gitCommand.ts
  - src/core/git/gitLogHandle.ts
  - src/core/output/outputGenerate.ts
================
```

## Verwendung mit KI-Modellen

Jedes Format funktioniert gut mit KI-Modellen, aber berücksichtigen Sie:
- Verwenden Sie XML für Claude (beste Parsing-Genauigkeit)
- Verwenden Sie Markdown für allgemeine Lesbarkeit
- Verwenden Sie JSON für programmatische Verarbeitung und API-Integration
- Verwenden Sie Klartext für Einfachheit und universelle Kompatibilität

## Anpassung

Setzen Sie das Standardformat in `repomix.config.json`:
```json
{
  "output": {
    "style": "json",
    "filePath": "output.json"
  }
}
```

In [GitHub Actions](/de/guide/github-actions) legen Sie das Format mit dem Parameter `style` der Repomix-Action fest.

## Verwandte Ressourcen

- [Konfiguration](/de/guide/configuration) - Vollständige Referenz der Konfigurationsoptionen
- [Befehlszeilenoptionen](/de/guide/command-line-options) - `--style` zum Setzen des Ausgabeformats verwenden
- [Code-Komprimierung](/de/guide/code-compress) - Token-Anzahl reduzieren und Struktur beibehalten
- [Prompt-Beispiele](/de/guide/prompt-examples) - Tipps zur Verwendung der Ausgabe mit verschiedenen KI-Modellen
