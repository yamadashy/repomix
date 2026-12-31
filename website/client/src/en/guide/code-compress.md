---
title: "Code Compression: Reduce Tokens Sent to AI"
description: Reduce the tokens of the code you send to an AI by up to 70%. Repomix code compression keeps the structure of your code, such as imports, signatures and types, and leaves out most function bodies.
---

# Code Compression

Code compression reduces the tokens you send to an AI by keeping the structure of your code and leaving out most of the implementation. Use it when a model needs to see how a codebase is organized, but not every line. It is a poor fit when the model has to read the logic, for example to find a bug or rewrite a function.

> [!NOTE]  
> This is an experimental feature that we'll be actively improving based on user feedback and real-world usage

## Basic Usage

Enable code compression using the `--compress` flag:

```bash
repomix --compress
```

You can also use it with remote repositories:

```bash
repomix --remote user/repo --compress
```

## How It Works

Repomix parses each file with Tree-sitter, keeps the declarations, and leaves out most of the code inside functions.

Compression keeps:
- Imports
- Function and method signatures
- Classes, interfaces and types, with their fields
- Constants and enum values
- The first line of longer values, such as arrays and objects
- Comments, including most comments inside functions

Compression removes:
- Function and method bodies
- Loops and conditions
- Most local variables
- The remaining lines of longer values

`⋮----` separates the extracted parts.

### Differences Between Languages

The lists above describe the usual result. For example, a function written on a single line can be kept whole.

- **JavaScript and TypeScript**: top-level constants are kept only if they are exported. Named function declarations and arrow functions are kept either way.
- **Python**: most assignments to local variables are kept too, up to their first line.
- **Go and Elixir**: longer values of package variables and module attributes are usually kept in full.
- **Kotlin**: constants and properties are kept without their values.
- **Lua**: simple local constants, such as numbers and strings, are left out.
- **CSS**: selectors are kept. Declarations on their own lines are left out.

### Example

Original TypeScript code:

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

After compression:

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

## Token Savings

Compression can cut the tokens of your code by up to 70%, depending on the language and code style. This is a rough guide rather than a fixed limit, and most whole repositories save less.

We packed ten open source repositories whole, with and without `--compress`, and nine of them saved 35 to 65%. The tenth, LocalSend, saved 23% because most of its Dart code is generated translation files.

Test files often shrink more than other code. Files in unsupported languages do not shrink. To see the result for your project, compare the total tokens with and without `--compress`.

## Supported Languages

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix identifies the language by the file extension.

Repomix processes the `script`, `style`, and `template` blocks in Vue files separately. Files in other languages are included in full.

## Configuration

You can enable compression in your configuration file:

```json
{
  "output": {
    "compress": true
  }
}
```

The [Repomix action for GitHub Actions](/guide/github-actions) compresses by default. To turn this off, set `compress: false` and make sure that `output.compress` and `output.patterns` in your config file do not turn it on again.

## Use Cases

Code compression is particularly useful when:
- Analyzing code structure and architecture
- Reducing token count for LLM processing
- Creating high-level documentation
- Understanding code patterns and signatures
- Sharing API and interface designs

## Related Options

You can combine compression with other options:
- `--remove-comments`: Remove code comments (see [Comment Removal](/guide/comment-removal))
- `--remove-empty-lines`: Remove empty lines
- `--output-show-line-numbers`: Add line numbers to output

## Related Resources

- [Comment Removal](/guide/comment-removal) - Remove comments for further token reduction
- [Configuration](/guide/configuration) - Set `output.compress` in your config file
- [Command Line Options](/guide/command-line-options) - Full CLI reference
