---
title: FAQ e risoluzione dei problemi
description: Risposte alle domande comuni su Repomix, repository privati, repository remoti su GitHub, supporto C# e Python, agent compatibili MCP, formati di output, riduzione dei token, sicurezza e workflow IA.
---

# FAQ e risoluzione dei problemi

Questa pagina aiuta a scegliere il workflow Repomix corretto, ridurre output troppo grandi e preparare contesto di codice per assistenti IA.

## Domande frequenti

### A cosa serve Repomix?

Repomix impacchetta un repository in un singolo file adatto all'IA. Puoi così dare a un assistente IA una visione d'insieme del codice senza copiare manualmente i file. È utile per le revisioni del codice e dell'architettura, la ricerca di bug, la pianificazione del refactoring, l'inserimento di nuovi membri nel team, la documentazione e l'analisi della sicurezza.

### Mi serve ancora Repomix se uso Claude Code, Grok Build (in precedenza Cursor) o un connettore GitHub?

Spesso no. Gli agenti di programmazione come Claude Code e Grok Build (in precedenza Cursor) cercano e leggono i file del tuo progetto mentre lavorano, quindi non devi impacchettarlo prima per le modifiche e il debug di tutti i giorni. Se il tuo codice è su GitHub e la tua chat IA può collegarsi, può bastare anche il connettore.

Repomix è utile quando:

- **L'IA non può raggiungere il codice.** Per esempio, usi una chat senza connettore o un modello locale, oppure il codice non è su GitHub.
- **Vuoi scegliere esattamente cosa legge il modello**, o dare lo stesso input a più modelli o persone.
- **La domanda riguarda l'intera codebase**, per esempio la sua architettura, e il file impacchettato rientra nella finestra di contesto.

Il file impacchettato è un'istantanea, quindi impacchetta di nuovo quando il codice cambia.

Puoi anche usarli insieme: con il [server MCP](/it/guide/mcp-server) o i [plugin Claude Code](/it/guide/claude-code-plugins) un agente può eseguire Repomix da solo, per esempio per leggere un repository GitHub che non hai clonato.

### In cosa Repomix è diverso da gitingest?

Entrambi trasformano un repository o una cartella locale in testo per un LLM. Cambiano il modo in cui li esegui e le altre cose che possono fare. Per dare un'occhiata veloce a un repository GitHub pubblico vanno bene entrambi.

