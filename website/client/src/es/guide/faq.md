---
title: FAQ y solución de problemas
description: Respuestas a preguntas comunes sobre Repomix, repositorios privados, repositorios remotos de GitHub, soporte para C# y Python, agentes compatibles con MCP, formatos de salida, reducción de tokens, seguridad y flujos de IA.
---

# FAQ y solución de problemas

Esta página ayuda a elegir el flujo de trabajo adecuado de Repomix, reducir salidas grandes y preparar contexto de código para asistentes de IA.

## Preguntas frecuentes

### ¿Para qué sirve Repomix?

Repomix empaqueta un repositorio en un único archivo para que un asistente de IA tenga una visión amplia del código sin que tengas que copiar archivos a mano. Es útil para revisar el código y la arquitectura, investigar errores, planificar refactorizaciones, incorporar a nuevos miembros al equipo, crear documentación y realizar análisis de seguridad.

### ¿Sigo necesitando Repomix si uso Claude Code, Grok Build (antes Cursor) o un conector de GitHub?

A menudo no. Los agentes de programación como Claude Code y Grok Build (antes Cursor) buscan y leen los archivos de tu proyecto mientras trabajan, así que no necesitas empaquetarlo antes para editar y depurar en el día a día. Si tu código está en GitHub y tu chat de IA puede conectarse a él, puede que el conector también sea suficiente.

Repomix es útil cuando:

- **La IA no puede acceder al código.** Por ejemplo, usas un chat sin conector o un modelo local, o el código no está en GitHub.
- **Quieres elegir exactamente qué lee el modelo**, o dar la misma entrada a varios modelos o personas.
- **La pregunta trata de toda la base de código**, por ejemplo de su arquitectura, y el archivo empaquetado cabe en la ventana de contexto.

El archivo empaquetado refleja el código de ese momento, así que vuelve a empaquetar cuando el código cambie.

También puedes usar ambos: con el [servidor MCP](/es/guide/mcp-server) o los [plugins de Claude Code](/es/guide/claude-code-plugins), un agente puede ejecutar Repomix por sí mismo, por ejemplo para leer un repositorio de GitHub que no has clonado.

### ¿En qué se diferencia Repomix de gitingest?

Ambos convierten un repositorio o una carpeta local en texto para un LLM. Se diferencian en cómo se ejecutan y en qué más pueden hacer. Para echar un vistazo rápido a un repositorio público de GitHub, sirve cualquiera de los dos.

