---
title: "Script e CI"
description: "Esegui Repomix da script di shell, hook di Git e job di CI: stdout e stderr, codice di uscita, output JSON con jq, versione fissa, GitLab CI e limiti di token."
---

# Script e CI

Questo comando viene eseguito senza chiedere nulla, mostra solo gli errori e usa sempre la stessa versione di Repomix:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Termina con codice 0 quando il file è stato scritto e con 1 quando qualcosa va storto, così uno script o un job di CI può fermarsi lì. Su GitHub, usa invece la [pagina su GitHub Actions](/it/guide/github-actions).

Per brevità, gli altri esempi di questa pagina riportano solo `repomix`. In uno script, usa la forma completa con `npx` oppure [installa una versione fissa](#fissare-la-versione).

## Cosa finisce su stdout e stderr

| Comando | stdout | stderr | File di output |
|---------|--------|--------|----------------|
| `repomix` | Avanzamento e riepilogo | Errori | Scritto |
| `repomix --quiet` | Niente | Errori | Scritto |
| `repomix --stdout` o `repomix -o -` | L'output impacchettato | Errori | Non scritto |

Con `--stdout` puoi passare l'output direttamente a un altro comando, perché non ci sono righe di log in mezzo:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Se l'impacchettamento fallisce, su stdout non viene scritto alcun output impacchettato e il messaggio va su stderr. Di norma una shell restituisce solo il codice dell'ultimo comando di una pipe, quindi l'errore può sfuggire facilmente. In Bash, attiva `pipefail`:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Quando reindirizzi con `>`, scrivi fuori dal repository o usa un nome che inizia con `repomix-output.`, che Repomix ignora per impostazione predefinita. La shell crea il file prima che Repomix parta, quindi con un altro nome può finire nell'output come file vuoto.

Per scegliere i file dal tuo script, passa i loro percorsi con [`--stdin`](/it/guide/usage#input-lista-file-stdin). Si può combinare con `--stdout`:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

All'elenco si aggiungono i file che corrispondono a `include` nel tuo file di configurazione.

## Codice di uscita

| Risultato | Codice | Output |
|-----------|--------|--------|
| Impacchettato | 0 | Scritto |
| Errore, ad esempio per una directory mancante, un'opzione sconosciuta o un file di configurazione non valido | 1 | Non scritto |
| Oltre `--token-budget` | 1 | Scritto nel file. Con `--stdout` può mancare la parte finale |
| Nessun file corrispondente | 0 | Scritto, senza alcun file |

Il comando restituisce 1 sia quando l'impacchettamento fallisce sia quando viene superato il limite. Il messaggio su stderr permette di distinguere i due casi. Se ti serve l'output anche quando supera il limite, scrivilo in un file con `-o`.

Con `--stdin`, i percorsi che non esistono vengono saltati senza errori. Un elenco vuoto è un errore.

## Leggere l'output JSON con jq

Un output senza file è considerato un successo. Per interrompere lo script quando non è stato impacchettato nulla, controlla l'output JSON con [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` termina con codice 1 quando il risultato è `false`. Il controllo legge un solo file, quindi non impostare `output.splitOutput` nel file di configurazione.

Per passare i file uno alla volta a un altro programma, trasformali in un oggetto JSON per riga:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

In [Formati di output](/it/guide/output#formato-json) trovi i campi JSON e altri comandi `jq`.

## Fissare la versione

Una nuova versione può cambiare l'output, quindi indica quella che hai provato:

- **npx**: `npx --yes repomix@1.20.0`
- **Progetto Node.js**: `npm install --save-dev --save-exact repomix@1.20.0`, poi `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, come mostrato in [Installazione](/it/guide/installation#installazione-con-docker) ma senza `-it`, che richiede un terminale

## Evitare i prompt interattivi

In un terminale, `npx` [chiede conferma prima di scaricare un pacchetto](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` salta la domanda.

Quando impacchetta una directory, Repomix non chiede nulla, con queste eccezioni:

- `--init` fa sempre domande. Eseguilo una volta sul tuo computer e fai il commit del file di configurazione.
- `--skill-generate` chiede dove salvare la skill. [Imposta `--skill-output`](/it/guide/agent-skills-generation#utilizzo-non-interattivo). Se la directory esiste già, il comando fallisce a meno che tu non aggiunga `--force`, che prima la elimina.
- `--remote-trust-config` può chiederti di confermare la configurazione. Vedi [quando il prompt viene saltato](/it/guide/security#quando-il-prompt-viene-saltato).
- Se ci sono ancora file di Repopack, il vecchio nome di Repomix, ti viene chiesto se migrarli. Fallo una volta in un terminale.

## GitLab CI

Questo job impacchetta il repository e conserva il risultato come artifact che scade dopo una settimana. Aggiungilo a `.gitlab-ci.yml`:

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

Il comando non usa `--quiet`, così il riepilogo resta nel log del job. Indica formato e file perché vale anche il file di configurazione presente nel repository, che potrebbe impostarne altri.

Repomix esclude i file in cui il [controllo di sicurezza](/it/guide/security) trova un segreto, ma verifica l'output prima di condividere l'artifact.

Per impostazione predefinita, GitLab conserva gli artifact dell'ultima pipeline di ogni branch anche dopo la scadenza. La pagina [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) della documentazione di GitLab spiega questo comportamento e le altre impostazioni.

## Fallire quando l'output è troppo grande

Con `--token-budget` il comando fallisce quando l'output contiene più token di quanti ne consenti. Per controllare la dimensione senza conservare un file, scarta stdout:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Funziona in qualsiasi job di CI che usa una shell Unix. Come ultima riga di un hook `pre-push` di Git, blocca il push. Per questo controllo, non impostare `output.splitOutput` nel file di configurazione, perché `--stdout` non si può combinare con l'output suddiviso.

Per controllare la dimensione nel job GitLab qui sopra, aggiungi lì l'opzione. Per impostazione predefinita GitLab carica gli artifact solo dei job riusciti, quindi imposta anche `when: always` se vuoi esaminare l'output troppo grande:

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

I token vengono contati con `o200k_base`, a meno che tu non [scelga un'altra codifica](/it/guide/command-line-options#opzioni-di-conteggio-token). Per ridurre l'output, consulta le [FAQ](/it/guide/faq#ridurre-i-token).

## Risorse Correlate

- [Opzioni da linea di comando](/it/guide/command-line-options) - Tutte le opzioni in un unico posto
- [Configurazione](/it/guide/configuration) - Conserva le opzioni in un file condiviso tra il tuo computer e la CI
- [GitHub Actions](/it/guide/github-actions) - L'action di Repomix per GitHub
