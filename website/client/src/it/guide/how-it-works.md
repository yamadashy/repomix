---
title: "Come funziona Repomix"
description: "Cosa fa Repomix con il tuo codice tra il comando e il file di output: scelta dei file, ricerca di segreti, compressione, conteggio dei token e suddivisione."
---

# Come funziona Repomix

Repomix trova i file di testo del tuo progetto, scarta ciò che non deve esserci, accorcia il resto se lo chiedi e scrive tutto in un unico file. Lavora su copie del contenuto, quindi i file che impacchetti non cambiano.

Quando impacchetti una cartella locale, tutto avviene sul tuo computer. Repomix di per sé non invia il tuo codice da nessuna parte e non chiama alcun modello di IA.

## I passaggi

1. **[Caricare le impostazioni](#load-settings)** dai valori predefiniti, dal file di configurazione e dalla riga di comando.
2. **[Trovare i file](#find-files)** e applicare le regole di esclusione.
3. **[Leggere i file](#read-files)**, tralasciando il contenuto di quelli binari o molto grandi.
4. **[Cercare segreti](#check-secrets)** e omettere il contenuto dei file in cui ne trova uno.
5. **[Elaborare il contenuto](#process-contents)**, ad esempio rimuovendo i commenti o comprimendo il codice.
6. **[Scrivere l'output](#write-output)** in un file, o in più file se chiedi di suddividerlo.
7. **[Contare i token](#count-tokens)** e mostrare il riepilogo.

Alcuni passaggi si sovrappongono. Per esempio, il conteggio dei token comincia mentre l'output viene scritto, e il totale è disponibile in seguito.

## Esempio

Questo piccolo progetto ha un file per ogni caso:

```text
shop/
├── .gitignore            contiene la riga "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     contiene una chiave privata
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` è fatto così:

```typescript
import { Item } from './item';

// I prezzi sono in centesimi
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Esegui Repomix nella cartella `shop` con due opzioni che accorciano il codice:

```bash
repomix --remove-comments --compress
```

Questo è `repomix-output.xml`, senza il riepilogo iniziale:

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| File | Cosa è successo | Passaggio |
|---|---|---|
| `node_modules/`, `debug.log` | Ignorati, quindi non compaiono da nessuna parte | 2 |
| `assets/logo.png` | È binario, quindi compare solo il percorso | 3 |
| `config/deploy.pem` | Contiene una chiave privata, quindi il contenuto è omesso | 4 |
| `src/cart.ts` | Il commento e il corpo della funzione sono stati omessi | 5 |
| `src/item.ts` | Invariato, perché la compressione mantiene i tipi | 5 |

Senza le due opzioni, `src/cart.ts` comparirebbe per intero.

## Cosa fa ogni passaggio

### 1. Caricare le impostazioni {#load-settings}

Repomix parte dai valori predefiniti, applica il tuo file di configurazione e poi le opzioni della riga di comando. Usa il file di configurazione nella directory corrente oppure, se non c'è, quello globale. Per la stessa impostazione, la riga di comando prevale sul file di configurazione. I pattern di `--include` e `--ignore` si aggiungono a quelli del file di configurazione.

Vedi [Configurazione](/it/guide/configuration) e [Opzioni da linea di comando](/it/guide/command-line-options).

### 2. Trovare i file {#find-files}

Repomix esamina la cartella. Se imposti dei pattern di inclusione, con `--include` o nel file di configurazione, prende solo i file che corrispondono ad almeno uno di essi. Poi scarta tutto ciò che corrisponde a:

- l'elenco integrato, ad esempio `node_modules` e i file di lock
- `.gitignore`, `.ignore` e `.repomixignore`
- i tuoi pattern di esclusione

Le regole di esclusione valgono anche per i file che corrispondono a un pattern di inclusione. Per impacchettare un file non è necessario averlo incluso in un commit Git. Repomix scarta anche il proprio file di output. Con `--include-diffs`, i diff possono comunque mostrare modifiche ai file esclusi.

Vedi [Pattern di inclusione](/it/guide/configuration#pattern-di-inclusione) e [Pattern di esclusione](/it/guide/configuration#pattern-di-esclusione).

### 3. Leggere i file {#read-files}

Repomix omette il contenuto di:

- file binari, come immagini e archivi
- file oltre i 50 MB, un limite che puoi cambiare con `input.maxFileSize`
- file che non riesce a decodificare come testo

In una cartella locale, i percorsi di questi file restano nella struttura delle directory.

Se il tuo file di configurazione definisce dei [processori di file](/it/guide/configuration#processori-di-file), a questo punto i tuoi comandi convertono i file corrispondenti, prima della ricerca di segreti. Con `--include-diffs` o `--include-logs`, Repomix legge da Git anche le modifiche o la cronologia dei commit.

Vedi [Gestione dei file binari](/it/guide/configuration#gestione-file-binari).

### 4. Cercare segreti {#check-secrets}

Repomix usa [Secretlint](https://github.com/secretlint/secretlint) per cercare segreti come chiavi API, token di accesso e chiavi private. Se ne trova uno, omette il contenuto di quel file e ne indica il nome nel terminale. Per i diff e i log di Git mostra solo un avviso e li mantiene nell'output.

Il controllo è attivo per impostazione predefinita. Rivedi comunque l'output prima di condividerlo.

Vedi [Sicurezza](/it/guide/security).

### 5. Elaborare il contenuto {#process-contents}

Per impostazione predefinita, Repomix mantiene il testo di ogni file ed elimina solo gli spazi vuoti all'inizio e alla fine. Le opzioni seguenti vanno oltre e vengono applicate in quest'ordine:

1. `--remove-comments` [rimuove i commenti](/it/guide/comment-removal) nei linguaggi supportati.
2. `--compress` analizza il codice con Tree-sitter, mantiene la struttura e omette il corpo della maggior parte delle funzioni. Può ridurre i token del tuo codice fino al 70%. I file in linguaggi non supportati non vengono compressi. Vedi [Compressione del codice](/it/guide/code-compress).
3. `--truncate-base64` accorcia le stringhe lunghe in Base64.
4. `--remove-empty-lines` rimuove le righe vuote.
5. `--output-show-line-numbers` aggiunge i numeri di riga, tranne ai file che hai scelto di comprimere.

Per comprimere solo alcune cartelle, o per elencare una cartella senza il suo contenuto, usa i [livelli di inclusione per file](/it/guide/configuration#livelli-di-inclusione-per-file).

### 6. Scrivere l'output {#write-output}

L'output contiene un breve riepilogo, la struttura delle directory e poi il contenuto di ogni file sotto il suo percorso. I diff e i log di Git vengono dopo i file, se li hai richiesti. Quando è disponibile la cronologia di Git, i file modificati più spesso sono in fondo.

Il formato predefinito è XML, in `repomix-output.xml`. Puoi scegliere un altro [formato di output](/it/guide/output), stampare il risultato nel terminale con `--stdout` oppure copiarlo anche negli appunti con `--copy`.

Con `--split-output 1mb`, Repomix scrive file numerati che restano entro quella dimensione. Quando può, tiene insieme le cartelle, e non taglia mai un file in due. Se un singolo file è troppo grande per una parte, Repomix si ferma con un errore. Ogni parte ha il proprio riepilogo ed elenca solo i file che contiene. Vedi [Dividere l'output in più file](/it/guide/usage#dividere-l-output-in-piu-file).

### 7. Contare i token {#count-tokens}

Repomix conta i token sul tuo computer, per impostazione predefinita con la codifica `o200k_base` di OpenAI. Per altri modelli, come Claude o Gemini, il numero è una stima. Il totale riguarda l'intero output, compresi il riepilogo e la struttura delle directory.

`--token-budget` viene verificato dopo la scrittura dell'output. Se il totale supera il limite, il comando termina con un errore, ma il file di output rimane.

Vedi [Ottimizzazione del conteggio token](/it/guide/usage#ottimizzazione-del-conteggio-token) e [cosa fare quando il file è troppo grande](/it/guide/faq#il-file-generato-e-troppo-grande-cosa-fare).

## Cosa cambia con un repository remoto

Con `--remote`, Repomix scarica prima il repository in una cartella temporanea sul tuo computer, poi esegue lì gli stessi passaggi. Ecco le differenze:

- **Rete**: quando può, Repomix scarica un archivio da GitHub; altrimenti clona il repository con Git. I passaggi successivi vengono eseguiti sul tuo computer.
- **Impostazioni**: il `repomix.config.*` del repository non viene caricato, a meno che tu non [scelga di considerarlo attendibile](/it/guide/security#remote-repository-config-trust). Le opzioni della riga di comando restano valide, mentre la tua configurazione globale viene usata solo quando quella del repository non viene caricata.
- **Processori di file**: i [processori di file](/it/guide/configuration#processori-di-file) vengono eseguiti solo se consideri attendibile la configurazione del repository, anche se sono impostati nella tua configurazione globale.
- **Informazioni di Git**: diff, log e ordinamento per frequenza di modifica non sono disponibili.
- **File binari**: con un archivio di GitHub, i file con estensione binaria come `.png` non compaiono nemmeno nella struttura delle directory.
- **Output**: il risultato viene salvato nella directory corrente e la cartella temporanea viene eliminata.

Vedi [Converti un repository GitHub in un unico file di testo](/it/guide/remote-repository-processing).

[repomix.com](https://repomix.com/it/) funziona in modo diverso: lì i file vengono impacchettati su un server. L'[Informativa sulla privacy](/it/guide/privacy) spiega come vengono trattati.

## Risorse correlate

- [Utilizzo base](/it/guide/usage) - Comandi per le attività comuni
- [FAQ e risoluzione dei problemi](/it/guide/faq) - Perché mancano dei file e come ridurre l'output
- [Usare Repomix come libreria](/it/guide/development/using-repomix-as-a-library) - Eseguire Repomix dal proprio codice
