---
title: "GitHub-Repository-Verarbeitung"
description: "Packen Sie GitHub-Repositories mit Repomix über vollständige URLs, user/repo-Kurzform, Branches, Tags, Commits, Docker und Vertrauenskontrollen für Remote-Konfiguration."
---

# GitHub-Repository-Verarbeitung

## Grundlegende Verwendung

Öffentliche Repositories verarbeiten:
```bash
# Mit vollständiger URL
repomix --remote https://github.com/user/repo

# Mit GitHub-Kurzform
repomix --remote user/repo
```

Sie können die `owner/repo`-Kurzform auch direkt ohne `--remote` übergeben:

```bash
repomix yamadashy/repomix
```

Da `owner/repo` auch wie ein relativer lokaler Pfad aussieht, behandelt Repomix das Argument nur dann als Remote-Repository, wenn keine lokale Datei bzw. kein Verzeichnis mit diesem Namen existiert und das Repository auf GitHub erreichbar ist. Ein vorhandener lokaler Pfad hat immer Vorrang; um einen Pfad in `owner/repo`-Form als lokal zu erzwingen, stellen Sie ihm `./` voran (zum Beispiel `repomix ./owner/repo`). Wenn das Argument dem Muster entspricht, das Repository aber nicht erreichbar ist (zum Beispiel ein privates Repository oder ein Tippfehler), behandelt Repomix es ersatzweise als lokalen Pfad.

## Branch- und Commit-Auswahl

```bash
# Bestimmter Branch
repomix --remote user/repo --remote-branch main

# Tag
repomix --remote user/repo --remote-branch v1.0.0

# Commit-Hash
repomix --remote user/repo --remote-branch 935b695
```

Repomix verwendet nach Möglichkeit ein GitHub-Archiv. Andernfalls klont es das Repository (meist mit Tiefe 1) und entfernt `.git`. Bei Remote-Repositorys entfallen die Sortierung nach Änderungshäufigkeit, Git-Diffs und Logs auch mit `--remote-trust-config`. Für diese Sortierung packen Sie eine lokale Arbeitskopie. Standardmäßig stehen die in den letzten 100 Commits am häufigsten geänderten Dateien am Ende.

## Voraussetzungen

- Git muss installiert sein
- Internetverbindung
- Lesezugriff auf das Repository

## Ausgabekontrolle

```bash
# Benutzerdefinierter Ausgabeort
repomix --remote user/repo -o custom-output.xml

# Mit XML-Format
repomix --remote user/repo --style xml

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
- Stellen Sie sicher, dass das Repository öffentlich ist
- Überprüfen Sie die Git-Installation
- Überprüfen Sie die Internetverbindung

### Große Repositories
- Verwenden Sie `--include`, um bestimmte Pfade auszuwählen
- Aktivieren Sie `--remove-comments`
- Verarbeiten Sie Branches separat

## Verwandte Ressourcen

- [Befehlszeilenoptionen](/de/guide/command-line-options) - Vollständige CLI-Referenz einschließlich `--remote`-Optionen
- [Konfiguration](/de/guide/configuration) - Standardoptionen für Remote-Verarbeitung einrichten
- [Code-Komprimierung](/de/guide/code-compress) - Ausgabegröße für große Repositories reduzieren
- [Sicherheit](/de/guide/security) - Wie Repomix sensible Daten erkennt
