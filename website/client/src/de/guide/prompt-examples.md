---
title: "Code-Review-Prompts: Beispiele für die gesamte Codebasis"
description: "Code-Review-Prompts zum Kopieren, die für eine ganze Codebasis funktionieren: allgemeines Review, nicht committete Änderungen, Sicherheit, Performance und Architektur. Dazu Prompts für Dokumentation und Tests."
---

# Code-Review-Prompts: Beispiele für die gesamte Codebasis

Mit diesen Prompts lassen Sie ein ganzes Repository von einem KI-Chat wie ChatGPT, Claude oder Gemini prüfen. Einige weitere helfen bei Dokumentation, Abhängigkeiten und Tests. Packen Sie Ihren Code in eine Datei, hängen Sie diese an einen neuen Chat an und fügen Sie einen Prompt von dieser Seite ein:

```bash
npx repomix@latest
```

Der Befehl erzeugt `repomix-output.xml` mit der Verzeichnisstruktur und den Inhalten Ihrer Dateien, jeweils unter ihrem Pfad. Steht bei einem Prompt weiter unten ein eigener Befehl, verwenden Sie stattdessen diesen. Die Review-Prompts verlangen zu jedem Befund einen Pfad und ein Zitat, damit Sie ihn mit Ihrem Code abgleichen können. Falls Sie noch nie eine gepackte Datei angehängt haben, lesen Sie zuerst [Ihre Codebasis an ChatGPT, Claude oder Gemini übergeben](/de/guide/#give-your-codebase-to-an-ai).

## Code-Review

### Allgemeines Code-Review

Beginnen Sie hier, wenn Sie keine konkreten Bedenken haben. Mit `--output-show-line-numbers` kann die Antwort auf genaue Zeilen verweisen:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
Die angehängte Datei enthält mein Repository, in eine Datei gepackt. Nach einer kurzen Zusammenfassung folgen die Verzeichnisstruktur und der Inhalt jeder Datei unter ihrem Pfad.

Prüfe den Code auf Probleme, die im echten Einsatz eine Rolle spielen: Bugs, nicht behandelte Fehler, Randfälle, Race Conditions und Code, der seinen eigenen Typen, Kommentaren oder Tests widerspricht.

Beschreibe zuerst in zwei oder drei Sätzen, was das Projekt macht und wie es aufgebaut ist.
Liste dann deine Befunde auf, die schwersten zuerst. Gib zu jedem Folgendes an:
- Schweregrad: hoch, mittel oder niedrig
- Dateipfad und Zeilennummer
- Den betreffenden Code, wörtlich zitiert
- Was schiefgeht und bei welcher Eingabe oder in welcher Situation
- Die kleinste Änderung, die das Problem behebt

Bevor du einen Befund meldest, sieh dir den aufrufenden und den aufgerufenen Code an. Lass den Befund weg, wenn eine andere Datei den Fall bereits abdeckt.
Lass Formatierung, Benennung und persönlichen Stil außen vor.
Wenn du nichts Ernstes findest, sag das, statt die Liste aufzufüllen.

Schließe mit einem Abschnitt „Nicht feststellbar“: alles, was von Code, Einstellungen oder Laufzeitverhalten abhängt, die nicht in der Datei enthalten sind.
```

### Review nicht committeter Änderungen

Diesen Prompt verwenden Sie vor dem Commit. Das Modell sieht Ihre Änderungen zusammen mit dem Rest des Repositorys und kann deshalb auch nach Code suchen, den Sie vergessen haben anzupassen:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` fügt Ihre nicht gestagten und Ihre gestagten Änderungen als zwei getrennte Diffs hinzu. Bereits erstellte Commits sind nicht enthalten, und eine neue Datei fehlt in den Diffs, bis Sie `git add` für sie ausführen.

```text
Die angehängte Datei enthält mein Repository, in eine Datei gepackt. Der Abschnitt <git_diffs> enthält meine nicht committeten Änderungen: <git_diff_work_tree> ist nicht gestagt, <git_diff_staged> ist gestagt. Die Dateiinhalte zeigen den Code nach diesen Änderungen.

Prüfe nur diese Änderungen. Nutze den Rest des Repositorys, um ihre Auswirkungen zu beurteilen.

1. Beschreibe in wenigen Sätzen, was die Änderungen bewirken.
2. Liste die Probleme auf, die durch sie entstehen, die schwersten zuerst. Nenne zu jedem Problem den Schweregrad (hoch, mittel oder niedrig) und den Dateipfad. Zitiere die geänderte Zeile aus dem Diff. Beschreibe, was wann schiefgeht, und schlage eine Lösung vor.
3. Liste die Aufrufer, Typen, Tests, Einstellungen und Dokumentation auf, die von den Änderungen betroffen sind, aber nicht angepasst wurden. Nenne den Pfad und zitiere die Zeile, die jetzt nicht mehr stimmt.

Wenn dir ein Problem auffällt, das schon vorher da war, führe es in einer eigenen Liste auf.
Wenn eine Änderung korrekt aussieht, erfinde kein Problem dazu.

Schließe mit einem Abschnitt „Nicht feststellbar“: alles, wofür du den Code ausführen oder etwas außerhalb der Datei sehen müsstest.
```

Wie Sie statt nicht committeter Änderungen einen Branch oder einzelne Dateien prüfen lassen, steht unter [Nur Ihre Änderungen packen](/de/guide/usage#nur-ihre-anderungen-packen).

### Sicherheits-Review

Packen Sie den vollständigen Code, also ohne `--compress`, denn das Modell muss Daten durch die Funktionsrümpfe verfolgen. Prüfen Sie ein großes Repository Bereich für Bereich und behalten Sie den gesamten Verzeichnisbaum als Kontext bei:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` und `src/api` sind nur Beispiele. Ersetzen Sie sie durch Pfade aus Ihrem eigenen Repository.

```text
Die angehängte Datei enthält Code aus meinem Repository, in eine Datei gepackt. Führe ein Sicherheits-Review durch.

Liste zuerst die Stellen auf, an denen nicht vertrauenswürdige Eingaben hereinkommen: HTTP-Anfragen, Kommandozeilenargumente, hochgeladene Dateien, Umgebungsvariablen, Nachrichten anderer Dienste. Nenne jeweils den Dateipfad.
Verfolge diese Eingaben dann bis zu der Stelle, an der sie verwendet werden, und achte auf:
- Injection in SQL, Shell-Befehle, HTML, Dateipfade oder URLs
- fehlende oder uneinheitliche Authentifizierung und Berechtigungsprüfungen
- Secrets in Code, Logs oder Fehlermeldungen
- unsichere Deserialisierung, schwache Kryptografie und unsichere Standardwerte

Gib zu jedem Befund Folgendes an:
- Schweregrad: hoch, mittel oder niedrig, und was ein Angreifer braucht, um die Lücke auszunutzen
- Den Weg von der Eingabe bis zur Verwendung, bei jedem Schritt mit Dateipfad und zitiertem Code
- Eine Lösung

Trenne bestätigte Probleme von Verdachtsfällen. Wenn ein Teil des Weges nicht in der Datei steht, behandle den Befund als Verdacht und sag, was fehlt.
Melde keine bekannten Schwachstellen in Abhängigkeiten aus dem Gedächtnis.

Schließe mit einem Abschnitt „Nicht feststellbar“. Nenne darin auch jede Datei, die du gebraucht hättest, deren Inhalt hier aber fehlt.
```

Repomix lässt die Inhalte von Dateien weg, in denen es [Secrets erkennt](/de/guide/security). Ein Ergebnis ohne Befund heißt also nicht, dass Ihr Repository keine enthält.

### Performance-Review

Durch bloßes Lesen von Code kann ein Modell nichts messen. Nutzen Sie diesen Prompt, um zu entscheiden, wo sich Profiling lohnt. Tests und Dokumentation werden dafür selten gebraucht:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
Die angehängte Datei enthält mein Repository, in eine Datei gepackt. Finde Code, der bei wachsenden Datenmengen wahrscheinlich langsam wird oder zu viel Speicher braucht.

Achte auf wiederholte Operationen in Schleifen, einzeln nacheinander gesendete Abfragen oder Anfragen, ganze Dateien oder Tabellen, die in den Speicher geladen werden, blockierende Aufrufe in Hot Paths und Caches, die nie kleiner werden.

Gib zu jedem Befund Folgendes an:
- Voraussichtliche Auswirkung: hoch, mittel oder niedrig, und wie der Aufwand mit der Eingabe wächst
- Dateipfad und Code, wörtlich zitiert
- Wie der Code vom Einstiegspunkt aus erreicht wird
- Eine Änderung und wie viel zusätzliche Komplexität sie mit sich bringt
- Was man messen sollte, um das Problem zu bestätigen, bevor man etwas ändert

Nenne keine Laufzeiten oder Beschleunigungen, denn du hast den Code nicht ausgeführt.
Lass Mikrooptimierungen weg.

Schließe mit einem Abschnitt „Nicht feststellbar“: zum Beispiel Datenmengen, Traffic oder Datenbankindizes, die nicht aus der Datei hervorgehen.
```

### Architektur-Review

Hier zählt die Struktur mehr als die Funktionsrümpfe. [`--compress`](/de/guide/code-compress) behält vor allem Imports, Signaturen und Typen und kann die Token-Anzahl um bis zu 70% senken. `--include-logs` fügt die letzten 50 Commits mit den jeweils geänderten Dateien hinzu:

```bash
npx repomix@latest --compress --include-logs
```

```text
Die angehängte Datei enthält die Struktur meines Repositorys. Die meisten Funktionsrümpfe wurden entfernt. Der Abschnitt <git_logs> listet die letzten Commits und die jeweils geänderten Dateien auf.

1. Beschreibe die wichtigsten Module, wofür jedes zuständig ist und welche von welchen abhängen. Stütze dich dabei auf die Verzeichnisstruktur und die Imports.
2. Finde strukturelle Probleme: zirkuläre Abhängigkeiten, Module mit mehreren Zuständigkeiten, die nichts miteinander zu tun haben, umgangene Schichten und Konzepte, die an mehr als einer Stelle definiert sind.
3. Suche anhand der Commits nach Dateien in verschiedenen Modulen, die sich oft gemeinsam ändern.

Nenne zu jedem Problem den Schweregrad (hoch, mittel oder niedrig) und die Dateipfade. Zitiere die Imports oder Signaturen, die es belegen, und beschreibe, welche Änderungen dadurch schwieriger werden. Bei Dateien, die sich gemeinsam ändern, nenne stattdessen die Commits.
Schlage jeweils den kleinsten sinnvollen Schritt vor, keine Neuentwicklung. Nenne auch, was gut funktioniert und so bleiben sollte.

Beurteile nicht die Logik innerhalb der Funktionen, denn der größte Teil davon wurde entfernt.
Schließe mit einem Abschnitt „Nicht feststellbar“, in dem du die Dateien nennst, die ich dir vollständig schicken soll.
```

## Dokumentation erstellen {#dokumentationsgenerierung}

### API-Dokumentation

```text
Die angehängte Datei enthält mein Repository, in eine Datei gepackt. Schreibe eine Referenzdokumentation für die öffentliche API: HTTP-Endpunkte, exportierte Funktionen oder CLI-Befehle, je nachdem, was vorhanden ist.

Nenne zu jedem Eintrag den Pfad der Datei, in der er definiert ist, die Parameter mit ihren Typen, den Rückgabewert, die möglichen Fehler und ein kurzes Beispiel. Übernimm Beispiele aus den Tests, sofern es dort welche gibt.

Dokumentiere nur, was der Code zeigt. Wenn ein Verhalten unklar ist, schreibe „Unklar“ und zitiere den Code, statt zu raten.
Wenn vorhandene Dokumentation dem Code widerspricht, liste die Unterschiede am Ende auf.
```

### Entwicklerhandbuch

```text
Die angehängte Datei enthält mein Repository, in eine Datei gepackt. Schreibe einen Leitfaden für jemanden, der heute als Entwickler im Projekt anfängt.

Behandle diese Punkte:
1. Einrichtung sowie die Befehle zum Bauen, Testen und Starten des Projekts, entnommen aus Skripten, Konfiguration und CI-Dateien
2. Wofür die wichtigsten Verzeichnisse da sind
3. Wie eine typische Anfrage oder ein typischer Befehl den Code durchläuft, Schritt für Schritt und mit Dateipfaden
4. Konventionen, denen der Code folgt, jeweils mit einer Beispieldatei
5. Wo man drei häufige Arten von Änderungen vornimmt

Nenne zu jedem Befehl die Quelldatei. Erfinde keine Schritte. Liste das, was im Repository fehlt, als Fragen an das Team auf.
```

## Analyse und Verbesserung

### Abhängigkeitsanalyse

Aus der gepackten Datei geht nicht hervor, welche Versionen aktuell sind oder welche Sicherheitshinweise zutreffen. Verwenden Sie dafür `npm outdated` und `npm audit` oder die Entsprechungen für Ihre Sprache. Was das Modell sehen kann, ist, wie Ihr Code die einzelnen Abhängigkeiten nutzt:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Dieser Befehl passt zu einem Node.js-Projekt, dessen Code in `src` liegt. Passen Sie die Muster bei anderen Projekten an Ihre Manifestdateien und Quellverzeichnisse an.

```text
Die angehängte Datei enthält meine Paketmanifeste und meinen Quellcode. Vergleiche die deklarierten Abhängigkeiten damit, wie der Code sie verwendet.

Liste auf:
- Abhängigkeiten, die deklariert sind, aber in den Dateien, die du sehen kannst, nie importiert werden
- Pakete, die importiert, aber nicht deklariert werden
- Pakete, die dieselbe Aufgabe erfüllen wie ein anderes
- Pakete, die nur an ein oder zwei Stellen verwendet werden und sich dort durch ein paar Zeilen Code ersetzen ließen

Nenne den Pfad des Manifests und zitiere die Deklaration oder die Imports mit ihren Dateipfaden. Ein Paket kann auch von einem Skript, einer Konfigurationsdatei oder einem Plugin verwendet werden. Kennzeichne Pakete, die nie importiert werden, deshalb als „zu prüfen“ und nicht als „gefahrlos entfernbar“.
Sag nicht, ob eine Version veraltet oder anfällig ist.
```

### Fehlende Tests {#testabdeckung}

Aus dem Code lässt sich kein Prozentwert für die Testabdeckung ablesen. Verwenden Sie dafür ein Coverage-Tool und diesen Prompt, um Verhalten zu finden, das kein Test prüft:

```text
Die angehängte Datei enthält mein Repository samt Tests. Finde wichtiges Verhalten, das kein Test prüft.

1. Ordne jeder Testdatei die Quelldateien zu, die sie testet.
2. Liste ungetestetes Verhalten auf und beginne mit dem, was den größten Schaden anrichten würde, wenn es kaputtginge: Fehlerbehandlung, Berechtigungsprüfungen, Datenänderungen und Randfälle. Gib jeweils den Pfad der Quelldatei an und zitiere den Zweig oder die Funktion.
3. Weise auf Tests hin, die auch bei fehlerhaftem Code grün bleiben würden, zum Beispiel weil sie nur einen Mock prüfen. Zitiere die Assertion.
4. Schreibe bis zu drei der fehlenden Tests, und zwar die mit dem größten Nutzen. Verwende das Test-Framework des Repositorys und orientiere dich am Stil der vorhandenen Tests.

Schätze keinen Prozentwert für die Testabdeckung.
```

## Tipps für bessere Ergebnisse

- **Sagen Sie, was Ihnen Sorgen macht.** Ergänzen Sie eine Zeile wie „Wir öffnen diese API demnächst für die Öffentlichkeit“ oder „Die Zahlungsabwicklung wurde letzten Monat neu geschrieben“. Mit einem Review, das ein Ziel hat, lässt sich mehr anfangen als mit einem über alles.
- **Prüfen Sie die Zitate.** Suchen Sie die zitierte Zeile in Ihrem Code oder im Diff. Wenn sie dort nicht steht, verwerfen Sie den Befund.
- **Nur eine Art von Review pro Chat.** Beginnen Sie für die nächste einen neuen Chat.
- **Verwenden Sie Ihren Prompt wieder.** Speichern Sie ihn in einer Datei und fügen Sie ihn mit `--instruction-file-path` der Ausgabe hinzu. Siehe [Benutzerdefinierte Anweisungen](/de/guide/custom-instructions).
- **Wenn die Datei zu groß ist**, packen Sie nur die Ordner, die geprüft werden sollen. Unter [Die erzeugte Datei ist zu groß](/de/guide/faq#die-erzeugte-datei-ist-zu-groß-was-tun) finden Sie die weiteren Möglichkeiten.

## Modellspezifische Hinweise

Die Prompts auf dieser Seite sind für alle Modelle gleich. Die folgenden Hinweise stammen aus der Dokumentation der jeweiligen Anbieter:

### Claude

Anthropic empfiehlt, lange Dokumente vor die Frage zu stellen und Claude die relevanten Stellen zitieren zu lassen, bevor es mit der Aufgabe beginnt. Siehe [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT nimmt `.xml`-Dateien an, Sie können die standardmäßig erzeugte Datei also unverändert anhängen. Siehe [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Auch Google empfiehlt, zuerst den gesamten Kontext anzugeben und die Anweisungen oder die Frage ganz ans Ende zu stellen. Siehe [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Verwandte Ressourcen

- [Ausgabeformate](/de/guide/output) - Details zu jedem Ausgabeformat
- [Benutzerdefinierte Anweisungen](/de/guide/custom-instructions) - Kontext und Richtlinien zur Ausgabe hinzufügen
- [Anwendungsfälle](/de/guide/use-cases) - Praxisbeispiele für KI-gestützte Workflows
- [Code-Komprimierung](/de/guide/code-compress) - Token-Anzahl für große Codebasen reduzieren
- [FAQ und Fehlerbehebung](/de/guide/faq) - Antworten auf häufige Fragen zu Einrichtung, Datenschutz und Token-Verbrauch
