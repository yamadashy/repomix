---
title: "Code-Komprimierung: Weniger Tokens an die KI senden"
description: "Senken Sie die Token-Anzahl des Codes, den Sie an eine KI senden, um bis zu 70%. Die Code-Komprimierung von Repomix behält die Struktur wie Imports, Signaturen und Typen bei und lässt die meisten Funktionsrümpfe weg."
---

# Code-Komprimierung

Die Code-Komprimierung verringert die Anzahl der Tokens, die Sie an eine KI senden: Sie behält die Struktur Ihres Codes bei und lässt den größten Teil der Implementierung weg. Nutzen Sie sie, wenn ein Modell den Aufbau einer Codebasis verstehen soll, aber nicht jede Zeile braucht. Sie eignet sich nicht, wenn das Modell die Logik lesen muss, zum Beispiel um einen Fehler zu finden oder eine Funktion umzuschreiben.

> [!NOTE]
> Dies ist eine experimentelle Funktion, die wir basierend auf Benutzerfeedback und praktischer Nutzung aktiv verbessern werden.

## Grundlegende Verwendung

Aktivieren Sie die Code-Komprimierung mit der Option `--compress`:

```bash
repomix --compress
```

Sie können sie auch mit Remote-Repositories verwenden:

```bash
repomix --remote user/repo --compress
```

## Funktionsweise

Repomix analysiert jede Datei mit Tree-sitter, behält die Deklarationen und lässt den größten Teil des Codes innerhalb von Funktionen weg.

Erhalten bleiben:
- Imports
- Funktions- und Methodensignaturen
- Klassen, Interfaces und Typen mit ihren Feldern
- Konstanten und Enum-Werte
- Die erste Zeile längerer Werte, etwa von Arrays und Objekten
- Kommentare, auch die meisten Kommentare innerhalb von Funktionen

Entfernt werden:
- Funktions- und Methodenrümpfe
- Schleifen und Bedingungen
- Die meisten lokalen Variablen
- Die übrigen Zeilen längerer Werte

`⋮----` trennt die extrahierten Teile voneinander.

### Unterschiede zwischen den Sprachen

Die Listen oben beschreiben das übliche Ergebnis. Eine einzeilige Funktion kann zum Beispiel vollständig erhalten bleiben.

- **JavaScript und TypeScript**: Konstanten auf oberster Ebene bleiben nur erhalten, wenn sie exportiert werden. Benannte Funktionsdeklarationen und Pfeilfunktionen bleiben in jedem Fall erhalten.
- **Python**: Auch die meisten Zuweisungen an lokale Variablen bleiben erhalten, allerdings nur mit ihrer ersten Zeile.
- **Go und Elixir**: Längere Werte von Paketvariablen und Modulattributen bleiben in der Regel vollständig erhalten.
- **Kotlin**: Konstanten und Eigenschaften bleiben ohne ihre Werte erhalten.
- **Lua**: Einfache lokale Konstanten wie Zahlen und Strings werden weggelassen.
- **CSS**: Selektoren bleiben erhalten. Deklarationen in eigenen Zeilen werden weggelassen.

### Beispiel

Ursprünglicher TypeScript-Code:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

Nach der Komprimierung:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## Token-Einsparung

Die Komprimierung kann die Token-Anzahl Ihres Codes um bis zu 70% senken, je nach Sprache und Codestil. Das ist ein Richtwert und keine feste Obergrenze. Die meisten vollständig gepackten Repositorys sparen weniger.

Wir haben zehn Open-Source-Repositorys vollständig gepackt, jeweils mit und ohne `--compress`. Neun davon sparten 35 bis 65%. Beim zehnten, LocalSend, waren es 23%, weil der Dart-Code dort größtenteils aus generierten Übersetzungsdateien besteht.

Testdateien schrumpfen oft stärker als anderer Code. Dateien in nicht unterstützten Sprachen werden nicht kleiner. Um die Wirkung in Ihrem Projekt zu sehen, vergleichen Sie die Gesamtzahl der Tokens mit und ohne `--compress`.

## Unterstützte Sprachen

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix erkennt die Sprache anhand der Dateiendung.

In Vue-Dateien verarbeitet Repomix die Blöcke `script`, `style` und `template` getrennt. Dateien in anderen Sprachen werden vollständig übernommen.

## Konfiguration

Sie können die Komprimierung in Ihrer Konfigurationsdatei aktivieren:

```json
{
  "output": {
    "compress": true
  }
}
```

Die [Repomix-Action für GitHub Actions](/de/guide/github-actions) komprimiert standardmäßig. Um die Komprimierung auszuschalten, setzen Sie `compress: false` und stellen Sie sicher, dass `output.compress` und `output.patterns` in Ihrer Konfigurationsdatei sie nicht wieder einschalten.

## Anwendungsfälle

Die Code-Komprimierung ist besonders nützlich wenn:
- Code-Struktur und Architektur analysiert werden
- Token-Anzahl für LLM-Verarbeitung reduziert werden soll
- Hochrangige Dokumentation erstellt wird
- Code-Muster und Signaturen verstanden werden sollen
- API- und Schnittstellendesigns geteilt werden

## Verwandte Optionen

Sie können die Komprimierung mit anderen Optionen kombinieren:
- `--remove-comments`: Code-Kommentare entfernen (siehe [Kommentarentfernung](/de/guide/comment-removal))
- `--remove-empty-lines`: Leere Zeilen entfernen
- `--output-show-line-numbers`: Zeilennummern zur Ausgabe hinzufügen

## Verwandte Ressourcen

- [Kommentarentfernung](/de/guide/comment-removal) - Kommentare für weitere Token-Reduzierung entfernen
- [Konfiguration](/de/guide/configuration) - `output.compress` in der Konfigurationsdatei setzen
- [Befehlszeilenoptionen](/de/guide/command-line-options) - Vollständige CLI-Referenz
