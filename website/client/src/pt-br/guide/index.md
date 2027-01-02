---
title: "Introdução ao Repomix"
description: "Empacote uma base de código em um arquivo com o Repomix, anexe ao ChatGPT, Claude ou Gemini e faça sua primeira pergunta. Veja o que fazer se ficar grande."
---

# Introdução ao Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

O Repomix é uma ferramenta que compacta todo o seu repositório em um único arquivo amigável para IA. Ele foi projetado para ajudá-lo a alimentar seu código-fonte para Modelos de Linguagem Grandes (LLMs) como ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama e mais.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Início Rápido

Execute este comando no diretório do seu projeto:

```bash
npx repomix@latest
```

É isso! Você encontrará um arquivo `repomix-output.xml` contendo todo o seu repositório em um formato amigável para IA.

## Envie sua base de código para o ChatGPT, Claude ou Gemini {#give-your-codebase-to-an-ai}

Os passos são os mesmos em qualquer chat de IA que aceite arquivos.

1. **Empacote o código.** Execute `npx repomix@latest` no seu projeto. Para um repositório no GitHub, você também pode [usar o repomix.com ou a URL do repositório](/pt-br/guide/remote-repository-processing).
2. **Anexe o arquivo.** Inicie um novo chat e anexe o arquivo baixado do repomix.com ou `repomix-output.xml`. Não cole o conteúdo, porque uma base de código inteira geralmente é longa demais para a caixa de mensagem.
3. **Diga o que você quer.** Descreva a tarefa e peça os caminhos dos arquivos para poder conferir a resposta:

   ```text
   O arquivo anexado contém todo o meu repositório, empacotado em um único arquivo.
   Quero adicionar redefinição de senha por e-mail.
   Quais arquivos precisam mudar e por quê? Informe os caminhos dos arquivos.
   Ainda não escreva código.
   ```

Se a ferramenta não aceitar arquivos `.xml`, use `--style plain -o repomix-output.txt` para gerar um arquivo `.txt` ou `--style markdown -o repomix-output.md` para um arquivo `.md`.

**No caso de poucos arquivos pequenos**, você pode colar o conteúdo. `--copy` também coloca o resultado na área de transferência:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Se o arquivo for grande demais**, empacote com `--include` apenas as pastas relacionadas à sua pergunta. [O arquivo gerado está grande demais](/pt-br/guide/faq#o-arquivo-gerado-esta-grande-demais-o-que-fazer) lista as outras opções.

Os tipos de arquivo e os limites de tamanho dependem da ferramenta e do seu plano. Consulte a ajuda oficial do [ChatGPT](https://help.openai.com/pt-br/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), do [Claude](https://support.claude.com/pt/articles/8241126) e do [Gemini](https://support.google.com/gemini/answer/14903178?hl=pt-BR).

Ao anexar um arquivo, você envia o conteúdo dele a esse serviço. O comando `repomix` deixa de fora os arquivos nos quais encontra tipos conhecidos de segredos, mas não consegue encontrar todos, então confira o arquivo antes de compartilhar código privado. Consulte [Segurança](/pt-br/guide/security).

A IA analisará todo o seu código-fonte e fornecerá insights abrangentes:

![Uso do Arquivo Repomix 1](/images/docs/repomix-file-usage-1.png)

Ao discutir mudanças específicas, a IA pode ajudar a gerar código. Com recursos como o Artifacts do Claude, você pode até receber vários arquivos interdependentes:

![Uso do Arquivo Repomix 2](/images/docs/repomix-file-usage-2.png)

## Por que Repomix?

O Repomix pode ser usado com qualquer serviço de assinatura como ChatGPT, Claude, Gemini ou Grok, sem se preocupar com custos extras. Ao fornecer o contexto completo do código, ele elimina a necessidade de explorar arquivos um por um, tornando a análise mais rápida e precisa.

Com toda a base de código disponível como contexto, o Repomix possibilita diversas aplicações: planejamento de implementação, investigação de bugs, verificações de segurança de bibliotecas de terceiros, geração de documentação e muito mais.

## Principais Recursos

- **Saída Otimizada para IA**: Formata seu código-fonte para fácil processamento por IA
- **Contagem de Tokens**: Rastreia o uso de tokens para limites de contexto de LLM
- **Integração com Git**: Respeita seus arquivos `.gitignore` e `.git/info/exclude`
- **Focado em Segurança**: Detecta informações sensíveis
- **Múltiplos Formatos de Saída**: Escolha entre texto simples, XML ou Markdown

## O que vem a seguir?

- [Guia de Instalação](/pt-br/guide/installation): Diferentes maneiras de instalar o Repomix
- [Guia de Uso](/pt-br/guide/usage): Aprenda sobre recursos básicos e avançados
- [Configuração](/pt-br/guide/configuration): Personalize o Repomix para suas necessidades
- [Recursos de Segurança](/pt-br/guide/security): Aprenda sobre verificações de segurança
- [Formatos de Saída](/pt-br/guide/output): Escolha o melhor formato para seu modelo de IA
- [Servidor MCP](/pt-br/guide/mcp-server): Integre o Repomix diretamente com assistentes de IA

## Comunidade

Junte-se à nossa [comunidade Discord](https://discord.gg/wNYzTwZFku) para:
- Obter ajuda com o Repomix
- Compartilhar suas experiências
- Sugerir novos recursos
- Conectar-se com outros usuários

## Suporte

Encontrou um bug ou precisa de ajuda?
- [Abra um problema no GitHub](https://github.com/yamadashy/repomix/issues)
- Junte-se ao nosso servidor Discord
- Verifique a [documentação](https://repomix.com)
