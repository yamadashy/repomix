---
title: "Cómo funciona Repomix"
description: "Qué hace Repomix con tu código entre el comando y el archivo de salida: elegir archivos, buscar secretos, comprimir, contar tokens y dividir la salida."
---

# Cómo funciona Repomix

Repomix busca los archivos de texto de tu proyecto, descarta lo que no debe estar, acorta el resto si se lo pides y lo escribe todo en un solo archivo. Trabaja con copias del contenido, así que los archivos que empaquetas no cambian.

Cuando empaquetas una carpeta local, todo esto ocurre en tu ordenador. Repomix en sí no envía tu código a ningún sitio ni llama a ningún modelo de IA.

## Los pasos

1. **[Cargar la configuración](#load-settings)** a partir de los valores predeterminados, tu archivo de configuración y la línea de comandos.
2. **[Buscar los archivos](#find-files)** y aplicar las reglas de exclusión.
3. **[Leer los archivos](#read-files)**, sin incluir el contenido de los archivos binarios o muy grandes.
4. **[Buscar secretos](#check-secrets)** y omitir el contenido de los archivos en los que aparezca alguno.
5. **[Procesar el contenido](#process-contents)**, por ejemplo quitando comentarios o comprimiendo el código.
6. **[Escribir la salida](#write-output)** en un archivo, o en varios si pides dividirla.
7. **[Contar los tokens](#count-tokens)** y mostrar el resumen.

Algunos pasos se solapan. Por ejemplo, el recuento de tokens empieza mientras se escribe la salida, y el total está listo después.

## Ejemplo

Este pequeño proyecto tiene un archivo para cada caso:

```text
shop/
├── .gitignore            contiene la línea "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     contiene una clave privada
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` tiene este contenido:

```typescript
import { Item } from './item';

// Los precios están en céntimos
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Ejecuta Repomix en la carpeta `shop` con dos opciones que acortan el código:

```bash
repomix --remove-comments --compress
```

Este es `repomix-output.xml`, sin el resumen del principio:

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

| Archivo | Qué ha pasado | Paso |
|---|---|---|
| `node_modules/`, `debug.log` | Se ignoran, así que no aparecen en ninguna parte | 2 |
| `assets/logo.png` | Es binario, así que solo aparece su ruta | 3 |
| `config/deploy.pem` | Contiene una clave privada, así que se omite su contenido | 4 |
| `src/cart.ts` | Se han omitido el comentario y el cuerpo de la función | 5 |
| `src/item.ts` | Sin cambios, porque la compresión conserva los tipos | 5 |

Sin las dos opciones, `src/cart.ts` aparecería completo.

## Qué hace cada paso

### 1. Cargar la configuración {#load-settings}

Repomix parte de sus valores predeterminados, aplica tu archivo de configuración y después las opciones de la línea de comandos. Usa el archivo de configuración del directorio actual o, si no hay ninguno, el global. Para un mismo ajuste, la línea de comandos prevalece sobre el archivo de configuración. Los patrones de `--include` y `--ignore` se suman a los del archivo de configuración.

Consulta [Configuración](/es/guide/configuration) y [Opciones de línea de comandos](/es/guide/command-line-options).

### 2. Buscar los archivos {#find-files}

Repomix recorre la carpeta. Si defines patrones de inclusión, con `--include` o en el archivo de configuración, solo toma los archivos que coinciden con alguno de ellos. Después descarta todo lo que coincida con:

- la lista integrada, como `node_modules` y los archivos de bloqueo de dependencias
- `.gitignore`, `.ignore` y `.repomixignore`
- tus propios patrones de exclusión

Las reglas de exclusión también se aplican a los archivos que coinciden con un patrón de inclusión. No hace falta que un archivo esté confirmado en Git para empaquetarlo. Repomix también descarta su propio archivo de salida. Con `--include-diffs`, los diffs pueden mostrar igualmente cambios en archivos excluidos.

Consulta [Patrones de inclusión](/es/guide/configuration#patrones-de-inclusion) y [Patrones de ignorar](/es/guide/configuration#patrones-de-ignorar).

### 3. Leer los archivos {#read-files}

Repomix omite el contenido de:

- los archivos binarios, como imágenes y archivos comprimidos
- los archivos de más de 50 MB, un límite que puedes cambiar con `input.maxFileSize`
- los archivos que no puede decodificar como texto

En una carpeta local, las rutas de estos archivos siguen apareciendo en la estructura de directorios.

Si tu archivo de configuración define [procesadores de archivos](/es/guide/configuration#procesadores-de-archivos), tus propios comandos convierten los archivos correspondientes en este momento, antes de la búsqueda de secretos. Con `--include-diffs` o `--include-logs`, Repomix también lee de Git los cambios o el historial de commits.

Consulta [Manejo de archivos binarios](/es/guide/configuration#manejo-de-archivos-binarios).

### 4. Buscar secretos {#check-secrets}

Repomix usa [Secretlint](https://github.com/secretlint/secretlint) para buscar secretos como claves de API, tokens de acceso y claves privadas. Si encuentra alguno, omite el contenido de ese archivo e indica su nombre en la terminal. En los diffs y logs de Git solo muestra una advertencia y los mantiene en la salida.

La comprobación está activada de forma predeterminada. Aun así, revisa la salida antes de compartirla.

Consulta [Seguridad](/es/guide/security).

### 5. Procesar el contenido {#process-contents}

De forma predeterminada, Repomix conserva el texto de cada archivo y solo elimina los espacios en blanco del principio y del final. Las siguientes opciones cambian más cosas y se aplican en este orden:

1. `--remove-comments` [elimina los comentarios](/es/guide/comment-removal) en los lenguajes compatibles.
2. `--compress` analiza el código con Tree-sitter, conserva la estructura y omite el cuerpo de la mayoría de las funciones. Puede reducir los tokens de tu código hasta un 70 %. Los archivos en lenguajes no compatibles no se comprimen. Consulta [Compresión de código](/es/guide/code-compress).
3. `--truncate-base64` acorta las cadenas largas en Base64.
4. `--remove-empty-lines` elimina las líneas vacías.
5. `--output-show-line-numbers` añade números de línea, salvo en los archivos que hayas decidido comprimir.

Para comprimir solo algunas carpetas, o para listar una carpeta sin su contenido, usa los [niveles de inclusión por archivo](/es/guide/configuration#niveles-de-inclusion-por-archivo).

### 6. Escribir la salida {#write-output}

La salida tiene un breve resumen, la estructura de directorios y, después, el contenido de cada archivo bajo su ruta. Los diffs y logs de Git van después de los archivos, si los has pedido. Cuando hay historial de Git disponible, los archivos que cambian con más frecuencia van al final.

El formato predeterminado es XML, en `repomix-output.xml`. Puedes elegir otro [formato de salida](/es/guide/output), mostrar el resultado en la terminal con `--stdout` o copiarlo además al portapapeles con `--copy`.

Con `--split-output 1mb`, Repomix escribe archivos numerados que no superan ese tamaño. Mantiene juntas las carpetas siempre que puede y nunca corta un archivo en dos. Si un solo archivo es demasiado grande para una parte, Repomix se detiene con un error. Cada parte tiene su propio resumen y lista solo los archivos que contiene. Consulta [Dividir la salida en múltiples archivos](/es/guide/usage#dividir-salida-en-multiples-archivos).

### 7. Contar los tokens {#count-tokens}

Repomix cuenta los tokens en tu ordenador, de forma predeterminada con la codificación `o200k_base` de OpenAI. Para otros modelos, como Claude o Gemini, la cifra es una estimación. El total abarca toda la salida, incluidos el resumen y la estructura de directorios.

`--token-budget` se comprueba después de escribir la salida. Si el total supera el límite, el comando termina con un error, pero el archivo de salida se conserva.

Consulta [Optimización del conteo de tokens](/es/guide/usage#optimizacion-del-conteo-de-tokens) y [qué hacer cuando el archivo es demasiado grande](/es/guide/faq#el-archivo-generado-es-demasiado-grande-¿que-hago).

## Qué cambia con un repositorio remoto

Con `--remote`, Repomix descarga primero el repositorio en una carpeta temporal de tu ordenador y ejecuta allí los mismos pasos. Estas son las diferencias:

- **Red**: Repomix descarga un archivo comprimido de GitHub cuando puede y, si no, clona el repositorio con Git. Los pasos siguientes se ejecutan en tu ordenador.
- **Configuración**: el `repomix.config.*` del propio repositorio no se carga a menos que [decidas confiar en él](/es/guide/security#remote-repository-config-trust). Las opciones de la línea de comandos se siguen aplicando, y tu configuración global solo se usa cuando no se carga la del repositorio.
- **Procesadores de archivos**: los [procesadores de archivos](/es/guide/configuration#procesadores-de-archivos) solo se ejecutan si confías en la configuración del repositorio, aunque estén definidos en tu configuración global.
- **Información de Git**: los diffs, los logs y la ordenación por frecuencia de cambios no están disponibles.
- **Archivos binarios**: cuando se descarga el archivo comprimido de GitHub, los archivos con extensión binaria, como `.png`, tampoco aparecen en la estructura de directorios.
- **Salida**: el resultado se guarda en tu directorio actual y la carpeta temporal se elimina.

Consulta [Convierte un repositorio de GitHub en un solo archivo de texto](/es/guide/remote-repository-processing).

[repomix.com](https://repomix.com/es/) es diferente: allí el empaquetado se hace en un servidor. La [Política de privacidad](/es/guide/privacy) explica cómo trata tus archivos.

## Recursos relacionados

- [Uso básico](/es/guide/usage) - Comandos para tareas habituales
- [FAQ y solución de problemas](/es/guide/faq) - Por qué faltan archivos y cómo reducir la salida
- [Usar Repomix como biblioteca](/es/guide/development/using-repomix-as-a-library) - Ejecuta Repomix desde tu propio código
