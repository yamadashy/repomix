---
title: "Grundlegende Verwendung"
description: "Nutzen Sie die Repomix-CLI, um Verzeichnisse, Remote-Repositories, ausgewählte Dateien, Git-Diffs, Commit-Logs, geteilte Ausgaben, Token-Zählungen und komprimierten Code zu packen."
---

# Grundlegende Verwendung

## Schnellstart

Packen Sie Ihr gesamtes Repository:
```bash
repomix
```

Damit die Ausgabe beim Bearbeiten aktuell bleibt, führen Sie Repomix im [Watch-Modus](/de/guide/watch-mode) aus.

## Häufige Anwendungsfälle

### Bestimmte Verzeichnisse packen
```bash
repomix path/to/directory
```

### Bestimmte Dateien einschließen
Verwenden Sie [Glob-Muster](https://github.com/mrmlnc/fast-glob?tab=readme-ov-file#pattern-syntax):
```bash
repomix --include "src/**/*.ts,**/*.md"
```

### Dateien ausschließen
```bash
repomix --ignore "**/*.log,tmp/"
```

### Nur den Verzeichnisbaum packen

Mit `--no-files` zeigen Sie der KI, wie ein Projekt aufgebaut ist, ohne Dateiinhalte zu senden:

```bash
repomix --no-files

# Auch die Zusammenfassung am Anfang weglassen
repomix --no-files --no-file-summary

# Ein GitHub-Repository, das Sie nicht geklont haben
repomix --remote user/repo --no-files
```

Wenn `output.git.includeDiffs` in Ihrer Konfigurationsdatei auf `true` steht, fügt eine lokale Ausführung trotzdem Ihre nicht committeten Änderungen als Diffs hinzu. Setzen Sie den Wert auf `false`, um sie wegzulassen.

### Ausgewählte Dateien mit dem vollständigen Verzeichnisbaum packen

Mit `--include` listet der Verzeichnisbaum normalerweise nur die ausgewählten Dateien auf. Mit `--include-full-directory-structure` erscheint auch der Rest des Projekts im Baum:

```bash
repomix --include "src/auth/**" --include-full-directory-structure
```

Ignorierte Dateien erscheinen nicht im Baum.

### Nur Ihre Änderungen packen

Führen Sie diese Befehle im Stammverzeichnis des Repositorys aus:

```bash
# Nicht committete Änderungen als Diff, mit dem Verzeichnisbaum
repomix --no-files --include-diffs

# Vollständiger Inhalt der Dateien, die sich vom Branch main unterscheiden
git -c core.quotePath=false diff --name-only --diff-filter=d main | repomix --stdin
```

Beide Befehle enthalten den Inhalt neuer Dateien erst, nachdem Sie diese mit `git add` hinzugefügt haben.

Der zweite Befehl packt auch Dateien, die zu `include` in Ihrer Konfigurationsdatei passen. Um nur die geänderten Dateien zu packen, verwenden Sie eine Konfiguration ohne `include`.

### Ausgabe in mehrere Dateien aufteilen

Bei der Arbeit mit großen Codebasen kann die gepackte Ausgabe Dateigrößenlimits einiger KI-Tools überschreiten (z.B. Google AI Studios 1MB-Limit). Verwenden Sie `--split-output`, um die Ausgabe automatisch in mehrere Dateien aufzuteilen:

```bash
repomix --split-output 1mb
```

Dies erzeugt nummerierte Dateien wie:
- `repomix-output.1.xml`
- `repomix-output.2.xml`
- `repomix-output.3.xml`

Die Größe kann mit Einheiten angegeben werden: `500kb`, `1mb`, `2mb`, `1.5mb` usw. Dezimalwerte werden unterstützt.

> [!NOTE]
> Dateien werden nach Top-Level-Verzeichnis gruppiert, um den Kontext zu erhalten. Eine einzelne Datei wird nie auf mehrere Ausgabedateien aufgeteilt, ein Verzeichnis, das für eine Ausgabedatei zu groß ist, dagegen auf einer tieferen Ebene. Ist schon die Ausgabe für eine einzelne Datei größer als die Teilgröße, bricht Repomix mit einem Fehler ab und schreibt keine Teile.

### Remote-Repositories
```bash
# Mit GitHub-URL
repomix --remote https://github.com/user/repo

# Mit Kurzform
repomix --remote user/repo

# Kurzform ohne --remote verwenden (automatisch erkannt)
repomix user/repo

# Bestimmter Branch/Tag/Commit
repomix --remote user/repo --remote-branch main
repomix --remote user/repo --remote-branch 935b695
```

### Dateiliste-Eingabe (stdin)

Übergeben Sie Dateipfade über stdin für ultimative Flexibilität:

```bash
# Mit find-Befehl
find src -name "*.ts" -type f | repomix --stdin

# Mit Git für verfolgte Dateien
git ls-files "*.ts" | repomix --stdin

# Mit ripgrep (rg) zum Finden von Dateien
rg --files --type ts | repomix --stdin

# Mit grep zum Finden von Dateien mit bestimmten Inhalten
grep -l "TODO" **/*.ts | repomix --stdin

# Mit ripgrep zum Finden von Dateien mit bestimmten Inhalten
rg -l "TODO|FIXME" --type ts | repomix --stdin

# Mit sharkdp/fd zum Finden von Dateien
fd -e ts | repomix --stdin

# Mit fzf aus allen Dateien auswählen
fzf -m | repomix --stdin

# Interaktive Dateiauswahl mit fzf
find . -name "*.ts" -type f | fzf -m | repomix --stdin

# Mit ls und Glob-Mustern
ls src/**/*.ts | repomix --stdin

# Aus einer Datei mit Dateipfaden
cat file-list.txt | repomix --stdin

# Direkte Eingabe mit echo
echo -e "src/index.ts\nsrc/utils.ts" | repomix --stdin
```

Die `--stdin`-Option ermöglicht es Ihnen, eine Liste von Dateipfaden an Repomix zu übertragen und bietet ultimative Flexibilität bei der Auswahl der zu packenden Dateien.

Bei der Verwendung von `--stdin` werden nur die angegebenen Dateien berücksichtigt und durch konfigurierte `include`- und Ignore-Muster gefiltert – über stdin angegebene Dateien werden ausgeschlossen, wenn sie nicht zu `include` (falls gesetzt) passen oder wenn sie Ignore-Mustern entsprechen.

> [!NOTE]
> Bei der Verwendung von `--stdin` können Dateipfade relativ oder absolut angegeben werden, und Repomix übernimmt automatisch die Pfadauflösung und Deduplizierung.

### Code-Komprimierung {#code-compression}

Reduzieren Sie die Token-Anzahl und bewahren Sie die Code-Struktur. Details finden Sie im Leitfaden zur [Code-Komprimierung](/de/guide/code-compress).

```bash
repomix --compress

# Sie können es auch mit Remote-Repositories verwenden:
repomix --remote yamadashy/repomix --compress
```

### Git-Integration

Git-Informationen einschließen, um Entwicklungskontext für KI-Analysen bereitzustellen:

```bash
# Git-Diffs einschließen (ungespeicherte Änderungen)
repomix --include-diffs

# Git-Commit-Logs einschließen (standardmäßig die letzten 50 Commits)
repomix --include-logs

# Bestimmte Anzahl von Commits einschließen
repomix --include-logs --include-logs-count 10

# Sowohl Diffs als auch Logs einschließen
repomix --include-diffs --include-logs
```

Dies fügt wertvollen Kontext hinzu über:
- **Letzte Änderungen**: Git-Diffs zeigen Änderungen, die noch nicht in einem Commit enthalten sind. Das gilt auch für Dateien, die durch `--include` oder `--ignore` ausgeschlossen sind.
- **Entwicklungsmuster**: Git-Logs zeigen, welche Dateien typischerweise zusammen geändert werden
- **Commit-Historie**: Aktuelle Commit-Nachrichten geben Einblick in den Entwicklungsfokus
- **Dateibeziehungen**: Verstehen, welche Dateien in denselben Commits modifiziert werden

### Token-Anzahl-Optimierung

Das Verständnis der Token-Verteilung Ihrer Codebasis ist entscheidend für die Optimierung von KI-Interaktionen. Verwenden Sie die `--token-count-tree`-Option, um die Token-Nutzung in Ihrem gesamten Projekt zu visualisieren:

```bash
repomix --token-count-tree
```

Dies zeigt eine hierarchische Ansicht Ihrer Codebasis mit Token-Anzahlen:

```
🔢 Token Count Tree:
────────────────────
└── src/ (70,925 tokens)
    ├── cli/ (12,714 tokens)
    │   ├── actions/ (7,546 tokens)
    │   └── reporters/ (990 tokens)
    └── core/ (41,600 tokens)
        ├── file/ (10,098 tokens)
        └── output/ (5,808 tokens)
```

Sie können auch eine minimale Token-Schwelle setzen, um sich auf größere Dateien zu konzentrieren:

```bash
repomix --token-count-tree 1000  # Nur Dateien/Verzeichnisse mit 1000+ Tokens anzeigen
```

Dies hilft Ihnen dabei:
- **Token-schwere Dateien identifizieren** - Dateien, die KI-Kontextlimits überschreiten könnten
- **Dateiauswahl optimieren** - Verwendung von `--include` und `--ignore` Mustern
- **Komprimierungsstrategien planen** - Zielgerichtete Strategien für die größten Beitragenden
- **Inhalte vs. Kontext ausbalancieren** - Beim Vorbereiten von Code für KI-Analysen

## Ausgabeformate

### XML (Standard)
```bash
repomix --style xml
```

### Markdown
```bash
repomix --style markdown
```

### JSON
```bash
repomix --style json
```

### Klartext
```bash
repomix --style plain
```

## Zusätzliche Optionen

### Kommentare entfernen

Unterstützte Sprachen und Details finden Sie unter [Kommentarentfernung](/de/guide/comment-removal).

```bash
repomix --remove-comments
```

### Zeilennummern anzeigen
```bash
repomix --output-show-line-numbers
```

### In die Zwischenablage kopieren
```bash
repomix --copy
```

### Sicherheitsprüfung deaktivieren

Details zu den Erkennungen von Repomix finden Sie unter [Sicherheit](/de/guide/security).

```bash
repomix --no-security-check
```

## Konfiguration

Konfigurationsdatei initialisieren:
```bash
repomix --init
```

Siehe [Konfigurationsleitfaden](/de/guide/configuration) für detaillierte Optionen.

## Verwandte Ressourcen

- [Ausgabeformate](/de/guide/output) - XML, Markdown, JSON und Klartext-Formate kennenlernen
- [Befehlszeilenoptionen](/de/guide/command-line-options) - Vollständige CLI-Referenz
- [Prompt-Beispiele](/de/guide/prompt-examples) - Beispiel-Prompts für KI-Analyse
- [Anwendungsfälle](/de/guide/use-cases) - Praxisbeispiele und Workflows
