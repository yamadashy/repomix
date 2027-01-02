---
title: "Primeros pasos con Repomix"
description: "Empaqueta tu código en un archivo con Repomix, adjúntalo a ChatGPT, Claude o Gemini y haz tu primera pregunta. Incluye qué hacer si es demasiado grande."
---

# Primeros pasos con Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix es una herramienta que empaqueta todo tu repositorio en un solo archivo amigable para la IA. Está diseñado para ayudarte a alimentar tu código a modelos de lenguaje grandes (LLMs) como ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama y más.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Inicio rápido

Ejecuta este comando en el directorio de tu proyecto:

```bash
npx repomix@latest
```

¡Eso es todo! Encontrarás un archivo `repomix-output.xml` que contiene todo tu repositorio en un formato amigable para la IA.

## Entrega tu código a ChatGPT, Claude o Gemini {#give-your-codebase-to-an-ai}

Los pasos son los mismos en cualquier chat de IA que acepte archivos.

1. **Empaqueta el código.** Ejecuta `npx repomix@latest` en tu proyecto. Para un repositorio en GitHub, también puedes [usar repomix.com o la URL del repositorio](/es/guide/remote-repository-processing).
2. **Adjunta el archivo.** Abre un chat nuevo y adjunta el archivo que descargaste de repomix.com o `repomix-output.xml`. No pegues su contenido, porque una base de código completa suele ser demasiado larga para el cuadro de mensaje.
3. **Di lo que quieres.** Indica la tarea y pide las rutas de los archivos para poder comprobar la respuesta:

   ```text
   El archivo adjunto contiene todo mi repositorio, empaquetado en un solo archivo.
   Quiero añadir el restablecimiento de contraseña por correo electrónico.
   ¿Qué archivos hay que cambiar y por qué? Indica las rutas de los archivos.
   Todavía no escribas código.
   ```

Si la herramienta no acepta archivos `.xml`, usa `--style plain -o repomix-output.txt` para obtener un archivo `.txt` o `--style markdown -o repomix-output.md` para un archivo `.md`.

**Si son pocos archivos pequeños**, puedes pegar el contenido. `--copy` además copia el resultado en tu portapapeles:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Si el archivo es demasiado grande**, empaqueta con `--include` solo las carpetas sobre las que trata tu pregunta. [El archivo generado es demasiado grande](/es/guide/faq#el-archivo-generado-es-demasiado-grande-¿que-hago) enumera las demás opciones.

Los tipos de archivo y los límites de tamaño dependen de la herramienta y de tu plan. Consulta la ayuda oficial de [ChatGPT](https://help.openai.com/es-es/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/es/articles/8241126) y [Gemini](https://support.google.com/gemini/answer/14903178?hl=es).

Al adjuntar un archivo, su contenido se envía a ese servicio. El comando `repomix` excluye los archivos en los que encuentra tipos conocidos de secretos, pero no puede encontrarlos todos, así que revisa el archivo antes de compartir código privado. Consulta [Seguridad](/es/guide/security).

La IA analizará todo tu código y proporcionará información completa:

![Repomix File Usage 1](/images/docs/repomix-file-usage-1.png)

Al discutir cambios específicos, la IA puede ayudar a generar código. Con funciones como los Artefactos de Claude, incluso puedes recibir múltiples archivos interdependientes:

![Repomix File Usage 2](/images/docs/repomix-file-usage-2.png)

## ¿Por qué Repomix?

Repomix se puede usar con cualquier servicio de suscripción como ChatGPT, Claude, Gemini o Grok sin preocuparte por costos adicionales. Al proporcionar el contexto completo de tu código, Repomix elimina la necesidad de explorar archivos uno por uno, haciendo el análisis más rápido y preciso.

Con todo el código disponible como contexto, Repomix permite una amplia variedad de usos: planificación de implementaciones, investigación de bugs, auditorías de seguridad de bibliotecas de terceros, generación de documentación y mucho más.

## Características principales

- **Salida optimizada para IA**: Formatea tu código para un fácil procesamiento por parte de la IA
- **Conteo de tokens**: Realiza un seguimiento del uso de tokens para los límites de contexto de los LLM
- **Compatible con Git**: Respeta tus archivos `.gitignore` y `.git/info/exclude`
- **Enfocado en la seguridad**: Detecta información sensible
- **Múltiples formatos de salida**: Elige entre texto plano, XML o Markdown

## ¿Qué sigue?

- [Guía de instalación](/es/guide/installation): Diferentes formas de instalar Repomix
- [Guía de uso](/es/guide/usage): Aprende sobre las funciones básicas y avanzadas
- [Configuración](/es/guide/configuration): Personaliza Repomix para tus necesidades
- [Funciones de seguridad](/es/guide/security): Aprende sobre las comprobaciones de seguridad
- [Formatos de salida](/es/guide/output): Elige el mejor formato para tu modelo de IA
- [Servidor MCP](/es/guide/mcp-server): Integra Repomix directamente con asistentes de IA

## Comunidad

Únete a nuestra [comunidad de Discord](https://discord.gg/wNYzTwZFku) para:
- Obtener ayuda con Repomix
- Compartir tus experiencias
- Sugerir nuevas funciones
- Conectarte con otros usuarios

## Soporte

¿Encontraste un error o necesitas ayuda?
- [Abre un issue en GitHub](https://github.com/yamadashy/repomix/issues)
- Únete a nuestro servidor de Discord
- Consulta la [documentación](https://repomix.com)
