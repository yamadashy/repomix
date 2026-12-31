---
title: "Monorepos und große Repositories"
description: "Ein einzelnes Paket eines Monorepos mit Repomix packen, interne Abhängigkeiten ergänzen, Konfiguration und Ignorier-Dateien einrichten, Tokens sparen und in CI ausführen."
---

# Monorepos und große Repositories

Führen Sie Repomix im Stammverzeichnis des Monorepos aus und wählen Sie die Pakete mit `--include` aus:

```bash
repomix --include "packages/client/**"
```

Die Beispiele auf dieser Seite verwenden die Ordnernamen von [tRPC](https://github.com/trpc/trpc), einem pnpm-Workspace. Ersetzen Sie sie durch Ihre eigenen.

## Ein einzelnes Paket packen

Mit `--include-full-directory-structure` zeigen Sie der KI, wo das Paket im Repository liegt:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Gepackt werden nur die Dateien in `packages/client`, der Verzeichnisbaum listet aber das gesamte Repository auf. In einem großen Repository verbraucht schon der Baum viele Tokens. Lassen Sie die Option daher weg, wenn es in Ihrer Frage nur um das Paket geht.

Auch `repomix packages/client` packt ein einzelnes Paket, behandelt diesen Ordner aber als Stammverzeichnis. Die Dateipfade sind dann relativ zu ihm (`src/index.ts`), und der Baum kann den Rest des Repositorys nicht zeigen.

Bei einem GitHub-Repository, das Sie nicht geklont haben, ergänzen Sie den Befehl mit `--include` um `--remote owner/repo`. Siehe [GitHub-Repository-Verarbeitung](/de/guide/remote-repository-processing).

## Interne Abhängigkeiten mitpacken

Repomix folgt den Abhängigkeiten zwischen Paketen nicht. Geben Sie deshalb jeden Ordner an:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Welche das sind, sehen Sie in der `package.json` des Pakets: Suchen Sie dort nach den Namen Ihrer eigenen Pakete. In einem pnpm-Workspace gibt dieser Befehl den Ordner des Pakets und die Ordner aller Workspace-Pakete aus, von denen es direkt oder indirekt abhängt ([Filtern mit pnpm](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Inhalt der Abhängigkeiten reduzieren

Oft braucht die KI den vollständigen Code nur von einem Paket und von den anderen lediglich die Struktur. Speichern Sie die Auswahl als Konfigurationsdatei im Stammverzeichnis, zum Beispiel als `repomix.tanstack.json`:

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

Soll ein Paket nur im Baum erscheinen, ohne seinen Inhalt, verwenden Sie `"directoryStructureOnly": true` statt `"compress": true`. Siehe [Inklusionsstufen pro Datei](/de/guide/configuration#inklusionsstufen-pro-datei).

## Speicherort der Konfiguration wählen

Repomix sucht `repomix.config.*` nur in dem Ordner, in dem Sie es ausführen, und danach Ihre globale Konfiguration. Übergeordnete Ordner und der Ordner, den Sie als Argument übergeben, werden nicht durchsucht. Eine Konfiguration im Stammverzeichnis wird auch nicht mit der eines Pakets zusammengeführt.

| Aufbau | Ausführung |
|--------|------------|
| Eine Konfigurationsdatei pro Paket im Stammverzeichnis, wie oben | Im Stammverzeichnis: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` in jedem Paket | Im Paket: `cd packages/client && repomix` |

Legen Sie die Konfiguration im Stammverzeichnis ab, wenn Sie mehrere Pakete oder den vollständigen Verzeichnisbaum brauchen.

`--config` legt nur die Konfigurationsdatei fest. Welcher Ordner gepackt wird, ändert sich dadurch nicht:

- `include`, `ignore.customPatterns` und `output.patterns` sind relativ zum gepackten Ordner. Eine Konfiguration mit `"include": ["src/**"]` funktioniert in `packages/client`, im Stammverzeichnis sucht sie dagegen dort nach einem Ordner `src`.
- `output.filePath` ist relativ zu dem Ordner, in dem Sie Repomix ausführen.

`--include` ergänzt die `include`-Muster der Konfiguration und ersetzt sie nicht. Wenn Sie Pakete auf der Befehlszeile auswählen möchten, lassen Sie `include` in der `repomix.config.json` im Stammverzeichnis weg.

### Welche Ignorier-Dateien gelten

| Ignorier-Datei | Im Stammverzeichnis mit `--include` ausgeführt | Im Paket ausgeführt oder `repomix packages/client` |
|----------------|------------------------------------------------|-----------------------------------------------------|
| `.gitignore` im Stammverzeichnis | Gilt | Gilt |
| `.repomixignore` oder `.ignore` im Stammverzeichnis | Gilt | **Gilt nicht** |
| Jede dieser Dateien im Paket | Gilt für dieses Paket | Gilt |

Wenn Sie Repomix in einzelnen Paketen ausführen, schreiben Sie die Regeln, die ein Paket braucht, in dessen eigene `.repomixignore`.

## Große Tokenverbraucher finden und reduzieren

Ermitteln Sie zuerst die Token-Anzahl des Pakets und lassen Sie dann weg, was für die Frage nicht nötig ist:

```bash
# Ordner und Dateien mit mindestens 3.000 Tokens
repomix --include "packages/client/**" --token-count-tree 3000

# Tests weglassen und mit einem Fehler enden, wenn das Ergebnis immer noch über 60.000 Tokens liegt
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Ist das Ergebnis immer noch zu groß, komprimieren Sie wie oben gezeigt zuerst die Abhängigkeiten und erst danach das Paket, um das es in Ihrer Frage geht. [Die erzeugte Datei ist zu groß](/de/guide/faq#die-erzeugte-datei-ist-zu-groß-was-tun) erklärt die weiteren Schritte und wann `--compress` und `--split-output` helfen.

## Nur die Änderungen in einem Paket packen

Im Stammverzeichnis ausgeführt, packt dieser Befehl den vollständigen Inhalt der Dateien eines Pakets, die sich von `main` unterscheiden:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Gibt es keine geänderten Dateien zum Packen, endet Repomix mit einem Fehler. Zu neuen Dateien und Konfigurationen mit `include` siehe [Nur Ihre Änderungen packen](/de/guide/usage#nur-ihre-anderungen-packen).

`--include-diffs` und `--include-logs` beziehen sich immer auf das gesamte Repository, auch wenn Sie nur ein Paket packen.

## Ein Paket in der CI packen

Dieser GitHub-Actions-Workflow läuft, wenn ein Pull Request das Paket ändert, und schlägt fehl, wenn die Ausgabe das Tokenbudget überschreitet:

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

Er verwendet `npx`, weil die [Repomix-Action](/de/guide/github-actions) zuerst `npm install` im Stammverzeichnis ausführt. Das schlägt fehl, wenn die `package.json` im Stammverzeichnis Abhängigkeiten mit `workspace:` oder `catalog:` enthält, wie es bei vielen pnpm-Workspaces der Fall ist. In anderen Repositories können Sie die Action mit demselben `include`-Wert verwenden. Sie komprimiert standardmäßig. Setzen Sie also `compress: false`, wenn Sie den vollständigen Code brauchen.

## Verwandte Ressourcen

- [Konfiguration](/de/guide/configuration) - Alle Konfigurationsoptionen und Ignorier-Regeln
- [Befehlszeilenoptionen](/de/guide/command-line-options) - Vollständige CLI-Referenz
- [Code-Komprimierung](/de/guide/code-compress) - Was `--compress` behält und was es weglässt
