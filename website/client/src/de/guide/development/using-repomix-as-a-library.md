---
title: "Repomix als Bibliothek verwenden"
description: "Verwenden Sie Repomix als Node.js-Bibliothek, um lokale Verzeichnisse oder Remote-Repositories zu packen, Core-APIs zu nutzen und KI-fertige Codebasis-Ausgaben in Anwendungen zu integrieren."
---

# Repomix als Bibliothek verwenden

Neben der Verwendung von Repomix als CLI-Tool können Sie seine Funktionalität direkt in Ihre Node.js-Anwendungen integrieren.

## Installation

Installieren Sie Repomix als Abhängigkeit in Ihrem Projekt:

```bash
npm install repomix
```

## Grundlegende Verwendung

Übergeben Sie `runCli` ein Array mit den zu packenden Verzeichnissen, das Arbeitsverzeichnis und die gewünschten Optionen.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Aktuelles Verzeichnis mit benutzerdefinierten Optionen verarbeiten
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

Das Beispiel verwendet `?.`, weil `runCli` bei Optionen wie `version: true` keinen Wert zurückgibt.

Das `result.packResult` enthält Informationen über die verarbeiteten Dateien, darunter:
- `totalFiles`: Anzahl der verarbeiteten Dateien
- `totalCharacters`: Gesamtanzahl der Zeichen
- `totalTokens`: Gesamtanzahl der Tokens (nützlich für LLM-Kontextgrenzen)
- `fileCharCounts`: Zeichenanzahl pro Datei
- `fileTokenCounts`: Token-Anzahl pro Datei

Bei lokalen Verzeichnissen lädt `runCli` wie die CLI auch eine Konfigurationsdatei: standardmäßig die im Arbeitsverzeichnis oder, wenn dort keine vorhanden ist, die globale. Wie die Datei mit den übergebenen Optionen zusammenwirkt, steht unter [Konfiguration](/de/guide/configuration).

## Verarbeitung von Remote-Repositories

Um ein Remote-Repository herunterzuladen und zu packen, geben Sie seine URL in der Option `remote` an.

```typescript
import { runCli, type CliOptions } from 'repomix';

// GitHub-Repository herunterladen und verarbeiten
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> Aus Sicherheitsgründen werden Konfigurationsdateien in Remote-Repositories standardmäßig nicht geladen. Um der Konfiguration eines Remote-Repositorys zu vertrauen, fügen Sie `remoteTrustConfig: true` zu den Optionen hinzu oder setzen Sie die Umgebungsvariable `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Verwendung der Kernkomponenten

Für mehr Kontrolle können Sie die Low-Level-APIs von Repomix direkt verwenden:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Dateien suchen und sammeln
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Tokens zählen
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Analyseergebnisse zurückgeben
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Bündelung

Beim Bündeln von Repomix mit Tools wie Rolldown oder esbuild müssen einige Abhängigkeiten extern bleiben und WASM-Dateien müssen kopiert werden:

**Externe Abhängigkeiten (können nicht gebündelt werden):**
- `tinypool` - Startet Worker-Threads unter Verwendung von Dateipfaden

**Zu kopierende WASM-Dateien:**
- `web-tree-sitter.wasm` → Gleiches Verzeichnis wie das gebündelte JS (erforderlich für die Code-Komprimierungsfunktion)
- Tree-sitter-Sprachdateien → Verzeichnis, das durch die Umgebungsvariable `REPOMIX_WASM_DIR` angegeben wird

Ein funktionierendes Beispiel finden Sie unter [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Reales Beispiel

Die Repomix-Website ([repomix.com](https://repomix.com)) verwendet Repomix als Bibliothek zur Verarbeitung von Remote-Repositories. Sie können die Implementierung in [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts) sehen. 
