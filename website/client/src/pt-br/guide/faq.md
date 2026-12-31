---
title: FAQ e solução de problemas
description: Respostas para perguntas comuns sobre Repomix, repositórios privados, suporte a C# e Python, agentes compatíveis com MCP, formatos de saída, redução de tokens, segurança e fluxos de IA.
---

# FAQ e solução de problemas

Esta página ajuda a escolher o fluxo de trabalho correto do Repomix, reduzir saídas grandes e preparar contexto de codebase para assistentes de IA.

## Perguntas frequentes

### Para que serve o Repomix?

O Repomix empacota um repositório em um único arquivo amigável para IA. Você pode fornecer contexto completo da codebase para ChatGPT, Claude, Gemini e outros assistentes em revisões, investigação de bugs, refatoração, documentação e onboarding.

### Ainda preciso do Repomix com Claude Code, Grok Build (antigo Cursor) ou um conector do GitHub?

Muitas vezes, não. Agentes de programação como Claude Code e Grok Build (antigo Cursor) pesquisam e leem os arquivos do seu projeto enquanto trabalham, então você não precisa empacotá-lo antes para editar e depurar no dia a dia. Se o seu código está no GitHub e o seu chat de IA consegue se conectar a ele, o conector também pode bastar.

O Repomix é útil quando:

- **A IA não consegue acessar o código.** Por exemplo, você usa um chat sem conector ou um modelo local, ou o código não está no GitHub.
- **Você quer escolher exatamente o que o modelo lê**, ou dar a mesma entrada a vários modelos ou pessoas.
- **A pergunta é sobre a base de código inteira**, como a arquitetura, e o arquivo empacotado cabe na janela de contexto.

O arquivo empacotado é um retrato do momento, então empacote de novo quando o código mudar.

Você também pode usar os dois: com o [servidor MCP](/pt-br/guide/mcp-server) ou os [plugins do Claude Code](/pt-br/guide/claude-code-plugins), um agente pode executar o Repomix por conta própria, por exemplo para ler um repositório do GitHub que você não clonou.

### Qual é a diferença entre o Repomix e o gitingest?

Os dois transformam um repositório ou uma pasta local em texto para um LLM. Eles diferem em como são executados e no que mais podem fazer. Para uma olhada rápida em um repositório público do GitHub, qualquer um dos dois serve.

