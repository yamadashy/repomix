---
title: FAQ und Fehlerbehebung
description: Antworten auf häufige Fragen zu Repomix, privaten Repositories, C#- und Python-Support, MCP-kompatiblen Agenten, Ausgabeformaten, Token-Reduktion, Sicherheit und KI-Workflows.
---

# FAQ und Fehlerbehebung

Diese Seite hilft bei der Wahl des passenden Repomix-Workflows, beim Reduzieren großer Ausgaben und beim Vorbereiten von Codebasis-Kontext für KI-Assistenten.

## Häufige Fragen

### Wofür wird Repomix verwendet?

Repomix packt ein Repository in eine einzige KI-freundliche Datei. So können Sie ChatGPT, Claude, Gemini oder anderen Assistenten vollständigen Codebasis-Kontext für Code-Reviews, Fehlersuche, Refactoring, Dokumentation und Onboarding geben.

### Brauche ich Repomix noch, wenn ich Claude Code, Grok Build (früher Cursor) oder einen GitHub-Connector nutze?

Oft nicht. Coding-Agenten wie Claude Code und Grok Build (früher Cursor) durchsuchen und lesen die Dateien Ihres Projekts während der Arbeit selbst. Für alltägliche Änderungen und die Fehlersuche müssen Sie es also nicht vorher packen. Wenn Ihr Code auf GitHub liegt und Ihr KI-Chat darauf zugreifen kann, reicht möglicherweise auch der Connector.

Repomix ist nützlich, wenn:

- **die KI den Code nicht erreichen kann.** Zum Beispiel nutzen Sie einen Chat ohne Connector oder ein lokales Modell, oder der Code liegt nicht auf GitHub.
- **Sie genau festlegen möchten, was das Modell liest**, oder mehreren Modellen oder Personen dieselbe Eingabe geben möchten.
- **es um die gesamte Codebasis geht**, etwa um ihre Architektur, und die gepackte Datei in das Kontextfenster passt.

Die gepackte Datei ist eine Momentaufnahme. Packen Sie erneut, wenn sich der Code geändert hat.

Sie können auch beides verwenden: Mit dem [MCP-Server](/de/guide/mcp-server) oder den [Claude Code Plugins](/de/guide/claude-code-plugins) kann ein Agent Repomix selbst ausführen, zum Beispiel um ein GitHub-Repository zu lesen, das Sie nicht geklont haben.

### Worin unterscheidet sich Repomix von gitingest?

Beide wandeln ein Repository oder einen lokalen Ordner in Text für ein LLM um. Sie unterscheiden sich darin, wie Sie sie ausführen und was sie sonst noch können. Für einen schnellen Blick auf ein öffentliches GitHub-Repository eignen sich beide.