[Gitingest](https://github.com/coderamp-labs/gitingest) è la scelta migliore quando vuoi:

- aprire un repository sostituendo `hub` con `ingest` nel suo URL GitHub
- impacchettare una sola cartella indicando il suo URL GitHub (Repomix ignora la cartella nell'URL e richiede `--include`)
- leggere un repository privato nel browser con un token GitHub (repomix.com accetta solo URL di repository pubblici)
- richiamarlo da Python o da un notebook Jupyter

Repomix è la scelta migliore quando vuoi:

- ridurre il codice alla sua struttura con [`--compress`](/it/guide/code-compress), o dividere l'output in più file
- far controllare i file alla ricerca di [segreti](/it/guide/security) quando esegui il comando
- scegliere tra XML, Markdown, JSON e testo semplice
- far impacchettare il codice e cercare al suo interno a un agente IA tramite un [server MCP](/it/guide/mcp-server)

### Repomix funziona con repository privati?

Sì. Esegui Repomix localmente in un checkout a cui la tua macchina ha già accesso:

```bash
repomix
```

Repomix usa il file system locale e la configurazione Git del tuo computer. Controlla il file generato prima di condividerlo con un servizio IA esterno.

### Può elaborare repository GitHub pubblici senza clonarli?

Sì. Usa `--remote` con la forma abbreviata `owner/repo` o un URL completo:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Un URL GitHub può indicare un branch, un tag o un commit. Se include il percorso di una sottocartella, la CLI mostra un avviso, ignora il percorso e impacchetta tutto il repository. Usa `--include "path/**"` per selezionare una cartella.

### Quale formato di output scegliere?

Se hai dubbi, inizia con XML, il formato predefinito.

```bash
repomix
```

XML è adatto a Claude e agli altri modelli che interpretano bene il contesto strutturato con tag. Usa Markdown se una persona deve leggere o modificare il file, JSON se deve elaborarlo un altro programma e testo semplice se ti serve il formato più semplice.

### Come cambio il formato di output?

Usa l'opzione `--style`:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Vedi [Formati di Output](/it/guide/output) per un confronto dettagliato.

### Posso aggiungere istruzioni personalizzate per l'assistente IA?

Sì. Usa `output.instructionFilePath` in `repomix.config.json` o fornisci un testo di intestazione, così l'output include indicazioni specifiche del progetto. È utile per standard di codice, note sull'architettura, obiettivi di review e requisiti per le risposte.

Vedi [Istruzioni Personalizzate](/it/guide/custom-instructions) per gli esempi.

## Ridurre i token

### Il file generato è troppo grande. Cosa fare?

Impacchetta solo le cartelle che riguardano la tua domanda, poi riduci ciò che resta. Se il tuo strumento IA segnala troppi token o il file non rientra nella finestra di contesto, segui questi passaggi in ordine e fermati appena rientra.

1. **Misura.** `repomix --token-count-tree 1000` mostra le cartelle e i file con almeno 1.000 token. Il totale è sotto **Pack Summary**. Per impostazione predefinita Repomix conta i token con una codifica OpenAI (`o200k_base`). Per Claude, Gemini e altri modelli il numero è una stima, quindi lascia un po' di margine.
2. **Restringi.** Tieni ciò che serve alla domanda e lascia fuori test, file generati e dati: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Comprimi.** `--compress` mantiene la struttura del codice e omette il corpo della maggior parte delle funzioni. Può ridurre i token del tuo codice fino al 70%, ma la maggior parte dei repository elaborati per intero risparmia meno. I file in linguaggi non supportati non vengono compressi. Non usarlo quando il modello deve leggere la logica, per esempio per trovare un bug o riscrivere una funzione. Puoi anche [comprimere solo alcune cartelle](/it/guide/configuration#livelli-di-inclusione-per-file).
4. **Rimuovi i commenti.** Aggiungi `--remove-comments` se i commenti non dicono al modello nulla che gli serva.
5. **Dividi.** `--split-output 1mb` aiuta quando lo strumento rifiuta il file per la sua dimensione in MB. Inviare tutte le parti insieme non fa risparmiare token.
6. **Imposta un limite.** Con `--token-budget 100000` Repomix scrive l'output e poi termina con un errore se il totale supera i 100.000 token. Usalo negli script e nella CI per accorgerti quando l'output cresce troppo.

### Cosa fa `--compress`?

`--compress` usa Tree-sitter per conservare elementi strutturali come import, export, classi, funzioni, interfacce e firme dei metodi, rimuovendo i dettagli implementativi. È utile quando il modello deve capire l'architettura.

### Dovrei rimuovere i commenti?

Usa `--remove-comments` quando i commenti disturbano o consumano troppi token. Conserva i commenti che contengono conoscenze di dominio, contratti API, avvisi o motivazioni importanti dell'implementazione.

Vedi [Rimozione Commenti](/it/guide/comment-removal) per il comportamento supportato.

## Sicurezza e privacy

### La CLI carica il mio codice?

La CLI Repomix gira localmente e scrive un file di output sulla tua macchina. Sito web ed estensione browser hanno workflow diversi; consulta la [Privacy Policy](/it/guide/privacy).

### Come evita Repomix di includere segreti?

Repomix usa Secretlint per rilevare valori sensibili prima di impacchettare i file. È una protezione aggiuntiva. Controlla sempre l'output prima di inviare codice privato a un fornitore di IA.

### Dovrei inviare un'intera codebase privata a un assistente IA?

Invia solo il codice che la tua organizzazione ti permette di condividere con quel fornitore di IA. Per i progetti sensibili usa un pattern include più ristretto, rimuovi i file non necessari e controlla l'output generato. Se possibile, usa controlli aziendali o modelli locali approvati dal tuo team.

## Risoluzione dei problemi

### Perché mancano file nell'output?

Repomix rispetta `.gitignore`, regole ignore predefinite e pattern personalizzati. Controlla `repomix.config.json`, `--ignore` e le regole git. I file di lock più comuni sono ignorati per impostazione predefinita. Repomix omette anche il contenuto dei file binari, dei file oltre 50 MB (il limite predefinito, impostabile con `input.maxFileSize`) e dei file in cui il controllo di sicurezza trova un segreto.

Con le impostazioni predefinite di Git, `git ls-files | repomix --stdin` salta senza avvisare i file con caratteri non ASCII nel nome, come `città.ts`. Usa invece `git -c core.quotePath=false ls-files | repomix --stdin`.

### Perché Repomix ha incluso file che non volevo?

Aggiungi un pattern ignore:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Per applicarlo a ogni esecuzione, salva i pattern ignore in `repomix.config.json`.

### Repomix si interrompe con `toSorted is not a function` o `No such built-in module`

La tua versione di Node.js è troppo vecchia. Controllala con `node --version`, poi installa una versione che soddisfi i [requisiti di sistema](/it/guide/installation#requisiti-di-sistema). Fai riferimento a quella pagina anche se un avviso nel terminale parla di Node.js 20.

### Perché `npx repomix` esegue una versione vecchia o si interrompe con `Cannot find module`?

- **Versione vecchia**: `npx repomix` usa la copia installata nel progetto o a livello globale, se c'è. Esegui `npx repomix@latest` oppure aggiorna quella copia.
- **`Cannot find module` con `_npx` nel percorso**: probabilmente la copia salvata da npx è incompleta. Esegui `npm config get cache`, elimina la cartella `_npx` all'interno della cartella indicata e riprova. `npm cache clean --force` non rimuove `_npx`.

### `--remote` si interrompe con `Failed to clone repository`

Guarda le righe sotto l'errore:

- **`not found` o `could not read Username`**: l'URL è sbagliato, oppure Git sul tuo computer non riesce ad accedere al repository. Verifica che `git ls-remote <URL del repository>` funzioni senza chiedere nome utente o password. Vedi [Repository privati](/it/guide/remote-repository-processing#repository-privati).
- **Niente dopo `Cloning into '...'`**: probabilmente Repomix ha fermato Git allo scadere del limite di 30 secondi. Succede quando il repository è grande, la connessione è lenta, il server non risponde o SSH è in attesa di una risposta, per esempio se fidarsi di un nuovo host. Clona tu stesso il repository, poi esegui Repomix al suo interno:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Per impacchettare un branch o un tag specifico, aggiungi `--branch <nome>` a `git clone`.

  Fallo solo con repository di cui ti fidi, perché Repomix [carica il file di configurazione](/it/guide/remote-repository-processing#sicurezza) della cartella in cui viene eseguito.

### `Output size exceeds JavaScript string limit`

L'output è troppo grande per essere generato in un unico file. L'errore elenca i file più grandi. Escludi con `--ignore` quelli che non ti servono. Se ti serve tutto, prova `--split-output 50mb`, che scrive più file. Se l'errore rimane, impacchetta una cartella alla volta. Per una chat IA dovrai [ridurre molto di più l'output](#il-file-generato-e-troppo-grande-cosa-fare).

### Repomix è molto lento, sembra bloccato o termina con `Killed`

Per prima cosa esegui `npx repomix@latest`, perché alcune versioni precedenti potevano bloccarsi su certi file. Se non basta:

- **File troppo numerosi o troppo grandi**: di solito la causa sono i dati e i file generati. Escludili con `--ignore` oppure impacchetta una sola cartella, per esempio con `repomix src`.
- **Lento con `--compress`**: i file grandi richiedono molto più tempo per essere compressi. Escludili oppure esegui Repomix senza `--compress`.
- **`Killed` o codice di uscita 137**: il processo è stato terminato dall'esterno, di solito perché usava troppa memoria. È frequente in Docker e nella CI. Impacchetta meno file o aumenta il limite di memoria.

Il file mostrato nella riga di avanzamento non è sempre quello che causa il problema. Se trovi il file responsabile, escludilo e [segnala il problema](https://github.com/yamadashy/repomix/issues).

### Come rendere l'output riproducibile in team?

Crea il file `repomix.config.json` con le impostazioni di output, i pattern di inclusione ed esclusione e le istruzioni personalizzate del team, poi esegui il commit del file.

```bash
repomix --init
```

Esegui quindi `repomix` dalla stessa directory radice del progetto sia in locale sia nella CI.

### Come posso usare Repomix nella CI?

Usa l'integrazione con GitHub Actions per generare l'output impacchettato all'interno di un workflow. È utile per review automatiche, creazione di artefatti o analisi IA in pipeline controllate. L'action ufficiale comprime il codice per impostazione predefinita, quindi omette il corpo della maggior parte delle funzioni. Per disattivare la compressione, imposta `compress: false` e verifica che `output.compress` e `output.patterns` nel tuo file di configurazione non la riattivino.

Vedi [Usare Repomix con GitHub Actions](/it/guide/github-actions).

## Domande frequenti aggiuntive

### Repomix funziona con C#, Python, Java, Go, Rust o altri linguaggi?

Sì. Repomix legge i file del progetto e li formatta per gli strumenti IA, quindi può impacchettare repository scritti in qualsiasi linguaggio. La CLI richiede Node.js 22.18.0 o superiore. Alcune funzionalità avanzate, come la compressione del codice basata su Tree-sitter, dipendono dal supporto del parser per ciascun linguaggio. Per i requisiti di sistema, vedi [Installazione](/it/guide/installation).

### Posso usare Repomix con Hermes Agent, OpenClaw o altri agent compatibili con MCP?

Sì. Quando Repomix è in esecuzione come server MCP, l'agente può richiamarne gli strumenti durante la sessione e richiedere direttamente il codice impacchettato.

```bash
npx -y repomix --mcp
```

Per Hermes Agent, aggiungi Repomix come server MCP stdio in `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Per OpenClaw e gli altri agenti compatibili con MCP, usa lo stesso comando e gli stessi argomenti per configurare un server MCP esterno tramite stdio. Verifica il formato esatto nella documentazione MCP dell'agente.

Se il tuo assistente supporta Agent Skills, puoi installare [Repomix Explorer Skill](/it/guide/repomix-explorer-skill) invece di configurare MCP per esplorare repository locali o remoti in linguaggio naturale.

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

La guida include anche il comando `hermes skills install` per Hermes Agent.

Per Claude Code, usa invece il plugin dedicato Repomix Explorer:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Offre comandi slash come `/repomix-explorer:explore-local`. Vedi [Plugin Claude Code](/it/guide/claude-code-plugins).

### Come uso Repomix per aiutare un assistente IA a capire una nuova libreria o framework?

Impacchetta il repository della libreria o la sua documentazione, poi usa l'output come materiale di riferimento per l'assistente IA:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Per riutilizzare questo materiale con Claude, puoi generare una directory [Agent Skills](/it/guide/agent-skills-generation).

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### Come escludo CSS, test, output di build o altri file rumorosi?

Usa `--ignore` per comandi singoli:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Usa `--include` quando vuoi mantenere solo specifici percorsi di codice o documentazione:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

Salva questi pattern in `repomix.config.json` per ottenere lo stesso output in tutto il team. Repomix combina i pattern di `--include` con quelli dell'elenco `include` nel file di configurazione. Per limitare la selezione dei file a ogni esecuzione, ometti `include` dalla configurazione condivisa.

### Esiste un limite di dimensione del repository?

La CLI non ha un limite fisso di dimensione del repository, ma repository molto grandi possono essere limitati da memoria, dimensione dei file o limiti di upload e contesto dello strumento IA. Per progetti grandi, parti da pattern include mirati, controlla i file pesanti in token e dividi l'output se necessario:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

Il sito web è più pratico per consultare rapidamente un repository pubblico o caricare file di piccole dimensioni. Per i repository grandi o privati e per i workflow ripetibili del team, usa la CLI in locale.

### Perché `--include` non include file da `node_modules`, directory di build o percorsi ignorati?

`--include` restringe i file che Repomix prova a impacchettare, ma le regole di ignore si applicano comunque. I file possono essere esclusi da `.gitignore`, `.ignore`, `.repomixignore`, pattern predefiniti integrati o `repomix.config.json`. Verifica prima quale regola esclude i file che ti servono. In casi avanzati, opzioni come `--no-gitignore` o `--no-default-patterns` possono aiutare, ma usale con attenzione perché possono includere dipendenze, artefatti di build o altri file rumorosi.

## Risorse correlate

- [Utilizzo base](/it/guide/usage)
- [Opzioni da riga di comando](/it/guide/command-line-options)
- [Esempi di Prompt](/it/guide/prompt-examples)
- [Casi d'Uso](/it/guide/use-cases)
- [Compressione del codice](/it/guide/code-compress)
- [Sicurezza](/it/guide/security)