O [Gitingest](https://github.com/coderamp-labs/gitingest) é a melhor escolha quando você quer:

- abrir um repositório trocando `hub` por `ingest` na URL do GitHub
- empacotar uma única pasta informando a URL dela no GitHub (o Repomix ignora a pasta na URL e precisa de `--include`)
- ler um repositório privado no navegador com um token do GitHub (o repomix.com aceita apenas URLs de repositórios públicos)
- chamá-lo a partir do Python ou de um notebook Jupyter

O Repomix é a melhor escolha quando você quer:

- reduzir o código à sua estrutura com [`--compress`](/pt-br/guide/code-compress), ou dividir a saída em vários arquivos
- que os arquivos sejam verificados em busca de [segredos](/pt-br/guide/security) ao executar o comando
- escolher entre XML, Markdown, JSON e texto simples
- deixar um agente de IA empacotar código e pesquisar nele por meio de um [servidor MCP](/pt-br/guide/mcp-server)

### O Repomix funciona com repositórios privados?

Sim. Execute o Repomix localmente em um checkout que sua máquina já consegue acessar:

```bash
repomix
```

Revise o arquivo gerado antes de compartilhá-lo com qualquer serviço externo de IA.

### Ele processa repositórios públicos do GitHub sem clonar?

Sim. Use `--remote` com shorthand ou URL completa:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Uma URL do GitHub pode indicar um branch, uma tag ou um commit. Se ela incluir o caminho de uma subpasta, a CLI mostra um aviso, ignora o caminho e empacota o repositório inteiro. Use `--include "path/**"` para selecionar uma pasta.

### Qual formato de saída devo escolher?

Use XML por padrão. Use Markdown para conversas legíveis, JSON para automação e texto simples para máxima compatibilidade.

```bash
repomix --style markdown
repomix --style json
```

Veja [Formatos de saída](/pt-br/guide/output).

### Como altero o formato de saída?

Use a opção `--style`:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Veja [Formatos de Saída](/pt-br/guide/output) para uma comparação detalhada.

### Posso adicionar instruções personalizadas para o assistente de IA?

Sim. Use `output.instructionFilePath` em `repomix.config.json` ou forneça um texto de cabeçalho para que a saída inclua orientações específicas do projeto. Isso é útil para padrões de código, notas de arquitetura, objetivos de revisão e requisitos de resposta.

Veja exemplos em [Instruções Personalizadas](/pt-br/guide/custom-instructions).

## Reduzindo tokens

### O arquivo gerado está grande demais. O que fazer?

Empacote apenas as pastas relacionadas à sua pergunta e depois reduza o que sobrar. Se a sua ferramenta de IA indicar tokens demais ou o arquivo não couber na janela de contexto, siga estas etapas em ordem e pare assim que couber.

1. **Meça.** `repomix --token-count-tree 1000` mostra as pastas e os arquivos com 1.000 tokens ou mais. O total aparece em **Pack Summary**. Por padrão, o Repomix conta tokens com uma codificação da OpenAI (`o200k_base`). Para Claude, Gemini e outros modelos, o número é uma estimativa, então deixe uma folga.
2. **Restrinja.** Mantenha o que a pergunta precisa e deixe de fora testes, arquivos gerados e dados: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Comprima.** `--compress` mantém a estrutura do código e deixa de fora o corpo da maioria das funções. Pode reduzir os tokens do seu código em até 70%, mas a maioria dos repositórios empacotados por inteiro economiza menos. Arquivos em linguagens sem suporte não são comprimidos. Não use quando o modelo precisar ler a lógica, por exemplo para encontrar um bug ou reescrever uma função. Você também pode [comprimir apenas algumas pastas](/pt-br/guide/configuration#niveis-de-inclusao-por-arquivo).
4. **Remova os comentários.** Adicione `--remove-comments` se os comentários não disserem ao modelo nada de que ele precise.
5. **Divida.** `--split-output 1mb` ajuda quando a ferramenta recusa o arquivo por causa do tamanho em MB. Enviar todas as partes juntas não economiza tokens.
6. **Defina um limite.** Com `--token-budget 100000`, o Repomix grava a saída e depois termina com um erro se o total passar de 100.000 tokens. Use em scripts e na CI para perceber quando a saída cresce demais.

### O que `--compress` faz?

`--compress` preserva estruturas importantes como imports, exports, classes, funções e interfaces, removendo muitos detalhes de implementação. É útil quando o modelo precisa entender a arquitetura.

### Devo remover os comentários?

Use `--remove-comments` quando os comentários atrapalharem ou consumirem tokens demais. Mantenha os comentários que contêm conhecimento do domínio, contratos de API, avisos ou motivos importantes da implementação.

Veja [Remoção de Comentários](/pt-br/guide/comment-removal) para o comportamento suportado.

## Segurança e privacidade

### A CLI envia meu código?

A CLI do Repomix roda localmente e escreve um arquivo de saída na sua máquina. O site e a extensão de navegador têm fluxos diferentes; consulte a [Política de privacidade](/pt-br/guide/privacy).

### Como o Repomix evita incluir segredos?

O Repomix usa verificações baseadas em Secretlint. Trate isso como uma camada extra e sempre revise a saída.

### Devo enviar uma base de código privada inteira para um assistente de IA?

Envie apenas o código que sua organização permite compartilhar com esse provedor de IA. Em projetos sensíveis, use um padrão include mais restrito, remova arquivos desnecessários e revise a saída gerada. Se possível, use controles corporativos ou modelos locais aprovados pela sua equipe.

## Solução de problemas

### Por que faltam arquivos na saída?

O Repomix respeita `.gitignore`, regras ignore padrão e padrões personalizados. Verifique `repomix.config.json`, `--ignore` e suas regras git. Os arquivos de lock mais comuns são ignorados por padrão. O Repomix também deixa de fora o conteúdo de arquivos binários, de arquivos com mais de 50 MB (o limite padrão, configurável com `input.maxFileSize`) e de arquivos em que a verificação de segurança encontra um segredo.

Com as configurações padrão do Git, `git ls-files | repomix --stdin` ignora sem avisar os arquivos com caracteres não ASCII no nome, como `configuração.ts`. Use `git -c core.quotePath=false ls-files | repomix --stdin` no lugar.

### Por que o Repomix incluiu arquivos que eu não queria?

Adicione um padrão ignore:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Para aplicá-lo em todas as execuções, salve os padrões ignore em `repomix.config.json`.

### O Repomix falha com `toSorted is not a function` ou `No such built-in module`

Sua versão do Node.js é antiga demais. Verifique com `node --version` e instale uma versão que atenda aos [requisitos de sistema](/pt-br/guide/installation#requisitos-de-sistema). Siga essa página mesmo que um aviso no terminal mencione o Node.js 20.

### Por que `npx repomix` executa uma versão antiga ou falha com `Cannot find module`?

- **Versão antiga**: `npx repomix` usa a cópia instalada no projeto ou globalmente, se houver uma. Execute `npx repomix@latest` ou atualize essa cópia.
- **`Cannot find module` com `_npx` no caminho**: a cópia salva pelo npx provavelmente está incompleta. Execute `npm config get cache`, apague a pasta `_npx` dentro da pasta exibida e tente de novo. `npm cache clean --force` não remove `_npx`.

### `--remote` falha com `Failed to clone repository`

Veja as linhas abaixo do erro:

- **`not found` ou `could not read Username`**: a URL está errada ou o Git no seu computador não consegue acessar o repositório. Verifique se `git ls-remote <URL do repositório>` funciona sem pedir usuário ou senha. Veja [Repositórios privados](/pt-br/guide/remote-repository-processing#repositorios-privados).
- **Nada depois de `Cloning into '...'`**: provavelmente o Repomix interrompeu o Git ao atingir o limite de 30 segundos. Isso acontece quando o repositório é grande, a conexão é lenta, o servidor não responde ou o SSH está esperando uma resposta, por exemplo, se deve confiar em um novo host. Clone o repositório você mesmo e execute o Repomix dentro dele:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Para empacotar uma branch ou tag específica, adicione `--branch <nome>` ao `git clone`.

  Faça isso apenas com repositórios em que você confia, porque o Repomix [carrega o arquivo de configuração](/pt-br/guide/remote-repository-processing#seguranca) da pasta em que é executado.

### `Output size exceeds JavaScript string limit`

A saída é grande demais para ser gerada em um único arquivo. O erro lista os maiores arquivos. Use `--ignore` para deixar de fora os que não forem necessários. Se precisar de tudo, tente `--split-output 50mb`, que grava vários arquivos. Se o erro continuar, empacote uma pasta por vez. Para um chat de IA, será preciso [reduzir bem mais a saída](#o-arquivo-gerado-esta-grande-demais-o-que-fazer).

### O Repomix está muito lento, parece travado ou termina com `Killed`

Primeiro execute `npx repomix@latest`, porque algumas versões antigas podiam travar com certos arquivos. Se isso não resolver:

- **Arquivos demais ou grandes demais**: a causa mais comum são dados e arquivos gerados. Deixe-os de fora com `--ignore` ou empacote só uma pasta, por exemplo com `repomix src`.
- **Lento com `--compress`**: arquivos grandes demoram muito mais para comprimir. Deixe esses arquivos de fora ou execute o Repomix sem `--compress`.
- **`Killed` ou código de saída 137**: o processo foi encerrado externamente, em geral porque usou memória demais. Isso é comum no Docker e na CI. Empacote menos arquivos ou aumente o limite de memória.

O arquivo exibido na linha de progresso nem sempre é o que causa o problema. Se você encontrar o arquivo responsável, deixe-o de fora e [relate o problema](https://github.com/yamadashy/repomix/issues).

### Como tornar a saída reproduzível para a equipe?

Crie e versione uma configuração compartilhada:

```bash
repomix --init
```

### Como posso usar o Repomix na CI?

Use a integração com o GitHub Actions para gerar a saída empacotada como parte de um workflow. Isso é útil para revisão automatizada, criação de artefatos ou análise com IA em pipelines controlados. A action oficial comprime o código por padrão, por isso deixa de fora o corpo da maioria das funções. Para desativar a compressão, defina `compress: false` e confira se `output.compress` e `output.patterns` não a ativam de novo no seu arquivo de configuração.

Veja [Usando o Repomix com GitHub Actions](/pt-br/guide/github-actions).

## Perguntas frequentes adicionais

### O Repomix funciona com C#, Python, Java, Go, Rust ou outras linguagens?

Sim. O Repomix lê os arquivos do seu projeto e os formata para ferramentas de IA, então pode empacotar repositórios escritos em qualquer linguagem de programação. A CLI requer Node.js 22.18.0 ou superior. Alguns recursos avançados, como compressão de código baseada em Tree-sitter, dependem do suporte de parser para cada linguagem.

### Posso usar o Repomix com Hermes Agent, OpenClaw ou outros agentes compatíveis com MCP?

Sim. O Repomix pode rodar como servidor MCP:

```bash
npx -y repomix --mcp
```

Para Hermes Agent, adicione o Repomix como servidor MCP stdio em `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Para OpenClaw ou outros agentes compatíveis com MCP, use o mesmo command e args onde o agente permitir configurar um servidor MCP stdio externo. Se seu assistente suporta Agent Skills, você também pode usar o [Repomix Explorer Skill](/pt-br/guide/repomix-explorer-skill).

Para o Claude Code, use o plugin dedicado Repomix Explorer:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Ele oferece comandos de barra como `/repomix-explorer:explore-local`. Veja [Plugins do Claude Code](/pt-br/guide/claude-code-plugins).

### Como uso o Repomix para ajudar um assistente de IA a entender uma nova biblioteca ou framework?

Empacote o repositório da biblioteca ou sua documentação e entregue a saída ao assistente de IA como material de referência:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Para uso repetido, você pode gerar um diretório Agent Skills reutilizável:

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### Como excluo CSS, testes, saída de build ou outros arquivos ruidosos?

Use `--ignore` para comandos pontuais:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Use `--include` quando quiser manter apenas caminhos específicos de código-fonte ou documentação:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

### Existe limite de tamanho de repositório?

A CLI não tem um limite fixo de tamanho de repositório, mas repositórios muito grandes podem ser limitados por memória, tamanho de arquivo ou limites de upload e contexto da ferramenta de IA. Para projetos grandes, comece com padrões include direcionados, inspecione arquivos com muitos tokens e divida a saída se necessário:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

### Por que `--include` não inclui arquivos de `node_modules`, diretórios de build ou caminhos ignorados?

`--include` restringe os arquivos que o Repomix tenta empacotar, mas as regras de ignore continuam valendo. Arquivos ainda podem ser excluídos por `.gitignore`, `.ignore`, `.repomixignore`, padrões padrão integrados ou `repomix.config.json`. Em casos avançados, opções como `--no-gitignore` ou `--no-default-patterns` podem ajudar, mas use com cuidado porque podem incluir dependências, artefatos de build ou outros arquivos ruidosos.

## Recursos relacionados

- [Uso básico](/pt-br/guide/usage)
- [Opções de linha de comando](/pt-br/guide/command-line-options)
- [Compressão de código](/pt-br/guide/code-compress)
- [Segurança](/pt-br/guide/security)
