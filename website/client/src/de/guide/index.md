---
title: "Erste Schritte mit Repomix"
description: "Codebasis mit Repomix in eine Datei packen, an ChatGPT, Claude oder Gemini anhängen und die erste Frage stellen. Mit Tipps für zu große Dateien."
---

# Erste Schritte mit Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix ist ein Tool, das Ihr gesamtes Repository in eine einzige, KI-freundliche Datei verpackt. Es wurde entwickelt, um Ihre Codebasis an große Sprachmodelle (LLMs) wie ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama und weitere zu übergeben.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Schnellstart

Führen Sie diesen Befehl in Ihrem Projektverzeichnis aus:

```bash
npx repomix@latest
```

Das war's! Sie finden eine `repomix-output.xml` Datei, die Ihr gesamtes Repository in einem KI-freundlichen Format enthält.

## Ihre Codebasis an ChatGPT, Claude oder Gemini übergeben {#give-your-codebase-to-an-ai}

Die Schritte sind bei jedem KI-Chat, der Dateien annimmt, dieselben.

1. **Code packen.** Führen Sie `npx repomix@latest` in Ihrem Projekt aus. Für ein Repository auf GitHub können Sie auch [repomix.com oder die URL des Repositorys verwenden](/de/guide/remote-repository-processing).
2. **Datei anhängen.** Starten Sie einen neuen Chat und hängen Sie die von repomix.com heruntergeladene Datei oder `repomix-output.xml` an. Fügen Sie den Inhalt nicht als Text ein, denn eine ganze Codebasis ist meist zu lang für das Eingabefeld.
3. **Sagen, was Sie möchten.** Benennen Sie die Aufgabe und bitten Sie um Dateipfade, damit Sie die Antwort überprüfen können:

   ```text
   Die angehängte Datei enthält mein gesamtes Repository, in eine Datei gepackt.
   Ich möchte das Zurücksetzen des Passworts per E-Mail hinzufügen.
   Welche Dateien müssen geändert werden, und warum? Nenne die Dateipfade.
   Schreibe noch keinen Code.
   ```

Wenn das Tool keine `.xml`-Dateien annimmt, erzeugen Sie mit `--style plain -o repomix-output.txt` eine `.txt`-Datei oder mit `--style markdown -o repomix-output.md` eine `.md`-Datei.

**Bei wenigen kleinen Dateien** können Sie den Inhalt stattdessen einfügen. `--copy` legt das Ergebnis zusätzlich in die Zwischenablage:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Wenn die Datei zu groß ist**, packen Sie mit `--include` nur die Ordner, um die es in Ihrer Frage geht. Unter [Die erzeugte Datei ist zu groß](/de/guide/faq#die-erzeugte-datei-ist-zu-groß-was-tun) finden Sie die weiteren Möglichkeiten.

Dateitypen und Größenlimits hängen vom Tool und von Ihrem Tarif ab. Siehe die offizielle Hilfe zu [ChatGPT](https://help.openai.com/de-de/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/de/articles/8241126) und [Gemini](https://support.google.com/gemini/answer/14903178?hl=de).

Wenn Sie eine Datei anhängen, wird ihr Inhalt an diesen Dienst gesendet. Der Befehl `repomix` lässt Dateien aus, in denen er bekannte Arten von Secrets findet, kann aber nicht alle finden. Prüfen Sie die Datei daher, bevor Sie privaten Code weitergeben. Siehe [Sicherheit](/de/guide/security).

Die KI wird Ihren gesamten Codebase analysieren und umfassende Einblicke geben:

![Repomix File Usage 1](/images/docs/repomix-file-usage-1.png)

Bei der Diskussion spezifischer Änderungen kann die KI bei der Code-Generierung helfen. Mit Funktionen wie Claudes Artifacts können Sie sogar mehrere voneinander abhängige Dateien erhalten:

![Repomix File Usage 2](/images/docs/repomix-file-usage-2.png)

## Warum Repomix?

Repomix funktioniert mit jedem Abo-Service wie ChatGPT, Claude, Gemini oder Grok – ganz ohne zusätzliche Kosten. Da der vollständige Codebasis-Kontext bereitgestellt wird, entfällt das mühsame Durchsuchen einzelner Dateien, was die Analyse schneller und präziser macht.

Mit der gesamten Codebasis als Kontext eröffnet Repomix vielfältige Einsatzmöglichkeiten: Implementierungsplanung, Fehleranalyse, Sicherheitsprüfungen von Drittanbieter-Bibliotheken, Dokumentationserstellung und vieles mehr.

## Kernfunktionen

- **KI-optimierte Ausgabe**: Formatiert Ihre Codebasis für einfache KI-Verarbeitung
- **Token-Zählung**: Verfolgt die Token-Nutzung für LLM-Kontextgrenzen
- **Git-kompatibel**: Berücksichtigt Ihre `.gitignore`- und `.git/info/exclude`-Dateien
- **Sicherheitsorientiert**: Erkennt sensible Informationen
- **Mehrere Ausgabeformate**: Wählen Sie zwischen Klartext, XML oder Markdown

## Was kommt als Nächstes?

- [Installationsanleitung](/de/guide/installation): Verschiedene Möglichkeiten, Repomix zu installieren
- [Verwendungsleitfaden](/de/guide/usage): Lernen Sie grundlegende und erweiterte Funktionen kennen
- [Konfiguration](/de/guide/configuration): Passen Sie Repomix an Ihre Bedürfnisse an
- [Sicherheitsfunktionen](/de/guide/security): Erfahren Sie mehr über Sicherheitsprüfungen
- [Ausgabeformate](/de/guide/output): Wählen Sie das beste Format für Ihr KI-Modell
- [MCP-Server](/de/guide/mcp-server): Integrieren Sie Repomix direkt mit KI-Assistenten

## Community

Treten Sie unserer [Discord-Community](https://discord.gg/wNYzTwZFku) bei für:
- Hilfe mit Repomix
- Teilen Sie Ihre Erfahrungen
- Vorschlagen neuer Funktionen
- Verbindung mit anderen Benutzern

## Unterstützung

Haben Sie einen Fehler gefunden oder brauchen Sie Hilfe?
- [Öffnen Sie ein Issue auf GitHub](https://github.com/yamadashy/repomix/issues)
- Treten Sie unserem Discord-Server bei
- Lesen Sie die [Dokumentation](https://repomix.com)
