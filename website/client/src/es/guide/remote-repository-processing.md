---
title: "Convierte un repositorio de GitHub en un solo archivo de texto"
description: "Convierte un repositorio de GitHub en un archivo para ChatGPT, Claude o Gemini. Pega su URL en repomix.com o ejecuta un comando si es un repositorio privado."
---

# Convierte un repositorio de GitHub en un solo archivo de texto

Repomix reúne el código y los demás archivos de texto de un repositorio de GitHub en un solo archivo que puedes adjuntar a ChatGPT, Claude, Gemini u otra herramienta de IA. El archivo empieza con un breve resumen y el árbol de directorios, seguidos del contenido de cada archivo bajo su ruta.

Hay dos formas de obtenerlo:

- **En el navegador**: abre [repomix.com](https://repomix.com/es/), pega la URL del repositorio, haz clic en **Pack** y luego en **Download**. Esto funciona con repositorios públicos.
- **En tu ordenador**: ejecuta este comando. Necesita Node.js y también funciona con los repositorios privados a los que tengas acceso. Si solo tienes acceso por SSH, usa la [dirección SSH](#repositorios-privados).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  El resultado es `repomix-output.xml` en el directorio actual.

## En repomix.com, sin instalar nada

Con los tres botones situados junto al campo de entrada eliges qué empaquetar:

| Entrada | Qué indicar | Límite |
|---|---|---|
| URL del repositorio | `https://github.com/owner/repo`, o solo `owner/repo` | Solo repositorios públicos |
| Carpeta | Una carpeta de tu ordenador | 10 MB después de la compresión |
| Archivo ZIP | Un archivo `.zip` | 10 MB |

- **Rama o etiqueta**: pega la dirección de la página de la rama, como `https://github.com/owner/repo/tree/develop`. Para un commit, o para una rama o etiqueta con `/` en el nombre, usa la [línea de comandos](#seleccion-de-rama-y-commit).
- **Parte de un repositorio**: introduce un patrón como `src/**` en **Include Patterns**. Si la URL incluye una carpeta, se ignora y se empaqueta todo el repositorio.
- **Después de empaquetar una URL**: abre la pestaña **File Selection**, desmarca los archivos que no necesites y haz clic en **Re-pack Selected**.
- **Tamaño de la carpeta**: tu navegador comprime la carpeta antes de enviarla y el límite se aplica al tamaño comprimido. Cuenta todo lo que hay en la carpeta, incluido `node_modules`. Si es demasiado grande, elige una carpeta más pequeña o usa la línea de comandos.
- **Contenido de carpetas y archivos ZIP**: como máximo 10 000 archivos y carpetas, y 100 MB antes de la compresión.
- **Repositorios grandes**: el empaquetado puede superar el tiempo de espera. Acótalo con **Include Patterns**. Si aun así se agota el tiempo, usa la línea de comandos.

Las carpetas y los archivos ZIP se suben al servidor de Repomix y se eliminan después de procesarlos. Si el código no debe salir de tu ordenador, usa la línea de comandos. Consulta la [Política de privacidad](/es/guide/privacy).

repomix.com ejecuta la [comprobación de secretos](/es/guide/security) en las carpetas y los archivos ZIP, pero no en las URL de repositorios, porque esos repositorios ya son públicos.

### Enlace que abre un repositorio directamente

Añade `?repo=` a la dirección. La página empieza a empaquetar en cuanto se abre:

```text
https://repomix.com/es/?repo=owner/repo
```

Puedes añadir opciones con `&`:

```text
https://repomix.com/es/?repo=owner/repo&format=markdown&include=src/**
```

| Parámetro | Valor |
|---|---|
| `repo` | `owner/repo` o una URL completa |
| `format` | `xml` (predeterminado), `markdown` o `plain` |
| `include` | Archivos que se incluyen, separados por comas |
| `ignore` | Archivos que se excluyen, separados por comas |
| `compress` | `true` para conservar principalmente la estructura del código, consulta [Compresión de Código](/es/guide/code-compress) |
| `removeComments` | `true` para eliminar los comentarios |

Para las demás opciones, configúralas en la página y copia la dirección de tu navegador. La dirección cambia a medida que editas. Los archivos que desmarcas en **File Selection** no se guardan en la dirección.

## Con un solo comando

```bash
# Usando la abreviatura de GitHub
npx repomix@latest --remote owner/repo

# Usando la URL completa
npx repomix@latest --remote https://github.com/owner/repo
```

Si has [instalado Repomix](/es/guide/installation), escribe `repomix` en lugar de `npx repomix@latest`, como en los ejemplos siguientes.

También puedes pasar la abreviatura `owner/repo` directamente, sin `--remote`:

```bash
repomix yamadashy/repomix
```

Como `owner/repo` también se parece a una ruta local relativa, Repomix solo lo trata como un repositorio remoto cuando no existe ningún archivo o directorio local con ese nombre y el repositorio es accesible en GitHub. Una ruta local existente siempre tiene prioridad; para forzar el tratamiento local de una ruta con forma `owner/repo`, antepón `./` (por ejemplo, `repomix ./owner/repo`). Si el argumento coincide con el patrón pero no se puede acceder al repositorio (por ejemplo, un repositorio privado o un error tipográfico), Repomix lo trata como una ruta local.

## Qué hacer con el archivo

Adjunta el archivo a un chat nuevo y di lo que quieres saber. [Entrega tu código a ChatGPT, Claude o Gemini](/es/guide/#give-your-codebase-to-an-ai) muestra qué escribir en el primer mensaje, y [Ejemplos de prompts](/es/guide/prompt-examples) tiene prompts para copiar.

## Si el archivo es demasiado grande

Empaqueta solo las carpetas sobre las que trata tu pregunta, como se muestra en la sección siguiente. Para otras formas de reducir el archivo, consulta [El archivo generado es demasiado grande](/es/guide/faq#el-archivo-generado-es-demasiado-grande-¿que-hago).

## Empaquetar solo una parte de un repositorio

Usa `--include`, con el patrón entre comillas:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Una carpeta en la URL, como `/tree/main/src`, no acota el resultado. Repomix toma de ella la rama y empaqueta todo el repositorio.

## Selección de rama y commit

```bash
# Rama específica
repomix --remote usuario/repositorio --remote-branch main

# Etiqueta
repomix --remote usuario/repositorio --remote-branch v1.0.0

# Hash de commit
repomix --remote usuario/repositorio --remote-branch 935b695
```

Repomix usa un archivo de GitHub si está disponible. En caso contrario, clona el repositorio (normalmente con profundidad 1) y elimina `.git`. En ambos casos, el archivo generado contiene una sola versión del repositorio, sin el historial de Git. La ordenación por frecuencia de cambios, `--include-diffs` y `--include-logs` no tienen efecto con `--remote`, ni siquiera con `--remote-trust-config`. Para usarlos, clona el repositorio y ejecuta `repomix` dentro de él. Por defecto, los archivos que más cambiaron en los últimos 100 commits aparecen entonces al final. Para incluir las diferencias y el historial, añade `--include-diffs` y `--include-logs`. Hazlo solo con repositorios en los que confíes: dentro de un clon, Repomix carga el archivo `repomix.config.*` de ese repositorio, que puede ejecutar código en tu ordenador.

## Repositorios privados

La línea de comandos puede empaquetar un repositorio privado si Git en tu ordenador ya puede acceder a él, mediante SSH o credenciales guardadas:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` también funciona si Git ya puede clonar el repositorio por HTTPS. Si no, usa la dirección SSH como en el ejemplo. Repomix no pide ninguna contraseña. Si ya tienes una copia del repositorio, ejecuta `repomix` dentro de esa carpeta.

## Repositorios fuera de GitHub

`--remote` también funciona con GitLab, Bitbucket y Codeberg, y con GitLab autoalojado. Usa la URL completa, porque `owner/repo` siempre se refiere a GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Rama, etiqueta o commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

En GitLab y Bitbucket, también puedes pegar la dirección de la lista de archivos de una rama o etiqueta:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix clona estos repositorios, así que Git debe estar instalado.

repomix.com también acepta la URL `https://` de un repositorio público en estos alojamientos.

## Control de salida

```bash
# Ubicación de salida personalizada
repomix --remote usuario/repositorio -o salida-personalizada.xml

# Con formato Markdown
repomix --remote usuario/repositorio --style markdown

# Eliminar comentarios
repomix --remote usuario/repositorio --remove-comments
```

## Uso de Docker

```bash
# Procesar y generar la salida en el directorio actual
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote usuario/repositorio

# Generar la salida en un directorio específico
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote usuario/repositorio
```

## Requisitos

- Node.js, consulta [Instalación](/es/guide/installation#requisitos-del-sistema)
- Conexión a Internet
- Git, para repositorios privados, para alojamientos distintos de GitHub, para `owner/repo` sin `--remote` y cuando falla la descarga directa desde GitHub

## Seguridad

Por seguridad, los archivos de configuración (`repomix.config.*`) de los repositorios remotos no se cargan de forma predeterminada. Esto evita que repositorios no confiables ejecuten código a través de archivos de configuración como `repomix.config.ts`.

Tu configuración global y las opciones de CLI se siguen aplicando.

Para confiar en la configuración de un repositorio remoto:

```bash
# Usando el flag de CLI
repomix --remote usuario/repositorio --remote-trust-config

# Usando una variable de entorno
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote usuario/repositorio
```

::: warning
`--remote-trust-config` otorga a la configuración del repositorio remoto el mismo nivel de confianza que a tu propia máquina. Una configuración de confianza puede **ejecutar comandos arbitrarios** (mediante `input.processors`) y **leer archivos locales fuera del repositorio** (por ejemplo, mediante `output.instructionFilePath` o patrones de inclusión que usen `../`). Úsala solo para repositorios en los que confíes plenamente y que hayas revisado, con la misma precaución que aplicarías antes de ejecutar un `npm install` o un `Makefile` de una fuente desconocida.
:::

### Solicitud de confirmación

Cuando confías en la configuración de un repositorio en una terminal interactiva, repomix muestra la configuración que está a punto de ejecutarse y te pide que confirmes antes de cargarla:

- **Sí, solo esta vez**: confía únicamente en esta ejecución.
- **Sí, y no preguntar de nuevo para este repositorio**: se recuerda hasta que se borren tus archivos temporales, y solo mientras ese archivo de configuración no cambie (un archivo de configuración modificado vuelve a preguntar). Ten en cuenta que esto solo cubre el propio archivo de configuración: una configuración `.ts` / `.js` puede importar otros archivos, y esos no forman parte de la comprobación.
- **No**: aborta sin ejecutar la configuración.

La solicitud se omite si pasas `--force`, en shells no interactivos como CI (la configuración se considera de confianza como antes, manteniendo funcionando la automatización existente), o una vez que has elegido confiar siempre en ese repositorio.

Para conocer el modelo de confianza completo (qué puede hacer una configuración de confianza, cómo se protege de manipulaciones la configuración mostrada y dónde se guarda la decisión de "no preguntar de nuevo") consulta [Seguridad](/es/guide/security#remote-repository-config-trust).

Al usar `--config` con `--remote`, se requiere una ruta absoluta:

```bash
repomix --remote usuario/repositorio --config /home/user/repomix.config.json
```

## Problemas comunes

### Problemas de acceso

- Comprueba la ortografía del propietario y del repositorio
- En repomix.com, comprueba que el repositorio sea público
- Para un repositorio privado, comprueba que `git ls-remote <URL del repositorio>` funcione en tu ordenador

## Recursos relacionados

- [Primeros pasos con Repomix](/es/guide/) - Empaqueta un proyecto local y entrégalo a una herramienta de IA
- [Ejemplos de prompts](/es/guide/prompt-examples) - Prompts para usar con el archivo
- [Opciones de línea de comandos](/es/guide/command-line-options) - Referencia completa de CLI incluyendo opciones `--remote`
- [Configuración](/es/guide/configuration) - Configurar opciones predeterminadas para procesamiento remoto
- [Compresión de código](/es/guide/code-compress) - Reducir el tamaño de salida para repositorios grandes
- [Seguridad](/es/guide/security) - Cómo Repomix maneja la detección de datos sensibles
