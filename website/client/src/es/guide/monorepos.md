---
title: "Monorepos y repositorios grandes"
description: "Empaqueta un solo paquete de un monorepo con Repomix, añade sus dependencias internas, prepara los archivos de configuración y exclusión, reduce los tokens y úsalo en CI."
---

# Monorepos y repositorios grandes

Ejecuta Repomix desde la raíz del monorepo y elige los paquetes con `--include`:

```bash
repomix --include "packages/client/**"
```

Los ejemplos de esta página usan los nombres de carpetas de [tRPC](https://github.com/trpc/trpc), un workspace de pnpm. Sustitúyelos por los tuyos.

## Empaquetar un solo paquete

Añade `--include-full-directory-structure` para mostrar a la IA en qué parte del repositorio está el paquete:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Solo se incluye el contenido de los archivos de `packages/client`, pero el árbol de directorios muestra todo el repositorio. En un repositorio grande, el propio árbol consume muchos tokens, así que omite la opción si la pregunta trata solo del paquete.

`repomix packages/client` también empaqueta un solo paquete, pero trata esa carpeta como la raíz. Las rutas de los archivos son relativas a ella (`src/index.ts`) y el árbol no puede mostrar el resto del repositorio.

Si el repositorio está en GitHub y no lo has clonado, añade `--remote owner/repo` al comando con `--include`. Consulta [Procesamiento de repositorios de GitHub](/es/guide/remote-repository-processing).

## Añadir los paquetes internos de los que depende

Repomix no sigue las dependencias entre paquetes, así que indica cada carpeta:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Para encontrarlas, busca los nombres de tus propios paquetes en el `package.json` del paquete. En un workspace de pnpm, este comando muestra la carpeta del paquete y las de todos los paquetes del workspace de los que depende, directa o indirectamente ([filtrado en pnpm](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Reducir el contenido de las dependencias

A menudo la IA necesita el código completo de un paquete y solo la estructura de los demás. Guarda la selección en un archivo de configuración en la raíz, por ejemplo `repomix.tanstack.json`:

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

Para que un paquete aparezca en el árbol sin su contenido, usa `"directoryStructureOnly": true` en lugar de `"compress": true`. Consulta [Niveles de inclusión por archivo](/es/guide/configuration#niveles-de-inclusion-por-archivo).

## Elegir dónde guardar la configuración

Repomix busca `repomix.config.*` solo en la carpeta donde lo ejecutas y, después, tu configuración global. No busca en las carpetas superiores ni en la carpeta que pasas como argumento, y tampoco combina la configuración de la raíz con la de un paquete.

| Organización | Cómo ejecutarlo |
|--------------|-----------------|
| Un archivo de configuración por paquete en la raíz, como en el ejemplo anterior | Desde la raíz: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` en cada paquete | Desde el paquete: `cd packages/client && repomix` |

Guarda la configuración en la raíz si necesitas varios paquetes o el árbol de directorios completo.

`--config` solo elige el archivo de configuración. No cambia la carpeta que se empaqueta:

- `include`, `ignore.customPatterns` y `output.patterns` son relativos a la carpeta que se empaqueta. Una configuración con `"include": ["src/**"]` funciona dentro de `packages/client`, pero en la raíz busca una carpeta `src` situada allí.
- `output.filePath` es relativo a la carpeta donde ejecutas Repomix.

`--include` añade patrones a los de `include` en la configuración, no los sustituye. Si quieres elegir los paquetes en la línea de comandos, no pongas `include` en el `repomix.config.json` de la raíz.

### Qué archivos de exclusión se aplican

| Archivo de exclusión | Desde la raíz con `--include` | Dentro del paquete, o con `repomix packages/client` |
|----------------------|-------------------------------|------------------------------------------------------|
| `.gitignore` en la raíz | Se aplica | Se aplica |
| `.repomixignore` o `.ignore` en la raíz | Se aplica | **No se aplica** |
| Cualquiera de ellos en el paquete | Se aplica a ese paquete | Se aplica |

Si ejecutas Repomix dentro de los paquetes, pon las reglas que necesita cada uno en su propio `.repomixignore`.

## Encontrar qué consume tokens y reducirlo

Primero mide los tokens del paquete y luego deja fuera lo que la pregunta no necesita:

```bash
# Carpetas y archivos con 3000 tokens o más
repomix --include "packages/client/**" --token-count-tree 3000

# Dejar fuera las pruebas y terminar con un error si el resultado aún supera los 60 000 tokens
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Si sigue siendo demasiado grande, comprime las dependencias como se muestra arriba antes de comprimir el paquete sobre el que preguntas. [El archivo generado es demasiado grande](/es/guide/faq#el-archivo-generado-es-demasiado-grande-¿que-hago) explica los demás pasos y en qué casos ayudan `--compress` y `--split-output`.

## Empaquetar solo lo que ha cambiado en un paquete

Desde la raíz, este comando empaqueta el contenido completo de los archivos de un paquete que difieren de `main`:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Si no hay archivos modificados que empaquetar, Repomix termina con un error. Para los archivos nuevos y las configuraciones con `include`, consulta [Empaquetar solo tus cambios](/es/guide/usage#empaquetar-solo-tus-cambios).

`--include-diffs` y `--include-logs` abarcan todo el repositorio, aunque empaquetes un solo paquete.

## Empaquetar un solo paquete en CI

Este workflow de GitHub Actions se ejecuta cuando un pull request modifica el paquete y falla si la salida supera el límite de tokens:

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

Usa `npx` porque la [acción de Repomix](/es/guide/github-actions) ejecuta primero `npm install` en la raíz. Ese paso falla si el `package.json` de la raíz tiene dependencias `workspace:` o `catalog:`, como ocurre en muchos workspaces de pnpm. En otros repositorios puedes usar la acción con el mismo valor de `include`. La acción comprime el código de forma predeterminada, así que configura `compress: false` si lo quieres completo.

## Recursos relacionados

- [Configuración](/es/guide/configuration) - Todas las opciones de configuración y reglas de exclusión
- [Opciones de línea de comandos](/es/guide/command-line-options) - Referencia completa de CLI
- [Compresión de código](/es/guide/code-compress) - Qué conserva y qué omite `--compress`
