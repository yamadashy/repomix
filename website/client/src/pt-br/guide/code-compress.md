---
title: "Compressão de Código: reduza os tokens enviados à IA"
description: "Reduza em até 70% os tokens do código que você envia a uma IA. A compressão de código do Repomix mantém a estrutura, como imports, assinaturas e tipos, e deixa de fora o corpo da maioria das funções."
---

# Compressão de Código

A compressão de código reduz os tokens que você envia a uma IA: ela mantém a estrutura do seu código e deixa de fora a maior parte da implementação. Use-a quando um modelo precisar ver como uma base de código está organizada, mas não cada linha. Ela não é adequada quando o modelo precisa ler a lógica, por exemplo para encontrar um bug ou reescrever uma função.

> [!NOTE]
> Este é um recurso experimental que estaremos melhorando ativamente com base no feedback dos usuários e no uso no mundo real.

## Uso Básico

Ative a compressão de código usando a flag `--compress`:

```bash
repomix --compress
```

Você também pode usá-la com repositórios remotos:

```bash
repomix --remote user/repo --compress
```

## Como Funciona

O Repomix analisa cada arquivo com o Tree-sitter, mantém as declarações e deixa de fora a maior parte do código dentro das funções.

A compressão mantém:
- Imports
- Assinaturas de funções e métodos
- Classes, interfaces e tipos, com seus campos
- Constantes e valores de enums
- A primeira linha de valores mais longos, como arrays e objetos
- Comentários, incluindo a maioria dos que ficam dentro de funções

A compressão remove:
- Corpos de funções e métodos
- Loops e condições
- A maioria das variáveis locais
- As demais linhas de valores mais longos

`⋮----` separa as partes extraídas.

### Diferenças entre linguagens

As listas acima descrevem o resultado habitual. Por exemplo, uma função escrita em uma única linha pode ser mantida por inteiro.

- **JavaScript e TypeScript**: constantes de nível superior só são mantidas se forem exportadas. Declarações de função e arrow functions com nome são mantidas em qualquer caso.
- **Python**: a maioria das atribuições a variáveis locais também é mantida, mas só a primeira linha.
- **Go e Elixir**: valores longos de variáveis de pacote e atributos de módulo geralmente são mantidos por inteiro.
- **Kotlin**: constantes e propriedades são mantidas sem seus valores.
- **Lua**: constantes locais simples, como números e strings, são omitidas.
- **CSS**: os seletores são mantidos. Declarações em linhas próprias são omitidas.

### Exemplo

Código TypeScript original:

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

Após a compressão:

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

## Economia de tokens

A compressão pode reduzir os tokens do seu código em até 70%, dependendo da linguagem e do estilo do código. Esse valor é uma referência, não um limite fixo, e a maioria dos repositórios empacotados por inteiro economiza menos.

Empacotamos dez repositórios de código aberto por inteiro, com e sem `--compress`, e nove economizaram de 35 a 65%. O décimo, LocalSend, economizou 23%, porque a maior parte do seu código Dart são arquivos de tradução gerados.

Arquivos de teste costumam diminuir mais do que o restante do código. Arquivos em linguagens não suportadas não diminuem. Para ver o resultado no seu projeto, compare o total de tokens com e sem `--compress`.

## Linguagens Suportadas

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

O Repomix identifica a linguagem pela extensão do arquivo.

Nos arquivos Vue, o Repomix processa os blocos `script`, `style` e `template` separadamente. Os arquivos em outras linguagens são incluídos na íntegra.

## Configuração

Você pode ativar a compressão em seu arquivo de configuração:

```json
{
  "output": {
    "compress": true
  }
}
```

A [action do Repomix para GitHub Actions](/pt-br/guide/github-actions) comprime por padrão. Para desativar a compressão, defina `compress: false` e confira se `output.compress` e `output.patterns` não a ativam de novo no seu arquivo de configuração.

## Casos de Uso

A compressão de código é particularmente útil quando:
- Analisando estrutura e arquitetura do código
- Reduzindo contagem de tokens para processamento LLM
- Criando documentação de alto nível
- Compreendendo padrões e assinaturas de código
- Compartilhando designs de API e interface

## Opções Relacionadas

Você pode combinar a compressão com outras opções:
- `--remove-comments`: Remover comentários do código (ver [Remoção de Comentários](/pt-br/guide/comment-removal))
- `--remove-empty-lines`: Remover linhas vazias
- `--output-show-line-numbers`: Adicionar números de linha à saída

## Recursos relacionados

- [Remoção de Comentários](/pt-br/guide/comment-removal) - Remover comentários para reduzir ainda mais os tokens
- [Configuração](/pt-br/guide/configuration) - Definir `output.compress` no arquivo de configuração
- [Opções de Linha de Comando](/pt-br/guide/command-line-options) - Referência completa da CLI