---
title: FAQ und Fehlerbehebung
description: Antworten auf häufige Fragen zu Repomix, privaten Repositories, entfernten GitHub-Repositories, C#- und Python-Support, MCP-kompatiblen Agenten, Ausgabeformaten, Token-Reduktion, Sicherheit und KI-Workflows.
---

# FAQ und Fehlerbehebung

Diese Seite hilft bei der Wahl des passenden Repomix-Workflows, beim Reduzieren großer Ausgaben und beim Vorbereiten von Codebasis-Kontext für KI-Assistenten.

## Häufige Fragen

### Wofür wird Repomix verwendet?

Repomix packt ein Repository in eine einzige KI-freundliche Datei. So erhält ein KI-Assistent einen breiten Überblick über den Code, ohne dass Sie Dateien von Hand kopieren müssen. Das hilft bei Code-Reviews, Fehlersuche, Refactoring-Planung, Onboarding, Dokumentation, Sicherheitsanalysen und Architekturprüfungen.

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

Repomix verwendet Ihr lokales Dateisystem und Ihre Git-Konfiguration. Prüfen Sie die erzeugte Datei, bevor Sie sie an einen externen KI-Dienst weitergeben.

### Kann Repomix öffentliche GitHub-Repositories ohne Klonen verarbeiten?

Ja. Verwenden Sie `--remote` mit der Kurzform `owner/repo` oder einer vollständigen URL:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Eine GitHub-URL kann einen Branch, ein Tag oder einen Commit angeben. Enthält sie einen Unterordnerpfad, gibt die CLI eine Warnung aus, ignoriert den Pfad und packt das gesamte Repository. Wählen Sie einen Ordner mit `--include "path/**"` aus.

### Welches Ausgabeformat sollte ich wählen?

Wenn Sie unsicher sind, beginnen Sie mit dem Standardformat XML.

```bash
repomix
```

XML eignet sich für Claude und andere Modelle, die mit Tags strukturierten Kontext gut verarbeiten. Wählen Sie Markdown, wenn Menschen die Datei lesen oder bearbeiten, JSON für die Verarbeitung durch andere Programme und reinen Text für das einfachste Format.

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

`--compress` nutzt Tree-sitter, um Strukturen wie Imports, Exports, Klassen, Funktionen, Interfaces und Methodensignaturen zu erhalten und Implementierungsdetails zu entfernen. Das ist hilfreich, wenn ein Modell vor allem Architektur und Zusammenhänge verstehen soll.

### Sollte ich Kommentare entfernen?

Verwenden Sie `--remove-comments`, wenn Kommentare stören oder zu viele Tokens verbrauchen. Behalten Sie Kommentare, die Fachwissen, API-Verträge, Warnungen oder wichtige Gründe für die Implementierung enthalten.

Das unterstützte Verhalten ist unter [Kommentarentfernung](/de/guide/comment-removal) beschrieben.

## Sicherheit und Datenschutz

### Lädt die CLI meinen Code hoch?

Die Repomix-CLI läuft lokal und schreibt eine Ausgabedatei auf Ihrem Rechner. Website- und Browser-Erweiterungs-Workflows unterscheiden sich; lesen Sie dafür die [Datenschutzerklärung](/de/guide/privacy).

### Wie schützt Repomix vor Secrets?

Repomix prüft Dateien vor dem Packen mit Secretlint auf sensible Werte. Das ist eine zusätzliche Schutzmaßnahme. Prüfen Sie die Ausgabe immer selbst, bevor Sie privaten Code an einen KI-Anbieter senden.

### Sollte ich eine vollständige private Codebasis an einen KI-Assistenten senden?

Senden Sie nur Code, den Sie laut Ihrer Organisation mit diesem KI-Anbieter teilen dürfen. Grenzen Sie bei sensiblen Projekten die Include-Muster enger ein, entfernen Sie unnötige Dateien und prüfen Sie die erzeugte Ausgabe. Nutzen Sie nach Möglichkeit Enterprise-Kontrollen oder lokale Modelle, die Ihr Team freigegeben hat.

## Fehlerbehebung

### Warum fehlen Dateien in der Ausgabe?

Repomix respektiert `.gitignore`, Standard-Ignore-Regeln und eigene Ignore-Muster. Prüfen Sie `repomix.config.json`, `--ignore` und Ihre Git-Ignore-Regeln. Gängige Lock-Dateien werden standardmäßig ignoriert. Außerdem lässt Repomix den Inhalt von Binärdateien, von Dateien über 50 MB (Standardlimit, einstellbar mit `input.maxFileSize`) und von Dateien weg, in denen die Sicherheitsprüfung ein Secret findet.

