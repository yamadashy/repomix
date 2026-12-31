---
title: "Como o Repomix funciona"
description: "O que o Repomix faz com o seu código entre o comando e o arquivo de saída: escolher arquivos, procurar segredos, comprimir, contar tokens e dividir a saída."
---

# Como o Repomix funciona

O Repomix encontra os arquivos de texto do seu projeto, deixa de fora o que não deve entrar, encurta o restante se você pedir e grava tudo em um único arquivo. Ele trabalha com cópias do conteúdo, então os arquivos que você empacota não mudam.

Quando você empacota uma pasta local, tudo isso acontece no seu computador. O Repomix em si não envia seu código para lugar nenhum nem chama um modelo de IA.

## As etapas

1. **[Carregar as configurações](#load-settings)** dos valores padrão, do seu arquivo de configuração e da linha de comando.
2. **[Encontrar os arquivos](#find-files)** e aplicar as regras de exclusão.
3. **[Ler os arquivos](#read-files)**, deixando de fora o conteúdo dos arquivos binários ou muito grandes.
4. **[Procurar segredos](#check-secrets)** e omitir o conteúdo dos arquivos em que algum for encontrado.
5. **[Processar o conteúdo](#process-contents)**, por exemplo removendo comentários ou comprimindo o código.
6. **[Gravar a saída](#write-output)** em um arquivo, ou em vários se você pedir a divisão.
7. **[Contar os tokens](#count-tokens)** e mostrar o resumo.

Algumas etapas se sobrepõem. Por exemplo, a contagem de tokens começa enquanto a saída está sendo gravada, e o total fica pronto depois disso.

## Exemplo

Este pequeno projeto tem um arquivo para cada caso:

```text
shop/
├── .gitignore            contém a linha "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     contém uma chave privada
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

O `src/cart.ts` é assim:

```typescript
import { Item } from './item';

// Os preços estão em centavos
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Execute o Repomix na pasta `shop` com duas opções que encurtam o código:

```bash
repomix --remove-comments --compress
```

Este é o `repomix-output.xml`, sem o resumo do início:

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

| Arquivo | O que aconteceu | Etapa |
|---|---|---|
| `node_modules/`, `debug.log` | Ignorados, então não aparecem em lugar nenhum | 2 |
| `assets/logo.png` | É binário, então só o caminho é listado | 3 |
| `config/deploy.pem` | Contém uma chave privada, então o conteúdo é omitido | 4 |
| `src/cart.ts` | O comentário e o corpo da função foram omitidos | 5 |
| `src/item.ts` | Sem alterações, porque a compressão mantém os tipos | 5 |

Sem as duas opções, o `src/cart.ts` apareceria completo.

## O que cada etapa faz

### 1. Carregar as configurações {#load-settings}

O Repomix parte dos valores padrão, aplica o seu arquivo de configuração e depois as opções da linha de comando. Ele usa o arquivo de configuração do diretório atual ou, se não houver, o global. Para a mesma configuração, a linha de comando prevalece sobre o arquivo de configuração. Os padrões de `--include` e `--ignore` são somados aos do arquivo de configuração.

Veja [Configuração](/pt-br/guide/configuration) e [Opções de linha de comando](/pt-br/guide/command-line-options).

### 2. Encontrar os arquivos {#find-files}

O Repomix percorre a pasta. Se você definir padrões de inclusão, com `--include` ou no arquivo de configuração, ele pega apenas os arquivos que correspondem a algum deles. Depois, deixa de fora tudo o que corresponder a:

- a lista embutida, como `node_modules` e arquivos de lock
- `.gitignore`, `.ignore` e `.repomixignore`
- seus próprios padrões de exclusão

As regras de exclusão também valem para os arquivos que correspondem a um padrão de inclusão. Um arquivo não precisa ter sido commitado no Git para ser empacotado. O Repomix também deixa de fora o próprio arquivo de saída. Com `--include-diffs`, os diffs ainda podem mostrar alterações em arquivos excluídos.

Veja [Padrões de inclusão](/pt-br/guide/configuration#padroes-de-inclusao) e [Padrões de ignorar](/pt-br/guide/configuration#padroes-de-ignorar).

### 3. Ler os arquivos {#read-files}

O Repomix omite o conteúdo de:

- arquivos binários, como imagens e arquivos compactados
- arquivos com mais de 50 MB, limite que você pode mudar com `input.maxFileSize`
- arquivos que ele não consegue decodificar como texto

Em uma pasta local, os caminhos desses arquivos continuam na estrutura de diretórios.

Se o seu arquivo de configuração definir [processadores de arquivos](/pt-br/guide/configuration#processadores-de-arquivos), seus próprios comandos convertem os arquivos correspondentes neste momento, antes da busca por segredos. Com `--include-diffs` ou `--include-logs`, o Repomix também lê do Git as alterações ou o histórico de commits.

Veja [Tratamento de arquivos binários](/pt-br/guide/configuration#tratamento-de-arquivos-binarios).

### 4. Procurar segredos {#check-secrets}

O Repomix usa o [Secretlint](https://github.com/secretlint/secretlint) para procurar segredos como chaves de API, tokens de acesso e chaves privadas. Se encontrar algum, ele omite o conteúdo do arquivo e mostra o nome dele no terminal. Nos diffs e logs do Git, ele apenas exibe um aviso e os mantém na saída.

A verificação vem ativada por padrão. Mesmo assim, revise a saída antes de compartilhá-la.

Veja [Segurança](/pt-br/guide/security).

### 5. Processar o conteúdo {#process-contents}

Por padrão, o Repomix mantém o texto de cada arquivo e remove apenas os espaços em branco no início e no fim. As opções abaixo mudam mais coisas e são aplicadas nesta ordem:

1. `--remove-comments` [remove os comentários](/pt-br/guide/comment-removal) nas linguagens suportadas.
2. `--compress` analisa o código com o Tree-sitter, mantém a estrutura e deixa de fora o corpo da maioria das funções. Isso pode reduzir os tokens do seu código em até 70%. Arquivos em linguagens não suportadas não são comprimidos. Veja [Compressão de código](/pt-br/guide/code-compress).
3. `--truncate-base64` encurta strings longas em Base64.
4. `--remove-empty-lines` remove as linhas vazias.
5. `--output-show-line-numbers` adiciona números de linha, exceto nos arquivos que você escolheu comprimir.

Para comprimir só algumas pastas, ou para listar uma pasta sem o conteúdo, use os [níveis de inclusão por arquivo](/pt-br/guide/configuration#niveis-de-inclusao-por-arquivo).

### 6. Gravar a saída {#write-output}

A saída tem um breve resumo, a estrutura de diretórios e, em seguida, o conteúdo de cada arquivo sob o respectivo caminho. Os diffs e logs do Git vêm depois dos arquivos, se você os pediu. Quando há histórico do Git disponível, os arquivos alterados com mais frequência ficam por último.

O padrão é XML, em `repomix-output.xml`. Você pode escolher outro [formato de saída](/pt-br/guide/output), exibir o resultado no terminal com `--stdout` ou também copiá-lo para a área de transferência com `--copy`.

Com `--split-output 1mb`, o Repomix grava arquivos numerados que não passam desse tamanho. Ele mantém as pastas juntas quando possível e nunca corta um arquivo ao meio. Se um único arquivo for grande demais para uma parte, o Repomix para com um erro. Cada parte tem o próprio resumo e lista apenas os arquivos que contém. Veja [Dividir saída em múltiplos arquivos](/pt-br/guide/usage#dividir-saida-em-multiplos-arquivos).

### 7. Contar os tokens {#count-tokens}

O Repomix conta os tokens no seu computador, por padrão com a codificação `o200k_base` da OpenAI. Para outros modelos, como Claude ou Gemini, o número é uma estimativa. O total abrange toda a saída, incluindo o resumo e a estrutura de diretórios.

O `--token-budget` é verificado depois que a saída é gravada. Se o total passar do limite, o comando termina com um erro, mas o arquivo de saída é mantido.

Veja [Otimização da contagem de tokens](/pt-br/guide/usage#otimizacao-da-contagem-de-tokens) e [o que fazer quando o arquivo está grande demais](/pt-br/guide/faq#o-arquivo-gerado-esta-grande-demais-o-que-fazer).

## O que muda com um repositório remoto

Com `--remote`, o Repomix primeiro baixa o repositório para uma pasta temporária no seu computador e depois executa ali as mesmas etapas. As diferenças são estas:

- **Rede**: o Repomix baixa um arquivo compactado do GitHub quando possível; caso contrário, clona o repositório com o Git. As etapas seguintes rodam no seu computador.
- **Configurações**: o `repomix.config.*` do próprio repositório não é carregado, a menos que você [escolha confiar nele](/pt-br/guide/security#remote-repository-config-trust). As opções da linha de comando continuam valendo, e sua configuração global só é usada quando a do repositório não é carregada.
- **Processadores de arquivos**: os [processadores de arquivos](/pt-br/guide/configuration#processadores-de-arquivos) só são executados se você confiar na configuração do repositório, mesmo que estejam definidos na sua configuração global.
- **Informações do Git**: diffs, logs e ordenação por frequência de alterações não estão disponíveis.
- **Arquivos binários**: quando o repositório vem como arquivo compactado do GitHub, os arquivos com extensão binária, como `.png`, também ficam fora da estrutura de diretórios.
- **Saída**: o resultado é salvo no seu diretório atual, e a pasta temporária é excluída.

Veja [Transforme um repositório GitHub em um único arquivo de texto](/pt-br/guide/remote-repository-processing).

O [repomix.com](https://repomix.com/pt-br/) é diferente: lá, o empacotamento é feito em um servidor. A [Política de Privacidade](/pt-br/guide/privacy) explica como ele trata seus arquivos.

## Recursos relacionados

- [Uso básico](/pt-br/guide/usage) - Comandos para tarefas comuns
- [FAQ e solução de problemas](/pt-br/guide/faq) - Por que faltam arquivos e como reduzir a saída
- [Usando Repomix como biblioteca](/pt-br/guide/development/using-repomix-as-a-library) - Execute o Repomix a partir do seu próprio código
