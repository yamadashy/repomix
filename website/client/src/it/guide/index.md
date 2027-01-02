---
title: "Iniziare con Repomix"
description: "Impacchetta il codice in un file con Repomix, allegalo a ChatGPT, Claude o Gemini e fai la tua prima domanda. Spiega anche cosa fare se è troppo grande."
---

# Iniziare con Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix è uno strumento che raggruppa l'intero repository di codice in un singolo file adatto all'IA. È progettato per aiutarti a fornire la tua codebase ai Grandi Modelli Linguistici (LLM) come ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama e molti altri.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Avvio Rapido

Esegui questo comando nella directory del tuo progetto:

```bash
npx repomix@latest
```

Tutto qui! Troverai un file `repomix-output.xml` contenente l'intero repository in un formato adatto all'IA.

## Dai la tua codebase a ChatGPT, Claude o Gemini {#give-your-codebase-to-an-ai}

I passaggi sono gli stessi per qualsiasi chat IA che accetti file.

1. **Impacchetta il codice.** Esegui `npx repomix@latest` nel tuo progetto. Per un repository su GitHub, puoi anche [usare repomix.com o l'URL del repository](/it/guide/remote-repository-processing).
2. **Allega il file.** Avvia una nuova chat e allega il file scaricato da repomix.com oppure `repomix-output.xml`. Non incollarne il contenuto, perché un'intera codebase di solito è troppo lunga per la casella del messaggio.
3. **Di' che cosa vuoi.** Indica il compito e chiedi i percorsi dei file, così puoi verificare la risposta:

   ```text
   Il file allegato contiene il mio intero repository, impacchettato in un unico file.
   Voglio aggiungere il ripristino della password via email.
   Quali file devono essere modificati, e perché? Indica i percorsi dei file.
   Non scrivere ancora codice.
   ```

Se lo strumento non accetta file `.xml`, usa `--style plain -o repomix-output.txt` per ottenere un file `.txt` o `--style markdown -o repomix-output.md` per un file `.md`.

**Per pochi file di piccole dimensioni**, puoi invece incollare il contenuto. `--copy` copia anche il risultato negli appunti:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Se il file è troppo grande**, impacchetta con `--include` solo le cartelle che riguardano la tua domanda. [Il file generato è troppo grande](/it/guide/faq#il-file-generato-e-troppo-grande-cosa-fare) elenca le altre opzioni.

I tipi di file e i limiti di dimensione dipendono dallo strumento e dal tuo piano. Consulta la guida ufficiale di [ChatGPT](https://help.openai.com/it-it/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/it/articles/8241126) e [Gemini](https://support.google.com/gemini/answer/14903178?hl=it).

Allegando un file ne invii il contenuto a quel servizio. Il comando `repomix` esclude i file in cui trova tipi noti di segreti, ma non può trovarli tutti, quindi controlla il file prima di condividere codice privato. Consulta [Sicurezza](/it/guide/security).

L'IA analizzerà la tua intera codebase e fornirà informazioni dettagliate:

![Utilizzo del file Repomix 1](/images/docs/repomix-file-usage-1.png)

Quando discuti modifiche specifiche, l'IA può aiutarti a generare codice. Con funzionalità come gli Artefatti di Claude, puoi anche ricevere più file interdipendenti:

![Utilizzo del file Repomix 2](/images/docs/repomix-file-usage-2.png)

## Perché Repomix?

La forza di Repomix risiede nella sua capacità di funzionare con servizi in abbonamento come ChatGPT, Claude, Gemini, Grok senza preoccuparsi dei costi, fornendo al contempo un contesto completo della codebase che elimina la necessità di esplorare i file, rendendo l'analisi più veloce e spesso più precisa.

Con l'intera codebase disponibile come contesto, Repomix permette un'ampia gamma di applicazioni tra cui pianificazione dell'implementazione, investigazione di bug, verifiche di sicurezza di librerie di terze parti, generazione di documentazione e molto altro.

## Funzionalità Principali

- **Output ottimizzato per l'IA**: Formatta la tua codebase per un facile elaborazione da parte dell'IA
- **Conteggio token**: Traccia l'utilizzo dei token per i limiti di contesto degli LLM
- **Compatibile con Git**: Rispetta i tuoi file `.gitignore` e `.git/info/exclude`
- **Focalizzato sulla sicurezza**: Rileva le informazioni sensibili
- **Multipli formati di output**: Scegli tra testo semplice, XML o Markdown

## Prossimi Passi

- [Guida all'Installazione](/it/guide/installation): Diversi modi per installare Repomix
- [Guida all'Utilizzo](/it/guide/usage): Scopri le funzionalità base e avanzate
- [Configurazione](/it/guide/configuration): Personalizza Repomix secondo le tue esigenze
- [Funzionalità di Sicurezza](/it/guide/security): Scopri i controlli di sicurezza
- [Formati di Output](/it/guide/output): Scegli il formato migliore per il tuo modello IA
- [Server MCP](/it/guide/mcp-server): Integra Repomix direttamente con gli assistenti IA

## Community

Unisciti alla nostra [community Discord](https://discord.gg/wNYzTwZFku) per:
- Ottenere aiuto con Repomix
- Condividere le tue esperienze
- Suggerire nuove funzionalità
- Connetterti con altri utenti

## Supporto

Hai trovato un bug o hai bisogno di aiuto?
- [Apri un ticket su GitHub](https://github.com/yamadashy/repomix/issues)
- Unisciti al nostro server Discord
- Consulta la [documentazione](https://repomix.com)