[Gitingest](https://github.com/coderamp-labs/gitingest) es la mejor opción cuando quieres:

- abrir un repositorio cambiando `hub` por `ingest` en su URL de GitHub
- empaquetar una sola carpeta indicando su URL de GitHub (Repomix ignora la carpeta de la URL y necesita `--include`)
- leer un repositorio privado en el navegador con un token de GitHub (repomix.com solo acepta URL de repositorios públicos)
- llamarlo desde Python o un notebook de Jupyter

Repomix es la mejor opción cuando quieres:

- reducir el código a su estructura con [`--compress`](/es/guide/code-compress), o dividir la salida en varios archivos
- que se comprueben los [secretos](/es/guide/security) de los archivos al ejecutar el comando
- elegir entre XML, Markdown, JSON y texto plano
- que un agente de IA empaquete código y busque en él a través de un [servidor MCP](/es/guide/mcp-server)

### ¿Funciona Repomix con repositorios privados?

Sí. Ejecuta Repomix localmente dentro de un checkout al que tu máquina ya tenga acceso:

```bash
repomix
```

Repomix usa el sistema de archivos y la configuración de Git de tu equipo. Revisa el archivo generado antes de compartirlo con cualquier servicio externo de IA.

### ¿Puede procesar repositorios públicos de GitHub sin clonarlos?

Sí. Usa `--remote` con la forma corta `owner/repo` o una URL completa:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Una URL de GitHub puede indicar una rama, una etiqueta o un commit. Si incluye la ruta de una subcarpeta, la CLI muestra una advertencia, ignora la ruta y empaqueta todo el repositorio. Usa `--include "path/**"` para seleccionar una carpeta.

### ¿Qué formato de salida debería usar?

Si tienes dudas, empieza con XML, el formato predeterminado.

```bash
repomix
```

XML es adecuado para Claude y otros modelos que interpretan bien el contexto estructurado con etiquetas. Usa Markdown si alguien va a leer o editar el archivo, JSON si lo va a procesar otro programa y texto plano si necesitas el formato más sencillo.

### ¿Cómo cambio el formato de salida?

Usa la opción `--style`:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Consulta [Formatos de salida](/es/guide/output) para ver una comparación detallada.

### ¿Puedo añadir instrucciones personalizadas para el asistente de IA?

Sí. Usa `output.instructionFilePath` en `repomix.config.json` o proporciona un texto de encabezado para que la salida incluya indicaciones específicas del proyecto. Es útil para estándares de código, notas de arquitectura, objetivos de revisión y requisitos de respuesta.

Consulta [Instrucciones Personalizadas](/es/guide/custom-instructions) para ver ejemplos.

## Reducir tokens

### El archivo generado es demasiado grande. ¿Qué hago?

Empaqueta solo las carpetas sobre las que trata tu pregunta y luego reduce lo que quede. Si tu herramienta de IA indica que hay demasiados tokens o el archivo no cabe en la ventana de contexto, sigue estos pasos en orden y detente en cuanto quepa.

1. **Mide.** `repomix --token-count-tree 1000` muestra las carpetas y los archivos con 1000 tokens o más. El total aparece en **Pack Summary**. De forma predeterminada, Repomix cuenta los tokens con una codificación de OpenAI (`o200k_base`). Para Claude, Gemini y otros modelos la cifra es una estimación, así que deja algo de margen.
2. **Acota.** Conserva lo que la pregunta necesita y deja fuera las pruebas, los archivos generados y los datos: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Comprime.** `--compress` conserva la estructura del código y omite el cuerpo de la mayoría de las funciones. Puede reducir los tokens de tu código hasta un 70%, pero la mayoría de los repositorios completos ahorran menos. Los archivos en lenguajes no compatibles no se comprimen. No lo uses cuando el modelo tenga que leer la lógica, por ejemplo para encontrar un error o reescribir una función. También puedes [comprimir solo algunas carpetas](/es/guide/configuration#niveles-de-inclusion-por-archivo).
4. **Elimina los comentarios.** Añade `--remove-comments` si los comentarios no le aportan al modelo nada que necesite.
5. **Divide.** `--split-output 1mb` ayuda cuando la herramienta rechaza el archivo por su tamaño en MB. Enviar todas las partes juntas no ahorra tokens.
6. **Pon un límite.** Con `--token-budget 100000`, Repomix escribe la salida y después termina con un error si el total supera los 100 000 tokens. Úsalo en scripts y en CI para detectar cuándo la salida crece demasiado.

### ¿Qué hace `--compress`?

`--compress` usa Tree-sitter para conservar estructuras como las importaciones, las exportaciones, las clases, las funciones, las interfaces y las firmas de los métodos, y omitir detalles de implementación. Es útil cuando el modelo necesita entender la arquitectura.

### ¿Debo eliminar los comentarios?

Usa `--remove-comments` cuando los comentarios estorben o consuman demasiados tokens. Conserva los comentarios que contengan conocimiento del dominio, contratos de API, advertencias o razones importantes de la implementación.

Consulta [Eliminación de comentarios](/es/guide/comment-removal) para conocer el comportamiento admitido.

## Seguridad y privacidad

### ¿La CLI sube mi código?

La CLI de Repomix se ejecuta localmente y escribe un archivo de salida en tu máquina. El sitio web y la extensión del navegador tienen flujos distintos; consulta la [Política de privacidad](/es/guide/privacy).

### ¿Cómo evita Repomix incluir secretos?

Repomix usa Secretlint para detectar valores sensibles antes de empaquetar los archivos. Es una protección adicional. Revisa siempre la salida antes de enviar código privado a un proveedor de IA.

### ¿Debo enviar una base de código privada completa a un asistente de IA?

Envía solo el código que tu organización te permita compartir con ese proveedor de IA. En proyectos sensibles, usa un patrón include más reducido, elimina los archivos innecesarios y revisa la salida generada. Si es posible, usa controles empresariales o modelos locales aprobados por tu equipo.

## Solución de problemas

### ¿Por qué faltan archivos en la salida?

Repomix respeta `.gitignore`, reglas ignore predeterminadas y patrones personalizados. Revisa `repomix.config.json`, `--ignore` y las reglas de git. Los archivos de bloqueo (lock) habituales se ignoran de forma predeterminada. Repomix también omite el contenido de los archivos binarios, de los archivos de más de 50 MB (el límite predeterminado, configurable con `input.maxFileSize`) y de aquellos en los que la comprobación de seguridad encuentra un secreto.

Con la configuración predeterminada de Git, `git ls-files | repomix --stdin` omite sin avisar los archivos cuyo nombre contiene caracteres no ASCII, como `año.ts`. Usa `git -c core.quotePath=false ls-files | repomix --stdin` en su lugar.

### ¿Por qué Repomix incluyó archivos que no quería?

Añade un patrón ignore:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Para que se aplique siempre, guarda los patrones ignore en `repomix.config.json`.

### Repomix falla con `toSorted is not a function` o `No such built-in module`

Tu versión de Node.js es demasiado antigua. Compruébala con `node --version` e instala una que cumpla los [requisitos del sistema](/es/guide/installation#requisitos-del-sistema). Guíate por esa página aunque una advertencia en la terminal mencione Node.js 20.

### ¿Por qué `npx repomix` ejecuta una versión antigua o falla con `Cannot find module`?

- **Versión antigua**: `npx repomix` usa la copia instalada en tu proyecto o de forma global, si existe. Ejecuta `npx repomix@latest` o actualiza esa copia.
- **`Cannot find module` con `_npx` en la ruta**: probablemente la copia que guardó npx está incompleta. Ejecuta `npm config get cache`, borra la carpeta `_npx` que hay dentro de la carpeta indicada e inténtalo de nuevo. `npm cache clean --force` no elimina `_npx`.

### `--remote` falla con `Failed to clone repository`

Mira las líneas que aparecen debajo del error:

- **`not found` o `could not read Username`**: la URL es incorrecta o Git no puede acceder al repositorio desde tu equipo. Comprueba que `git ls-remote <URL del repositorio>` funciona sin pedir usuario ni contraseña. Consulta [Repositorios privados](/es/guide/remote-repository-processing#repositorios-privados).
- **Nada después de `Cloning into '...'`**: probablemente Repomix detuvo Git al superar el límite de 30 segundos. Ocurre cuando el repositorio es grande, la conexión es lenta, el servidor no responde o SSH está esperando una respuesta, por ejemplo si debe confiar en un host nuevo. Clónalo tú mismo y ejecuta Repomix dentro:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Para empaquetar una rama o etiqueta concreta, añade `--branch <nombre>` a `git clone`.

  Hazlo solo con repositorios en los que confíes, porque Repomix [carga el archivo de configuración](/es/guide/remote-repository-processing#seguridad) de la carpeta en la que se ejecuta.

### `Output size exceeds JavaScript string limit`

La salida es demasiado grande para generarla en un solo archivo. El error muestra los archivos más grandes. Excluye con `--ignore` los que no necesites. Si lo necesitas todo, prueba `--split-output 50mb`, que escribe varios archivos. Si el error continúa, empaqueta las carpetas de una en una. Para un chat de IA, tendrás que [reducir mucho más la salida](#el-archivo-generado-es-demasiado-grande-¿que-hago).

### Repomix va muy lento, parece bloqueado o termina con `Killed`

Primero ejecuta `npx repomix@latest`, porque algunas versiones anteriores podían bloquearse con ciertos archivos. Si no se soluciona:

- **Demasiados archivos o archivos demasiado grandes**: la causa habitual son los datos y los archivos generados. Exclúyelos con `--ignore` o empaqueta una sola carpeta, por ejemplo con `repomix src`.
- **Lento con `--compress`**: los archivos grandes tardan mucho más en comprimirse. Exclúyelos o ejecuta Repomix sin `--compress`.
- **`Killed` o código de salida 137**: el proceso se detuvo desde fuera, normalmente por usar demasiada memoria. Es habitual en Docker y CI. Empaqueta menos archivos o aumenta el límite de memoria.

El archivo que aparece en la línea de progreso no siempre es el que causa el problema. Si encuentras el responsable, exclúyelo e [informa del problema](https://github.com/yamadashy/repomix/issues).

### ¿Cómo hago que la salida sea reproducible en equipo?

Crea y guarda en el repositorio un archivo `repomix.config.json` con los ajustes de salida, los patrones de inclusión y exclusión y las instrucciones personalizadas del equipo.

```bash
repomix --init
```

Después, ejecuta `repomix` desde la misma raíz del proyecto tanto en local como en CI.

### ¿Cómo puedo usar Repomix en CI?

Usa la integración con GitHub Actions para generar la salida empaquetada como parte de un flujo de trabajo. Es útil para revisiones automatizadas, creación de artefactos o análisis con IA en pipelines controlados. La acción oficial comprime el código de forma predeterminada, por lo que omite el cuerpo de la mayoría de las funciones. Para desactivar la compresión, configura `compress: false` y comprueba que `output.compress` y `output.patterns` no la activen de nuevo en tu archivo de configuración.

Consulta [Usar Repomix con GitHub Actions](/es/guide/github-actions).

## Preguntas frecuentes adicionales

### ¿Repomix funciona con C#, Python, Java, Go, Rust u otros lenguajes?

Sí. Repomix lee los archivos de tu proyecto y los formatea para herramientas de IA, por lo que puede empaquetar repositorios escritos en cualquier lenguaje. La CLI requiere Node.js 22.18.0 o posterior. Algunas funciones avanzadas, como la compresión basada en Tree-sitter, dependen del soporte de parser para cada lenguaje. Consulta los requisitos del entorno de ejecución en [Instalación](/es/guide/installation).

### ¿Puedo usar Repomix con Hermes Agent, OpenClaw u otros agentes compatibles con MCP?

Sí. Como servidor MCP, Repomix permite que un agente invoque sus herramientas durante una sesión y solicite el código empaquetado.

```bash
npx -y repomix --mcp
```

En Hermes Agent, añade Repomix como servidor MCP stdio en `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Para OpenClaw y otros agentes compatibles con MCP, usa el mismo comando y los mismos argumentos al configurar un servidor MCP externo por stdio. Consulta el formato exacto en la documentación de MCP del agente.

Si tu asistente admite Agent Skills, en lugar de configurar MCP puedes instalar [Repomix Explorer Skill](/es/guide/repomix-explorer-skill) para explorar repositorios locales o remotos en lenguaje natural.

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

La guía también incluye el comando `hermes skills install` para Hermes Agent.

Para Claude Code, usa en su lugar el plugin específico Repomix Explorer:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Ofrece comandos de barra como `/repomix-explorer:explore-local`. Consulta [Plugins de Claude Code](/es/guide/claude-code-plugins).

### ¿Cómo uso Repomix para ayudar a un asistente de IA a entender una nueva librería o framework?

Empaqueta el repositorio de la librería o su documentación y entrega la salida al asistente como material de referencia:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Para reutilizar la referencia con Claude, puedes generar un directorio de [Agent Skills](/es/guide/agent-skills-generation).

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### ¿Cómo excluyo CSS, tests, build output u otros archivos ruidosos?

Usa `--ignore` para comandos puntuales:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Usa `--include` cuando quieras conservar solo rutas específicas de código o documentación:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

Guarda estos patrones en `repomix.config.json` para que todo el equipo genere la misma salida. Repomix combina los patrones de `--include` con los de la lista `include` del archivo de configuración. Si quieres limitar la selección de archivos en cada ejecución, omite `include` en la configuración compartida.

### ¿Hay un límite de tamaño de repositorio?

La CLI no tiene un límite fijo de tamaño de repositorio, pero los repositorios muy grandes pueden verse limitados por memoria, tamaño de archivo o límites de carga y contexto de la herramienta de IA. Para proyectos grandes, empieza con patrones include específicos, revisa los archivos con más tokens y divide la salida si es necesario:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

El sitio web es más práctico para consultar rápidamente repositorios públicos o subir archivos pequeños. Para repositorios grandes o privados y flujos de trabajo repetibles en equipo, usa la CLI local.

### ¿Por qué `--include` no incluye archivos de `node_modules`, directorios de build o rutas ignoradas?

`--include` reduce los archivos que Repomix intenta empaquetar, pero las reglas de ignore siguen aplicándose. Los archivos pueden excluirse por `.gitignore`, `.ignore`, `.repomixignore`, patrones predeterminados integrados o `repomix.config.json`. Comprueba primero qué regla excluye los archivos que necesitas. En casos avanzados puedes usar `--no-gitignore` o `--no-default-patterns`, pero hazlo con cuidado porque pueden incluir dependencias, artefactos de build u otros archivos ruidosos.

## Recursos relacionados

- [Uso básico](/es/guide/usage)
- [Opciones de línea de comandos](/es/guide/command-line-options)
- [Ejemplos de Prompts](/es/guide/prompt-examples)
- [Casos de Uso](/es/guide/use-cases)
- [Compresión de código](/es/guide/code-compress)
- [Seguridad](/es/guide/security)
