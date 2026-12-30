---
title: "Uso básico"
description: "Usa la CLI de Repomix para empaquetar directorios, repositorios remotos, archivos seleccionados, diffs de git, logs de commits, salidas divididas, conteos de tokens y código comprimido."
---

# Uso básico

## Inicio rápido

Empaqueta todo tu repositorio:
```bash
repomix
```

Para mantener la salida actualizada mientras editas, ejecuta Repomix en [modo de observación](/es/guide/watch-mode).

## Casos de uso comunes

### Empaquetar directorios específicos
```bash
repomix ruta/al/directorio
```

### Incluir archivos específicos
Usa [patrones glob](https://github.com/mrmlnc/fast-glob?tab=readme-ov-file#pattern-syntax):
```bash
repomix --include "src/**/*.ts,**/*.md"
```

### Excluir archivos
```bash
repomix --ignore "**/*.log,tmp/"
```

### Empaquetar solo el árbol de directorios

Usa `--no-files` para mostrar a la IA cómo está organizado un proyecto sin enviar el contenido de los archivos:

```bash
repomix --no-files

# Omitir también el resumen del principio
repomix --no-files --no-file-summary

# Un repositorio de GitHub que no has clonado
repomix --remote user/repo --no-files
```

Si `output.git.includeDiffs` es `true` en tu archivo de configuración, una ejecución local sigue añadiendo tus cambios sin commit como diffs. Ponlo en `false` para omitirlos.

### Empaquetar archivos seleccionados con el árbol de directorios completo

Con `--include`, el árbol de directorios normalmente solo muestra los archivos seleccionados. Añade `--include-full-directory-structure` para mostrar también el resto del proyecto en el árbol:

```bash
repomix --include "src/auth/**" --include-full-directory-structure
```

Los archivos ignorados no aparecen en el árbol.

### Empaquetar solo tus cambios

Ejecuta estos comandos desde la raíz del repositorio:

```bash
# Cambios sin commit como diff, con el árbol de directorios
repomix --no-files --include-diffs

# Contenido completo de los archivos que difieren de la rama main
git -c core.quotePath=false diff --name-only --diff-filter=d main | repomix --stdin
```

Ninguno de los dos comandos incluye el contenido de los archivos nuevos hasta que ejecutas `git add` sobre ellos.

El segundo comando también empaqueta los archivos que coinciden con `include` en tu archivo de configuración. Para empaquetar solo los archivos modificados, usa una configuración sin `include`.

### Dividir Salida en Múltiples Archivos

Al trabajar con grandes bases de código, la salida empaquetada puede exceder los límites de tamaño de archivo impuestos por algunas herramientas de IA (por ejemplo, el límite de 1MB de Google AI Studio). Use `--split-output` para dividir automáticamente la salida en múltiples archivos:

```bash
repomix --split-output 1mb
```

Esto genera archivos numerados como:
- `repomix-output.1.xml`
- `repomix-output.2.xml`
- `repomix-output.3.xml`

El tamaño se puede especificar con unidades: `500kb`, `1mb`, `2mb`, `1.5mb`, etc. Se admiten valores decimales.

> [!NOTE]
> Los archivos se agrupan por directorio de nivel superior para mantener el contexto. Un archivo nunca se divide entre varios archivos de salida, pero un directorio demasiado grande para un solo archivo de salida se divide en un nivel inferior. Si la salida de un solo archivo ya supera el tamaño de división, Repomix se detiene con un error y no escribe ninguna parte.

### Repositorios remotos
```bash
# Usando la URL de GitHub
repomix --remote https://github.com/usuario/repositorio

# Usando la abreviatura
repomix --remote usuario/repositorio

# Usando la abreviatura sin --remote (detectado automáticamente)
repomix usuario/repositorio

# Rama/etiqueta/commit específico
repomix --remote usuario/repositorio --remote-branch main
repomix --remote usuario/repositorio --remote-branch 935b695
```

### Entrada de lista de archivos (stdin)

Pasa rutas de archivos a través de stdin para máxima flexibilidad:

```bash
# Usando el comando find
find src -name "*.ts" -type f | repomix --stdin

# Usando git para obtener archivos rastreados
git ls-files "*.ts" | repomix --stdin

# Usando ripgrep (rg) para encontrar archivos
rg --files --type ts | repomix --stdin

# Usando grep para encontrar archivos que contienen contenido específico
grep -l "TODO" **/*.ts | repomix --stdin

# Usando ripgrep para encontrar archivos con contenido específico
rg -l "TODO|FIXME" --type ts | repomix --stdin

# Usando sharkdp/fd para encontrar archivos
fd -e ts | repomix --stdin

# Usando fzf para seleccionar de todos los archivos
fzf -m | repomix --stdin

# Selección interactiva de archivos con fzf
find . -name "*.ts" -type f | fzf -m | repomix --stdin

# Usando ls con patrones glob
ls src/**/*.ts | repomix --stdin

# Desde un archivo que contiene rutas de archivos
cat file-list.txt | repomix --stdin

# Entrada directa con echo
echo -e "src/index.ts\nsrc/utils.ts" | repomix --stdin
```

La opción `--stdin` te permite canalizar una lista de rutas de archivos a Repomix, brindando máxima flexibilidad en la selección de qué archivos empaquetar.

Cuando se usa `--stdin`, los archivos especificados se agregan efectivamente a los patrones de inclusión. Esto significa que el comportamiento normal de inclusión e ignorar sigue aplicando - los archivos especificados vía stdin aún serán excluidos si coinciden con patrones de ignorar.

> [!NOTE]
> Cuando uses `--stdin`, las rutas de archivos pueden ser relativas o absolutas, y Repomix manejará automáticamente la resolución de rutas y la eliminación de duplicados.

### Compresión de código {#code-compression}

Reduce el conteo de tokens preservando la estructura del código. Consulta la [guía de Compresión de código](/es/guide/code-compress) para más detalles.

```bash
repomix --compress

# También puedes usarlo con repositorios remotos:
repomix --remote yamadashy/repomix --compress
```

### Integración con Git

Incluye información de Git para proporcionar contexto de desarrollo al análisis de IA:

```bash
# Incluir diffs de git (cambios sin commit)
repomix --include-diffs

# Incluir logs de commits de git (últimos 50 commits por defecto)
repomix --include-logs

# Incluir número específico de commits
repomix --include-logs --include-logs-count 10

# Incluir tanto diffs como logs
repomix --include-diffs --include-logs
```

Esto añade contexto valioso sobre:
- **Cambios recientes**: Las diferencias de Git muestran los cambios sin confirmar, incluidos los de los archivos excluidos por `--include` o `--ignore`.
- **Patrones de desarrollo**: Los logs de Git revelan qué archivos típicamente se cambian juntos
- **Historial de commits**: Los mensajes de commit recientes proporcionan información sobre el enfoque de desarrollo
- **Relaciones entre archivos**: Entender qué archivos se modifican en los mismos commits

### Optimización del conteo de tokens

Entender la distribución de tokens de tu base de código es crucial para optimizar las interacciones con IA. Usa la opción `--token-count-tree` para visualizar el uso de tokens en todo tu proyecto:

```bash
repomix --token-count-tree
```

Esto muestra una vista jerárquica de tu base de código con conteos de tokens:

```
🔢 Token Count Tree:
────────────────────
└── src/ (70,925 tokens)
    ├── cli/ (12,714 tokens)
    │   ├── actions/ (7,546 tokens)
    │   └── reporters/ (990 tokens)
    └── core/ (41,600 tokens)
        ├── file/ (10,098 tokens)
        └── output/ (5,808 tokens)
```

También puedes establecer un umbral mínimo de tokens para enfocarte en archivos más grandes:

```bash
repomix --token-count-tree 1000  # Solo mostrar archivos/directorios con 1000+ tokens
```

Esto te ayuda a:
- **Identificar archivos pesados en tokens** - que podrían exceder los límites de contexto de IA
- **Optimizar la selección de archivos** - usando patrones `--include` e `--ignore`
- **Planificar estrategias de compresión** - dirigiéndose a los mayores contribuyentes
- **Equilibrar contenido vs contexto** - al preparar código para análisis de IA

## Formatos de salida

### XML (predeterminado)
```bash
repomix --style xml
```

### Markdown
```bash
repomix --style markdown
```

### JSON
```bash
repomix --style json
```

### Texto sin formato
```bash
repomix --style plain
```

## Opciones adicionales

### Eliminar comentarios

Consulta [Eliminación de comentarios](/es/guide/comment-removal) para lenguajes soportados y detalles.

```bash
repomix --remove-comments
```

### Mostrar números de línea
```bash
repomix --output-show-line-numbers
```

### Copiar al portapapeles
```bash
repomix --copy
```

### Deshabilitar la verificación de seguridad

Consulta [Seguridad](/es/guide/security) para detalles sobre lo que Repomix detecta.

```bash
repomix --no-security-check
```

## Configuración

Inicializar el archivo de configuración:
```bash
repomix --init
```

Consulta la [Guía de configuración](/es/guide/configuration) para obtener opciones detalladas.

## Recursos relacionados

- [Formatos de salida](/es/guide/output) - Conocer los formatos XML, Markdown, JSON y texto plano
- [Opciones de línea de comandos](/es/guide/command-line-options) - Referencia completa de CLI
- [Ejemplos de prompts](/es/guide/prompt-examples) - Ejemplos de prompts para análisis de IA
- [Casos de uso](/es/guide/use-cases) - Ejemplos reales y flujos de trabajo
