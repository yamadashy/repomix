---
title: "Usare Repomix con GitHub Actions"
description: "Automatizza Repomix in GitHub Actions per impacchettare repository destinati ad analisi IA, workflow CI, artefatti, revisioni del codice e output compressi."
---

# Usare Repomix con GitHub Actions

Puoi automatizzare l'impacchettamento della tua codebase per l'analisi IA integrando Repomix nei tuoi workflow GitHub Actions. Questo è utile per l'integrazione continua (CI), la revisione del codice o la preparazione per strumenti LLM.

Per GitLab CI, altri sistemi di CI e script di shell, vedi [Script e CI](/it/guide/scripting-and-ci).

## Utilizzo Base

Aggiungi il seguente step al tuo file YAML del workflow per impacchettare il tuo repository:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.xml
```

## Usare Diversi Formati di Output

Puoi specificare diversi formati di output usando il parametro `style` (il formato predefinito è `xml`). La pagina [Formati di Output](/it/guide/output) spiega quale scegliere.

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.md
    style: markdown
```

```yaml
- name: Pack repository with Repomix (JSON format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.json
    style: json
```

## Impacchettare Più Cartelle con Compressione

Puoi specificare più cartelle, pattern di inclusione/esclusione e abilitare la compressione intelligente:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src tests
    include: "**/*.ts,**/*.md"
    ignore: "**/*.test.ts"
    output: repomix-output.txt
    compress: true
```

L'action comprime per impostazione predefinita, quindi [omette il corpo della maggior parte delle funzioni](/it/guide/code-compress). Per disattivare la compressione, imposta `compress: false` e verifica che `output.compress` e `output.patterns` nel tuo file di configurazione non la riattivino.

## Caricare il File Generato come Artifact

Per rendere il file impacchettato disponibile per gli step successivi o per il download, caricalo come artifact:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src
    output: repomix-output.xml
    compress: true

- name: Upload Repomix output
  uses: actions/upload-artifact@v7
  with:
    name: repomix-output
    path: repomix-output.xml
```

Repomix esclude i file in cui il [controllo di sicurezza](/it/guide/security) trova un segreto, ma verifica l'output prima di condividere l'artifact.

## Parametri di Input dell'Action

| Nome                | Descrizione                                   | Predefinito        |
|--------------------|-----------------------------------------------|-------------------|
| `directories`      | Lista delle cartelle da impacchettare (separate da spazio) | `.`           |
| `include`          | Pattern glob da includere (separati da virgola) | `""`           |
| `ignore`           | Pattern `.gitignore` da escludere (separati da virgola) | `""`           |
| `output`           | Percorso del file di output                   | `repomix-output.xml`     |
| `style`            | Stile di output (xml, markdown, json, plain)        | `xml`             |
| `compress`         | Abilita la compressione intelligente           | `true`            |
| `additional-args`  | Argomenti aggiuntivi per repomix CLI    | `""`           |
| `repomix-version`  | Versione del pacchetto npm da installare            | `latest`          |
| `node-version`     | Versione di Node.js da utilizzare                   | `26`              |

## Output dell'Action

| Nome           | Descrizione                        |
|---------------|------------------------------------|
| `output_file` | Percorso del file generato            |

## Esempio di Workflow Completo

Ecco un esempio completo di workflow GitHub Actions usando Repomix:

```yaml
name: Pack repository with Repomix

on:
  workflow_dispatch:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  pack-repo:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Pack repository with Repomix
        uses: yamadashy/repomix/.github/actions/repomix@main
        with:
          output: repomix-output.xml

      - name: Upload Repomix output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output.xml
          path: repomix-output.xml
          retention-days: 30
```

Consulta [l'esempio completo del workflow](https://github.com/yamadashy/repomix/blob/main/.github/workflows/pack-repository.yml).
