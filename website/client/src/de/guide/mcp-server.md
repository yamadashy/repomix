---
title: "MCP-Server"
description: "Betreiben Sie Repomix als Model-Context-Protocol-Server, damit KI-Assistenten lokale oder Remote-Codebasen direkt packen, durchsuchen und lesen können."
---

# MCP-Server

Repomix unterstützt das [Model Context Protocol (MCP)](https://modelcontextprotocol.io), das es KI-Assistenten ermöglicht, direkt mit Ihrer Codebasis zu interagieren. Wenn Repomix als MCP-Server ausgeführt wird, stellt es Tools bereit, die es KI-Assistenten ermöglichen, lokale oder entfernte Repositories ohne manuelle Dateivorbereitung für die Analyse zu verpacken.

> [!NOTE]  
> Dies ist eine experimentelle Funktion, die wir basierend auf Benutzerfeedback und praktischer Nutzung aktiv verbessern werden

## Repomix als MCP-Server ausführen

Um Repomix als MCP-Server auszuführen, verwenden Sie die `--mcp`-Flag:

```bash
repomix --mcp
```

Dadurch wird Repomix im MCP-Server-Modus gestartet und steht KI-Assistenten zur Verfügung, die das Model Context Protocol unterstützen.

## Sandbox-Modus

Standardmäßig kann der MCP-Server jeden Pfad lesen, auf den auch der Host-Benutzer zugreifen kann. Das ist praktisch für einen vertrauenswürdigen lokalen Assistenten, aber zu weitreichend, wenn der Server einem nicht vertrauenswürdigen Client oder Agenten zugänglich gemacht wird. Die `--sandbox`-Flag beschränkt die Datei-Tools des Servers auf ein einzelnes Workspace-Verzeichnis:

```bash
# Auf das aktuelle Arbeitsverzeichnis beschränken
repomix --mcp --sandbox

# Auf ein bestimmtes Verzeichnis beschränken
repomix --mcp --sandbox path/to/project
```

Wenn der Sandbox-Modus aktiviert ist:

- **Jeder Pfad ist relativ zur Wurzel des Workspace.** Absolute Pfade, `~`, `..` sowie Windows-Laufwerks-/UNC-Pfade werden abgelehnt, und Pfade, die außerhalb der Wurzel aufgelöst werden (auch über Symlinks), werden verworfen. Ergebnisse und Fehlermeldungen sind ebenfalls relativ, sodass Host-Pfade nicht offengelegt werden. Dies gilt für die Argumente `directory` und `path` in der Tool-Referenz weiter unten: Im Sandbox-Modus werden sie relativ zur Wurzel des Workspace angegeben, nicht als absolute Pfade, wie sie diese Tabellen sonst beschreiben.
- **Es werden nur schreibgeschützte, auf die Wurzel beschränkte Tools registriert:** `pack_codebase`, `read_repomix_output`, `grep_repomix_output`, `file_system_read_file` und `file_system_read_directory`. Remote-Packing, Skill-Generierung und das Anhängen externer Ausgaben sind deaktiviert, da sie auf das Netzwerk zugreifen, Dateien schreiben oder beliebige Pfade referenzieren. Die beiden `file_system_*`-Tools selbst sind nur im Sandbox-Modus verfügbar, wo die Wurzel des Workspace begrenzt, was sie erreichen können.
- **Konfigurationsdateien werden nicht geladen.** `pack_codebase` ignoriert sowohl die `repomix.config.*` des zu packenden Verzeichnisses als auch Ihre globale Konfiguration.

Ohne `--sandbox` lädt `pack_codebase` die `repomix.config.*` im zu packenden Verzeichnis und vertraut ihr, genauso, als würden Sie `repomix` dort über die Kommandozeile ausführen. Eine Konfigurationsdatei ist Code: Sie kann beim Laden ausgeführt werden und Dateien außerhalb des Repositorys lesen (siehe [Sicherheit](/de/guide/security#warum-eine-konfigurationsdatei-code-ist)). Wenn Ihr Assistent Verzeichnisse packen darf, denen Sie nicht vertrauen, etwa geklonte Repositorys von Dritten, verwenden Sie `--sandbox`.

Dies ist eine Beschränkung der Tool-Oberfläche auf Anwendungsebene (Defense in Depth), keine Sandbox auf Betriebssystemebene. Wenn Sie den Server für nicht vertrauenswürdige Clients bereitstellen, sollten Sie ihn weiterhin unter der üblichen Isolation Ihrer Plattform ausführen (Container, dedizierte Benutzer).

`--sandbox` wirkt sich nur auf den MCP-Server aus; ohne `--mcp` hat es keine Wirkung.

## MCP-Server konfigurieren

Um Repomix als MCP-Server mit KI-Assistenten wie Claude zu verwenden, müssen Sie die MCP-Einstellungen konfigurieren:

### Für VS Code

Sie können den Repomix MCP-Server in VS Code mit einer dieser Methoden installieren:

1. **Über das Installations-Badge:**

  [![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](vscode:mcp/install?%7B%22name%22%3A%22repomix%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22repomix%22%2C%22--mcp%22%5D%7D)<br>
  [![Install in VS Code Insiders](https://img.shields.io/badge/VS_Code_Insiders-VS_Code_Insiders?style=flat-square&label=Install%20Server&color=24bfa5)](vscode-insiders:mcp/install?%7B%22name%22%3A%22repomix%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22repomix%22%2C%22--mcp%22%5D%7D)

2. **Über die Kommandozeile:**

  ```bash
  code --add-mcp '{"name":"repomix","command":"npx","args":["-y","repomix","--mcp"]}'
  ```

  Für VS Code Insiders:
  ```bash
  code-insiders --add-mcp '{"name":"repomix","command":"npx","args":["-y","repomix","--mcp"]}'
  ```

### Für Cline (VS Code-Erweiterung)

Bearbeiten Sie die `cline_mcp_settings.json`-Datei:

```json
{
  "mcpServers": {
    "repomix": {
      "command": "npx",
      "args": [
        "-y",
        "repomix",
        "--mcp"
      ]
    }
  }
}
```

### Für Cursor

In Cursor fügen Sie einen neuen MCP-Server aus `Cursor Settings` > `MCP` > `+ Add new global MCP server` mit einer ähnlichen Konfiguration wie bei Cline hinzu.

### Für Claude Desktop

Bearbeiten Sie die `claude_desktop_config.json`-Datei mit einer ähnlichen Konfiguration wie bei Cline.

### Für Claude Code

Um Repomix als MCP-Server in [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview) zu konfigurieren, verwenden Sie den folgenden Befehl:

```bash
claude mcp add repomix -- npx -y repomix --mcp
```

Alternativ können Sie die **offiziellen Repomix-Plugins** für ein komfortableres Erlebnis verwenden. Die Plugins bieten natürlichsprachliche Befehle und eine einfachere Einrichtung. Weitere Informationen finden Sie in der Dokumentation [Claude Code Plugins](/de/guide/claude-code-plugins).

### Docker anstelle von npx verwenden

Anstatt npx zu verwenden, können Sie auch Docker verwenden, um Repomix als MCP-Server auszuführen:

```json
{
  "mcpServers": {
    "repomix-docker": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "ghcr.io/yamadashy/repomix",
        "--mcp"
      ]
    }
  }
}
```

## Verfügbare MCP-Tools

Wenn Repomix als MCP-Server ausgeführt wird, stellt es die folgenden Tools bereit:

### pack_codebase

Dieses Tool verpackt ein lokales Code-Verzeichnis in eine XML-Datei für die KI-Analyse. Es analysiert die Codebase-Struktur, extrahiert relevanten Code-Inhalt und generiert einen umfassenden Bericht mit Metriken, Dateibaum und formatiertem Code-Inhalt.

**Parameter:**

| Parameter | Erforderlich | Standard | Beschreibung |
|-----------|-------------|----------|-------------|
| `directory` | Ja | — | Absoluter Pfad zum zu verpackenden Verzeichnis |
| `compress` | Nein | `false` | Tree-sitter-Komprimierung aktivieren, um wesentliche Code-Signaturen und -Strukturen zu extrahieren und Implementierungsdetails zu entfernen. Kann die Token-Nutzung um bis zu 70% senken, je nach Sprache und Codestil. Normalerweise nicht erforderlich, da `grep_repomix_output` inkrementelle Inhaltsabrufung ermöglicht. |
| `includePatterns` | Nein | — | Dateien zum Einschließen mit fast-glob-Mustern. Kommagetrennt (z.B. `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | Nein | — | Zusätzliche Dateien zum Ausschließen mit `.gitignore`-Mustern. Kommagetrennt (z.B. `"test/**,*.spec.js"`). Ergänzt `.gitignore` und eingebaute Ausschlüsse. Muster, die mit `!` beginnen, haben keine Wirkung. |
| `outputPatterns` | Nein | — | Datei-bezogene Einschlussebenen, die die Konfigurationsdatei-Option [`output.patterns`](./configuration.md) widerspiegeln. Ein Array von `{ "pattern": string, "compress"?: boolean, "directoryStructureOnly"?: boolean }`-Einträgen. Das erste passende Muster gewinnt; `directoryStructureOnly` hat Vorrang vor `compress`, und eine Übereinstimmung ohne beide Flags erzwingt den vollständigen Inhalt (nützlich, um Dateien von einer globalen `compress`-Einstellung auszunehmen). Überschreibt alle `output.patterns` aus der `repomix.config.json` des Ziel-Repositorys. |
| `topFilesLength` | Nein | `10` | Anzahl der größten Dateien nach Größe in der Metrik-Zusammenfassung |
| `style` | Nein | `xml` | Ausgabeformat: `xml`, `markdown`, `json` oder `plain` |

**Beispiel:**
```json
{
  "directory": "/path/to/your/project",
  "compress": true,
  "includePatterns": "src/**/*.ts,**/*.md",
  "ignorePatterns": "**/*.log,tmp/",
  "outputPatterns": [
    { "pattern": "src/core/**" },
    { "pattern": "docs/**/*", "directoryStructureOnly": true }
  ],
  "topFilesLength": 10
}
```

Mit dem obigen Beispiel (wobei `compress: true` als Catch-all für nicht erfasste Dateien dient) bleiben Dateien unter `src/core/` mit vollständigem Inhalt erhalten, Dateien unter `docs/` werden nur in der Verzeichnisstruktur aufgeführt, und alles andere wird komprimiert.

### pack_remote_repository

Dieses Tool holt, klont und verpackt ein GitHub-Repository in eine XML-Datei für die KI-Analyse. Es klont automatisch das entfernte Repository, analysiert seine Struktur und generiert einen umfassenden Bericht.

**Parameter:**

| Parameter | Erforderlich | Standard | Beschreibung |
|-----------|-------------|----------|-------------|
| `remote` | Ja | — | GitHub-Repository-URL oder `user/repo`-Format (z.B. `"yamadashy/repomix"`, `"https://github.com/user/repo"` oder `"https://github.com/user/repo/tree/branch"`) |
| `compress` | Nein | `false` | Tree-sitter-Komprimierung aktivieren, um wesentliche Code-Signaturen und -Strukturen zu extrahieren und Implementierungsdetails zu entfernen. Kann die Token-Nutzung um bis zu 70% senken, je nach Sprache und Codestil. Normalerweise nicht erforderlich, da `grep_repomix_output` inkrementelle Inhaltsabrufung ermöglicht. |
| `includePatterns` | Nein | — | Dateien zum Einschließen mit fast-glob-Mustern. Kommagetrennt (z.B. `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | Nein | — | Zusätzliche Dateien zum Ausschließen mit `.gitignore`-Mustern. Kommagetrennt (z.B. `"test/**,*.spec.js"`). Ergänzt `.gitignore` und eingebaute Ausschlüsse. Muster, die mit `!` beginnen, haben keine Wirkung. |
| `outputPatterns` | Nein | — | Datei-bezogene Einschlussebenen, die die Konfigurationsdatei-Option [`output.patterns`](./configuration.md) widerspiegeln. Ein Array von `{ "pattern": string, "compress"?: boolean, "directoryStructureOnly"?: boolean }`-Einträgen. Das erste passende Muster gewinnt; `directoryStructureOnly` hat Vorrang vor `compress`, und eine Übereinstimmung ohne beide Flags erzwingt den vollständigen Inhalt (nützlich, um Dateien von einer globalen `compress`-Einstellung auszunehmen). |
| `topFilesLength` | Nein | `10` | Anzahl der größten Dateien nach Größe in der Metrik-Zusammenfassung |
| `style` | Nein | `xml` | Ausgabeformat: `xml`, `markdown`, `json` oder `plain` |

**Beispiel:**
```json
{
  "remote": "yamadashy/repomix",
  "compress": true,
  "includePatterns": "src/**/*.ts,**/*.md",
  "ignorePatterns": "**/*.log,tmp/",
  "outputPatterns": [
    { "pattern": "src/core/**" },
    { "pattern": "docs/**/*", "directoryStructureOnly": true }
  ],
  "topFilesLength": 10
}
```

### attach_packed_output

Dieses Tool öffnet eine Ausgabedatei, die Repomix bereits erstellt hat. Der Assistent kann sie lesen und durchsuchen, ohne erneut zu packen. Es gibt die Metriken, die Verzeichnisstruktur und eine `outputId` für `read_repomix_output` und `grep_repomix_output` zurück. Die Struktur wird aus den Dateien in der Ausgabe aufgebaut und ist daher leer, wenn die Ausgabe mit `--no-files` erstellt wurde. Im [Sandbox-Modus](#sandbox-modus) ist es nicht verfügbar.

**Parameter:**

| Parameter | Erforderlich | Standard | Beschreibung |
|-----------|-------------|----------|-------------|
| `path` | Ja | — | Pfad zu einer gepackten Datei (`.xml`, `.md`, `.txt` oder `.json`) oder zu einem Verzeichnis, das eine solche Datei unter ihrem Standardnamen enthält, z.B. `repomix-output.xml` |
| `topFilesLength` | Nein | `10` | Anzahl der größten Dateien nach Größe in der Metrik-Zusammenfassung |

**Funktionen:**
- Akzeptiert alle vier Ausgabeformate
- Schätzt die Token-Anzahl anhand der Zeichenzahl, daher weicht sie von den Werten von `pack_codebase` ab
- Gibt den Inhalt nicht zurück, wenn die Datei ein bekanntes Secret-Format enthält
- Aktualisiert die Metriken, wenn Sie es nach einer Änderung der Datei erneut aufrufen, und gibt eine neue `outputId` zurück

**Beispiel:**
```json
{
  "path": "/path/to/your/project/repomix-output.xml",
  "topFilesLength": 10
}
```

### read_repomix_output

Dieses Tool liest den Inhalt einer von Repomix generierten Ausgabedatei. Es unterstützt partielles Lesen mit Zeilenbereichen für große Dateien. Dieses Tool ist für Umgebungen konzipiert, in denen der direkte Dateisystemzugriff eingeschränkt ist.

**Parameter:**

| Parameter | Erforderlich | Standard | Beschreibung |
|-----------|-------------|----------|-------------|
| `outputId` | Ja | — | ID der zu lesenden Repomix-Ausgabedatei |
| `startLine` | Nein | Dateianfang | Startzeilennummer (1-basiert, inklusive) |
| `endLine` | Nein | Dateiende | Endzeilennummer (1-basiert, inklusive) |

**Funktionen:**
- Speziell für webbasierte Umgebungen oder Sandbox-Anwendungen entwickelt
- Ruft den Inhalt zuvor generierter Ausgaben über ihre ID ab
- Bietet Zugriff auf verpackte Codebase ohne Dateisystemzugriff
- Unterstützt partielles Lesen für große Dateien

**Beispiel:**
```json
{
  "outputId": "8f7d3b1e2a9c6054",
  "startLine": 100,
  "endLine": 200
}
```

### grep_repomix_output

Dieses Tool durchsucht Muster in einer Repomix-Ausgabedatei mit grep-ähnlicher Funktionalität unter Verwendung der JavaScript RegExp-Syntax. Es gibt übereinstimmende Zeilen mit optionalen Kontextzeilen um die Übereinstimmungen zurück.

**Parameter:**

| Parameter | Erforderlich | Standard | Beschreibung |
|-----------|-------------|----------|-------------|
| `outputId` | Ja | — | ID der zu durchsuchenden Repomix-Ausgabedatei |
| `pattern` | Ja | — | Suchmuster (JavaScript RegExp-Syntax) |
| `contextLines` | Nein | `0` | Anzahl der Kontextzeilen vor und nach jeder Übereinstimmung. Wird von `beforeLines`/`afterLines` überschrieben, wenn angegeben. |
| `beforeLines` | Nein | — | Zeilen vor jeder Übereinstimmung (wie `grep -B`). Hat Vorrang vor `contextLines`. |
| `afterLines` | Nein | — | Zeilen nach jeder Übereinstimmung (wie `grep -A`). Hat Vorrang vor `contextLines`. |
| `ignoreCase` | Nein | `false` | Groß-/Kleinschreibungsunabhängige Übereinstimmung durchführen |

**Funktionen:**
- Verwendet JavaScript RegExp-Syntax für leistungsstarke Musterübereinstimmung
- Unterstützt Kontextzeilen für besseres Verständnis der Übereinstimmungen
- Ermöglicht separate Kontrolle von Vor-/Nach-Kontextzeilen
- Groß-/kleinschreibungsabhängige und -unabhängige Suchoptionen

**Beispiel:**
```json
{
  "outputId": "8f7d3b1e2a9c6054",
  "pattern": "function\\s+\\w+\\(",
  "contextLines": 3,
  "ignoreCase": false
}
```

### generate_skill

Dieses Tool erstellt aus einem lokalen Code-Verzeichnis einen [Claude Agent Skill](/de/guide/agent-skills-generation), damit Claude den Code auch in späteren Sitzungen als Referenz nutzen kann. Es schreibt den Skill in diesem Verzeichnis nach `.claude/skills/<skill-name>/`. Im [Sandbox-Modus](#sandbox-modus) ist es nicht verfügbar.

**Parameter:**

| Parameter | Erforderlich | Standard | Beschreibung |
|-----------|-------------|----------|-------------|
| `directory` | Ja | — | Absoluter Pfad zum zu verpackenden Verzeichnis |
| `skillName` | Nein | `repomix-reference-<Ordnername>` | Name des Skills, bis zu 64 Zeichen. Wird in Kebab-Case umgewandelt (z.B. wird `MyProject Reference` zu `my-project-reference`). |
| `compress` | Nein | `false` | Tree-sitter-Komprimierung aktivieren, um wesentliche Code-Signaturen und -Strukturen zu extrahieren und Implementierungsdetails zu entfernen |
| `includePatterns` | Nein | — | Dateien zum Einschließen mit fast-glob-Mustern. Kommagetrennt (z.B. `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | Nein | — | Zusätzliche Dateien zum Ausschließen mit `.gitignore`-Mustern. Kommagetrennt (z.B. `"test/**,*.spec.js"`). Ergänzt `.gitignore` und eingebaute Ausschlüsse. Muster, die mit `!` beginnen, haben keine Wirkung. |

**Ausgabe:**

```text
.claude/skills/<skill-name>/
├── SKILL.md
└── references/
    ├── summary.md
    ├── project-structure.md
    ├── files.md
    └── tech-stacks.md        # falls erkannt
```

Wenn bereits ein Skill mit demselben Namen existiert, gibt das Tool einen Fehler zurück und lässt den vorhandenen Skill unverändert. Wie `pack_codebase` lädt es die `repomix.config.*` im Verzeichnis und vertraut ihr.

**Beispiel:**
```json
{
  "directory": "/path/to/your/project",
  "skillName": "my-project-reference",
  "compress": true,
  "includePatterns": "src/**/*.ts",
  "ignorePatterns": "**/*.test.ts"
}
```

### file_system_read_file und file_system_read_directory

Diese beiden Dateisystem-Tools sind nur im [Sandbox-Modus](#sandbox-modus) (`--sandbox`) verfügbar, wo die Wurzel des Workspace begrenzt, was sie erreichen können. Ohne `--sandbox` werden sie nicht registriert.

1. `file_system_read_file`
  - Liest Dateiinhalte an einem Pfad relativ zur Wurzel des Workspace (z. B. `src/index.ts`)
  - Lehnt Inhalte ab, die bekannten Geheimnisformaten entsprechen ([Secretlint](https://github.com/secretlint/secretlint)), als zusätzliche heuristische Schutzmaßnahme; die Zugriffsgrenze ist die Wurzel des Workspace, nicht der Scan
  - Liefert klare Fehlermeldungen für ungültige Pfade, ohne Host-Pfade offenzulegen

2. `file_system_read_directory`
  - Listet den Inhalt eines Verzeichnisses an einem Pfad relativ zur Wurzel des Workspace auf (z. B. `.` oder `src`)
  - Zeigt Dateien und Verzeichnisse mit klaren Indikatoren (`[FILE]` oder `[DIR]`)
  - Nützlich für die Erkundung der Projektstruktur und das Verständnis der Codebase-Organisation

**Beispiel:**
```typescript
// Datei lesen
const fileContent = await tools.file_system_read_file({
  path: 'src/index.ts'
});

// Verzeichnisinhalt auflisten
const dirContent = await tools.file_system_read_directory({
  path: 'src'
});
```

Diese Werkzeuge sind besonders nützlich, wenn KI-Assistenten:
- Bestimmte Dateien im Workspace analysieren müssen
- Verzeichnisstrukturen navigieren müssen
- Existenz und Zugänglichkeit von Dateien überprüfen müssen

## Vorteile der Verwendung von Repomix als MCP-Server

Die Verwendung von Repomix als MCP-Server bietet mehrere Vorteile:

1. **Direkte Integration**: KI-Assistenten können Ihre Codebasis ohne manuelle Dateivorbereitung direkt analysieren.
2. **Effizienter Workflow**: Optimiert den Prozess der Codeanalyse, indem die Notwendigkeit entfällt, Dateien manuell zu generieren und hochzuladen.
3. **Konsistente Ausgabe**: Stellt sicher, dass der KI-Assistent die Codebasis in einem konsistenten, optimierten Format erhält.
4. **Erweiterte Funktionen**: Nutzt alle Funktionen von Repomix wie Code-Komprimierung, Token-Zählung und Sicherheitsprüfungen.

Nach der Konfiguration kann Ihr KI-Assistent die Funktionen von Repomix direkt nutzen, um Codebasen zu analysieren, was Codeanalyse-Workflows effizienter macht.

## Verwandte Ressourcen

- [Claude Code Plugins](/de/guide/claude-code-plugins) - Komfortable Plugin-Integration für Claude Code
- [Konfiguration](/de/guide/configuration) - Repomix-Verhalten anpassen
- [Befehlszeilenoptionen](/de/guide/command-line-options) - Vollständige CLI-Referenz
- [Ausgabeformate](/de/guide/output) - Verfügbare Ausgabeformate kennenlernen
