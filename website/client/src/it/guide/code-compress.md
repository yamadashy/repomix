---
title: "Compressione Codice: riduci i token inviati all'IA"
description: "Riduci fino al 70% i token del codice che invii a un'IA. La compressione del codice di Repomix mantiene la struttura, come import, firme e tipi, e omette il corpo della maggior parte delle funzioni."
---

# Compressione Codice

La compressione del codice riduce i token che invii a un'IA: mantiene la struttura del tuo codice e omette gran parte dell'implementazione. Usala quando un modello deve capire come è organizzata una codebase, ma non ha bisogno di ogni riga. Non è adatta quando il modello deve leggere la logica, ad esempio per trovare un bug o riscrivere una funzione.

> [!NOTE]
> Questa è una funzionalità sperimentale che miglioreremo attivamente in base ai feedback degli utenti e all'uso reale

## Utilizzo Base

Abilita la compressione del codice usando l'opzione `--compress`:

```bash
repomix --compress
```

Puoi anche usarla con repository remoti:

```bash
repomix --remote user/repo --compress
```

## Come Funziona

Repomix analizza ogni file con Tree-sitter, mantiene le dichiarazioni e omette gran parte del codice all'interno delle funzioni.

La compressione mantiene:
- Import
- Firme di funzioni e metodi
- Classi, interfacce e tipi, con i loro campi
- Costanti e valori degli enum
- La prima riga dei valori più lunghi, come array e oggetti
- Commenti, compresa la maggior parte di quelli all'interno delle funzioni

La compressione rimuove:
- Corpi di funzioni e metodi
- Cicli e condizioni
- La maggior parte delle variabili locali
- Le righe restanti dei valori più lunghi

`⋮----` separa le parti estratte.

### Differenze tra i linguaggi

Gli elenchi sopra descrivono il risultato abituale. Per esempio, una funzione scritta su una sola riga può essere mantenuta per intero.

- **JavaScript e TypeScript**: le costanti di primo livello vengono mantenute solo se sono esportate. Le dichiarazioni di funzione e le arrow function con un nome vengono mantenute in ogni caso.
- **Python**: viene mantenuta anche la maggior parte delle assegnazioni a variabili locali, ma solo la prima riga.
- **Go ed Elixir**: i valori più lunghi delle variabili di package e degli attributi di modulo vengono di solito mantenuti per intero.
- **Kotlin**: costanti e proprietà vengono mantenute senza i loro valori.
- **Lua**: le costanti locali semplici, come numeri e stringhe, vengono omesse.
- **CSS**: i selettori vengono mantenuti. Le dichiarazioni su righe proprie vengono omesse.

### Esempio

Codice TypeScript originale:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

Dopo la compressione:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## Risparmio di token

La compressione può ridurre i token del tuo codice fino al 70%, a seconda del linguaggio e dello stile del codice. È un valore indicativo, non un limite fisso, e la maggior parte dei repository elaborati per intero risparmia meno.

Abbiamo elaborato per intero dieci repository open source, con e senza `--compress`, e nove hanno risparmiato il 35-65%. Il decimo, LocalSend, ha risparmiato il 23%, perché la maggior parte del suo codice Dart è composta da file di traduzione generati.

I file di test si riducono spesso più del resto del codice. I file in linguaggi non supportati non si riducono. Per vedere il risultato nel tuo progetto, confronta il totale dei token con e senza `--compress`.

## Linguaggi Supportati

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix identifica il linguaggio in base all’estensione del file.

Nei file Vue, Repomix elabora separatamente i blocchi `script`, `style` e `template`. I file in altri linguaggi vengono inclusi per intero.

## Configurazione

Puoi abilitare la compressione nel tuo file di configurazione:

```json
{
  "output": {
    "compress": true
  }
}
```

L'[action di Repomix per GitHub Actions](/it/guide/github-actions) comprime per impostazione predefinita. Per disattivare la compressione, imposta `compress: false` e verifica che `output.compress` e `output.patterns` nel tuo file di configurazione non la riattivino.

## Casi d'Uso

La compressione del codice è particolarmente utile per:
- Analizzare la struttura e l'architettura del codice
- Ridurre il conteggio dei token per l'elaborazione da parte degli LLM
- Creare documentazione di alto livello
- Comprendere pattern di codice e firme
- Condividere design di API e interfacce

## Opzioni Correlate

Puoi combinare la compressione con altre opzioni:
- `--remove-comments`: Rimuove i commenti dal codice (vedi [Rimozione Commenti](/it/guide/comment-removal))
- `--remove-empty-lines`: Rimuove le righe vuote
- `--output-show-line-numbers`: Aggiunge numeri di riga all'output

## Risorse correlate

- [Rimozione Commenti](/it/guide/comment-removal) - Rimuovere i commenti per ridurre ulteriormente i token
- [Configurazione](/it/guide/configuration) - Impostare `output.compress` nel file di configurazione
- [Opzioni da Linea di Comando](/it/guide/command-line-options) - Riferimento completo della CLI
