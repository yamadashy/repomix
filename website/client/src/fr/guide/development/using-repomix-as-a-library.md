---
title: "Utiliser Repomix comme bibliothèque"
description: "Utilisez Repomix comme bibliothèque Node.js pour empaqueter des dossiers locaux ou dépôts distants, accéder aux API principales et intégrer une sortie de code prête pour l'IA dans vos applications."
---

# Utiliser Repomix comme bibliothèque

En plus d'utiliser Repomix comme outil CLI, vous pouvez intégrer ses fonctionnalités directement dans vos applications Node.js.

## Installation

Installez Repomix comme dépendance dans votre projet :

```bash
npm install repomix
```

## Utilisation de base

Passez à `runCli` un tableau des répertoires à empaqueter, le répertoire de travail et les options souhaitées.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Traiter le répertoire courant avec des options personnalisées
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

L'exemple utilise `?.` car `runCli` ne renvoie aucune valeur avec des options comme `version: true`.

Le `result.packResult` contient des informations sur les fichiers traités, notamment :
- `totalFiles` : Nombre de fichiers traités
- `totalCharacters` : Nombre total de caractères
- `totalTokens` : Nombre total de tokens (utile pour les limites de contexte des LLM)
- `fileCharCounts` : Nombre de caractères par fichier
- `fileTokenCounts` : Nombre de tokens par fichier

Pour les répertoires locaux, `runCli` charge aussi un fichier de configuration, comme la CLI : par défaut, celui du répertoire de travail ou, à défaut, le fichier global. Consultez [Configuration](/fr/guide/configuration) pour savoir comment ce fichier se combine avec les options que vous passez.

## Traitement des dépôts distants

Pour télécharger et empaqueter un dépôt distant, indiquez son URL dans l'option `remote`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Télécharger et traiter un dépôt GitHub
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
> Par mesure de sécurité, les fichiers de configuration des dépôts distants ne sont pas chargés par défaut. Pour faire confiance à la configuration d'un dépôt distant, ajoutez `remoteTrustConfig: true` aux options, ou définissez la variable d'environnement `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Utilisation des composants principaux

Pour un contrôle plus précis, vous pouvez utiliser directement les API de bas niveau de Repomix :

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Rechercher et collecter les fichiers
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Compter les tokens
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Retourner les résultats d'analyse
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Bundling

Lors du bundling de repomix avec des outils comme Rolldown ou esbuild, certaines dépendances doivent rester externes et les fichiers WASM doivent être copiés :

**Dépendances externes (ne peuvent pas être bundlées) :**
- `tinypool` - Lance des threads de travail en utilisant des chemins de fichiers

**Fichiers WASM à copier :**
- `web-tree-sitter.wasm` → Même répertoire que le JS bundlé (requis pour la fonctionnalité de compression de code)
- Fichiers de langage Tree-sitter → Répertoire spécifié par la variable d'environnement `REPOMIX_WASM_DIR`

Pour un exemple fonctionnel, consultez [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Exemple concret

Le site web de Repomix ([repomix.com](https://repomix.com)) utilise Repomix comme bibliothèque pour traiter les dépôts distants. Vous pouvez consulter l'implémentation dans [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts). 