Mit den Standardeinstellungen von Git überspringt `git ls-files | repomix --stdin` Dateien mit Nicht-ASCII-Zeichen im Namen, etwa `größe.ts`, ohne Warnung. Verwenden Sie stattdessen `git -c core.quotePath=false ls-files | repomix --stdin`.

### Warum enthält die Ausgabe Dateien, die ich nicht wollte?

Fügen Sie ein Ignore-Muster hinzu:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Damit es bei jedem Lauf gilt, speichern Sie die Ignore-Muster in `repomix.config.json`.

### Repomix bricht mit `toSorted is not a function` oder `No such built-in module` ab

Ihre Node.js-Version ist zu alt. Prüfen Sie sie mit `node --version` und installieren Sie eine Version, die die [Systemanforderungen](/de/guide/installation#systemanforderungen) erfüllt. Richten Sie sich nach dieser Seite, auch wenn eine Warnung im Terminal Node.js 20 nennt.

### Warum startet `npx repomix` eine alte Version oder bricht mit `Cannot find module` ab?

- **Alte Version**: `npx repomix` verwendet die im Projekt oder global installierte Version, falls es eine gibt. Führen Sie `npx repomix@latest` aus oder aktualisieren Sie die installierte Version.
- **`Cannot find module` mit `_npx` im Pfad**: Die von npx gespeicherte Kopie ist wahrscheinlich unvollständig. Führen Sie `npm config get cache` aus, löschen Sie im angezeigten Ordner den Unterordner `_npx` und versuchen Sie es erneut. `npm cache clean --force` entfernt `_npx` nicht.

### `--remote` bricht mit `Failed to clone repository` ab

Sehen Sie sich die Zeilen unter der Fehlermeldung an:

- **`not found` oder `could not read Username`**: Die URL ist falsch, oder Git kann auf Ihrem Rechner nicht auf das Repository zugreifen. Prüfen Sie, ob `git ls-remote <Repository-URL>` funktioniert, ohne nach einem Benutzernamen oder Passwort zu fragen. Siehe [Private Repositories](/de/guide/remote-repository-processing#private-repositories).
- **Nichts nach `Cloning into '...'`**: Wahrscheinlich hat Repomix Git nach Ablauf des Zeitlimits von 30 Sekunden beendet. Das passiert, wenn das Repository groß oder die Verbindung langsam ist, der Server nicht antwortet oder SSH auf eine Eingabe wartet, zum Beispiel ob einem neuen Host vertraut werden soll. Klonen Sie das Repository selbst und führen Sie Repomix darin aus:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Um einen bestimmten Branch oder Tag zu packen, ergänzen Sie `git clone` um `--branch <Name>`.

  Tun Sie das nur bei Repositories, denen Sie vertrauen, denn Repomix [lädt die Konfigurationsdatei](/de/guide/remote-repository-processing#sicherheit) des Ordners, in dem es läuft.

### `Output size exceeds JavaScript string limit`

Die Ausgabe ist zu groß, um sie als eine Datei zu erzeugen. Die Fehlermeldung nennt die größten Dateien. Schließen Sie nicht benötigte Dateien mit `--ignore` aus. Wenn Sie alles brauchen, versuchen Sie es mit `--split-output 50mb`, das mehrere Dateien schreibt. Bleibt der Fehler bestehen, packen Sie die Ordner einzeln. Für einen KI-Chat müssen Sie die [Ausgabe deutlich verkleinern](#die-erzeugte-datei-ist-zu-groß-was-tun).

### Repomix ist sehr langsam, scheint zu hängen oder endet mit `Killed`

Führen Sie zuerst `npx repomix@latest` aus, denn manche älteren Versionen konnten bei bestimmten Dateien hängen bleiben. Wenn das nicht hilft:

- **Zu viele oder zu große Dateien**: Meist liegt es an Daten und generierten Dateien. Schließen Sie sie mit `--ignore` aus oder packen Sie nur einen Ordner, zum Beispiel mit `repomix src`.
- **Langsam mit `--compress`**: Das Komprimieren großer Dateien dauert deutlich länger. Schließen Sie diese Dateien aus oder lassen Sie `--compress` weg.
- **`Killed` oder Exit-Code 137**: Der Prozess wurde von außen beendet, meist weil er zu viel Arbeitsspeicher belegt hat. Das kommt in Docker und CI häufig vor. Packen Sie weniger Dateien oder erhöhen Sie das Speicherlimit.

Die Datei in der Fortschrittsanzeige ist nicht immer die Ursache. Wenn Sie die verantwortliche Datei finden, schließen Sie sie aus und [melden Sie das Problem](https://github.com/yamadashy/repomix/issues).

### Wie mache ich die Ausgabe im Team reproduzierbar?

Erstellen und committen Sie `repomix.config.json` mit den gemeinsamen Ausgabeeinstellungen, Include- und Ignore-Mustern sowie eigenen Anweisungen.

```bash
repomix --init
```

Führen Sie `repomix` dann lokal und in der CI vom selben Projektstammverzeichnis aus.

### Wie kann ich Repomix in CI verwenden?

Mit der GitHub-Actions-Integration erzeugen Sie die gepackte Ausgabe als Teil eines Workflows. Das ist nützlich für automatisierte Reviews, das Erstellen von Artefakten oder KI-Analysen in kontrollierten Pipelines. Die offizielle Action komprimiert den Code standardmäßig, daher fehlen die meisten Funktionsrümpfe. Um die Komprimierung auszuschalten, setzen Sie `compress: false` und stellen Sie sicher, dass `output.compress` und `output.patterns` in Ihrer Konfigurationsdatei sie nicht wieder einschalten.

Siehe [Verwendung von Repomix mit GitHub Actions](/de/guide/github-actions).

## Zusätzliche häufige Fragen

### Funktioniert Repomix mit C#, Python, Java, Go, Rust oder anderen Sprachen?

Ja. Repomix liest die Dateien Ihres Projekts und formatiert sie für KI-Tools, daher kann es Repositories in jeder Programmiersprache packen. Für die CLI benötigen Sie Node.js 22.18.0 oder neuer. Einige erweiterte Funktionen, etwa Tree-sitter-basierte Code-Komprimierung, hängen von der Parser-Unterstützung der jeweiligen Sprache ab. Die Systemanforderungen finden Sie unter [Installation](/de/guide/installation).

### Kann ich Repomix mit Hermes Agent, OpenClaw oder anderen MCP-kompatiblen Agenten verwenden?

Ja. Über einen MCP-Server kann ein Agent während einer Sitzung Repomix direkt aufrufen und den gepackten Code anfordern.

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

Für OpenClaw und andere MCP-kompatible Agenten verwenden Sie denselben Befehl und dieselben Argumente für einen externen stdio-MCP-Server. Das genaue Format finden Sie in der MCP-Dokumentation des Agenten.

Unterstützt Ihr Assistent Agent Skills, können Sie statt der MCP-Konfiguration den [Repomix Explorer Skill](/de/guide/repomix-explorer-skill) installieren, um lokale oder entfernte Repositories in natürlicher Sprache zu erkunden.

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

Die Anleitung enthält auch den Befehl `hermes skills install` für Hermes Agent.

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

Für die wiederholte Nutzung mit Claude können Sie ein Verzeichnis mit wiederverwendbaren [Agent Skills](/de/guide/agent-skills-generation) erzeugen.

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

Speichern Sie diese Muster in `repomix.config.json`, damit das ganze Team dieselbe Ausgabe erhält. Repomix kombiniert die mit `--include` angegebenen Muster mit denen aus der `include`-Liste in der Konfigurationsdatei. Wenn Sie die Dateiauswahl für jeden Lauf einzeln eingrenzen möchten, lassen Sie `include` in der gemeinsamen Konfiguration weg.

### Gibt es ein Größenlimit für Repositories?

Die CLI hat kein festes Repository-Größenlimit, aber sehr große Repositories können durch Speicher, Dateigröße oder Upload- und Kontextlimits des KI-Tools begrenzt werden. Grenzen Sie große Projekte mit Include-Mustern ein, prüfen Sie tokenreiche Dateien und teilen Sie die Ausgabe bei Bedarf auf:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

Für einen schnellen Blick auf öffentliche Repositories oder kleine Uploads eignet sich die Website. Verwenden Sie die lokale CLI für große oder private Repositories und für wiederholbare Abläufe im Team.

### Warum enthält `--include` keine Dateien aus `node_modules`, Build-Verzeichnissen oder ignorierten Pfaden?

`--include` grenzt die Dateien ein, die Repomix packen soll, aber Ignore-Regeln gelten weiterhin. Dateien können durch `.gitignore`, `.ignore`, `.repomixignore`, integrierte Standardmuster oder `repomix.config.json` ausgeschlossen werden. Prüfen Sie zuerst, welche Regel die benötigten Dateien ausschließt. Für spezielle Fälle können Optionen wie `--no-gitignore` oder `--no-default-patterns` helfen, sie können aber auch Abhängigkeiten, Build-Artefakte und andere Stördateien einschließen.

## Weitere Ressourcen

- [Grundlegende Verwendung](/de/guide/usage)
- [Kommandozeilenoptionen](/de/guide/command-line-options)
- [Prompt-Beispiele](/de/guide/prompt-examples)
- [Anwendungsfälle](/de/guide/use-cases)
- [Code-Komprimierung](/de/guide/code-compress)
- [Sicherheit](/de/guide/security)
