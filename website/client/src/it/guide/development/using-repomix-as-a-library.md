---
title: "Usare Repomix come Libreria"
description: "Usa Repomix come libreria Node.js per impacchettare directory locali o repository remoti, accedere alle API principali e integrare output della codebase pronti per l'IA nelle applicazioni."
---

# Usare Repomix come Libreria

Oltre a usare Repomix come strumento CLI, puoi integrare le sue funzionalità direttamente nelle tue applicazioni Node.js.

## Installazione

Installa Repomix come dipendenza nel tuo progetto:

```bash
npm install repomix
```

## Utilizzo Base

Passa a `runCli` un array con le directory da impacchettare, la directory di lavoro e le opzioni desiderate.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Elabora la directory corrente con opzioni personalizzate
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

L'esempio usa `?.` perché `runCli` non restituisce alcun valore con opzioni come `version: true`.

Il `result.packResult` contiene informazioni sui file elaborati, inclusi:
- `totalFiles`: Numero di file elaborati
- `totalCharacters`: Numero totale di caratteri
- `totalTokens`: Numero totale di token (utile per i limiti di contesto degli LLM)
- `fileCharCounts`: Conteggio caratteri per file
- `fileTokenCounts`: Conteggio token per file

Per le directory locali, `runCli` carica anche un file di configurazione, come la CLI: per impostazione predefinita quello nella directory di lavoro o, se manca, quello globale. Consulta [Configurazione](/it/guide/configuration) per sapere come il file si combina con le opzioni che passi.

## Elaborazione di Repository Remoti

Per scaricare e impacchettare un repository remoto, specifica il suo URL nell'opzione `remote`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Scarica ed elabora un repository GitHub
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
> Per motivi di sicurezza, i file di configurazione nei repository remoti non vengono caricati per impostazione predefinita. Per considerare attendibile la configurazione di un repository remoto, aggiungere `remoteTrustConfig: true` alle opzioni, oppure impostare la variabile d'ambiente `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Uso dei Componenti Core

Per un controllo più preciso, puoi usare direttamente le API di basso livello di Repomix:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Cerca e raccogli i file
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Conta i token
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Restituisci i risultati dell'analisi
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Bundling

Quando si effettua il bundling di repomix con strumenti come Rolldown o esbuild, alcune dipendenze devono rimanere esterne e i file WASM devono essere copiati:

**Dipendenze esterne (non possono essere bundled):**
- `tinypool` - Avvia thread worker utilizzando percorsi di file

**File WASM da copiare:**
- `web-tree-sitter.wasm` → Stessa directory del JS bundled (richiesto per la funzionalità di compressione del codice)
- File di linguaggio Tree-sitter → Directory specificata dalla variabile d'ambiente `REPOMIX_WASM_DIR`

Per un esempio funzionante, consulta [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Esempio Reale

Il sito web di Repomix ([repomix.com](https://repomix.com)) usa Repomix come libreria per elaborare repository remoti. Puoi consultare l'implementazione in [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts).
