---
title: "Compresión de Código: reduce los tokens que envías a la IA"
description: "Reduce hasta un 70% los tokens del código que envías a una IA. La compresión de código de Repomix conserva la estructura, como imports, firmas y tipos, y omite el cuerpo de la mayoría de las funciones."
---

# Compresión de Código

La compresión de código reduce los tokens que envías a una IA: conserva la estructura de tu código y omite la mayor parte de la implementación. Úsala cuando un modelo necesite ver cómo está organizada una base de código, pero no cada línea. No es adecuada cuando el modelo tiene que leer la lógica, por ejemplo para encontrar un error o reescribir una función.

> [!NOTE]
> Esta es una función experimental que mejoraremos activamente según los comentarios de los usuarios y el uso en el mundo real.

## Uso Básico

Habilita la compresión de código usando la bandera `--compress`:

```bash
repomix --compress
```

También puedes usarlo con repositorios remotos:

```bash
repomix --remote user/repo --compress
```

## Cómo Funciona

Repomix analiza cada archivo con Tree-sitter, conserva las declaraciones y omite la mayor parte del código que hay dentro de las funciones.

La compresión conserva:
- Imports
- Firmas de funciones y métodos
- Clases, interfaces y tipos, con sus campos
- Constantes y valores de enums
- La primera línea de los valores más largos, como arrays y objetos
- Comentarios, incluida la mayoría de los que están dentro de funciones

La compresión elimina:
- Cuerpos de funciones y métodos
- Bucles y condiciones
- La mayoría de las variables locales
- Las demás líneas de los valores más largos

`⋮----` separa las partes extraídas.

### Diferencias entre lenguajes

Las listas anteriores describen el resultado habitual. Por ejemplo, una función escrita en una sola línea puede conservarse completa.

- **JavaScript y TypeScript**: las constantes de nivel superior solo se conservan si se exportan. Las declaraciones de funciones y las funciones flecha con nombre se conservan en ambos casos.
- **Python**: también se conserva la mayoría de las asignaciones a variables locales, pero solo su primera línea.
- **Go y Elixir**: los valores largos de las variables de paquete y los atributos de módulo suelen conservarse completos.
- **Kotlin**: las constantes y propiedades se conservan sin sus valores.
- **Lua**: se omiten las constantes locales simples, como números y cadenas.
- **CSS**: se conservan los selectores. Se omiten las declaraciones escritas en líneas propias.

### Ejemplo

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

Después de la compresión:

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

## Ahorro de tokens

La compresión puede reducir los tokens de tu código hasta un 70%, según el lenguaje y el estilo del código. Es una cifra orientativa, no un límite fijo, y la mayoría de los repositorios empaquetados por completo ahorran menos.

Empaquetamos diez repositorios de código abierto completos, con y sin `--compress`, y nueve ahorraron entre un 35 y un 65%. El décimo, LocalSend, ahorró un 23% porque la mayor parte de su código Dart son archivos de traducción generados.

Los archivos de pruebas suelen reducirse más que el resto del código. Los archivos en lenguajes no compatibles no se reducen. Para ver el resultado en tu proyecto, compara el total de tokens con y sin `--compress`.

## Lenguajes soportados

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix identifica el lenguaje por la extensión del archivo.

En los archivos Vue, Repomix procesa por separado los bloques `script`, `style` y `template`. Los archivos en otros lenguajes se incluyen íntegramente.

## Configuración

Puedes habilitar la compresión en tu archivo de configuración:

```json
{
  "output": {
    "compress": true
  }
}
```

La [acción de Repomix para GitHub Actions](/es/guide/github-actions) comprime de forma predeterminada. Para desactivar la compresión, configura `compress: false` y comprueba que `output.compress` y `output.patterns` no la activen de nuevo en tu archivo de configuración.

## Casos de Uso

La compresión de código es particularmente útil cuando:
- Analizas la estructura y arquitectura del código
- Reduces el conteo de tokens para procesamiento con LLM
- Creas documentación de alto nivel
- Comprendes patrones y firmas de código
- Compartes diseños de API e interfaces

## Opciones Relacionadas

Puedes combinar la compresión con otras opciones:
- `--remove-comments`: Eliminar comentarios del código (ver [Eliminación de comentarios](/es/guide/comment-removal))
- `--remove-empty-lines`: Eliminar líneas vacías
- `--output-show-line-numbers`: Agregar números de línea a la salida

## Recursos relacionados

- [Eliminación de comentarios](/es/guide/comment-removal) - Eliminar comentarios para reducir aún más los tokens
- [Configuración](/es/guide/configuration) - Establecer `output.compress` en el archivo de configuración
- [Opciones de línea de comandos](/es/guide/command-line-options) - Referencia completa de CLI
