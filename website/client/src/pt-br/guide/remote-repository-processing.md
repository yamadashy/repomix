---
title: "Transforme um repositório GitHub em um único arquivo de texto"
description: "Transforme um repositório GitHub em um único arquivo para anexar ao ChatGPT, Claude ou Gemini. Cole a URL no repomix.com ou rode um comando se for privado."
---

# Transforme um repositório GitHub em um único arquivo de texto

O Repomix reúne o código e os outros arquivos de texto de um repositório GitHub em um único arquivo que você pode anexar ao ChatGPT, Claude, Gemini ou outra ferramenta de IA. O arquivo começa com um breve resumo e a árvore de diretórios, seguidos do conteúdo de cada arquivo abaixo do respectivo caminho.

Há duas maneiras de obtê-lo:

- **No navegador**: abra o [repomix.com](https://repomix.com/pt-br/), cole a URL do repositório, clique em **Pack** e depois em **Download**. Isso funciona com repositórios públicos.
- **No seu computador**: execute este comando. Ele precisa do Node.js e também funciona com repositórios privados aos quais você tem acesso. Se você só tem acesso por SSH, use o [endereço SSH](#repositorios-privados).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  O resultado é o arquivo `repomix-output.xml` no diretório atual.

## No repomix.com, sem instalar nada

Os três botões ao lado do campo de entrada definem o que você vai empacotar:

| Entrada | O que informar | Limite |
|---|---|---|
| URL do repositório | `https://github.com/owner/repo`, ou apenas `owner/repo` | Somente repositórios públicos |
| Pasta | Uma pasta do seu computador | 10 MB após a compactação |
| Arquivo ZIP | Um arquivo `.zip` | 10 MB |

- **Branch ou tag**: cole o endereço da página do branch, como `https://github.com/owner/repo/tree/develop`. Para um commit, ou um branch ou tag com `/` no nome, use a [linha de comando](#selecao-de-branch-e-commit).
- **Parte de um repositório**: digite um padrão como `src/**` em **Include Patterns**. Uma pasta na URL é ignorada, e o repositório inteiro é empacotado.
- **Depois de empacotar uma URL**: abra a aba **File Selection**, desmarque os arquivos de que não precisa e clique em **Re-pack Selected**.
- **Tamanho da pasta**: seu navegador compacta a pasta antes de enviá-la, e o limite se aplica ao tamanho compactado. Tudo o que está na pasta conta, inclusive `node_modules`. Se ela for grande demais, escolha uma pasta menor ou use a linha de comando.
- **Conteúdo de pastas e arquivos ZIP**: no máximo 10.000 arquivos e pastas, e 100 MB antes da compactação.
- **Repositórios grandes**: o empacotamento pode exceder o tempo limite. Restrinja-o com **Include Patterns**. Se o tempo limite ainda for excedido, use a linha de comando.

Pastas e arquivos ZIP são enviados ao servidor do Repomix e excluídos após o processamento. Se o código não puder sair do seu computador, use a linha de comando. Consulte a [Política de Privacidade](/pt-br/guide/privacy).

O repomix.com executa a [verificação de segredos](/pt-br/guide/security) em pastas e arquivos ZIP, mas não em URLs de repositórios, porque esses repositórios já são públicos.

### Link que abre um repositório diretamente

Acrescente `?repo=` ao endereço. A página começa a empacotar assim que é aberta:

```text
https://repomix.com/pt-br/?repo=owner/repo
```

Você pode adicionar opções com `&`:

```text
https://repomix.com/pt-br/?repo=owner/repo&format=markdown&include=src/**
```

| Parâmetro | Valor |
|---|---|
| `repo` | `owner/repo` ou uma URL completa |
| `format` | `xml` (padrão), `markdown` ou `plain` |
| `include` | Arquivos a incluir, separados por vírgulas |
| `ignore` | Arquivos a deixar de fora, separados por vírgulas |
| `compress` | `true` para manter principalmente a estrutura do código, consulte [Compressão de Código](/pt-br/guide/code-compress) |
| `removeComments` | `true` para remover comentários |

Para as demais opções, configure-as na página e copie o endereço do navegador. Ele muda à medida que você edita. Os arquivos que você desmarca em **File Selection** não são salvos no endereço.

## Com um único comando

```bash
# Usando atalho do GitHub
npx repomix@latest --remote owner/repo

# Usando URL completa
npx repomix@latest --remote https://github.com/owner/repo
```

Se você [instalou o Repomix](/pt-br/guide/installation), escreva `repomix` no lugar de `npx repomix@latest`, como nos exemplos abaixo.

Você também pode passar o atalho `owner/repo` diretamente, sem `--remote`:

```bash
repomix yamadashy/repomix
```

Como `owner/repo` também se parece com um caminho local relativo, o Repomix só o trata como um repositório remoto quando não existe nenhum arquivo ou diretório local com esse nome e o repositório está acessível no GitHub. Um caminho local existente sempre tem precedência; para forçar o tratamento local de um caminho no formato `owner/repo`, prefixe-o com `./` (por exemplo, `repomix ./owner/repo`). Se o argumento corresponder ao padrão mas o repositório não puder ser acessado (por exemplo, um repositório privado ou um erro de digitação), o Repomix volta a tratá-lo como um caminho local.

## O que fazer com o arquivo

Anexe o arquivo a um novo chat e diga o que você quer saber. [Envie sua base de código para o ChatGPT, Claude ou Gemini](/pt-br/guide/#give-your-codebase-to-an-ai) mostra o que escrever na primeira mensagem, e [Exemplos de Prompts](/pt-br/guide/prompt-examples) traz prompts para copiar.

## Se o arquivo for grande demais

Empacote apenas as pastas relacionadas à sua pergunta, como mostra a próxima seção. Para outras maneiras de reduzir o arquivo, consulte [O arquivo gerado está grande demais](/pt-br/guide/faq#o-arquivo-gerado-esta-grande-demais-o-que-fazer).

## Empacotar apenas parte de um repositório

Use `--include`, com aspas em volta do padrão:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Uma pasta na URL, como `/tree/main/src`, não restringe o resultado. O Repomix obtém o branch a partir dela e empacota o repositório inteiro.

## Seleção de Branch e Commit

```bash
# Branch específico
repomix --remote user/repo --remote-branch main

# Tag
repomix --remote user/repo --remote-branch v1.0.0

# Hash do commit
repomix --remote user/repo --remote-branch 935b695
```

O Repomix usa um arquivo compactado do GitHub quando disponível. Caso contrário, clona o repositório (geralmente com profundidade 1) e remove `.git`. Nos dois casos, o arquivo gerado contém uma única versão do repositório, sem o histórico do Git. A ordenação por frequência de alterações, `--include-diffs` e `--include-logs` não têm efeito com `--remote`, mesmo com `--remote-trust-config`. Para usá-los, clone o repositório e execute `repomix` dentro dele. Por padrão, os arquivos alterados com mais frequência nos últimos 100 commits aparecem então por último. Para incluir diffs e logs, adicione `--include-diffs` e `--include-logs`. Faça isso apenas com repositórios em que você confia: dentro de um clone, o Repomix carrega o arquivo `repomix.config.*` desse repositório, que pode executar código no seu computador.

## Repositórios privados

A linha de comando pode empacotar um repositório privado se o Git do seu computador já tiver acesso a ele, por SSH ou por credenciais salvas:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` também funciona se o Git já conseguir clonar o repositório por HTTPS. Caso contrário, use o endereço SSH como acima. O Repomix não pede senha. Se você já tem uma cópia do repositório, execute `repomix` dentro dessa pasta.

## Repositórios fora do GitHub

`--remote` também funciona com GitLab, Bitbucket e Codeberg, e com GitLab auto-hospedado. Use a URL completa, porque `owner/repo` sempre se refere ao GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Branch, tag ou commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

No GitLab e no Bitbucket, você também pode colar o endereço da lista de arquivos de uma branch ou tag:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

O Repomix clona esses repositórios, portanto o Git precisa estar instalado.

O repomix.com também aceita a URL `https://` de um repositório público nesses hosts.

## Controle de Saída

```bash
# Local de saída personalizado
repomix --remote user/repo -o custom-output.xml

# Com formato Markdown
repomix --remote user/repo --style markdown

# Remover comentários
repomix --remote user/repo --remove-comments
```

## Uso com Docker

```bash
# Processar e enviar para o diretório atual
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# Enviar para um diretório específico
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Requisitos

- Node.js, consulte [Instalação](/pt-br/guide/installation#requisitos-de-sistema)
- Conexão com a internet
- Git, para repositórios privados, para hosts que não sejam o GitHub, para `owner/repo` sem `--remote` e quando o download direto do GitHub falha

## Segurança

Por questões de segurança, os arquivos de configuração (`repomix.config.*`) de repositórios remotos não são carregados por padrão. Isso impede que repositórios não confiáveis executem código por meio de arquivos de configuração como `repomix.config.ts`.

Suas configurações globais e opções de CLI continuam sendo aplicadas normalmente.

Para confiar na configuração de um repositório remoto:

```bash
# Usando flag da CLI
repomix --remote user/repo --remote-trust-config

# Usando variável de ambiente
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` concede à configuração do repositório remoto o mesmo nível de confiança da sua própria máquina. Uma configuração confiável pode **executar comandos arbitrários** (via `input.processors`) e **ler arquivos locais fora do repositório** (por exemplo, via `output.instructionFilePath` ou padrões de inclusão que usam `../`). Use-a apenas para repositórios em que você confia totalmente e que já revisou, com o mesmo cuidado que teria antes de executar um `npm install` ou um `Makefile` vindo de uma fonte desconhecida.
:::

### Prompt de confirmação

Quando você confia na configuração de um repositório em um terminal interativo, o repomix mostra a configuração que está prestes a ser executada e pede que você confirme antes de carregá-la:

- **Sim, só desta vez**: confia apenas nesta execução.
- **Sim, e não perguntar novamente para este repositório**: lembrado até que seus arquivos temporários sejam limpos, e apenas enquanto esse arquivo de configuração permanecer inalterado (um arquivo de configuração editado solicita confirmação novamente). Observe que isso cobre apenas o arquivo de configuração em si: uma configuração `.ts` / `.js` pode importar outros arquivos, e esses não fazem parte dessa verificação.
- **Não**: aborta sem executar a configuração.

O prompt é ignorado quando você passa `--force`, em shells não interativos como CI (a configuração é considerada confiável como antes, mantendo a automação existente funcionando), ou depois que você escolher sempre confiar nesse repositório.

Para conhecer o modelo de confiança completo (o que uma configuração confiável pode fazer, como a configuração exibida é protegida contra adulteração e onde a decisão de "não perguntar novamente" é armazenada), veja [Segurança](/pt-br/guide/security#remote-repository-config-trust).

Ao usar `--config` com `--remote`, um caminho absoluto é obrigatório:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Problemas Comuns

### Problemas de Acesso

- Verifique a grafia do proprietário e do repositório
- No repomix.com, verifique se o repositório é público
- Para um repositório privado, verifique se `git ls-remote <URL do repositório>` funciona no seu computador

## Recursos relacionados

- [Introdução ao Repomix](/pt-br/guide/) - Empacote um projeto local e entregue-o a uma ferramenta de IA
- [Exemplos de Prompts](/pt-br/guide/prompt-examples) - Prompts para usar com o arquivo
- [Opções de Linha de Comando](/pt-br/guide/command-line-options) - Referência completa da CLI incluindo opções `--remote`
- [Configuração](/pt-br/guide/configuration) - Configurar opções padrão para processamento remoto
- [Compressão de Código](/pt-br/guide/code-compress) - Reduzir o tamanho da saída para repositórios grandes
- [Segurança](/pt-br/guide/security) - Como o Repomix lida com detecção de dados sensíveis
