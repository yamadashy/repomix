---
title: "Converti un repository GitHub in un unico file di testo"
description: "Trasforma un repository GitHub in un file da allegare a ChatGPT, Claude o Gemini. Incolla l'URL su repomix.com o esegui un comando per i repository privati."
---

# Converti un repository GitHub in un unico file di testo

Repomix riunisce il codice e gli altri file di testo di un repository GitHub in un unico file che puoi allegare a ChatGPT, Claude, Gemini o a un altro strumento IA. Il file inizia con un breve riepilogo e l'albero delle directory, seguiti dal contenuto di ogni file sotto il relativo percorso.

Puoi ottenerlo in due modi:

- **Nel browser**: apri [repomix.com](https://repomix.com/it/), incolla l'URL del repository, fai clic su **Pack** e poi su **Download**. Funziona con i repository pubblici.
- **Sul tuo computer**: esegui questo comando. Richiede Node.js e funziona anche con i repository privati a cui hai accesso. Se hai accesso solo tramite SSH, usa l'[indirizzo SSH](#repository-privati).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  Il risultato è `repomix-output.xml` nella directory corrente.

## Su repomix.com, senza installazione

Con i tre pulsanti accanto al campo di inserimento scegli che cosa impacchettare:

| Input | Cosa fornire | Limite |
|---|---|---|
| URL del repository | `https://github.com/owner/repo`, o semplicemente `owner/repo` | Solo repository pubblici |
| Cartella | Una cartella sul tuo computer | 10 MB dopo la compressione |
| File ZIP | Un file `.zip` | 10 MB |

- **Branch o tag**: incolla l'indirizzo della pagina del branch, ad esempio `https://github.com/owner/repo/tree/develop`. Per un commit, o per un branch o tag con `/` nel nome, usa la [riga di comando](#selezione-branch-e-commit).
- **Parte di un repository**: inserisci un pattern come `src/**` in **Include Patterns**. Una cartella indicata nell'URL viene ignorata e viene impacchettato l'intero repository.
- **Dopo aver impacchettato un URL**: apri la scheda **File Selection**, deseleziona i file che non ti servono e fai clic su **Re-pack Selected**.
- **Dimensione della cartella**: il browser comprime la cartella prima di inviarla e il limite si applica alla dimensione compressa. Conta tutto il contenuto della cartella, incluso `node_modules`. Se è troppo grande, scegli una cartella più piccola o usa la riga di comando.
- **Contenuto di cartelle e file ZIP**: al massimo 10.000 file e cartelle e 100 MB prima della compressione.
- **Repository grandi**: l'impacchettamento può andare in timeout. Restringilo con **Include Patterns**. Se va ancora in timeout, usa la riga di comando.

Le cartelle e i file ZIP vengono caricati sul server di Repomix ed eliminati dopo l'elaborazione. Se il codice non deve lasciare il tuo computer, usa la riga di comando. Consulta la [Privacy Policy](/it/guide/privacy).

repomix.com esegue il [controllo dei segreti](/it/guide/security) per le cartelle e i file ZIP, ma non per gli URL dei repository, perché quei repository sono già pubblici.

### Link che apre direttamente un repository

Aggiungi `?repo=` all'indirizzo. La pagina inizia a impacchettare appena viene aperta:

```text
https://repomix.com/it/?repo=owner/repo
```

Puoi aggiungere opzioni con `&`:

```text
https://repomix.com/it/?repo=owner/repo&format=markdown&include=src/**
```

| Parametro | Valore |
|---|---|
| `repo` | `owner/repo` o un URL completo |
| `format` | `xml` (predefinito), `markdown` o `plain` |
| `include` | File da includere, separati da virgole |
| `ignore` | File da escludere, separati da virgole |
| `compress` | `true` per mantenere principalmente la struttura del codice, vedi [Compressione Codice](/it/guide/code-compress) |
| `removeComments` | `true` per rimuovere i commenti |

Per le altre opzioni, impostale nella pagina e copia l'indirizzo dal browser. L'indirizzo cambia man mano che modifichi le impostazioni. I file che deselezioni in **File Selection** non vengono salvati nell'indirizzo.

## Con un solo comando

```bash
# Usando il formato abbreviato GitHub
npx repomix@latest --remote owner/repo

# Usando l'URL completo
npx repomix@latest --remote https://github.com/owner/repo
```

Se hai [installato Repomix](/it/guide/installation), scrivi `repomix` al posto di `npx repomix@latest`, come negli esempi seguenti.

Puoi anche passare la forma abbreviata `owner/repo` direttamente, senza `--remote`:

```bash
repomix yamadashy/repomix
```

Poiché `owner/repo` assomiglia anche a un percorso locale relativo, Repomix lo tratta come un repository remoto solo quando non esiste alcun file o directory locale con quel nome e il repository è raggiungibile su GitHub. Un percorso locale esistente ha sempre la precedenza; per forzare la gestione locale di un percorso in forma `owner/repo`, anteponi `./` (ad esempio, `repomix ./owner/repo`). Se l'argomento corrisponde al pattern ma il repository non è raggiungibile (ad esempio un repository privato o un errore di battitura), Repomix lo gestisce come un percorso locale.

## Cosa fare con il file

Allega il file a una nuova chat e di' che cosa vuoi sapere. [Dai la tua codebase a ChatGPT, Claude o Gemini](/it/guide/#give-your-codebase-to-an-ai) mostra cosa scrivere nel primo messaggio, e [Esempi di Prompt](/it/guide/prompt-examples) contiene prompt da copiare.

## Se il file è troppo grande

Impacchetta solo le cartelle che riguardano la tua domanda, come mostrato nella sezione successiva. Per gli altri modi di ridurre il file, consulta [Il file generato è troppo grande](/it/guide/faq#il-file-generato-e-troppo-grande-cosa-fare).

## Impacchettare solo una parte di un repository

Usa `--include`, mettendo il pattern tra virgolette:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Una cartella indicata nell'URL, come `/tree/main/src`, non restringe il risultato. Repomix ne ricava il branch e impacchetta l'intero repository.

## Selezione Branch e Commit

```bash
# Branch specifico
repomix --remote user/repo --remote-branch main
# Tag
repomix --remote user/repo --remote-branch v1.0.0
# Hash del commit
repomix --remote user/repo --remote-branch 935b695
```

Repomix usa un archivio GitHub se disponibile. Altrimenti clona il repository (di solito con profondità 1) e rimuove `.git`. In entrambi i casi, il file contiene una sola versione del repository, senza la cronologia Git. L'ordinamento per frequenza delle modifiche, `--include-diffs` e `--include-logs` non hanno effetto con `--remote`, nemmeno con `--remote-trust-config`. Per usarli, clona il repository ed esegui `repomix` al suo interno. Per impostazione predefinita, i file modificati più spesso negli ultimi 100 commit compaiono allora in fondo. Per includere diff e log, aggiungi `--include-diffs` e `--include-logs`. Fallo solo con repository di cui ti fidi: all'interno di un clone, Repomix carica il file `repomix.config.*` di quel repository, che può eseguire codice sul tuo computer.

## Repository privati

La riga di comando può impacchettare un repository privato se Git sul tuo computer può già accedervi, tramite SSH o credenziali salvate:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` funziona anche se Git può già clonare il repository tramite HTTPS. Altrimenti, usa l'indirizzo SSH come sopra. Repomix non chiede alcuna password. Se hai già una copia del repository, esegui invece `repomix` all'interno di quella cartella.

## Repository al di fuori di GitHub

`--remote` funziona anche con GitLab, Bitbucket e Codeberg, e con GitLab self-hosted. Usa l'URL completo, perché `owner/repo` indica sempre GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Branch, tag o commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

Per GitLab e Bitbucket puoi anche incollare l'indirizzo dell'elenco dei file di un branch o di un tag:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix clona questi repository, quindi Git deve essere installato.

Anche repomix.com accetta l'URL `https://` di un repository pubblico su questi host.

## Controllo dell'Output

```bash
# Posizione di output personalizzata
repomix --remote user/repo -o custom-output.xml
# Con formato Markdown
repomix --remote user/repo --style markdown
# Rimuovere i commenti
repomix --remote user/repo --remove-comments
```

## Utilizzo con Docker

```bash
# Elabora e salva nella directory corrente
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
# Output verso una directory specifica
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Prerequisiti

- Node.js, vedi [Installazione](/it/guide/installation#requisiti-di-sistema)
- Connessione Internet
- Git, per i repository privati, per host diversi da GitHub, per `owner/repo` senza `--remote` e quando il download diretto da GitHub non riesce

## Sicurezza

Per motivi di sicurezza, i file di configurazione (`repomix.config.*`) presenti nei repository remoti non vengono caricati per impostazione predefinita. Questo impedisce ai repository non attendibili di eseguire codice tramite file di configurazione come `repomix.config.ts`.

La configurazione globale e le opzioni CLI continuano a essere applicate normalmente.

Per considerare attendibile la configurazione di un repository remoto:

```bash
# Usando il flag CLI
repomix --remote user/repo --remote-trust-config

# Usando la variabile d'ambiente
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` concede alla configurazione del repository remoto lo stesso livello di fiducia della tua macchina. Una configurazione considerata attendibile può **eseguire comandi arbitrari** (tramite `input.processors`) e **leggere file locali al di fuori del repository** (ad esempio tramite `output.instructionFilePath` o pattern di inclusione che usano `../`). Usala solo per repository di cui ti fidi pienamente e che hai revisionato, con la stessa cautela che adotteresti prima di eseguire un `npm install` o un `Makefile` proveniente da una fonte sconosciuta.
:::

### Prompt di conferma

Quando ti fidi della configurazione di un repository in un terminale interattivo, repomix mostra la configurazione che sta per essere eseguita e ti chiede di confermare prima di caricarla:

- **Sì, solo questa volta**: fidati solo di questa esecuzione.
- **Sì, e non chiedere più per questo repository**: viene ricordato finché i tuoi file temporanei non vengono cancellati, e solo finché quel file di configurazione resta invariato (un file di configurazione modificato richiede nuovamente conferma). Nota che questo controllo riguarda solo il file di configurazione stesso: una configurazione `.ts` / `.js` può importare altri file, che non fanno parte di questo controllo.
- **No**: interrompi senza eseguire la configurazione.

Il prompt viene saltato quando passi `--force`, in shell non interattive come la CI (la configurazione viene considerata attendibile come prima, mantenendo funzionanti le automazioni esistenti), oppure una volta che hai scelto di fidarti sempre di quel repository.

Per il modello di fiducia completo — cosa può fare una configurazione attendibile, come la configurazione mostrata è protetta dalla manomissione e dove viene memorizzata la decisione "non chiedere più" — vedi [Sicurezza](/it/guide/security#remote-repository-config-trust).

Quando si usa `--config` con `--remote`, è richiesto un percorso assoluto:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Problemi Comuni

### Problemi di Accesso

- Controlla che il nome del proprietario e del repository siano scritti correttamente
- Su repomix.com, verifica che il repository sia pubblico
- Per un repository privato, verifica che `git ls-remote <URL del repository>` funzioni sul tuo computer

## Risorse correlate

- [Iniziare con Repomix](/it/guide/) - Impacchetta un progetto locale e passalo a uno strumento IA
- [Esempi di Prompt](/it/guide/prompt-examples) - Prompt da usare con il file
- [Opzioni da Linea di Comando](/it/guide/command-line-options) - Riferimento completo della CLI incluse le opzioni `--remote`
- [Configurazione](/it/guide/configuration) - Configurare le opzioni predefinite per l'elaborazione remota
- [Compressione Codice](/it/guide/code-compress) - Ridurre la dimensione dell'output per grandi repository
- [Sicurezza](/it/guide/security) - Come Repomix gestisce il rilevamento di dati sensibili
