---
title: "So funktioniert Repomix"
description: "Was Repomix zwischen dem Befehl und der Ausgabedatei mit Ihrem Code macht: Dateien auswählen, auf Secrets prüfen, komprimieren, Tokens zählen und die Ausgabe aufteilen."
---

# So funktioniert Repomix

Repomix sucht die Textdateien in Ihrem Projekt, lässt weg, was nicht hineingehört, kürzt den Rest auf Wunsch und schreibt alles in eine einzige Datei. Es arbeitet mit Kopien der Inhalte, die gepackten Dateien selbst ändern sich also nicht.

Wenn Sie einen lokalen Ordner packen, geschieht das alles auf Ihrem Rechner. Repomix selbst sendet Ihren Code nirgendwohin und ruft kein KI-Modell auf.

## Die Schritte

1. **[Einstellungen laden](#load-settings)**: aus den Standardwerten, Ihrer Konfigurationsdatei und der Kommandozeile.
2. **[Dateien finden](#find-files)** und die Ignorierregeln anwenden.
3. **[Dateien lesen](#read-files)**, wobei die Inhalte von Binärdateien und sehr großen Dateien wegfallen.
4. **[Auf Secrets prüfen](#check-secrets)** und die Inhalte von Dateien weglassen, in denen eines gefunden wird.
5. **[Inhalte verarbeiten](#process-contents)**, zum Beispiel Kommentare entfernen oder Code komprimieren.
6. **[Ausgabe schreiben](#write-output)**, als eine Datei oder auf Wunsch aufgeteilt in mehrere.
7. **[Tokens zählen](#count-tokens)** und die Zusammenfassung anzeigen.

Einige Schritte überschneiden sich. So beginnt das Zählen der Tokens, während die Ausgabe noch geschrieben wird, und die Gesamtzahl steht erst danach fest.

## Beispiel

Dieses kleine Projekt enthält für jeden Fall eine Datei:

```text
shop/
├── .gitignore            enthält die Zeile "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     enthält einen privaten Schlüssel
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` sieht so aus:

```typescript
import { Item } from './item';

// Preise in Cent
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Führen Sie Repomix im Ordner `shop` mit zwei Optionen aus, die den Code kürzen:

```bash
repomix --remove-comments --compress
```

Das ist `repomix-output.xml` ohne die Zusammenfassung am Anfang:

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| Datei | Was passiert ist | Schritt |
|---|---|---|
| `node_modules/`, `debug.log` | Ignoriert, tauchen daher nirgends auf | 2 |
| `assets/logo.png` | Binärdatei, daher ist nur der Pfad aufgeführt | 3 |
| `config/deploy.pem` | Enthält einen privaten Schlüssel, daher fehlt der Inhalt | 4 |
| `src/cart.ts` | Kommentar und Funktionsrumpf wurden weggelassen | 5 |
| `src/item.ts` | Unverändert, weil Typen beim Komprimieren erhalten bleiben | 5 |

Ohne die beiden Optionen stünde `src/cart.ts` vollständig in der Ausgabe.

## Die Schritte im Einzelnen

### 1. Einstellungen laden {#load-settings}

Repomix geht von seinen Standardwerten aus und wendet dann Ihre Konfigurationsdatei und zuletzt die Kommandozeilenoptionen an. Es verwendet die Konfigurationsdatei im aktuellen Verzeichnis oder, wenn es dort keine gibt, Ihre globale. Bei derselben Einstellung hat die Kommandozeile Vorrang vor der Konfigurationsdatei. Muster aus `--include` und `--ignore` kommen zu denen in der Konfigurationsdatei hinzu.

Siehe [Konfiguration](/de/guide/configuration) und [Kommandozeilenoptionen](/de/guide/command-line-options).

### 2. Dateien finden {#find-files}

Repomix durchsucht den Ordner. Wenn Sie Include-Muster angeben, mit `--include` oder in der Konfigurationsdatei, nimmt es nur Dateien, die zu einem davon passen. Anschließend schließt es Dateien und Ordner anhand der folgenden Regeln aus:

- die eingebaute Liste, zum Beispiel `node_modules` und Lock-Dateien
- `.gitignore`, `.ignore` und `.repomixignore`
- Ihre eigenen Ignorier-Muster

Die Ignorierregeln gelten auch für Dateien, die zu einem Include-Muster passen. Dateien müssen nicht in Git committet sein, um gepackt zu werden. Auch seine eigene Ausgabedatei lässt Repomix weg. Mit `--include-diffs` können die Diffs trotzdem Änderungen an ausgeschlossenen Dateien enthalten.

Siehe [Include-Muster](/de/guide/configuration#include-muster) und [Ignorier-Muster](/de/guide/configuration#ignorier-muster).

### 3. Dateien lesen {#read-files}

Repomix lässt die Inhalte dieser Dateien weg:

- Binärdateien wie Bilder und Archive
- Dateien über 50 MB; diese Grenze ändern Sie mit `input.maxFileSize`
- Dateien, die sich nicht als Text dekodieren lassen

Bei einem lokalen Ordner bleiben die Pfade dieser Dateien in der Verzeichnisstruktur.

Sind in Ihrer Konfigurationsdatei [Dateiprozessoren](/de/guide/configuration#dateiprozessoren) eingerichtet, wandeln Ihre eigenen Befehle die passenden Dateien an dieser Stelle um, noch vor der Prüfung auf Secrets. Mit `--include-diffs` oder `--include-logs` liest Repomix außerdem die Änderungen oder den Commit-Verlauf aus Git.

Siehe [Binärdateiverarbeitung](/de/guide/configuration#binardateiverarbeitung).

### 4. Auf Secrets prüfen {#check-secrets}

Repomix sucht mit [Secretlint](https://github.com/secretlint/secretlint) nach Secrets wie API-Schlüsseln, Zugangstokens und privaten Schlüsseln. Wird eines gefunden, lässt Repomix den Inhalt der Datei weg und nennt die Datei im Terminal. Bei Git-Diffs und -Logs zeigt es nur eine Warnung an und behält sie in der Ausgabe.

Die Prüfung ist standardmäßig aktiv. Sehen Sie die Ausgabe trotzdem durch, bevor Sie sie weitergeben.

Siehe [Sicherheit](/de/guide/security).

### 5. Inhalte verarbeiten {#process-contents}

Standardmäßig behält Repomix den Text jeder Datei bei und entfernt nur Leerraum am Anfang und am Ende. Die folgenden Optionen ändern mehr und werden in dieser Reihenfolge angewendet:

1. `--remove-comments` [entfernt Kommentare](/de/guide/comment-removal) in unterstützten Sprachen.
2. `--compress` analysiert den Code mit Tree-sitter, behält die Struktur und lässt die meisten Funktionsrümpfe weg. Das kann die Tokens Ihres Codes um bis zu 70 % verringern. Dateien in nicht unterstützten Sprachen werden nicht komprimiert. Siehe [Code-Komprimierung](/de/guide/code-compress).
3. `--truncate-base64` kürzt lange Base64-Daten.
4. `--remove-empty-lines` entfernt Leerzeilen.
5. `--output-show-line-numbers` fügt Zeilennummern hinzu, außer bei Dateien, die komprimiert werden sollen.

Wenn Sie nur einige Ordner komprimieren oder einen Ordner ohne Inhalte auflisten möchten, verwenden Sie [Inklusionsstufen pro Datei](/de/guide/configuration#inklusionsstufen-pro-datei).

### 6. Ausgabe schreiben {#write-output}

Die Ausgabe enthält eine kurze Zusammenfassung, die Verzeichnisstruktur und dann den Inhalt jeder Datei unter ihrem Pfad. Git-Diffs und -Logs folgen nach den Dateien, sofern Sie sie angefordert haben. Ist ein Git-Verlauf verfügbar, stehen die am häufigsten geänderten Dateien am Ende.

Standard ist XML in `repomix-output.xml`. Sie können ein anderes [Ausgabeformat](/de/guide/output) wählen, die Ausgabe mit `--stdout` im Terminal anzeigen oder das Ergebnis mit `--copy` zusätzlich in die Zwischenablage kopieren.

Mit `--split-output 1mb` schreibt Repomix nummerierte Dateien, die diese Größe jeweils nicht überschreiten. Ordner bleiben möglichst zusammen, und eine Datei wird nie zerteilt. Ist schon eine einzelne Datei zu groß für einen Teil, bricht Repomix mit einem Fehler ab. Jeder Teil hat eine eigene Zusammenfassung und führt nur die Dateien auf, die er enthält. Siehe [Ausgabe in mehrere Dateien aufteilen](/de/guide/usage#ausgabe-in-mehrere-dateien-aufteilen).

### 7. Tokens zählen {#count-tokens}

Repomix zählt die Tokens auf Ihrem Rechner, standardmäßig mit dem OpenAI-Encoding `o200k_base`. Für andere Modelle wie Claude oder Gemini ist die Zahl eine Schätzung. Die Gesamtzahl umfasst die ganze Ausgabe, auch die Zusammenfassung und die Verzeichnisstruktur.

`--token-budget` wird geprüft, nachdem die Ausgabe geschrieben ist. Liegt die Gesamtzahl über der Grenze, endet der Befehl mit einem Fehler, die Ausgabedatei bleibt aber erhalten.

Siehe [Token-Anzahl-Optimierung](/de/guide/usage#token-anzahl-optimierung) und [was Sie tun können, wenn die Datei zu groß ist](/de/guide/faq#die-erzeugte-datei-ist-zu-groß-was-tun).

## Was bei einem Remote-Repository dazukommt

Mit `--remote` lädt Repomix das Repository zuerst in einen temporären Ordner auf Ihrem Rechner und führt dort dieselben Schritte aus. Diese Punkte sind anders:

- **Netzwerk**: Von GitHub lädt Repomix nach Möglichkeit ein Archiv herunter, sonst klont es das Repository mit Git. Die weiteren Schritte laufen auf Ihrem Rechner.
- **Einstellungen**: Die `repomix.config.*` des Repositorys wird nur geladen, wenn Sie ihr [ausdrücklich vertrauen](/de/guide/security#remote-repository-config-trust). Ihre Kommandozeilenoptionen gelten weiterhin. Ihre globale Konfiguration wird nur verwendet, wenn die Konfiguration des Repositorys nicht geladen wird.
- **Dateiprozessoren**: [Dateiprozessoren](/de/guide/configuration#dateiprozessoren) laufen nur, wenn Sie der Konfiguration des Repositorys vertrauen, auch wenn sie in Ihrer globalen Konfiguration stehen.
- **Git-Informationen**: Diffs, Logs und die Sortierung nach Änderungshäufigkeit sind nicht verfügbar.
- **Binärdateien**: Bei einem GitHub-Archiv fehlen Dateien mit einer binären Dateiendung wie `.png` auch in der Verzeichnisstruktur.
- **Ausgabe**: Das Ergebnis wird in Ihrem aktuellen Verzeichnis gespeichert, und der temporäre Ordner wird gelöscht.

Siehe [GitHub-Repository in eine einzige Textdatei umwandeln](/de/guide/remote-repository-processing).

Bei [repomix.com](https://repomix.com/de/) ist das anders: Dort wird auf einem Server gepackt. Wie die Website mit Ihren Dateien umgeht, steht in der [Datenschutzrichtlinie](/de/guide/privacy).

## Verwandte Ressourcen

- [Grundlegende Verwendung](/de/guide/usage) - Befehle für häufige Aufgaben
- [FAQ und Fehlerbehebung](/de/guide/faq) - Warum Dateien fehlen und wie die Ausgabe kleiner wird
- [Repomix als Bibliothek verwenden](/de/guide/development/using-repomix-as-a-library) - Repomix aus eigenem Code ausführen
