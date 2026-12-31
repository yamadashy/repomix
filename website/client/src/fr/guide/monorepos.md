---
title: "Monorepos et grands dépôts"
description: "Empaquetez un package d'un monorepo avec Repomix, ajoutez ses dépendances internes, préparez les fichiers de configuration et d'exclusion, réduisez les tokens et lancez-le en CI."
---

# Monorepos et grands dépôts

Lancez Repomix depuis la racine du monorepo et choisissez les packages avec `--include` :

```bash
repomix --include "packages/client/**"
```

Les exemples de cette page utilisent les noms de dossiers de [tRPC](https://github.com/trpc/trpc), un workspace pnpm. Remplacez-les par les vôtres.

## Empaqueter un seul package

Ajoutez `--include-full-directory-structure` pour montrer à l'IA où se trouve le package dans le dépôt :

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Seuls les fichiers de `packages/client` sont empaquetés, mais l'arborescence liste tout le dépôt. Dans un grand dépôt, l'arborescence consomme à elle seule beaucoup de tokens : n'utilisez pas cette option si la question ne porte que sur le package.

`repomix packages/client` empaquette aussi un seul package, mais traite ce dossier comme la racine. Les chemins des fichiers sont relatifs à ce dossier (`src/index.ts`), et l'arborescence ne peut pas afficher le reste du dépôt.

Pour un dépôt GitHub que vous n'avez pas cloné, ajoutez `--remote owner/repo` à la commande avec `--include`. Consultez [Traitement des dépôts GitHub](/fr/guide/remote-repository-processing).

## Ajouter les packages internes dont il dépend

Repomix ne suit pas les dépendances entre packages. Indiquez donc chaque dossier :

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Pour les trouver, cherchez les noms de vos propres packages dans le `package.json` du package. Dans un workspace pnpm, cette commande affiche le dossier du package et celui de chaque package du workspace dont il dépend, directement ou indirectement ([filtrage pnpm](https://pnpm.io/filtering)) :

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Réduire le contenu des dépendances

Souvent, l'IA a besoin du code complet d'un seul package et seulement de la structure des autres. Enregistrez la sélection dans un fichier de configuration à la racine, par exemple `repomix.tanstack.json` :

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

Pour faire figurer un package dans l'arborescence sans son contenu, utilisez `"directoryStructureOnly": true` au lieu de `"compress": true`. Consultez [Niveaux d'inclusion par fichier](/fr/guide/configuration#niveaux-d-inclusion-par-fichier).

## Choisir où placer la configuration

Repomix cherche `repomix.config.*` uniquement dans le dossier où vous le lancez, puis votre configuration globale. Il ne cherche ni dans les dossiers parents ni dans le dossier passé en argument, et il ne fusionne pas la configuration de la racine avec celle d'un package.

| Organisation | Comment le lancer |
|--------------|-------------------|
| Un fichier de configuration par package à la racine, comme ci-dessus | Depuis la racine : `repomix --config repomix.tanstack.json` |
| `repomix.config.json` dans chaque package | Depuis le package : `cd packages/client && repomix` |

Placez la configuration à la racine si vous avez besoin de plusieurs packages ou de l'arborescence complète.

`--config` ne fait que choisir le fichier de configuration. Le dossier empaqueté reste le même :

- `include`, `ignore.customPatterns` et `output.patterns` sont relatifs au dossier empaqueté. Une configuration avec `"include": ["src/**"]` fonctionne dans `packages/client`, mais à la racine, elle cherche un dossier `src` situé à cet endroit.
- `output.filePath` est relatif au dossier où vous lancez Repomix.

`--include` s'ajoute aux motifs `include` de la configuration et ne les remplace pas. Si vous voulez choisir les packages en ligne de commande, ne mettez pas `include` dans le `repomix.config.json` de la racine.

### Quels fichiers d'exclusion s'appliquent

| Fichier d'exclusion | Depuis la racine avec `--include` | Dans le package, ou avec `repomix packages/client` |
|---------------------|-----------------------------------|-----------------------------------------------------|
| `.gitignore` à la racine | S'applique | S'applique |
| `.repomixignore` ou `.ignore` à la racine | S'applique | **Ne s'applique pas** |
| N'importe lequel de ces fichiers dans le package | S'applique à ce package | S'applique |

Si vous lancez Repomix dans les packages, mettez les règles dont chacun a besoin dans son propre `.repomixignore`.

## Trouver et réduire ce qui consomme les tokens

Mesurez d'abord les tokens du package, puis laissez de côté ce dont la question n'a pas besoin :

```bash
# Dossiers et fichiers de 3 000 tokens ou plus
repomix --include "packages/client/**" --token-count-tree 3000

# Laisser les tests de côté et échouer si le résultat dépasse encore 60 000 tokens
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Si le résultat est encore trop volumineux, compressez les dépendances comme ci-dessus avant de compresser le package sur lequel porte votre question. [Le fichier généré est trop volumineux](/fr/guide/faq#le-fichier-genere-est-trop-volumineux-que-faire) explique les autres étapes et les cas où `--compress` et `--split-output` sont utiles.

## Empaqueter uniquement les modifications d'un package

Depuis la racine, cette commande empaquette le contenu complet des fichiers d'un package qui diffèrent de `main` :

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

S'il n'y a aucun fichier modifié à empaqueter, Repomix se termine par une erreur. Pour les nouveaux fichiers et les configurations avec `include`, consultez [Empaqueter uniquement vos modifications](/fr/guide/usage#empaqueter-uniquement-vos-modifications).

`--include-diffs` et `--include-logs` couvrent tout le dépôt, même quand vous n'empaquetez qu'un seul package.

## Empaqueter un seul package en CI

Ce workflow GitHub Actions s'exécute quand une pull request modifie le package, et échoue si la sortie dépasse le budget de tokens :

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

Il utilise `npx`, car l'[action Repomix](/fr/guide/github-actions) exécute d'abord `npm install` à la racine. Cette étape échoue si le `package.json` de la racine contient des dépendances `workspace:` ou `catalog:`, comme c'est le cas dans de nombreux workspaces pnpm. Dans les autres dépôts, vous pouvez utiliser l'action avec la même valeur `include`. Elle compresse le code par défaut : définissez `compress: false` si vous le voulez en entier.

## Ressources associées

- [Configuration](/fr/guide/configuration) - Toutes les options de configuration et les règles d'exclusion
- [Options de ligne de commande](/fr/guide/command-line-options) - Référence complète de la CLI
- [Compression de code](/fr/guide/code-compress) - Ce que `--compress` conserve et ce qu'il omet
