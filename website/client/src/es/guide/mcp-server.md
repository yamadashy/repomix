---
title: "Servidor MCP"
description: "Ejecuta Repomix como servidor Model Context Protocol para que los asistentes de IA empaqueten, busquen y lean directamente bases de código locales o remotas."
---

# Servidor MCP

Repomix es compatible con el [Model Context Protocol (MCP)](https://modelcontextprotocol.io), lo que permite a los asistentes de IA interactuar directamente con tu código. Cuando se ejecuta como servidor MCP, Repomix proporciona herramientas que permiten a los asistentes de IA empaquetar repositorios locales o remotos para su análisis sin necesidad de preparación manual de archivos.

> [!NOTE]  
> Esta es una función experimental que mejoraremos activamente según los comentarios de los usuarios y el uso en el mundo real

## Ejecutar Repomix como servidor MCP

Para ejecutar Repomix como servidor MCP, utiliza la opción `--mcp`:

```bash
repomix --mcp
```

Esto inicia Repomix en modo servidor MCP, haciéndolo disponible para asistentes de IA que soporten el Model Context Protocol.

## Modo sandbox

De forma predeterminada, el servidor MCP puede leer cualquier ruta a la que el usuario del host tenga acceso. Esto resulta conveniente para un asistente local de confianza, pero es demasiado amplio cuando el servidor se expone a un cliente o agente no confiable. La opción `--sandbox` confina las herramientas de archivos del servidor a un único directorio de espacio de trabajo:

```bash
# Confinar al directorio de trabajo actual
repomix --mcp --sandbox

# Confinar a un directorio específico
repomix --mcp --sandbox path/to/project
```

Cuando el modo sandbox está activado:

- **Cada ruta es relativa a la raíz del espacio de trabajo.** Las rutas absolutas, `~`, `..` y las rutas de unidad/UNC de Windows se rechazan, y las rutas que se resuelven fuera de la raíz (incluso a través de enlaces simbólicos) se descartan. Los resultados y los mensajes de error también son relativos, de modo que las rutas del host no quedan expuestas. Esto se aplica a los argumentos `directory` y `path` de la referencia de herramientas a continuación: en modo sandbox, pásalos como rutas relativas a la raíz del espacio de trabajo, no como las rutas absolutas que esas tablas describen en los demás casos.
- **Solo se registran herramientas de solo lectura confinadas a la raíz:** `pack_codebase`, `read_repomix_output`, `grep_repomix_output`, `file_system_read_file` y `file_system_read_directory`. El empaquetado remoto, la generación de skills y la adjunción de salidas externas están deshabilitados, ya que acceden a la red, escriben archivos o hacen referencia a rutas arbitrarias. Las dos herramientas `file_system_*` en sí solo están disponibles en modo sandbox, donde la raíz del espacio de trabajo delimita lo que pueden alcanzar.
- **Los archivos de configuración no se cargan.** `pack_codebase` ignora tanto el `repomix.config.*` del directorio que se empaqueta como tu configuración global.

Sin `--sandbox`, `pack_codebase` carga el `repomix.config.*` del directorio que empaqueta y confía en él, igual que si ejecutaras `repomix` allí desde la línea de comandos. Un archivo de configuración es código: puede ejecutarse al cargarse y leer archivos fuera del repositorio (consulta [Seguridad](/es/guide/security#por-que-un-archivo-de-configuracion-es-codigo)). Si tu asistente puede empaquetar directorios en los que no confías, como repositorios de terceros clonados, usa `--sandbox`.

Esto es un confinamiento a nivel de aplicación de la superficie de herramientas (defensa en profundidad), no un sandbox a nivel de sistema operativo. Si alojas el servidor para clientes no confiables, sigue ejecutándolo bajo el aislamiento habitual de tu plataforma (contenedores, usuarios dedicados).

`--sandbox` solo afecta al servidor MCP; no tiene efecto sin `--mcp`.

## Configuración de servidores MCP

Para usar Repomix como servidor MCP con asistentes de IA como Claude, necesitas configurar los ajustes de MCP:

### Para VS Code

Puedes instalar el servidor MCP de Repomix en VS Code usando uno de estos métodos:

1. **Usando la insignia de instalación:**

  [![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](vscode:mcp/install?%7B%22name%22%3A%22repomix%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22repomix%22%2C%22--mcp%22%5D%7D)<br>
  [![Install in VS Code Insiders](https://img.shields.io/badge/VS_Code_Insiders-VS_Code_Insiders?style=flat-square&label=Install%20Server&color=24bfa5)](vscode-insiders:mcp/install?%7B%22name%22%3A%22repomix%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22repomix%22%2C%22--mcp%22%5D%7D)

2. **Usando la línea de comandos:**

  ```bash
  code --add-mcp '{"name":"repomix","command":"npx","args":["-y","repomix","--mcp"]}'
  ```

  Para VS Code Insiders:
  ```bash
  code-insiders --add-mcp '{"name":"repomix","command":"npx","args":["-y","repomix","--mcp"]}'
  ```

### Para Cline (extensión de VS Code)

Edita el archivo `cline_mcp_settings.json`:

```json
{
  "mcpServers": {
    "repomix": {
      "command": "npx",
      "args": [
        "-y",
        "repomix",
        "--mcp"
      ]
    }
  }
}
```

### Para Cursor

En Cursor, añade un nuevo servidor MCP desde `Cursor Settings` > `MCP` > `+ Add new global MCP server` con una configuración similar a la de Cline.

### Para Claude Desktop

Edita el archivo `claude_desktop_config.json` con una configuración similar a la de Cline.

### Para Claude Code

Para configurar Repomix como servidor MCP en [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview), usa el siguiente comando:

```bash
claude mcp add repomix -- npx -y repomix --mcp
```

Alternativamente, puede usar los **plugins oficiales de Repomix** para una experiencia más conveniente. Los plugins proporcionan comandos en lenguaje natural y configuración más fácil. Consulte la documentación [Plugins de Claude Code](/es/guide/claude-code-plugins) para obtener detalles.

### Usando Docker en lugar de npx

En lugar de usar npx, puedes usar Docker para ejecutar Repomix como servidor MCP:

```json
{
  "mcpServers": {
    "repomix-docker": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "ghcr.io/yamadashy/repomix",
        "--mcp"
      ]
    }
  }
}
```

## Herramientas MCP disponibles

Cuando se ejecuta como servidor MCP, Repomix proporciona las siguientes herramientas:

### pack_codebase

Esta herramienta empaqueta un directorio de código local en un archivo XML para análisis de IA. Analiza la estructura del código base, extrae contenido de código relevante y genera un informe completo que incluye métricas, árbol de archivos y contenido de código formateado.

**Parámetros:**

| Parámetro | Requerido | Predeterminado | Descripción |
|-----------|-----------|----------------|-------------|
| `directory` | Sí | — | Ruta absoluta al directorio a empaquetar |
| `compress` | No | `false` | Habilita la compresión Tree-sitter para extraer firmas de código esenciales y estructura mientras elimina detalles de implementación. Puede reducir el uso de tokens hasta un 70%, según el lenguaje y el estilo del código. Generalmente no es necesario ya que `grep_repomix_output` permite recuperación incremental de contenido. |
| `includePatterns` | No | — | Archivos a incluir usando patrones fast-glob. Separados por comas (ej: `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | No | — | Archivos adicionales a excluir usando patrones de `.gitignore`. Separados por comas (ej: `"test/**,*.spec.js"`). Complementan `.gitignore` y exclusiones integradas. Los patrones que empiezan por `!` no tienen efecto. |
| `outputPatterns` | No | — | Niveles de inclusión por archivo, reflejando la opción de archivo de configuración [`output.patterns`](./configuration.md). Un array de entradas `{ "pattern": string, "compress"?: boolean, "directoryStructureOnly"?: boolean }`. El primer patrón coincidente gana; `directoryStructureOnly` tiene precedencia sobre `compress`, y una coincidencia sin ninguna de las dos flags fuerza el contenido completo (útil para exentar archivos de un `compress` global). Sobrescribe cualquier `output.patterns` del `repomix.config.json` del repositorio de destino. |
| `topFilesLength` | No | `10` | Número de archivos más grandes por tamaño para mostrar en el resumen de métricas |
| `style` | No | `xml` | Estilo de formato de salida: `xml`, `markdown`, `json` o `plain` |

**Ejemplo:**
```json
{
  "directory": "/path/to/your/project",
  "compress": true,
  "includePatterns": "src/**/*.ts,**/*.md",
  "ignorePatterns": "**/*.log,tmp/",
  "outputPatterns": [
    { "pattern": "src/core/**" },
    { "pattern": "docs/**/*", "directoryStructureOnly": true }
  ],
  "topFilesLength": 10
}
```

Con el ejemplo anterior (donde `compress: true` actúa como comodín general para los archivos sin coincidencia), los archivos bajo `src/core/` se mantienen con contenido completo, los archivos bajo `docs/` se listan solo en la estructura de directorios, y todo lo demás se comprime.

### pack_remote_repository

Esta herramienta obtiene, clona y empaqueta un repositorio de GitHub en un archivo XML para análisis de IA. Clona automáticamente el repositorio remoto, analiza su estructura y genera un informe completo.

**Parámetros:**

| Parámetro | Requerido | Predeterminado | Descripción |
|-----------|-----------|----------------|-------------|
| `remote` | Sí | — | URL del repositorio de GitHub o formato `user/repo` (ej: `"yamadashy/repomix"`, `"https://github.com/user/repo"` o `"https://github.com/user/repo/tree/branch"`) |
| `compress` | No | `false` | Habilita la compresión Tree-sitter para extraer firmas de código esenciales y estructura mientras elimina detalles de implementación. Puede reducir el uso de tokens hasta un 70%, según el lenguaje y el estilo del código. Generalmente no es necesario ya que `grep_repomix_output` permite recuperación incremental de contenido. |
| `includePatterns` | No | — | Archivos a incluir usando patrones fast-glob. Separados por comas (ej: `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | No | — | Archivos adicionales a excluir usando patrones de `.gitignore`. Separados por comas (ej: `"test/**,*.spec.js"`). Complementan `.gitignore` y exclusiones integradas. Los patrones que empiezan por `!` no tienen efecto. |
| `outputPatterns` | No | — | Niveles de inclusión por archivo, reflejando la opción de archivo de configuración [`output.patterns`](./configuration.md). Un array de entradas `{ "pattern": string, "compress"?: boolean, "directoryStructureOnly"?: boolean }`. El primer patrón coincidente gana; `directoryStructureOnly` tiene precedencia sobre `compress`, y una coincidencia sin ninguna de las dos flags fuerza el contenido completo (útil para exentar archivos de un `compress` global). |
| `topFilesLength` | No | `10` | Número de archivos más grandes por tamaño para mostrar en el resumen de métricas |
| `style` | No | `xml` | Estilo de formato de salida: `xml`, `markdown`, `json` o `plain` |

**Ejemplo:**
```json
{
  "remote": "yamadashy/repomix",
  "compress": true,
  "includePatterns": "src/**/*.ts,**/*.md",
  "ignorePatterns": "**/*.log,tmp/",
  "outputPatterns": [
    { "pattern": "src/core/**" },
    { "pattern": "docs/**/*", "directoryStructureOnly": true }
  ],
  "topFilesLength": 10
}
```

### attach_packed_output

Esta herramienta abre un archivo de salida que Repomix ya ha creado, para que el asistente pueda leerlo y buscar en él sin volver a empaquetar. Devuelve las métricas, la estructura de directorios y un `outputId` para `read_repomix_output` y `grep_repomix_output`. La estructura se reconstruye a partir de los archivos de la salida, así que está vacía si esa salida se creó con `--no-files`. No está disponible en [modo sandbox](#modo-sandbox).

**Parámetros:**

| Parámetro | Requerido | Predeterminado | Descripción |
|-----------|-----------|----------------|-------------|
| `path` | Sí | — | Ruta a un archivo empaquetado (`.xml`, `.md`, `.txt` o `.json`), o a un directorio que contenga uno con su nombre predeterminado, como `repomix-output.xml` |
| `topFilesLength` | No | `10` | Número de archivos más grandes por tamaño para mostrar en el resumen de métricas |

**Características:**
- Acepta los cuatro formatos de salida
- Estima el número de tokens a partir del número de caracteres, por lo que difiere del que da `pack_codebase`
- No devuelve el contenido si el archivo contiene un formato de secreto conocido
- Actualiza las métricas si vuelves a llamarla después de que el archivo cambie, y devuelve un nuevo `outputId`

**Ejemplo:**
```json
{
  "path": "/path/to/your/project/repomix-output.xml",
  "topFilesLength": 10
}
```

### read_repomix_output

Esta herramienta lee el contenido de un archivo de salida generado por Repomix. Soporta lectura parcial con especificación de rango de líneas para archivos grandes. Esta herramienta está diseñada para entornos donde el acceso directo al sistema de archivos está limitado.

**Parámetros:**

| Parámetro | Requerido | Predeterminado | Descripción |
|-----------|-----------|----------------|-------------|
| `outputId` | Sí | — | ID del archivo de salida de Repomix para leer |
| `startLine` | No | Inicio del archivo | Número de línea de inicio (basado en 1, inclusivo) |
| `endLine` | No | Final del archivo | Número de línea final (basado en 1, inclusivo) |

**Características:**
- Diseñado específicamente para entornos basados en web o aplicaciones en sandbox
- Recupera el contenido de salidas generadas previamente usando su ID
- Proporciona acceso al código empaquetado sin requerir acceso al sistema de archivos
- Soporta lectura parcial para archivos grandes

**Ejemplo:**
```json
{
  "outputId": "8f7d3b1e2a9c6054",
  "startLine": 100,
  "endLine": 200
}
```

### grep_repomix_output

Esta herramienta busca patrones en un archivo de salida de Repomix usando funcionalidad similar a grep con sintaxis JavaScript RegExp. Devuelve líneas coincidentes con líneas de contexto opcionales alrededor de las coincidencias.

**Parámetros:**

| Parámetro | Requerido | Predeterminado | Descripción |
|-----------|-----------|----------------|-------------|
| `outputId` | Sí | — | ID del archivo de salida de Repomix para buscar |
| `pattern` | Sí | — | Patrón de búsqueda (sintaxis de expresión regular JavaScript RegExp) |
| `contextLines` | No | `0` | Número de líneas de contexto para mostrar antes y después de cada coincidencia. Sobrescrito por `beforeLines`/`afterLines` si se especifica. |
| `beforeLines` | No | — | Líneas a mostrar antes de cada coincidencia (como `grep -B`). Tiene precedencia sobre `contextLines`. |
| `afterLines` | No | — | Líneas a mostrar después de cada coincidencia (como `grep -A`). Tiene precedencia sobre `contextLines`. |
| `ignoreCase` | No | `false` | Realizar coincidencia insensible a mayúsculas y minúsculas |

**Características:**
- Usa sintaxis JavaScript RegExp para coincidencia de patrones potente
- Soporta líneas de contexto para mejor comprensión de las coincidencias
- Permite control separado de líneas de contexto antes/después
- Opciones de búsqueda sensible e insensible a mayúsculas y minúsculas

**Ejemplo:**
```json
{
  "outputId": "8f7d3b1e2a9c6054",
  "pattern": "function\\s+\\w+\\(",
  "contextLines": 3,
  "ignoreCase": false
}
```

### generate_skill

Esta herramienta crea un [Claude Agent Skill](/es/guide/agent-skills-generation) a partir de un directorio de código local, para que Claude pueda usar el código como referencia en sesiones posteriores. Escribe el skill en `.claude/skills/<skill-name>/` dentro de ese directorio. No está disponible en [modo sandbox](#modo-sandbox).

**Parámetros:**

| Parámetro | Requerido | Predeterminado | Descripción |
|-----------|-----------|----------------|-------------|
| `directory` | Sí | — | Ruta absoluta al directorio a empaquetar |
| `skillName` | No | `repomix-reference-<nombre-de-la-carpeta>` | Nombre del skill, de hasta 64 caracteres. Se convierte a kebab-case (ej: `MyProject Reference` pasa a ser `my-project-reference`). |
| `compress` | No | `false` | Habilita la compresión Tree-sitter para extraer firmas de código esenciales y estructura mientras elimina detalles de implementación |
| `includePatterns` | No | — | Archivos a incluir usando patrones fast-glob. Separados por comas (ej: `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | No | — | Archivos adicionales a excluir usando patrones de `.gitignore`. Separados por comas (ej: `"test/**,*.spec.js"`). Complementan `.gitignore` y exclusiones integradas. Los patrones que empiezan por `!` no tienen efecto. |

**Salida:**

```text
.claude/skills/<skill-name>/
├── SKILL.md
└── references/
    ├── summary.md
    ├── project-structure.md
    ├── files.md
    └── tech-stacks.md        # si se detectan
```

Si ya existe un skill con el mismo nombre, la herramienta devuelve un error y no modifica el skill existente. Al igual que `pack_codebase`, carga el `repomix.config.*` del directorio y confía en él.

**Ejemplo:**
```json
{
  "directory": "/path/to/your/project",
  "skillName": "my-project-reference",
  "compress": true,
  "includePatterns": "src/**/*.ts",
  "ignorePatterns": "**/*.test.ts"
}
```

### file_system_read_file y file_system_read_directory

Estas dos herramientas de sistema de archivos solo están disponibles en [modo sandbox](#modo-sandbox) (`--sandbox`), donde la raíz del espacio de trabajo delimita lo que pueden alcanzar. Sin `--sandbox` no se registran.

1. `file_system_read_file`
  - Lee el contenido de un archivo en una ruta relativa a la raíz del espacio de trabajo (p. ej. `src/index.ts`)
  - Rechaza contenido que coincida con formatos de secretos conocidos ([Secretlint](https://github.com/secretlint/secretlint)) como salvaguarda heurística adicional; el límite de acceso es la raíz del espacio de trabajo, no el escaneo
  - Devuelve mensajes de error claros para rutas inválidas, sin exponer rutas del host

2. `file_system_read_directory`
  - Lista el contenido de un directorio en una ruta relativa a la raíz del espacio de trabajo (p. ej. `.` o `src`)
  - Muestra archivos y directorios con indicadores claros (`[FILE]` o `[DIR]`)
  - Útil para explorar la estructura del proyecto y entender la organización del código base

**Ejemplo:**
```typescript
// Leer un archivo
const fileContent = await tools.file_system_read_file({
  path: 'src/index.ts'
});

// Listar contenidos de directorio
const dirContent = await tools.file_system_read_directory({
  path: 'src'
});
```

Estas herramientas son particularmente útiles cuando los asistentes de IA necesitan:
- Analizar archivos específicos en el espacio de trabajo
- Navegar estructuras de directorios
- Verificar existencia y accesibilidad de archivos

## Beneficios de usar Repomix como servidor MCP

Usar Repomix como servidor MCP ofrece varias ventajas:

1. **Integración directa**: Los asistentes de IA pueden analizar tu código directamente sin preparación manual de archivos.
2. **Flujo de trabajo eficiente**: Optimiza el proceso de análisis de código eliminando la necesidad de generar y cargar archivos manualmente.
3. **Salida consistente**: Asegura que el asistente de IA reciba el código en un formato consistente y optimizado.
4. **Funciones avanzadas**: Aprovecha todas las características de Repomix como compresión de código, conteo de tokens y verificaciones de seguridad.

Una vez configurado, tu asistente de IA puede usar directamente las capacidades de Repomix para analizar bases de código, haciendo que los flujos de trabajo de análisis de código sean más eficientes.

## Recursos relacionados

- [Plugins de Claude Code](/es/guide/claude-code-plugins) - Integración conveniente de plugins para Claude Code
- [Configuración](/es/guide/configuration) - Personalizar el comportamiento de Repomix
- [Opciones de línea de comandos](/es/guide/command-line-options) - Referencia completa de CLI
- [Formatos de salida](/es/guide/output) - Conocer los formatos de salida disponibles
