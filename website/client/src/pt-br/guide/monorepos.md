---
title: "Monorepos e repositórios grandes"
description: "Empacote um único pacote de um monorepo com o Repomix, adicione as dependências internas, prepare os arquivos de configuração e de ignore, reduza tokens e execute na CI."
---

# Monorepos e repositórios grandes

Execute o Repomix na raiz do monorepo e escolha os pacotes com `--include`:

```bash
repomix --include "packages/client/**"
```

Os exemplos desta página usam os nomes de pastas do [tRPC](https://github.com/trpc/trpc), um workspace pnpm. Troque-os pelos seus.

## Empacotar um único pacote

Adicione `--include-full-directory-structure` para mostrar à IA onde o pacote fica no repositório:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Só entra o conteúdo dos arquivos de `packages/client`, mas a árvore de diretórios lista o repositório inteiro. Em um repositório grande, a própria árvore consome muitos tokens, então deixe a opção de fora se a pergunta for só sobre o pacote.

`repomix packages/client` também empacota um único pacote, mas trata essa pasta como a raiz. Os caminhos dos arquivos são relativos a ela (`src/index.ts`), e a árvore não consegue mostrar o restante do repositório.

Para um repositório no GitHub que você não clonou, adicione `--remote owner/repo` ao comando com `--include`. Veja [Processamento de Repositório GitHub](/pt-br/guide/remote-repository-processing).

## Adicionar os pacotes internos dos quais ele depende

O Repomix não segue as dependências entre pacotes, então informe cada pasta:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Para encontrá-las, procure os nomes dos seus próprios pacotes no `package.json` do pacote. Em um workspace pnpm, este comando mostra a pasta do pacote e a de cada pacote do workspace do qual ele depende, direta ou indiretamente ([filtros do pnpm](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Reduzir o conteúdo das dependências

Muitas vezes, a IA precisa do código completo de um pacote e só da estrutura dos outros. Salve a seleção em um arquivo de configuração na raiz, por exemplo `repomix.tanstack.json`:

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

Para listar um pacote na árvore sem o conteúdo dele, use `"directoryStructureOnly": true` em vez de `"compress": true`. Veja [Níveis de inclusão por arquivo](/pt-br/guide/configuration#niveis-de-inclusao-por-arquivo).

## Escolher onde guardar a configuração

O Repomix procura `repomix.config.*` apenas na pasta em que você o executa e, depois, a sua configuração global. Ele não procura nas pastas acima nem na pasta que você passa como argumento, e não mescla a configuração da raiz com a de um pacote.

| Organização | Como executar |
|-------------|---------------|
| Na raiz, um arquivo de configuração por pacote, como acima | Na raiz: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` em cada pacote | No pacote: `cd packages/client && repomix` |

Guarde a configuração na raiz se precisar de vários pacotes ou da árvore de diretórios completa.

`--config` escolhe apenas o arquivo de configuração. A pasta empacotada continua a mesma:

- `include`, `ignore.customPatterns` e `output.patterns` são relativos à pasta empacotada. Uma configuração com `"include": ["src/**"]` funciona dentro de `packages/client`, mas na raiz ela procura uma pasta `src` que esteja ali.
- `output.filePath` é relativo à pasta em que você executa o Repomix.

`--include` se soma aos padrões `include` da configuração, sem substituí-los. Se quiser escolher os pacotes na linha de comando, deixe `include` fora do `repomix.config.json` da raiz.

### Quais arquivos de ignore se aplicam

| Arquivo de ignore | Na raiz com `--include` | Dentro do pacote, ou com `repomix packages/client` |
|-------------------|-------------------------|-----------------------------------------------------|
| `.gitignore` na raiz | Aplica-se | Aplica-se |
| `.repomixignore` ou `.ignore` na raiz | Aplica-se | **Não se aplica** |
| Qualquer um deles no pacote | Aplica-se a esse pacote | Aplica-se |

Se você executa o Repomix dentro dos pacotes, coloque as regras de que cada um precisa no próprio `.repomixignore` dele.

## Encontrar e cortar o que consome tokens

Primeiro meça os tokens do pacote e depois deixe de fora o que a pergunta não exige:

```bash
# Pastas e arquivos com 3.000 tokens ou mais
repomix --include "packages/client/**" --token-count-tree 3000

# Deixar os testes de fora e falhar se o resultado ainda passar de 60.000 tokens
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Se ainda estiver grande demais, comprima as dependências como mostrado acima antes de comprimir o pacote sobre o qual você está perguntando. [O arquivo gerado está grande demais](/pt-br/guide/faq#o-arquivo-gerado-esta-grande-demais-o-que-fazer) explica as outras etapas e quando `--compress` e `--split-output` ajudam.

## Empacotar apenas o que mudou em um pacote

Na raiz, este comando empacota o conteúdo completo dos arquivos de um pacote que diferem da `main`:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Se não houver arquivos alterados para empacotar, o Repomix termina com um erro. Para arquivos novos e configurações com `include`, veja [Empacotar Apenas Suas Alterações](/pt-br/guide/usage#empacotar-apenas-suas-alteracoes).

`--include-diffs` e `--include-logs` abrangem o repositório inteiro, mesmo quando você empacota um único pacote.

## Empacotar um único pacote na CI

Este workflow do GitHub Actions roda quando um pull request altera o pacote e falha se a saída passar do limite de tokens:

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

Ele usa `npx` porque a [action do Repomix](/pt-br/guide/github-actions) executa primeiro `npm install` na raiz. Essa etapa falha se o `package.json` da raiz tiver dependências `workspace:` ou `catalog:`, como acontece em muitos workspaces pnpm. Em outros repositórios, você pode usar a action com o mesmo valor de `include`. Ela comprime o código por padrão, então defina `compress: false` se quiser o código completo.

## Recursos relacionados

- [Configuração](/pt-br/guide/configuration) - Todas as opções de configuração e regras de ignore
- [Opções de Linha de Comando](/pt-br/guide/command-line-options) - Referência completa da CLI
- [Compressão de Código](/pt-br/guide/code-compress) - O que `--compress` mantém e o que deixa de fora