[Gitingest](https://github.com/coderamp-labs/gitingest) ist die bessere Wahl, wenn Sie:

- ein Repository öffnen möchten, indem Sie in der GitHub-URL `hub` durch `ingest` ersetzen
- einen einzelnen Ordner über seine GitHub-URL packen möchten (Repomix ignoriert den Ordner in der URL und braucht `--include`)
- ein privates Repository mit einem GitHub-Token im Browser lesen möchten (repomix.com akzeptiert nur URLs öffentlicher Repositories)
- das Tool aus Python oder einem Jupyter-Notebook aufrufen möchten

Repomix ist die bessere Wahl, wenn Sie:

- Code mit [`--compress`](/de/guide/code-compress) auf seine Struktur reduzieren oder die Ausgabe auf mehrere Dateien aufteilen möchten
- Dateien beim Ausführen des Befehls auf [Secrets](/de/guide/security) prüfen lassen möchten
- zwischen XML, Markdown, JSON und Plain Text wählen möchten
- einen KI-Agenten über einen [MCP-Server](/de/guide/mcp-server) Code packen und durchsuchen lassen möchten

### Funktioniert Repomix mit privaten Repositories?

Ja. Führen Sie Repomix lokal in einem Checkout aus, auf den Ihr Rechner bereits Zugriff hat:

```bash
repomix
```

Prüfen Sie die erzeugte Datei, bevor Sie sie an einen externen KI-Dienst weitergeben.

### Kann Repomix öffentliche GitHub-Repositories ohne Klonen verarbeiten?

Ja. Verwenden Sie `--remote` mit Kurzform oder vollständiger URL:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Eine GitHub-URL kann einen Branch, ein Tag oder einen Commit angeben. Enthält sie einen Unterordnerpfad, gibt die CLI eine Warnung aus, ignoriert den Pfad und packt das gesamte Repository. Wählen Sie einen Ordner mit `--include "path/**"` aus.

### Welches Ausgabeformat sollte ich wählen?

Nutzen Sie standardmäßig XML. Verwenden Sie Markdown für gut lesbare Gespräche, JSON für Automatisierung und Plain Text für maximale Kompatibilität. Sie können das Format mit `--style` ändern:

```bash
repomix --style markdown
repomix --style json
```

Siehe [Ausgabeformate](/de/guide/output).

### Wie ändere ich das Ausgabeformat?

Verwenden Sie die Option `--style`:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Einen ausführlichen Vergleich finden Sie unter [Ausgabeformate](/de/guide/output).

### Kann ich eigene Anweisungen für den KI-Assistenten hinzufügen?

Ja. Verwenden Sie `output.instructionFilePath` in `repomix.config.json` oder geben Sie einen Header-Text an, damit die Ausgabe projektspezifische Hinweise enthält. Das ist nützlich für Coding-Standards, Architekturhinweise, Review-Ziele und Vorgaben für die Antwort.

Beispiele finden Sie unter [Benutzerdefinierte Anweisungen](/de/guide/custom-instructions).

## Token-Verbrauch reduzieren

### Die erzeugte Datei ist zu groß. Was tun?

Packen Sie nur die Ordner, um die es in Ihrer Frage geht, und verkleinern Sie dann den Rest. Wenn Ihr KI-Tool zu viele Tokens meldet oder die Datei nicht in das Kontextfenster passt, gehen Sie diese Schritte der Reihe nach durch und hören Sie auf, sobald sie passt.

1. **Messen.** `repomix --token-count-tree 1000` zeigt die Ordner und Dateien mit mindestens 1.000 Tokens. Die Gesamtzahl steht unter **Pack Summary**. Repomix zählt Tokens standardmäßig mit einem OpenAI-Encoding (`o200k_base`). Für Claude, Gemini und andere Modelle ist die Zahl eine Schätzung, planen Sie also etwas Spielraum ein.
2. **Eingrenzen.** Behalten Sie, was für die Frage nötig ist, und lassen Sie Tests, generierte Dateien und Daten weg: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Komprimieren.** `--compress` behält die Struktur des Codes und lässt die meisten Funktionsrümpfe weg. Das kann die Token-Anzahl Ihres Codes um bis zu 70% senken, die meisten vollständig gepackten Repositories sparen aber weniger. Dateien in nicht unterstützten Sprachen werden nicht komprimiert. Verwenden Sie es nicht, wenn das Modell die Logik lesen muss, zum Beispiel um einen Fehler zu finden oder eine Funktion umzuschreiben. Sie können auch [nur einige Ordner komprimieren](/de/guide/configuration#inklusionsstufen-pro-datei).
4. **Kommentare entfernen.** Fügen Sie `--remove-comments` hinzu, wenn die Kommentare dem Modell nichts Wichtiges sagen.
5. **Aufteilen.** `--split-output 1mb` hilft, wenn das Tool die Datei wegen ihrer Größe in MB ablehnt. Alle Teile zusammen zu senden spart keine Tokens.
6. **Ein Limit setzen.** Mit `--token-budget 100000` schreibt Repomix die Ausgabe und endet danach mit einem Fehler, wenn die Gesamtzahl 100.000 Tokens überschreitet. In Skripten und CI merken Sie so, wenn die Ausgabe zu groß wird.

### Was macht `--compress`?

`--compress` erhält wichtige Struktur wie Imports, Exports, Klassen, Funktionen und Interfaces, entfernt aber viele Implementierungsdetails. Das ist hilfreich, wenn ein Modell vor allem Architektur und Zusammenhänge verstehen soll.

### Sollte ich Kommentare entfernen?

Verwenden Sie `--remove-comments`, wenn Kommentare stören oder zu viele Tokens verbrauchen. Behalten Sie Kommentare, die Fachwissen, API-Verträge, Warnungen oder wichtige Gründe für die Implementierung enthalten.

Das unterstützte Verhalten ist unter [Kommentarentfernung](/de/guide/comment-removal) beschrieben.

## Sicherheit und Datenschutz

### Lädt die CLI meinen Code hoch?

Die Repomix-CLI läuft lokal und schreibt eine Ausgabedatei auf Ihrem Rechner. Website- und Browser-Erweiterungs-Workflows unterscheiden sich; lesen Sie dafür die [Datenschutzerklärung](/de/guide/privacy).

### Wie schützt Repomix vor Secrets?

Repomix nutzt Secretlint-basierte Sicherheitsprüfungen. Betrachten Sie diese als zusätzliche Schutzschicht und prüfen Sie die Ausgabe trotzdem selbst.

### Sollte ich eine vollständige private Codebasis an einen KI-Assistenten senden?

Senden Sie nur Code, den Sie laut Ihrer Organisation mit diesem KI-Anbieter teilen dürfen. Grenzen Sie bei sensiblen Projekten die Include-Muster enger ein, entfernen Sie unnötige Dateien und prüfen Sie die erzeugte Ausgabe. Nutzen Sie nach Möglichkeit Enterprise-Kontrollen oder lokale Modelle, die Ihr Team freigegeben hat.

## Fehlerbehebung

### Warum fehlen Dateien in der Ausgabe?

Repomix respektiert `.gitignore`, Standard-Ignore-Regeln und eigene Ignore-Muster. Prüfen Sie `repomix.config.json`, `--ignore` und Ihre Git-Ignore-Regeln. Gängige Lock-Dateien werden standardmäßig ignoriert. Außerdem lässt Repomix den Inhalt von Binärdateien, von Dateien über 50 MB (Standardlimit, einstellbar mit `input.maxFileSize`) und von Dateien weg, in denen die Sicherheitsprüfung ein Secret findet.

### Warum enthält die Ausgabe Dateien, die ich nicht wollte?

Fügen Sie ein Ignore-Muster hinzu:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Damit es bei jedem Lauf gilt, speichern Sie die Ignore-Muster in `repomix.config.json`.

### Wie mache ich die Ausgabe im Team reproduzierbar?

Erstellen und committen Sie eine gemeinsame Konfiguration:

```bash
repomix --init
```

### Wie kann ich Repomix in CI verwenden?

Mit der GitHub-Actions-Integration erzeugen Sie die gepackte Ausgabe als Teil eines Workflows. Das ist nützlich für automatisierte Reviews, das Erstellen von Artefakten oder KI-Analysen in kontrollierten Pipelines. Die offizielle Action komprimiert den Code standardmäßig, daher fehlen die meisten Funktionsrümpfe. Um die Komprimierung auszuschalten, setzen Sie `compress: false` und stellen Sie sicher, dass `output.compress` und `output.patterns` in Ihrer Konfigurationsdatei sie nicht wieder einschalten.

Siehe [Verwendung von Repomix mit GitHub Actions](/de/guide/github-actions).

## Zusätzliche häufige Fragen

### Funktioniert Repomix mit C#, Python, Java, Go, Rust oder anderen Sprachen?

Ja. Repomix liest die Dateien Ihres Projekts und formatiert sie für KI-Tools, daher kann es Repositories in jeder Programmiersprache packen. Für die CLI benötigen Sie Node.js 22.18.0 oder neuer. Einige erweiterte Funktionen, etwa Tree-sitter-basierte Code-Komprimierung, hängen von der Parser-Unterstützung der jeweiligen Sprache ab.

### Kann ich Repomix mit Hermes Agent, OpenClaw oder anderen MCP-kompatiblen Agenten verwenden?

Ja. Repomix kann als MCP-Server laufen:

```bash
npx -y repomix --mcp
```

Für Hermes Agent fügen Sie Repomix als stdio-MCP-Server in `~/.hermes/config.yaml` hinzu:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Für OpenClaw oder andere MCP-kompatible Agenten verwenden Sie denselben Befehl und dieselben Argumente dort, wo der Agent externe stdio-MCP-Server konfiguriert. Wenn Ihr Assistent Agent Skills unterstützt, können Sie auch den [Repomix Explorer Skill](/de/guide/repomix-explorer-skill) verwenden.

Für Claude Code verwenden Sie stattdessen das eigene Repomix-Explorer-Plugin:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Es bietet Slash-Befehle wie `/repomix-explorer:explore-local`. Mehr dazu unter [Claude Code Plugins](/de/guide/claude-code-plugins).

### Wie helfe ich einem KI-Assistenten, eine neue Library oder ein Framework zu verstehen?

Packen Sie das Library-Repository oder seine Dokumentation und geben Sie die Ausgabe dem KI-Assistenten als Referenzmaterial:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Für wiederholte Nutzung können Sie daraus wiederverwendbare Agent Skills erzeugen:

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### Wie schließe ich CSS, Tests, Build-Ausgaben oder andere Stördateien aus?

Für einzelne Befehle verwenden Sie `--ignore`:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Wenn nur bestimmte Quell- oder Dokumentationspfade bleiben sollen, verwenden Sie `--include`:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

### Gibt es ein Größenlimit für Repositories?

Die CLI hat kein festes Repository-Größenlimit, aber sehr große Repositories können durch Speicher, Dateigröße oder Upload- und Kontextlimits des KI-Tools begrenzt werden. Grenzen Sie große Projekte mit Include-Mustern ein, prüfen Sie tokenreiche Dateien und teilen Sie die Ausgabe bei Bedarf auf:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

### Warum enthält `--include` keine Dateien aus `node_modules`, Build-Verzeichnissen oder ignorierten Pfaden?

`--include` grenzt die Dateien ein, die Repomix packen soll, aber Ignore-Regeln gelten weiterhin. Dateien können durch `.gitignore`, `.ignore`, `.repomixignore`, integrierte Standardmuster oder `repomix.config.json` ausgeschlossen werden. Für spezielle Fälle können Optionen wie `--no-gitignore` oder `--no-default-patterns` helfen, sie können aber auch Abhängigkeiten, Build-Artefakte und andere Stördateien einschließen.

## Weitere Ressourcen

- [Grundlegende Verwendung](/de/guide/usage)
- [Kommandozeilenoptionen](/de/guide/command-line-options)
- [Code-Komprimierung](/de/guide/code-compress)
- [Sicherheit](/de/guide/security)
