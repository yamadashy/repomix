---
title: "GitHub-Repository in eine einzige Textdatei umwandeln"
description: "GitHub-Repository als eine Datei für ChatGPT, Claude oder Gemini. URL auf repomix.com einfügen oder für private Repositories einen Befehl ausführen."
---

# GitHub-Repository in eine einzige Textdatei umwandeln

Repomix fasst den Code und die anderen Textdateien eines GitHub-Repositorys in einer Datei zusammen, die Sie an ChatGPT, Claude, Gemini oder ein anderes KI-Tool anhängen können. Die Datei beginnt mit einer kurzen Zusammenfassung und dem Verzeichnisbaum. Danach folgt der Inhalt jeder Datei unter ihrem Pfad.

Es gibt zwei Wege, sie zu erstellen:

- **Im Browser**: Öffnen Sie [repomix.com](https://repomix.com/de/), fügen Sie die Repository-URL ein, klicken Sie auf **Pack** und dann auf **Download**. Das funktioniert bei öffentlichen Repositories.
- **Auf Ihrem Computer**: Führen Sie diesen Befehl aus. Er benötigt Node.js und funktioniert auch bei privaten Repositories, auf die Sie Zugriff haben. Wenn Sie nur über SSH Zugriff haben, verwenden Sie die [SSH-Adresse](#private-repositories).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  Das Ergebnis ist `repomix-output.xml` im aktuellen Verzeichnis.

## Auf repomix.com, ohne Installation

Mit den drei Schaltflächen neben dem Eingabefeld wählen Sie aus, was Sie packen:

| Eingabe | Was Sie angeben | Limit |
|---|---|---|
| Repository-URL | `https://github.com/owner/repo` oder einfach `owner/repo` | Nur öffentliche Repositories |
| Ordner | Ein Ordner auf Ihrem Computer | 10 MB nach der Komprimierung |
| ZIP-Datei | Eine `.zip`-Datei | 10 MB |

- **Branch oder Tag**: Fügen Sie die Adresse der Branch-Seite ein, zum Beispiel `https://github.com/owner/repo/tree/develop`. Für einen Commit oder einen Branch oder Tag mit `/` im Namen verwenden Sie die [Befehlszeile](#branch-und-commit-auswahl).
- **Teil eines Repositorys**: Geben Sie unter **Include Patterns** ein Muster wie `src/**` ein. Ein Ordner in der URL wird ignoriert, und das gesamte Repository wird gepackt.
- **Nach dem Packen einer URL**: Öffnen Sie den Tab **File Selection**, entfernen Sie die Häkchen bei den Dateien, die Sie nicht brauchen, und klicken Sie auf **Re-pack Selected**.
- **Ordnergröße**: Ihr Browser komprimiert den Ordner vor dem Senden, und das Limit gilt für die komprimierte Größe. Alles im Ordner zählt mit, auch `node_modules`. Ist er zu groß, wählen Sie einen kleineren Ordner oder verwenden Sie die Befehlszeile.
- **Inhalt von Ordnern und ZIP-Dateien**: höchstens 10.000 Dateien und Ordner und 100 MB vor der Komprimierung.
- **Große Repositories**: Beim Packen kann es zu einer Zeitüberschreitung kommen. Grenzen Sie die Auswahl mit **Include Patterns** ein. Wenn die Zeit trotzdem überschritten wird, verwenden Sie die Befehlszeile.

Ordner und ZIP-Dateien werden auf den Repomix-Server hochgeladen und nach der Verarbeitung gelöscht. Wenn der Code Ihren Computer nicht verlassen darf, verwenden Sie die Befehlszeile. Siehe die [Datenschutzerklärung](/de/guide/privacy).

repomix.com führt die [Sicherheitsprüfung auf Secrets](/de/guide/security) für Ordner und ZIP-Dateien aus, aber nicht für Repository-URLs, weil diese Repositories bereits öffentlich sind.

### Link, der ein Repository direkt öffnet

Hängen Sie `?repo=` an die Adresse an. Die Seite beginnt mit dem Packen, sobald sie geöffnet wird:

```text
https://repomix.com/de/?repo=owner/repo
```

Mit `&` können Sie Optionen hinzufügen:

```text
https://repomix.com/de/?repo=owner/repo&format=markdown&include=src/**
```

| Parameter | Wert |
|---|---|
| `repo` | `owner/repo` oder eine vollständige URL |
| `format` | `xml` (Standard), `markdown` oder `plain` |
| `include` | Einzuschließende Dateien, durch Kommas getrennt |
| `ignore` | Auszulassende Dateien, durch Kommas getrennt |
| `compress` | `true`, um hauptsächlich die Code-Struktur zu behalten, siehe [Code-Komprimierung](/de/guide/code-compress) |
| `removeComments` | `true`, um Kommentare zu entfernen |

Die übrigen Optionen stellen Sie auf der Seite ein und kopieren dann die Adresse aus Ihrem Browser. Sie ändert sich, während Sie Einstellungen bearbeiten. Dateien, die Sie unter **File Selection** abwählen, werden nicht in der Adresse gespeichert.

## Mit einem Befehl

```bash
# Mit GitHub-Kurzform
npx repomix@latest --remote owner/repo

# Mit vollständiger URL
npx repomix@latest --remote https://github.com/owner/repo
```

Wenn Sie [Repomix installiert](/de/guide/installation) haben, schreiben Sie `repomix` statt `npx repomix@latest`, wie in den folgenden Beispielen.

Sie können die `owner/repo`-Kurzform auch direkt ohne `--remote` übergeben:

```bash
repomix yamadashy/repomix
```

Da `owner/repo` auch wie ein relativer lokaler Pfad aussieht, behandelt Repomix das Argument nur dann als Remote-Repository, wenn keine lokale Datei bzw. kein Verzeichnis mit diesem Namen existiert und das Repository auf GitHub erreichbar ist. Ein vorhandener lokaler Pfad hat immer Vorrang; um einen Pfad in `owner/repo`-Form als lokal zu erzwingen, stellen Sie ihm `./` voran (zum Beispiel `repomix ./owner/repo`). Wenn das Argument dem Muster entspricht, das Repository aber nicht erreichbar ist (zum Beispiel ein privates Repository oder ein Tippfehler), behandelt Repomix es ersatzweise als lokalen Pfad.

## Was Sie mit der Datei tun

Hängen Sie die Datei an einen neuen Chat an und schreiben Sie, was Sie wissen möchten. [Ihre Codebasis an ChatGPT, Claude oder Gemini übergeben](/de/guide/#give-your-codebase-to-an-ai) zeigt, was Sie in die erste Nachricht schreiben, und unter [Prompt-Beispiele](/de/guide/prompt-examples) finden Sie Prompts zum Kopieren.

## Wenn die Datei zu groß ist

Packen Sie nur die Ordner, um die es in Ihrer Frage geht, wie im nächsten Abschnitt gezeigt. Weitere Möglichkeiten, die Datei zu verkleinern, finden Sie unter [Die erzeugte Datei ist zu groß](/de/guide/faq#die-erzeugte-datei-ist-zu-groß-was-tun).

## Nur einen Teil eines Repositorys packen

Verwenden Sie `--include` und setzen Sie das Muster in Anführungszeichen:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Ein Ordner in der URL wie `/tree/main/src` schränkt das Ergebnis nicht ein. Repomix übernimmt daraus den Branch und packt das gesamte Repository.

## Branch- und Commit-Auswahl

```bash
# Bestimmter Branch
repomix --remote user/repo --remote-branch main

# Tag
repomix --remote user/repo --remote-branch v1.0.0

# Commit-Hash
repomix --remote user/repo --remote-branch 935b695
```

Repomix verwendet nach Möglichkeit ein GitHub-Archiv. Andernfalls klont es das Repository (meist mit Tiefe 1) und entfernt `.git`. In beiden Fällen enthält die Datei eine einzige Version des Repositorys ohne Git-Historie. Die Sortierung nach Änderungshäufigkeit, `--include-diffs` und `--include-logs` haben mit `--remote` keine Wirkung, auch nicht mit `--remote-trust-config`. Um sie zu nutzen, klonen Sie das Repository und führen Sie `repomix` darin aus. Standardmäßig stehen dann die in den letzten 100 Commits am häufigsten geänderten Dateien am Ende. Für Diffs und Logs fügen Sie `--include-diffs` und `--include-logs` hinzu. Tun Sie das nur bei Repositories, denen Sie vertrauen: In einem Klon lädt Repomix die Datei `repomix.config.*` dieses Repositorys, die Code auf Ihrem Computer ausführen kann.

## Private Repositories

Die Befehlszeile kann ein privates Repository packen, wenn Git auf Ihrem Computer bereits darauf zugreifen kann, über SSH oder gespeicherte Anmeldedaten:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` funktioniert auch, wenn Git das Repository bereits über HTTPS klonen kann. Verwenden Sie andernfalls wie oben die SSH-Adresse. Repomix fragt nicht nach einem Passwort. Wenn Sie bereits eine Kopie des Repositorys haben, führen Sie stattdessen `repomix` in diesem Ordner aus.

## Repositories außerhalb von GitHub

`--remote` funktioniert auch mit GitLab, Bitbucket und Codeberg sowie mit selbst gehostetem GitLab. Verwenden Sie die vollständige URL, denn `owner/repo` steht immer für GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Branch, Tag oder Commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

Bei GitLab und Bitbucket können Sie auch die Adresse der Dateiliste eines Branches oder Tags einfügen:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix klont diese Repositories, daher muss Git installiert sein.

repomix.com akzeptiert ebenfalls die `https://`-URL eines öffentlichen Repositorys auf diesen Hosts.

## Ausgabekontrolle

```bash
# Benutzerdefinierter Ausgabeort
repomix --remote user/repo -o custom-output.xml

# Mit Markdown-Format
repomix --remote user/repo --style markdown

# Kommentare entfernen
repomix --remote user/repo --remove-comments
```

## Docker-Verwendung

```bash
# Verarbeitung und Ausgabe in das aktuelle Verzeichnis
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# Ausgabe in bestimmtes Verzeichnis
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Voraussetzungen

- Node.js, siehe [Installation](/de/guide/installation#systemanforderungen)
- Internetverbindung
- Git, für private Repositories, für andere Hosts als GitHub, für `owner/repo` ohne `--remote` und wenn der direkte Download von GitHub fehlschlägt

## Sicherheit

Aus Sicherheitsgründen werden Konfigurationsdateien (`repomix.config.*`) in Remote-Repositories standardmäßig nicht geladen. Dadurch wird verhindert, dass nicht vertrauenswürdige Repositories über Konfigurationsdateien wie `repomix.config.ts` Code ausführen.

Ihre globale Konfiguration und CLI-Optionen werden weiterhin angewendet.

Um der Konfiguration eines Remote-Repositorys zu vertrauen:

```bash
# Per CLI-Flag
repomix --remote user/repo --remote-trust-config

# Per Umgebungsvariable
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` gewährt der Konfiguration des Remote-Repositorys dasselbe Vertrauen wie Ihrer eigenen Maschine. Eine vertrauenswürdige Konfiguration kann (über `input.processors`) **beliebige Befehle ausführen** und (z. B. über `output.instructionFilePath` oder Include-Muster mit `../`) **lokale Dateien außerhalb des Repositorys lesen**. Verwenden Sie diese Option nur für Repositories, denen Sie vollständig vertrauen und die Sie überprüft haben, mit derselben Vorsicht, die Sie vor dem Ausführen eines `npm install` oder eines `Makefile` aus unbekannter Quelle walten lassen würden.
:::

### Bestätigungsaufforderung

Wenn Sie die Konfiguration eines Repositorys in einem interaktiven Terminal vertrauen, zeigt repomix die Konfiguration an, die ausgeführt werden soll, und bittet Sie um Bestätigung, bevor sie geladen wird:

- **Ja, nur dieses Mal**: Vertraut nur diesem Durchlauf.
- **Ja, und nicht mehr für dieses Repository fragen**: Wird gespeichert, bis Ihre temporären Dateien gelöscht werden, und nur solange diese Konfigurationsdatei unverändert bleibt (bei einer geänderten Konfigurationsdatei wird erneut gefragt). Beachten Sie, dass sich dies nur auf die Konfigurationsdatei selbst bezieht: Eine `.ts`- / `.js`-Konfiguration kann andere Dateien importieren, und diese sind nicht Teil der Prüfung.
- **Nein**: Bricht ab, ohne die Konfiguration auszuführen.

Die Abfrage wird übersprungen, wenn Sie `--force` übergeben, in nicht-interaktiven Shells wie CI (die Konfiguration wird wie bisher vertraut, sodass bestehende Automatisierungen weiterhin funktionieren), oder wenn Sie bereits gewählt haben, diesem Repository immer zu vertrauen.

Das vollständige Vertrauensmodell – was eine vertrauenswürdige Konfiguration tun kann, wie die angezeigte Konfiguration vor Manipulation geschützt wird und wo die Entscheidung "nicht mehr fragen" gespeichert wird – finden Sie unter [Sicherheit](/de/guide/security#remote-repository-config-trust).

Bei Verwendung von `--config` mit `--remote` ist ein absoluter Pfad erforderlich:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Häufige Probleme

### Zugriffsprobleme

- Prüfen Sie die Schreibweise des Eigentümers und des Repositorys
- Prüfen Sie auf repomix.com, ob das Repository öffentlich ist
- Prüfen Sie bei einem privaten Repository, ob `git ls-remote <Repository-URL>` auf Ihrem Computer funktioniert

## Verwandte Ressourcen

- [Erste Schritte mit Repomix](/de/guide/) - Ein lokales Projekt packen und an ein KI-Tool übergeben
- [Prompt-Beispiele](/de/guide/prompt-examples) - Prompts zur Verwendung mit der Datei
- [Befehlszeilenoptionen](/de/guide/command-line-options) - Vollständige CLI-Referenz einschließlich `--remote`-Optionen
- [Konfiguration](/de/guide/configuration) - Standardoptionen für Remote-Verarbeitung einrichten
- [Code-Komprimierung](/de/guide/code-compress) - Ausgabegröße für große Repositories reduzieren
- [Sicherheit](/de/guide/security) - Wie Repomix sensible Daten erkennt
