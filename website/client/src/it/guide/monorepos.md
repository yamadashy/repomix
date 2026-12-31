---
title: "Monorepo e repository grandi"
description: "Impacchetta un solo package di un monorepo con Repomix, aggiungi le dipendenze interne, prepara i file di configurazione e di esclusione, riduci i token e usalo nella CI."
---

# Monorepo e repository grandi

Esegui Repomix dalla radice del monorepo e scegli i package con `--include`:

```bash
repomix --include "packages/client/**"
```

Gli esempi di questa pagina usano i nomi delle cartelle di [tRPC](https://github.com/trpc/trpc), un workspace pnpm. Sostituiscili con i tuoi.

## Impacchettare un solo package

Aggiungi `--include-full-directory-structure` per mostrare all'IA dove si trova il package nel repository:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Vengono impacchettati solo i file in `packages/client`, ma l'albero delle directory elenca l'intero repository. In un repository grande già l'albero consuma molti token, quindi ometti l'opzione se la domanda riguarda solo il package.

Anche `repomix packages/client` impacchetta un solo package, ma tratta quella cartella come radice. I percorsi dei file sono relativi a essa (`src/index.ts`) e l'albero non può mostrare il resto del repository.

Per un repository su GitHub che non hai clonato, aggiungi `--remote owner/repo` al comando con `--include`. Vedi [Elaborazione Repository Remoti](/it/guide/remote-repository-processing).

## Aggiungere i package interni da cui dipende

Repomix non segue le dipendenze tra package, quindi indica ogni cartella:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Per trovarle, cerca i nomi dei tuoi package nel `package.json` del package che ti interessa. In un workspace pnpm, questo comando mostra la cartella del package e quella di ogni package del workspace da cui dipende, direttamente o indirettamente ([filtri di pnpm](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Ridurre il contenuto delle dipendenze

Spesso all'IA serve il codice completo di un solo package e soltanto la struttura degli altri. Salva la selezione in un file di configurazione nella radice, per esempio `repomix.tanstack.json`:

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

Per elencare un package nell'albero senza il suo contenuto, usa `"directoryStructureOnly": true` al posto di `"compress": true`. Vedi [Livelli di Inclusione per File](/it/guide/configuration#livelli-di-inclusione-per-file).

## Scegliere dove tenere la configurazione

Repomix cerca `repomix.config.*` solo nella cartella in cui lo esegui, poi cerca la tua configurazione globale. Non cerca nelle cartelle superiori né in quella che passi come argomento, e non unisce la configurazione della radice con quella di un package.

| Organizzazione | Come eseguirlo |
|----------------|----------------|
| Nella radice, un file di configurazione per ogni package, come sopra | Dalla radice: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` in ogni package | Dal package: `cd packages/client && repomix` |

Tieni la configurazione nella radice se ti servono più package o l'albero completo delle directory.

`--config` sceglie solo il file di configurazione. Non cambia la cartella da impacchettare:

- `include`, `ignore.customPatterns` e `output.patterns` sono relativi alla cartella impacchettata. Una configurazione con `"include": ["src/**"]` funziona dentro `packages/client`, ma nella radice cerca una cartella `src` che si trovi lì.
- `output.filePath` è relativo alla cartella in cui esegui Repomix.

`--include` si aggiunge ai pattern `include` della configurazione e non li sostituisce. Se vuoi scegliere i package da riga di comando, non mettere `include` nel `repomix.config.json` della radice.

### Quali file di esclusione si applicano

| File di esclusione | Dalla radice con `--include` | Dentro il package, o con `repomix packages/client` |
|--------------------|------------------------------|-----------------------------------------------------|
| `.gitignore` nella radice | Si applica | Si applica |
| `.repomixignore` o `.ignore` nella radice | Si applica | **Non si applica** |
| Uno qualsiasi di questi nel package | Si applica a quel package | Si applica |

Se esegui Repomix dentro i package, metti le regole che servono a ciascuno nel suo `.repomixignore`.

## Trovare e ridurre ciò che consuma i token

Misura prima i token del package, poi lascia fuori ciò che non serve per rispondere alla domanda:

```bash
# Cartelle e file con almeno 3.000 token
repomix --include "packages/client/**" --token-count-tree 3000

# Lascia fuori i test e termina con un errore se il risultato supera ancora i 60.000 token
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Se è ancora troppo grande, comprimi le dipendenze come mostrato sopra prima di comprimere il package su cui verte la domanda. [Il file generato è troppo grande](/it/guide/faq#il-file-generato-e-troppo-grande-cosa-fare) spiega gli altri passaggi e quando sono utili `--compress` e `--split-output`.

## Impacchettare solo le modifiche di un package

Dalla radice, questo comando impacchetta il contenuto completo dei file di un package che differiscono da `main`:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Se non ci sono file modificati da impacchettare, Repomix termina con un errore. Per i nuovi file e le configurazioni con `include`, vedi [Impacchettare Solo le Tue Modifiche](/it/guide/usage#impacchettare-solo-le-tue-modifiche).

`--include-diffs` e `--include-logs` riguardano l'intero repository, anche quando impacchetti un solo package.

## Impacchettare un solo package nella CI

Questo workflow GitHub Actions viene eseguito quando una pull request modifica il package e fallisce se l'output supera il limite di token:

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

Usa `npx` perché l'[action di Repomix](/it/guide/github-actions) esegue prima `npm install` nella radice. Questo passaggio fallisce se il `package.json` della radice ha dipendenze `workspace:` o `catalog:`, come accade in molti workspace pnpm. Negli altri repository puoi usare l'action con lo stesso valore di `include`. L'action comprime il codice per impostazione predefinita, quindi imposta `compress: false` se lo vuoi completo.

## Risorse correlate

- [Configurazione](/it/guide/configuration) - Tutte le opzioni di configurazione e le regole di esclusione
- [Opzioni da Linea di Comando](/it/guide/command-line-options) - Riferimento completo della CLI
- [Compressione Codice](/it/guide/code-compress) - Cosa mantiene e cosa omette `--compress`
