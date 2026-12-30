---
title: "Usar Repomix como Biblioteca"
description: "Usa Repomix como biblioteca de Node.js para empaquetar directorios locales o repositorios remotos, acceder a APIs principales e integrar salidas de código listas para IA en aplicaciones."
---

# Usar Repomix como Biblioteca

Además de usar Repomix como herramienta CLI, puedes integrar su funcionalidad directamente en tus aplicaciones Node.js.

## Instalación

Instala Repomix como dependencia en tu proyecto:

```bash
npm install repomix
```

## Uso Básico

Llama a `runCli` con un array de los directorios que quieres empaquetar, el directorio de trabajo y las opciones.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Procesar el directorio actual con opciones personalizadas
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

El ejemplo usa `?.` porque `runCli` no devuelve ningún valor con opciones como `version: true`.

El `result.packResult` contiene información sobre los archivos procesados, incluyendo:
- `totalFiles`: Número de archivos procesados
- `totalCharacters`: Recuento total de caracteres
- `totalTokens`: Recuento total de tokens (útil para límites de contexto de LLM)
- `fileCharCounts`: Recuento de caracteres por archivo
- `fileTokenCounts`: Recuento de tokens por archivo

Con directorios locales, `runCli` también carga un archivo de configuración, igual que la CLI: de forma predeterminada, el del directorio de trabajo o, si no existe, el global. Consulta [Configuración](/es/guide/configuration) para saber cómo se combina el archivo con las opciones que pasas.

## Procesamiento de Repositorios Remotos

Para descargar y empaquetar un repositorio remoto, indica su URL en la opción `remote`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Descargar y procesar un repositorio de GitHub
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> Por seguridad, los archivos de configuración de los repositorios remotos no se cargan de forma predeterminada. Para confiar en la configuración de un repositorio remoto, añade `remoteTrustConfig: true` a las opciones, o establece la variable de entorno `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Uso de Componentes Principales

Para un mayor control, puedes usar las APIs de bajo nivel de Repomix directamente:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Encontrar y recopilar archivos
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Contar tokens
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Devolver resultados del análisis
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Empaquetado

Al empaquetar repomix con herramientas como Rolldown o esbuild, algunas dependencias deben permanecer externas y los archivos WASM deben copiarse:

**Dependencias externas (no se pueden empaquetar):**
- `tinypool` - Genera hilos de trabajo usando rutas de archivos

**Archivos WASM a copiar:**
- `web-tree-sitter.wasm` → Mismo directorio que el JS empaquetado (requerido para la función de compresión de código)
- Archivos de lenguaje Tree-sitter → Directorio especificado por la variable de entorno `REPOMIX_WASM_DIR`

Para un ejemplo funcional, consulta [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Ejemplo del Mundo Real

El sitio web de Repomix ([repomix.com](https://repomix.com)) utiliza Repomix como biblioteca para procesar repositorios remotos. Puedes ver la implementación en [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts). 
