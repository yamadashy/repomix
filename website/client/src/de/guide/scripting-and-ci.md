---
title: "Skripte und CI"
description: "Repomix in Shell-Skripten, Git-Hooks und CI-Jobs ausführen: stdout und stderr, Exit-Code, JSON-Ausgabe mit jq, feste Versionen, GitLab CI und Tokenbudgets."
---

# Skripte und CI

Dieser Befehl läuft ohne Rückfragen, gibt nur Fehler aus und verwendet immer dieselbe Version von Repomix:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Der Exit-Code ist 0, wenn die Datei geschrieben wurde, und 1, wenn etwas schiefgeht. Ein Skript oder CI-Job kann dann abbrechen. Verwenden Sie auf GitHub stattdessen die [Seite zu GitHub Actions](/de/guide/github-actions).

In den übrigen Beispielen auf dieser Seite steht der Kürze halber nur `repomix`. Verwenden Sie in Skripten die vollständige Form mit `npx` oder [installieren Sie eine feste Version](#version-festlegen).

## Was auf stdout und stderr ausgegeben wird

| Befehl | stdout | stderr | Ausgabedatei |
|--------|--------|--------|--------------|
| `repomix` | Fortschritt und Zusammenfassung | Fehler | Wird geschrieben |
| `repomix --quiet` | Nichts | Fehler | Wird geschrieben |
| `repomix --stdout` oder `repomix -o -` | Die gepackte Ausgabe | Fehler | Wird nicht geschrieben |

Mit `--stdout` können Sie die Ausgabe direkt an einen anderen Befehl weiterleiten, denn es sind keine Logzeilen dazwischen:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Schlägt das Packen fehl, wird keine gepackte Ausgabe auf stdout geschrieben, und die Meldung erscheint auf stderr. Eine Shell meldet normalerweise nur den Exit-Code des letzten Befehls einer Pipe, deshalb übersieht man den Fehler leicht. Schalten Sie in Bash `pipefail` ein:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Wenn Sie mit `>` umleiten, schreiben Sie in ein Verzeichnis außerhalb des Repositorys oder wählen Sie einen Namen, der mit `repomix-output.` beginnt. Solche Dateien ignoriert Repomix standardmäßig. Die Shell legt die Datei an, bevor Repomix startet. Unter einem anderen Namen kann sie daher als leere Datei mitgepackt werden.

Wenn Ihr Skript die Dateien auswählen soll, übergeben Sie die Pfade mit [`--stdin`](/de/guide/usage#dateiliste-eingabe-stdin). Das lässt sich mit `--stdout` kombinieren:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

Dateien, die zu `include` in Ihrer Konfigurationsdatei passen, kommen zur Liste hinzu.

## Exit-Code

| Ergebnis | Code | Ausgabe |
|----------|--------|---------|
| Gepackt | 0 | Wird geschrieben |
| Fehlgeschlagen, zum Beispiel wegen eines fehlenden Verzeichnisses, einer unbekannten Option oder einer defekten Konfigurationsdatei | 1 | Wird nicht geschrieben |
| Größer als `--token-budget` | 1 | Wird in die Datei geschrieben. Mit `--stdout` kann das Ende fehlen |
| Keine passende Datei gefunden | 0 | Wird geschrieben, enthält aber keine Dateien |

Der Exit-Code ist 1, wenn das Packen fehlschlägt und auch, wenn das Tokenbudget überschritten wird. Die Meldung auf stderr zeigt, was davon zutrifft. Wenn Sie die Ausgabe auch bei überschrittenem Budget brauchen, schreiben Sie sie mit `-o` in eine Datei.

Mit `--stdin` werden Pfade, die nicht existieren, ohne Fehler übersprungen. Eine leere Liste ist ein Fehler.

## JSON-Ausgabe mit jq auswerten

Auch eine Ausgabe ohne Dateien gilt als Erfolg. Wenn das Skript in diesem Fall abbrechen soll, prüfen Sie die JSON-Ausgabe mit [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` beendet sich mit Exit-Code 1, wenn das Ergebnis `false` ist. Die Prüfung liest eine einzelne Datei. Lassen Sie `output.splitOutput` deshalb in der Konfigurationsdatei weg.

Um die Dateien einzeln an ein anderes Programm zu übergeben, wandeln Sie sie in ein JSON-Objekt pro Zeile um:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

Unter [Ausgabeformate](/de/guide/output#json-format) finden Sie die JSON-Felder und weitere `jq`-Befehle.

## Version festlegen

Eine neue Version kann die Ausgabe verändern. Geben Sie deshalb die Version an, die Sie getestet haben:

- **npx**: `npx --yes repomix@1.20.0`
- **Node.js-Projekt**: `npm install --save-dev --save-exact repomix@1.20.0`, danach `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, wie unter [Installation](/de/guide/installation#docker-installation) beschrieben, aber ohne `-it`, da diese Option ein Terminal braucht

## Rückfragen vermeiden

In einem Terminal [fragt `npx` nach, bevor es ein Paket herunterlädt](https://docs.npmjs.com/cli/v11/commands/npx). Mit `--yes` entfällt die Frage.

Beim Packen eines Verzeichnisses stellt Repomix nur in folgenden Fällen Rückfragen:

- `--init` fragt immer. Führen Sie es einmal auf Ihrem Rechner aus und committen Sie die Konfigurationsdatei.
- `--skill-generate` fragt, wo der Skill gespeichert werden soll. [Geben Sie `--skill-output` an](/de/guide/agent-skills-generation#nicht-interaktive-nutzung). Existiert das Verzeichnis bereits, schlägt der Befehl fehl, es sei denn, Sie ergänzen `--force`. Damit wird das Verzeichnis zuerst gelöscht.
- `--remote-trust-config` kann eine Bestätigung der Konfiguration verlangen. Siehe [Wann die Aufforderung übersprungen wird](/de/guide/security#wann-die-aufforderung-ubersprungen-wird).
- Sind noch Dateien von Repopack vorhanden (so hieß Repomix früher), fragt Repomix, ob sie migriert werden sollen. Erledigen Sie das einmal in einem Terminal.

## GitLab CI

Dieser Job packt das Repository und speichert das Ergebnis als Artefakt, das nach einer Woche abläuft. Fügen Sie ihn in `.gitlab-ci.yml` ein:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Der Befehl verzichtet auf `--quiet`, damit die Zusammenfassung im Job-Log steht. Format und Dateiname sind angegeben, weil auch eine Konfigurationsdatei im Repository gilt und andere Werte setzen könnte.

Dateien, in denen die [Sicherheitsprüfung](/de/guide/security) ein Geheimnis findet, nimmt Repomix nicht in die Ausgabe auf. Prüfen Sie die Ausgabe trotzdem, bevor Sie das Artefakt weitergeben.

Standardmäßig behält GitLab die Artefakte der neuesten Pipeline jedes Branches auch nach Ablauf der Frist. Dies und die übrigen Einstellungen erklärt die GitLab-Dokumentation unter [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/).

## Fehlschlagen, wenn die Ausgabe zu groß ist

Mit `--token-budget` schlägt der Befehl fehl, wenn die Ausgabe mehr Tokens enthält, als Sie erlauben. Um nur die Größe zu prüfen und keine Datei zu behalten, verwerfen Sie stdout:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Das funktioniert in jedem CI-Job, der eine Unix-Shell verwendet. Als letzte Zeile eines `pre-push`-Hooks in Git verhindert der Befehl den Push. Lassen Sie dafür `output.splitOutput` in der Konfigurationsdatei weg, denn `--stdout` lässt sich nicht mit einer aufgeteilten Ausgabe kombinieren.

Um die Größe im GitLab-Job von oben zu prüfen, ergänzen Sie dort die Option. GitLab lädt Artefakte standardmäßig nur von erfolgreichen Jobs hoch. Setzen Sie deshalb zusätzlich `when: always`, wenn Sie sich die zu große Ausgabe ansehen möchten:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Tokens werden mit `o200k_base` gezählt, sofern Sie kein [anderes Encoding wählen](/de/guide/command-line-options#token-anzahl-optionen). Wie Sie die Ausgabe verkleinern, steht in den [FAQ](/de/guide/faq#token-verbrauch-reduzieren).

## Verwandte Ressourcen

- [Kommandozeilenoptionen](/de/guide/command-line-options) - Alle Optionen auf einen Blick
- [Konfiguration](/de/guide/configuration) - Optionen in einer Datei festhalten, die Ihr Rechner und die CI gemeinsam nutzen
- [GitHub Actions](/de/guide/github-actions) - Die Repomix-Action für GitHub
