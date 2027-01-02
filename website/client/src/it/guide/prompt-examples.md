---
title: "Prompt per la code review: esempi per l'intera codebase"
description: "Copia prompt per la code review che funzionano su un'intera codebase: revisione generale, modifiche non committate, sicurezza, performance e architettura, più alcuni prompt per documentazione e test."
---

# Prompt per la code review: esempi per l'intera codebase

Questi prompt servono a far revisionare un intero repository a una chat IA come ChatGPT, Claude o Gemini. Ce ne sono anche alcuni per documentazione, dipendenze e test. Impacchetta il codice in un unico file, allegalo a una nuova chat e incolla un prompt da questa pagina:

```bash
npx repomix@latest
```

Il comando crea `repomix-output.xml`, che contiene la struttura delle directory e il contenuto di ogni file, preceduto dal relativo percorso. Se un prompt qui sotto è accompagnato da un proprio comando, usa quello. I prompt di revisione chiedono un percorso e una citazione per ogni problema segnalato, così puoi verificarlo nel tuo codice. Se non hai mai allegato un file impacchettato, consulta [Dai la tua codebase a ChatGPT, Claude o Gemini](/it/guide/#give-your-codebase-to-an-ai).

## Revisione del Codice

### Revisione Generale del Codice

Parti da qui se non hai un dubbio preciso. Aggiungi `--output-show-line-numbers` perché la risposta possa indicare le righe esatte:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
Il file allegato contiene il mio repository, impacchettato in un unico file. Dopo un breve riepilogo ci sono la struttura delle directory e il contenuto di ogni file, preceduto dal relativo percorso.

Cerca nel codice i problemi che avrebbero un impatto nell'uso reale: bug, errori non gestiti, casi limite, race condition e codice che contraddice i propri tipi, commenti o test.

Inizia con due o tre frasi su cosa fa il progetto e com'è organizzato.
Poi elenca i problemi trovati, dal più grave al meno grave. Per ognuno indica:
- Gravità: alta, media o bassa
- Percorso del file e numero di riga
- Il codice in questione, citato alla lettera
- Che cosa va storto, e quale input o situazione lo provoca
- La modifica più piccola che lo risolverebbe

Prima di segnalare un problema, verifica da dove viene chiamato il codice in questione e che cosa chiama a sua volta. Non segnalarlo se un altro file gestisce già il caso.
Tralascia formattazione, nomi e stile personale.
Se non trovi nulla di grave, dillo invece di riempire l'elenco.

Concludi con una sezione "Non determinabile": tutto ciò che dipende da codice, impostazioni o comportamento a runtime che non sono nel file.
```

### Revisione delle Modifiche Non Committate

Usalo prima di fare il commit. Il modello vede le tue modifiche insieme al resto del repository, quindi può cercare anche il codice che hai dimenticato di aggiornare:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` aggiunge le modifiche non in staging e quelle in staging come due diff separati. I commit già fatti non sono inclusi, e un nuovo file non compare nei diff finché non esegui `git add` su di esso.

```text
Il file allegato contiene il mio repository, impacchettato in un unico file. La sezione <git_diffs> contiene le mie modifiche non committate: <git_diff_work_tree> quelle non in staging, <git_diff_staged> quelle in staging. Il contenuto dei file mostra il codice dopo queste modifiche.

Revisiona solo queste modifiche. Usa il resto del repository per valutarne gli effetti.

1. Spiega in poche frasi che cosa fanno le modifiche.
2. Elenca i problemi che introducono, dal più grave al meno grave. Per ognuno indica la gravità (alta, media o bassa), il percorso del file, la riga modificata così come appare nel diff, che cosa si rompe e quando, e una correzione.
3. Elenca i chiamanti, i tipi, i test, le impostazioni e la documentazione che queste modifiche toccano ma non aggiornano. Indica il percorso e cita la riga che ora non è più corretta.

Se noti un problema che c'era già prima, mettilo in un elenco separato.
Se una modifica sembra corretta, non inventare un problema.

Concludi con una sezione "Non determinabile": tutto ciò per cui dovresti eseguire il codice o vedere qualcosa al di fuori del file.
```

Per revisionare un branch o alcuni file invece delle modifiche non committate, consulta [Impacchettare Solo le Tue Modifiche](/it/guide/usage#impacchettare-solo-le-tue-modifiche).

### Revisione della Sicurezza

Impacchetta il codice completo, senza `--compress`, perché il modello deve seguire i dati all'interno delle funzioni. Se il repository è grande, revisiona un'area alla volta e mantieni l'intero albero delle directory come contesto:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` e `src/api` sono solo esempi. Sostituiscili con i percorsi del tuo repository.

```text
Il file allegato contiene codice del mio repository, impacchettato in un unico file. Fanne una revisione della sicurezza.

Per prima cosa elenca i punti in cui entrano input non attendibili: richieste HTTP, argomenti da riga di comando, file caricati, variabili d'ambiente, messaggi da altri servizi. Per ognuno indica il percorso del file.
Poi segui quegli input fino a dove vengono usati e cerca:
- injection in SQL, comandi shell, HTML, percorsi di file o URL
- autenticazione e controlli dei permessi mancanti o incoerenti
- segreti nel codice, nei log o nei messaggi di errore
- deserializzazione non sicura, crittografia debole e valori predefiniti non sicuri

Per ogni problema indica:
- Gravità: alta, media o bassa, e che cosa serve a un attaccante per sfruttarlo
- Il percorso dei dati dall'ingresso all'utilizzo, con il percorso del file e il codice citato a ogni passaggio
- Una correzione

Tieni separati i problemi confermati dai sospetti. Se nel file manca una parte del percorso dei dati, tratta il problema come un sospetto e indica che cosa manca.
Non segnalare a memoria vulnerabilità note delle dipendenze.

Concludi con una sezione "Non determinabile", includendo ogni file che ti sarebbe servito ma di cui qui manca il contenuto.
```

Repomix omette il contenuto dei file in cui [rileva segreti](/it/guide/security), quindi l'assenza di segnalazioni non garantisce che il tuo repository sia privo di segreti.

### Revisione delle Performance

Un modello non può misurare nulla leggendo il codice. Usa questo prompt per decidere che cosa profilare. Test e documentazione servono di rado:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
Il file allegato contiene il mio repository, impacchettato in un unico file. Trova il codice che rischia di diventare lento o di usare troppa memoria al crescere dei dati.

Cerca operazioni ripetute all'interno dei cicli, query o richieste inviate una alla volta, file o tabelle caricati per intero in memoria, chiamate bloccanti negli hot path e cache le cui dimensioni non diminuiscono mai.

Per ogni problema indica:
- Impatto probabile: alto, medio o basso, e come cresce il costo all'aumentare dell'input
- Percorso del file e codice, citato alla lettera
- Come si arriva a quel codice, a partire dall'entry point
- Una modifica, e quanto costa in termini di complessità
- Che cosa misurare per confermare il problema prima di cambiare qualcosa

Non indicare tempi o miglioramenti di velocità, perché non hai eseguito il codice.
Tralascia le micro-ottimizzazioni.

Concludi con una sezione "Non determinabile": per esempio volumi di dati, traffico o indici del database che non risultano dal file.
```

### Revisione dell'Architettura

Qui la struttura conta più del corpo delle funzioni. [`--compress`](/it/guide/code-compress) mantiene soprattutto import, firme e tipi, e può far risparmiare fino al 70% dei token. `--include-logs` aggiunge gli ultimi 50 commit con i file modificati da ciascuno:

```bash
npx repomix@latest --compress --include-logs
```

```text
Il file allegato contiene la struttura del mio repository. Il corpo della maggior parte delle funzioni è stato rimosso. La sezione <git_logs> elenca i commit recenti e i file modificati da ciascuno.

1. Descrivi i moduli principali, di che cosa è responsabile ciascuno e quali dipendono da quali. Basati sulla struttura delle directory e sugli import.
2. Trova i problemi strutturali: dipendenze circolari, moduli con più responsabilità non collegate tra loro, layer scavalcati e lo stesso concetto definito in più punti.
3. Usa i commit per trovare file di moduli diversi che cambiano spesso insieme.

Per ogni problema indica la gravità (alta, media o bassa) e i percorsi dei file. Cita gli import o le firme che lo dimostrano e spiega quali modifiche rende più difficili. Per i file che cambiano insieme, indica invece i commit.
Per ognuno suggerisci il più piccolo passo utile, non una riscrittura. Indica anche che cosa funziona bene e dovrebbe restare com'è.

Non giudicare la logica interna delle funzioni, perché è stata in gran parte rimossa.
Concludi con una sezione "Non determinabile" che indichi i file che dovrei inviarti per intero.
```

## Generazione della Documentazione

### Documentazione API

```text
Il file allegato contiene il mio repository, impacchettato in un unico file. Scrivi la documentazione di riferimento della sua API pubblica: endpoint HTTP, funzioni esportate o comandi CLI, a seconda di quello che c'è.

Per ogni elemento indica il percorso del file in cui è definito, i parametri e i tipi, che cosa restituisce, gli errori che può produrre e un breve esempio. Prendi gli esempi dai test, quando ce ne sono.

Documenta solo ciò che il codice mostra. Se un comportamento non è chiaro, scrivi "Non chiaro" e cita il codice invece di tirare a indovinare.
Se la documentazione esistente contraddice il codice, elenca le differenze alla fine.
```

### Guida per Sviluppatori

```text
Il file allegato contiene il mio repository, impacchettato in un unico file. Scrivi una guida per uno sviluppatore che entra oggi nel progetto.

Tratta questi punti:
1. Setup e comandi per la build, i test e l'esecuzione del progetto, presi da script, configurazione e file di CI
2. A che cosa servono le directory principali
3. Il flusso di esecuzione di una richiesta o di un comando tipico, passo per passo, con i percorsi dei file
4. Le convenzioni seguite dal codice, ognuna con un file di esempio
5. Dove intervenire per tre tipi comuni di modifica

Indica il file di origine di ogni comando. Non inventare passaggi. Elenca ciò che manca nel repository sotto forma di domande per il team.
```

## Analisi e Miglioramento

### Analisi delle Dipendenze

Il file impacchettato non dice quali versioni sono aggiornate né quali avvisi di sicurezza si applicano. Per questo usa `npm outdated` e `npm audit`, o l'equivalente per il tuo linguaggio. Quello che il modello può vedere è come il tuo codice usa ogni dipendenza:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Questo comando è adatto a un progetto Node.js con il codice in `src`. Per altri progetti, adatta i pattern ai tuoi file manifest e alle tue cartelle di codice sorgente.

```text
Il file allegato contiene i manifest dei miei pacchetti e il codice sorgente. Confronta le dipendenze dichiarate con il modo in cui il codice le usa.

Elenca:
- le dipendenze dichiarate ma mai importate nei file che puoi vedere
- i pacchetti importati ma non dichiarati
- i pacchetti che fanno lo stesso lavoro di un altro
- i pacchetti usati solo in uno o due punti, dove poche righe di codice potrebbero sostituirli

Indica il percorso del manifest e cita la dichiarazione o gli import, con i percorsi dei file. Un pacchetto può essere usato anche da uno script, da un file di configurazione o da un plugin, quindi contrassegna i pacchetti mai importati come "da verificare", senza dare per scontato che si possano rimuovere senza rischi.
Non dire se una versione è obsoleta o vulnerabile.
```

### Test Mancanti {#copertura-dei-test}

Leggere il codice non fornisce una percentuale di copertura. Per quella usa uno strumento di coverage, e usa questo prompt per trovare i comportamenti che nessun test verifica:

```text
Il file allegato contiene il mio repository, test compresi. Trova i comportamenti importanti che nessun test verifica.

1. Associa ogni file di test ai file sorgente che mette alla prova.
2. Elenca i comportamenti non testati, partendo da quelli per cui un errore avrebbe le conseguenze più gravi: gestione degli errori, controlli dei permessi, modifiche ai dati e casi limite. Per ognuno indica il percorso del file sorgente e cita il ramo o la funzione.
3. Segnala i test che passerebbero anche se il codice fosse sbagliato, per esempio perché verificano solo un mock. Cita l'asserzione.
4. Scrivi fino a tre dei test mancanti più utili, con il framework di test e lo stile già presenti nel repository.

Non stimare una percentuale di copertura.
```

## Suggerimenti per Risultati Migliori

- **Di' che cosa ti preoccupa.** Aggiungi una riga come "Stiamo per aprire questa API al pubblico" oppure "Il codice dei pagamenti è stato riscritto il mese scorso". I suggerimenti di una revisione mirata sono più facili da mettere in pratica di quelli di una revisione che riguarda tutto.
- **Controlla le citazioni.** Cerca la riga citata nel tuo codice o nel diff. Se non c'è, scarta la segnalazione.
- **Chiedi un solo tipo di revisione per chat.** Per la successiva, avvia una nuova chat.
- **Riutilizza il tuo prompt.** Salvalo in un file e aggiungilo all'output con `--instruction-file-path`. Consulta [Istruzioni Personalizzate](/it/guide/custom-instructions).
- **Se il file è troppo grande**, impacchetta solo le cartelle da revisionare. [Il file generato è troppo grande](/it/guide/faq#il-file-generato-e-troppo-grande-cosa-fare) elenca le altre opzioni.

## Note Specifiche per Modello

I prompt di questa pagina sono gli stessi per ogni modello. Le indicazioni seguenti vengono dalla documentazione dei singoli fornitori:

### Claude

Anthropic consiglia di mettere i documenti lunghi prima della domanda e di chiedere a Claude di citare le parti rilevanti prima di iniziare il compito. Consulta [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT accetta file `.xml`, quindi puoi allegare l'output predefinito così com'è. Consulta [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Anche Google consiglia di fornire prima tutto il contesto e di mettere le istruzioni o la domanda proprio alla fine. Consulta [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Risorse correlate

- [Formati di Output](/it/guide/output) - Dettagli su ogni formato di output
- [Istruzioni Personalizzate](/it/guide/custom-instructions) - Aggiungere contesto e direttive all'output
- [Casi d'Uso](/it/guide/use-cases) - Esempi reali di workflow assistiti dall'IA
- [Compressione Codice](/it/guide/code-compress) - Ridurre il conteggio token per grandi codebase
- [FAQ e risoluzione dei problemi](/it/guide/faq) - Risposte alle domande frequenti su configurazione, privacy e uso dei token
