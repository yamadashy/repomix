---
title: "Ejemplos de prompts de revisión de código para todo tu proyecto"
description: "Copia prompts de revisión de código que sirven para una base de código completa: revisión general, cambios sin commit, seguridad, rendimiento y arquitectura, además de prompts para documentación y pruebas."
---

# Ejemplos de prompts de revisión de código para todo tu proyecto

Estos prompts sirven para revisar un repositorio completo con un chat de IA como ChatGPT, Claude o Gemini. También hay algunos para documentación, dependencias y pruebas. Empaqueta tu código en un solo archivo, adjúntalo en un chat nuevo y pega un prompt de esta página:

```bash
npx repomix@latest
```

El comando genera `repomix-output.xml`, que contiene la estructura de directorios y la ruta de cada archivo seguida de su contenido. Si un prompt de esta página trae su propio comando, usa ese. Los prompts de revisión piden una ruta y una cita del código en cada hallazgo, para que puedas comprobarlos uno a uno en tu código. Si nunca has adjuntado un archivo empaquetado, consulta [Entrega tu código a ChatGPT, Claude o Gemini](/es/guide/#give-your-codebase-to-an-ai).

## Revisión de código

### Revisión general del código

Empieza por aquí si no te preocupa nada en particular. Añade `--output-show-line-numbers` para que la respuesta pueda señalar líneas exactas:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
El archivo adjunto contiene mi repositorio, empaquetado en un solo archivo. Tras un breve resumen vienen la estructura de directorios y la ruta de cada archivo seguida de su contenido.

Revisa el código en busca de problemas relevantes en condiciones reales de uso: bugs, errores sin manejar, casos límite, condiciones de carrera y código que contradiga sus propios tipos, comentarios o pruebas.

Empieza con dos o tres frases sobre qué hace el proyecto y cómo está organizado.
Después enumera los hallazgos, del más grave al menos grave. Para cada uno, indica:
- Gravedad: alta, media o baja
- Ruta del archivo y número de línea
- El código en cuestión, citado literalmente
- Qué falla y qué entrada o situación lo provoca
- El cambio más pequeño que lo corregiría

Antes de incluir un hallazgo, revisa el código que llama a ese fragmento y el código al que ese fragmento llama. Descártalo si otro archivo ya contempla el caso.
No comentes el formato, los nombres ni el estilo personal.
Si no encuentras nada grave, dilo en lugar de rellenar la lista.

Termina con una sección "No se pudo determinar": todo lo que dependa de código, configuración o comportamiento en ejecución que no esté en el archivo.
```

### Revisión de cambios sin commit

Úsalo antes de hacer commit. El modelo ve tus cambios junto con el resto del repositorio, así que también puede buscar código que olvidaste actualizar:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` añade los cambios que aún no están en staging y los que ya lo están como dos diffs separados. No incluye los commits que ya hiciste, y un archivo nuevo no aparece en los diffs hasta que ejecutas `git add` sobre él.

```text
El archivo adjunto contiene mi repositorio, empaquetado en un solo archivo. La sección <git_diffs> contiene mis cambios sin commit: <git_diff_work_tree> son los que no están en staging y <git_diff_staged> los que sí lo están. El contenido de los archivos muestra el código después de estos cambios.

Revisa solo estos cambios. Usa el resto del repositorio para valorar su efecto.

1. Explica en unas pocas frases qué hacen los cambios.
2. Enumera los problemas que introducen, del más grave al menos grave. Para cada uno, indica la gravedad (alta, media o baja), la ruta del archivo, la línea modificada tal como aparece en el diff, qué se rompe y cuándo, y una corrección.
3. Enumera las partes del programa que llaman al código modificado, los tipos, las pruebas, la configuración y la documentación que se ven afectados por estos cambios y no se han actualizado. Indica la ruta y cita la línea que ha quedado desactualizada.

Si ves un problema que ya existía antes, ponlo en una lista aparte.
Si un cambio parece correcto, no te inventes un problema.

Termina con una sección "No se pudo determinar": todo lo que no puedas responder sin ejecutar el código o sin ver algo que no está en el archivo.
```

Si quieres revisar una rama o unos pocos archivos en lugar de los cambios sin commit, consulta [Empaquetar solo tus cambios](/es/guide/usage#empaquetar-solo-tus-cambios).

### Revisión de seguridad

Empaqueta el código completo, sin `--compress`, porque el modelo tiene que seguir los datos dentro de las funciones. Si el repositorio es grande, revisa un área cada vez y conserva el árbol de directorios completo como contexto:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` y `src/api` son solo ejemplos. Sustitúyelos por rutas de tu propio repositorio.

```text
El archivo adjunto contiene código de mi repositorio, empaquetado en un solo archivo. Haz una revisión de seguridad.

Primero, enumera los puntos por los que entran datos no confiables: peticiones HTTP, argumentos de línea de comandos, archivos subidos, variables de entorno, mensajes de otros servicios. Indica la ruta del archivo de cada uno.
Después sigue esos datos hasta donde se usan y busca:
- inyección en SQL, comandos de shell, HTML, rutas de archivos o URL
- comprobaciones de autenticación y permisos ausentes o incoherentes
- secretos en el código, los logs o los mensajes de error
- deserialización insegura, criptografía débil y valores predeterminados inseguros

Para cada hallazgo, indica:
- Gravedad: alta, media o baja, y qué necesita un atacante para aprovecharlo
- El recorrido desde la entrada hasta el uso, con la ruta del archivo y el código citado en cada paso
- Una corrección

Separa los problemas confirmados de las sospechas. Si parte del recorrido no está en el archivo, trata el hallazgo como una sospecha e indica qué falta.
No informes de memoria sobre vulnerabilidades conocidas en las dependencias.

Termina con una sección "No se pudo determinar" e incluye en ella cualquier archivo que hayas necesitado y cuyo contenido no esté aquí.
```

Repomix omite el contenido de los archivos en los que [detecta secretos](/es/guide/security), así que un resultado limpio no significa que tu repositorio no contenga ninguno.

### Revisión de rendimiento

Un modelo no puede medir nada leyendo código. Usa este prompt para decidir qué perfilar. Las pruebas y la documentación rara vez hacen falta:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
El archivo adjunto contiene mi repositorio, empaquetado en un solo archivo. Busca código que probablemente sea lento o use demasiada memoria a medida que crezcan los datos.

Busca trabajo repetido dentro de bucles, consultas o peticiones enviadas de una en una, archivos o tablas completos cargados en memoria, llamadas bloqueantes en rutas de ejecución frecuente (hot paths) y cachés que nunca se reducen.

Para cada hallazgo, indica:
- Impacto probable: alto, medio o bajo, y cómo crece el coste con la entrada
- Ruta del archivo y el código, citado literalmente
- Cómo se llega a ese código desde el punto de entrada
- Un cambio y cuánta complejidad añade
- Qué medir para confirmar el problema antes de cambiar nada

No indiques tiempos de ejecución ni cifras de mejora de velocidad, porque no has ejecutado el código.
Omite las microoptimizaciones.

Termina con una sección "No se pudo determinar": por ejemplo, volúmenes de datos, tráfico o índices de base de datos que no estén en el archivo.
```

### Revisión de arquitectura

Aquí importa más la estructura que el cuerpo de las funciones. [`--compress`](/es/guide/code-compress) conserva sobre todo imports, firmas y tipos, y puede reducir los tokens hasta un 70%. `--include-logs` añade los últimos 50 commits con los archivos que cambió cada uno:

```bash
npx repomix@latest --compress --include-logs
```

```text
El archivo adjunto contiene la estructura de mi repositorio. Se ha eliminado el cuerpo de la mayoría de las funciones. La sección <git_logs> enumera los commits recientes y los archivos que cambió cada uno.

1. Describe los módulos principales, de qué se encarga cada uno y cuáles dependen de cuáles. Básate en la estructura de directorios y en los imports.
2. Busca problemas estructurales: dependencias circulares, módulos con varias responsabilidades sin relación entre sí, capas que se saltan y un mismo concepto definido en más de un lugar.
3. Usa los commits para encontrar archivos de módulos distintos que suelen cambiar juntos.

Para cada problema, indica la gravedad (alta, media o baja), las rutas de los archivos y qué cambios dificulta. Cita los imports o las firmas que lo evidencian. En el caso de los archivos que cambian juntos, indica en su lugar los commits.
Sugiere para cada uno el paso útil más pequeño, no una reescritura. Señala también qué funciona bien y debería quedarse como está.

No juzgues la lógica interna de las funciones, porque se ha eliminado la mayor parte.
Termina con una sección "No se pudo determinar" que indique qué archivos debería enviarte completos.
```

## Generación de documentación

### Documentación de API

```text
El archivo adjunto contiene mi repositorio, empaquetado en un solo archivo. Escribe la documentación de referencia de su API pública: endpoints HTTP, funciones exportadas o comandos de CLI, según corresponda.

Para cada elemento, indica la ruta del archivo donde se define, sus parámetros y tipos, qué devuelve, los errores que puede producir y un ejemplo breve. Toma los ejemplos de las pruebas cuando las haya.

Documenta solo lo que muestra el código. Si un comportamiento no está claro, escribe "No está claro" y cita el código en lugar de adivinar.
Si la documentación existente contradice el código, enumera las diferencias al final.
```

### Guía para desarrolladores

```text
El archivo adjunto contiene mi repositorio, empaquetado en un solo archivo. Escribe una guía para alguien que se incorpora hoy al proyecto como desarrollador.

Incluye:
1. La configuración inicial y los comandos para compilar, probar y ejecutar el proyecto, tomados de los scripts, la configuración y los archivos de CI
2. Para qué sirven los directorios principales
3. El recorrido de una petición o un comando típico por el código, paso a paso y con rutas de archivos
4. Las convenciones que sigue el código, cada una con un archivo de ejemplo
5. Dónde hacer tres tipos de cambios habituales

Indica el archivo de origen de cada comando. No inventes pasos. Enumera lo que falte en el repositorio en forma de preguntas para el equipo.
```

## Análisis y mejora

### Análisis de dependencias

El archivo empaquetado no muestra qué versiones son las actuales ni qué avisos de seguridad te afectan. Para eso usa `npm outdated` y `npm audit`, o el equivalente en tu lenguaje. Lo que el modelo sí puede ver es cómo usa tu código cada dependencia:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Este comando sirve para un proyecto de Node.js con el código en `src`. En otros proyectos, adapta los patrones a tus archivos de manifiesto y carpetas de código fuente.

```text
El archivo adjunto contiene mis manifiestos de paquetes y el código fuente. Compara las dependencias declaradas con el uso que hace de ellas el código.

Enumera:
- dependencias declaradas que nunca se importan en los archivos que puedes ver
- paquetes que se importan pero no están declarados
- paquetes que hacen lo mismo que otro
- paquetes usados solo en uno o dos sitios, donde unas pocas líneas de código podrían sustituirlos

Indica la ruta del manifiesto y cita la declaración, o los imports con las rutas de sus archivos. Un paquete también puede usarse desde un script, un archivo de configuración o un plugin, así que marca "nunca se importa" como algo por comprobar, no como algo que se pueda eliminar sin riesgo.
No digas si una versión está desactualizada o es vulnerable.
```

### Pruebas que faltan {#cobertura-de-pruebas}

Leer el código no da un porcentaje de cobertura. Para eso usa una herramienta de cobertura, y este prompt para encontrar comportamientos que no cubre ninguna prueba:

```text
El archivo adjunto contiene mi repositorio, incluidas sus pruebas. Busca comportamientos importantes que no cubra ninguna prueba.

1. Relaciona cada archivo de pruebas con los archivos fuente que cubre.
2. Enumera los comportamientos sin probar, empezando por lo que más daño haría si se rompiera: manejo de errores, comprobaciones de permisos, modificaciones de datos y casos límite. Para cada uno, indica la ruta del archivo fuente y cita la rama del código o la función.
3. Señala las pruebas que seguirían pasando aunque el código estuviera mal, por ejemplo porque solo comprueban un mock. Cita la aserción.
4. Escribe hasta tres de las pruebas que faltan y que más valor aportarían, con el framework de pruebas y el estilo que ya usa el repositorio.

No estimes un porcentaje de cobertura.
```

## Consejos para obtener mejores resultados

- **Di qué te preocupa.** Añade una línea como "Estamos a punto de abrir esta API al público" o "El mes pasado se reescribió la parte de pagos". Es más fácil aplicar lo que dice una revisión con un objetivo concreto que una que intenta abarcarlo todo.
- **Comprueba las citas.** Busca la línea citada en tu código o en el diff. Si no está, descarta el hallazgo.
- **Pide un solo tipo de revisión por chat.** Abre un chat nuevo para la siguiente.
- **Reutiliza tu prompt.** Guárdalo en un archivo y añádelo a la salida con `--instruction-file-path`. Consulta [Instrucciones personalizadas](/es/guide/custom-instructions).
- **Si el archivo es demasiado grande**, empaqueta solo las carpetas que quieras revisar. [El archivo generado es demasiado grande](/es/guide/faq#el-archivo-generado-es-demasiado-grande-¿que-hago) enumera las demás opciones.

## Notas específicas del modelo

Los prompts de esta página son los mismos para todos los modelos. Estas indicaciones proceden de la documentación de cada proveedor:

### Claude

Anthropic recomienda colocar los documentos largos antes de la pregunta y pedir a Claude que cite las partes relevantes antes de empezar la tarea. Consulta [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT acepta archivos `.xml`, así que puedes adjuntar la salida predeterminada tal cual. Consulta [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Google también recomienda dar primero todo el contexto y dejar las instrucciones o la pregunta para el final. Consulta [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Recursos relacionados

- [Formatos de salida](/es/guide/output) - Detalles sobre cada formato de salida
- [Instrucciones personalizadas](/es/guide/custom-instructions) - Agregar contexto y pautas a la salida
- [Casos de uso](/es/guide/use-cases) - Ejemplos reales de flujos de trabajo asistidos por IA
- [Compresión de código](/es/guide/code-compress) - Reducir el conteo de tokens para bases de código grandes
- [FAQ y solución de problemas](/es/guide/faq) - Respuestas a preguntas frecuentes sobre configuración, privacidad y uso de tokens
