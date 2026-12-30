---
title: "Configuration"
description: "Configurez Repomix avec des fichiers JSON, JSONC, JSON5, JavaScript ou TypeScript, y compris les formats de sortie, motifs include et ignore, et options avancées."
---

# Configuration

Repomix peut être configuré à l'aide d'un fichier de configuration ou d'options en ligne de commande. Le fichier de configuration vous permet de personnaliser divers aspects du traitement et de la sortie de votre base de code.

## Formats de fichiers de configuration

Repomix prend en charge plusieurs formats de fichiers de configuration pour plus de flexibilité et de facilité d'utilisation.

Repomix recherchera automatiquement les fichiers de configuration dans l'ordre de priorité suivant :

1. **TypeScript** (`repomix.config.ts`, `repomix.config.mts`, `repomix.config.cts`)
2. **JavaScript/ES Module** (`repomix.config.js`, `repomix.config.mjs`, `repomix.config.cjs`)
3. **JSON** (`repomix.config.json5`, `repomix.config.jsonc`, `repomix.config.json`)

### Configuration JSON

Créez un fichier de configuration dans votre répertoire de projet :
```bash
repomix --init
```

Cela créera un fichier `repomix.config.json` avec les paramètres par défaut. Vous pouvez également créer un fichier de configuration global qui sera utilisé comme solution de repli lorsqu'aucune configuration locale n'est trouvée :

```bash
repomix --init --global
```

### Configuration TypeScript

Les fichiers de configuration TypeScript offrent la meilleure expérience de développement avec une vérification complète des types et un support IDE.

**Installation :**

Pour utiliser la configuration TypeScript ou JavaScript avec `defineConfig`, vous devez installer Repomix en tant que dépendance de développement :

```bash
npm install -D repomix
```

**Exemple :**

```typescript
// repomix.config.ts
import { defineConfig } from 'repomix';

export default defineConfig({
  output: {
    filePath: 'output.xml',
    style: 'xml',
    removeComments: true,
  },
  ignore: {
    customPatterns: ['**/node_modules/**', '**/dist/**'],
  },
});
```

**Avantages :**
- ✅ Vérification complète des types TypeScript dans votre IDE
- ✅ Excellente autocomplétion et IntelliSense de l'IDE
- ✅ Utilisation de valeurs dynamiques (horodatages, variables d'environnement, etc.)

**Exemple de valeurs dynamiques :**

```typescript
// repomix.config.ts
import { defineConfig } from 'repomix';

// Générer un nom de fichier basé sur l'horodatage
const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');

export default defineConfig({
  output: {
    filePath: `output-${timestamp}.xml`,
    style: 'xml',
  },
});
```

### Configuration JavaScript

Les fichiers de configuration JavaScript fonctionnent de la même manière que TypeScript, en prenant en charge `defineConfig` et les valeurs dynamiques.

## Options de configuration

| Option                           | Description                                                                                                                  | Défaut                |
|----------------------------------|------------------------------------------------------------------------------------------------------------------------------|------------------------|
| `input.maxFileSize`              | Taille maximale des fichiers à traiter en octets. Les fichiers plus grands seront ignorés. Utile pour exclure les fichiers binaires volumineux ou les fichiers de données | `52428800`            |
| `input.processors`               | Tableau ordonné d'entrées `{ pattern, command, timeout?, onError? }` qui exécutent une commande externe pour transformer les fichiers correspondants avant l'empaquetage (par ex. JSON→TOON). Le premier motif glob correspondant l'emporte. Exécute des commandes arbitraires, donc activé uniquement pour les exécutions CLI locales (et les dépôts distants avec `--remote-trust-config`). Voir [Processeurs de fichiers](#processeurs-de-fichiers) | Non défini |
| `output.filePath`                | Nom du fichier de sortie. Prend en charge les formats XML, Markdown et texte brut                                            | `"repomix-output.xml"` |
| `output.style`                   | Style de sortie (`xml`, `markdown`, `json`, `plain`). Chaque format a ses propres avantages pour différents outils d'IA              | `"xml"`                |
| `output.filePathStyle`           | Façon dont les chemins de fichiers sont affichés dans la sortie (`target-relative` conserve les chemins relatifs à chaque racine cible, `cwd-relative` conserve les chemins relatifs au répertoire de travail courant) | `"target-relative"`    |
| `output.parsableStyle`           | Indique s'il faut échapper la sortie selon le schéma de style choisi. Permet une meilleure analyse mais peut augmenter le nombre de tokens | `false`                |
| `output.compress`                | Indique s'il faut effectuer une extraction intelligente du code à l'aide de Tree-sitter pour réduire le nombre de tokens tout en préservant la structure | `false`                |
| `output.patterns`                | Niveaux d'inclusion par fichier. Un tableau ordonné d'entrées `{ pattern, compress?, directoryStructureOnly? }` ; le premier motif glob correspondant l'emporte et remplace le réglage global `output.compress` pour ce fichier. Voir [Niveaux d'inclusion par fichier](#niveaux-d-inclusion-par-fichier) | Non défini |
| `output.headerText`              | Texte personnalisé à inclure dans l'en-tête du fichier. Utile pour fournir du contexte ou des instructions aux outils d'IA   | Non défini |
| `output.instructionFilePath`     | Chemin vers un fichier contenant des instructions personnalisées détaillées pour le traitement par l'IA                      | Non défini |
| `output.fileSummary`             | Indique s'il faut inclure une section de résumé au début montrant le nombre de fichiers, les tailles et d'autres métriques  | `true`                 |
| `output.directoryStructure`      | Indique s'il faut inclure la structure des répertoires dans la sortie. Aide l'IA à comprendre l'organisation du projet      | `true`                 |
| `output.files`                   | Indique s'il faut inclure le contenu des fichiers dans la sortie. Mettre à false pour n'inclure que la structure et les métadonnées | `true`                 |
| `output.removeComments`          | Indique s'il faut supprimer les commentaires des types de fichiers pris en charge. Peut réduire le bruit et le nombre de tokens | `false`                |
| `output.removeEmptyLines`        | Indique s'il faut supprimer les lignes vides de la sortie pour réduire le nombre de tokens                                   | `false`                |
| `output.showLineNumbers`         | Indique s'il faut ajouter des numéros de ligne à chaque ligne. Utile pour référencer des parties spécifiques du code        | `false`                |
| `output.truncateBase64`          | Indique s'il faut tronquer les chaînes de données base64 longues (par exemple, les images) pour réduire le nombre de tokens | `false`                |
| `output.copyToClipboard`         | Indique s'il faut copier la sortie dans le presse-papiers système en plus de sauvegarder le fichier                         | `false`                |
| `output.splitOutput`             | Diviser la sortie en plusieurs fichiers numérotés par taille maximale par partie (ex., `1000000` pour ~1Mo). CLI accepte des tailles lisibles comme `500kb` ou `2mb`. Maintient chaque fichier sous la limite et évite de diviser les fichiers sources entre les parties | Non défini |
| `output.tokenCountTree`          | Utilisez `true` pour afficher une arborescence avec le nombre de tokens, ou indiquez un seuil minimal sous forme de nombre ou de chaîne de chiffres. | `false`                |
| `output.tokenBudget`             | En cas de dépassement du budget de tokens, Repomix écrit la sortie et se termine avec un code non nul. Avec `--watch`, Repomix signale l’erreur et poursuit la surveillance. | Non défini |
| `output.topFilesLength`          | Nombre de fichiers principaux à afficher dans le résumé. Si défini à 0, aucun résumé ne sera affiché                        | `5`                    |
| `output.includeEmptyDirectories` | Indique s'il faut inclure les répertoires vides dans la structure du dépôt                                                   | `false`                |
| `output.includeFullDirectoryStructure` | Lors de l'utilisation de motifs `include`, indique s'il faut afficher l'arbre de répertoires complet (en respectant les motifs ignore) tout en ne traitant que les fichiers inclus. Fournit un contexte complet du dépôt pour l'analyse IA | `false`                |
| `output.git.sortByChanges`       | Indique s'il faut trier les fichiers par nombre de modifications git. Les fichiers avec plus de modifications apparaissent en bas | `true`                 |
| `output.git.sortByChangesMaxCommits` | Nombre maximum de commits à analyser pour les modifications git. Limite la profondeur de l'historique pour les performances | `100`                  |
| `output.git.includeDiffs`        | Afficher séparément les modifications indexées et non indexées dans le dépôt correspondant au premier répertoire. Les différences Git peuvent inclure des fichiers exclus par `--include` ou `--ignore`. | `false`                |
| `output.git.includeLogs`         | Indique s'il faut inclure les journaux git dans la sortie. Montre l'historique des commits avec les dates, les messages et les chemins de fichiers | `false`                |
| `output.git.includeLogsCount`    | Nombre de commits de journaux git récents à inclure dans la sortie                                                                          | `50`                   |
| `include`                        | Motifs des fichiers à inclure en utilisant les [motifs glob](https://github.com/mrmlnc/fast-glob?tab=readme-ov-file#pattern-syntax) | `[]`                   |
| `ignore.useGitignore`            | Indique s'il faut utiliser les motifs du fichier `.gitignore` du projet                                                      | `true`                 |
| `ignore.useDotIgnore`            | Indique s'il faut utiliser les motifs du fichier `.ignore` du projet                                                         | `true`                 |
| `ignore.useDefaultPatterns`      | Indique s'il faut utiliser les motifs d'ignorance par défaut (node_modules, .git, etc.)                                    | `true`                 |
| `ignore.customPatterns`          | Motifs supplémentaires à ignorer en utilisant les [motifs `.gitignore`](https://git-scm.com/docs/gitignore#_pattern_format) | `[]`                   |
| `security.enableSecurityCheck`   | Indique s'il faut effectuer des vérifications de sécurité à l'aide de Secretlint pour détecter les informations sensibles   | `true`                 |
| `tokenCount.encoding`            | Encodage du comptage de tokens compatible OpenAI (par ex., `o200k_base` pour GPT-4o, `cl100k_base` pour GPT-4/3.5). Utilise [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer). | `"o200k_base"`         |

Le fichier de configuration prend en charge la syntaxe [JSON5](https://json5.org/), qui permet :
- Les commentaires (à la fois sur une seule ligne et sur plusieurs lignes)
- Les virgules finales dans les objets et les tableaux
- Les noms de propriétés non entre guillemets
- Une syntaxe de chaîne plus souple

## Validation de schéma

Vous pouvez activer la validation de schéma pour votre fichier de configuration en ajoutant la propriété `$schema` :

```json
{
  "$schema": "https://repomix.com/schemas/latest/schema.json",
  "output": {
    "filePath": "repomix-output.md",
    "style": "markdown"
  }
}
```

Cela fournit l'auto-complétion et la validation dans les éditeurs qui prennent en charge le schéma JSON.

## Exemple de fichier de configuration

Voici un exemple de fichier de configuration complet (`repomix.config.json`) :

```json
{
  "$schema": "https://repomix.com/schemas/latest/schema.json",
  "input": {
    "maxFileSize": 52428800,
    // "processors": [
    //   { "pattern": "**/*.json", "command": "npx @toon-format/cli {file}" }
    // ]
  },
  "output": {
    "filePath": "repomix-output.xml",
    "style": "xml",
    "filePathStyle": "target-relative",
    "parsableStyle": false,
    "compress": false,
    "headerText": "Informations d'en-tête personnalisées pour le fichier compressé.",
    "fileSummary": true,
    "directoryStructure": true,
    "files": true,
    "removeComments": false,
    "removeEmptyLines": false,
    "topFilesLength": 5,
    "showLineNumbers": false,
    // "patterns": [
    //   { "pattern": "docs/**/*", "compress": true },
    //   { "pattern": "website/**/*", "directoryStructureOnly": true }
    // ],
    "truncateBase64": false,
    "copyToClipboard": false,
    "includeEmptyDirectories": false,
    "git": {
      "sortByChanges": true,
      "sortByChangesMaxCommits": 100,
      "includeDiffs": false,
      "includeLogs": false,
      "includeLogsCount": 50
    }
  },
  "include": ["**/*"],
  "ignore": {
    "useGitignore": true,
    "useDefaultPatterns": true,
    // Les motifs peuvent également être spécifiés dans .repomixignore
    "customPatterns": [
      "additional-folder",
      "**/*.log"
    ],
  },
  "security": {
    "enableSecurityCheck": true
  },
  "tokenCount": {
    "encoding": "o200k_base"
  }
}
```

## Emplacements des fichiers de configuration

Repomix recherche les fichiers de configuration dans l'ordre suivant :
1. Fichier de configuration local dans le répertoire courant (ordre de priorité : TS > JS > JSON)
   - TypeScript : `repomix.config.ts`, `repomix.config.mts`, `repomix.config.cts`
   - JavaScript : `repomix.config.js`, `repomix.config.mjs`, `repomix.config.cjs`
   - JSON : `repomix.config.json5`, `repomix.config.jsonc`, `repomix.config.json`
2. Fichier de configuration global (ordre de priorité : TS > JS > JSON)
   - Windows :
     - TypeScript : `%LOCALAPPDATA%\Repomix\repomix.config.ts`, `.mts`, `.cts`
     - JavaScript : `%LOCALAPPDATA%\Repomix\repomix.config.js`, `.mjs`, `.cjs`
     - JSON : `%LOCALAPPDATA%\Repomix\repomix.config.json5`, `.jsonc`, `.json`
   - macOS/Linux :
     - TypeScript : `~/.config/repomix/repomix.config.ts`, `.mts`, `.cts`
     - JavaScript : `~/.config/repomix/repomix.config.js`, `.mjs`, `.cjs`
     - JSON : `~/.config/repomix/repomix.config.json5`, `.jsonc`, `.json`

Pour un même paramètre, la valeur de la CLI prévaut sur celle du fichier de configuration. Les motifs de `--include` et `--ignore` s’ajoutent à ceux du fichier de configuration. Les options que vous passez en [appelant `runCli` depuis Node.js](/fr/guide/development/using-repomix-as-a-library) suivent les mêmes règles, mais certaines options booléennes peuvent seulement désactiver un paramètre ou seulement l’activer. Par exemple, `files: true` n’annule pas `output.files: false` dans le fichier.

## Motifs d'inclusion

Repomix prend en charge la spécification de fichiers à inclure en utilisant des [motifs glob](https://github.com/mrmlnc/fast-glob?tab=readme-ov-file#pattern-syntax). Cela permet une sélection de fichiers plus flexible et puissante :

- Utilisez `**/*.js` pour inclure tous les fichiers JavaScript dans n'importe quel répertoire
- Utilisez `src/**/*` pour inclure tous les fichiers dans le répertoire `src` et ses sous-répertoires
- Combinez plusieurs motifs comme `["src/**/*.js", "**/*.md"]` pour inclure les fichiers JavaScript dans `src` et tous les fichiers Markdown

Vous pouvez spécifier des motifs d'inclusion dans votre fichier de configuration :

```json
{
  "include": ["src/**/*", "tests/**/*.test.js"]
}
```

Utilisez `--include` pour ajouter des motifs le temps d’une exécution.

## Motifs d'ignorance

Repomix offre plusieurs méthodes pour définir des motifs d'ignorance afin d'exclure des fichiers ou répertoires spécifiques pendant le processus d'empaquetage :

- **.gitignore** : Par défaut, les motifs listés dans les fichiers `.gitignore` de votre projet et `.git/info/exclude` sont utilisés. Ce comportement peut être contrôlé avec le paramètre `ignore.useGitignore` ou l'option CLI `--no-gitignore`.
- **.ignore** : Vous pouvez utiliser un fichier `.ignore` à la racine de votre projet, suivant le même format que `.gitignore`. Ce fichier est respecté par des outils comme ripgrep et the silver searcher, réduisant le besoin de maintenir plusieurs fichiers d'ignorance. Ce comportement peut être contrôlé avec le paramètre `ignore.useDotIgnore` ou l'option CLI `--no-dot-ignore`.
- **Motifs par défaut** : Repomix inclut une liste par défaut de fichiers et répertoires couramment exclus (par exemple, node_modules, .git, fichiers binaires). Cette fonctionnalité peut être contrôlée avec le paramètre `ignore.useDefaultPatterns` ou l'option CLI `--no-default-patterns`. Veuillez consulter [defaultIgnore.ts](https://github.com/yamadashy/repomix/blob/main/src/config/defaultIgnore.ts) pour plus de détails.
- **.repomixignore** : Vous pouvez créer un fichier `.repomixignore` à la racine de votre projet pour définir des motifs d'ignorance spécifiques à Repomix. Ce fichier suit le même format que `.gitignore`.
- **Motifs personnalisés** : Repomix ajoute les motifs de `-i` ou `--ignore` à la fin de `ignore.customPatterns`.

**Ordre de priorité** (du plus élevé au plus bas) :

1. Motifs personnalisés (`ignore.customPatterns`)
2. Fichiers d'ignorance (`.repomixignore`, `.ignore`, `.gitignore`, et `.git/info/exclude`) :
   - Lorsqu'ils sont dans des répertoires imbriqués, les fichiers dans les répertoires plus profonds ont une priorité plus élevée
   - Lorsqu'ils sont dans le même répertoire, ces fichiers sont fusionnés sans ordre particulier
3. Motifs par défaut (si `ignore.useDefaultPatterns` est vrai et `--no-default-patterns` n'est pas utilisé)

Les motifs personnalisés suivent les [règles de `.gitignore`](https://git-scm.com/docs/gitignore#_pattern_format), comme s'ils étaient écrits dans un fichier `.gitignore` à la racine du répertoire empaqueté :

- `README.md` ne contient pas de barre oblique, il correspond donc à tous les niveaux
- `/README.md` (ou `./README.md`) correspond uniquement à la racine
- `!README.md` après `*.md` réintègre un fichier exclu par un motif personnalisé précédent. Les fichiers d'un dossier exclu et ceux exclus par un fichier d'ignorance ou par les motifs par défaut restent exclus
- Les accolades comme `**/*.{png,jpg}` fonctionnent aussi

Cette approche permet une configuration flexible de l'exclusion de fichiers en fonction des besoins de votre projet. Elle aide à optimiser la taille du fichier empaqueté généré en garantissant l'exclusion des fichiers sensibles à la sécurité et des gros fichiers binaires, tout en empêchant la fuite d'informations confidentielles.

**Remarque :** Les fichiers binaires ne sont pas inclus dans la sortie empaquetée par défaut, mais, lorsque vous empaquetez un dossier local, leurs chemins sont listés dans la section "Structure des répertoires" du fichier de sortie. Cela fournit un aperçu complet de la structure du dépôt tout en maintenant le fichier empaqueté efficace et basé sur du texte. Voir [Gestion des fichiers binaires](#gestion-des-fichiers-binaires) pour plus de détails.

Exemple de `.repomixignore` :
```text
# Répertoires de cache
.cache/
tmp/

# Sorties de build
dist/
build/

# Logs
*.log
```

## Motifs d'ignorance par défaut

Lorsque `ignore.useDefaultPatterns` est vrai, Repomix ignore automatiquement les motifs courants :
```text
node_modules/**
.git/**
coverage/**
dist/**
```

Pour la liste complète, voir [defaultIgnore.ts](https://github.com/yamadashy/repomix/blob/main/src/config/defaultIgnore.ts)

## Gestion des fichiers binaires

Les fichiers binaires (tels que les images, les PDF, les binaires compilés, les archives, etc.) sont traités de manière spéciale pour maintenir une sortie efficace basée sur du texte :

- **Contenus de fichiers** : Les fichiers binaires **ne sont pas inclus** dans la sortie empaquetée pour garder le fichier basé sur du texte et efficace pour le traitement IA
- **Structure des répertoires** : Lorsque vous empaquetez un dossier local, les chemins de fichiers binaires **sont listés** dans la section de structure des répertoires, fournissant un aperçu complet de votre dépôt

Cette approche garantit que vous obtenez une vue complète de la structure d'un dossier local tout en maintenant une sortie efficace basée sur du texte optimisée pour la consommation par l'IA. Lorsque vous empaquetez un dépôt GitHub avec `--remote`, les fichiers dont l'extension est binaire, comme `.png`, sont normalement absents de la structure des répertoires.

**Exemple :**

Si votre dossier local contient `logo.png` et `app.jar` :
- Ils apparaîtront dans la section Structure des répertoires
- Leurs contenus ne seront pas inclus dans la section Fichiers

**Sortie de structure des répertoires :**
```
assets/
  logo.png
libs/
  app.jar
src/
  index.ts
  utils.ts
```

De cette façon, les outils d'IA peuvent comprendre que ces fichiers binaires existent dans la structure de votre projet sans traiter leurs contenus binaires.

**Remarque :** Vous pouvez contrôler le seuil de taille maximale des fichiers en utilisant l'option de configuration `input.maxFileSize` (par défaut : 50MB). Les fichiers plus grands que cette limite seront entièrement ignorés.

## Fonctionnalités avancées

### Compression du code

La fonction de compression du code, activée avec `output.compress: true`, utilise [Tree-sitter](https://github.com/tree-sitter/tree-sitter) pour extraire intelligemment les structures de code essentielles tout en supprimant les détails d'implémentation. Cela aide à réduire le nombre de tokens tout en maintenant les informations structurelles importantes.

Avantages principaux :
- Réduit significativement le nombre de tokens
- Préserve les signatures des classes et des fonctions
- Maintient les imports et exports
- Conserve les définitions de types et les interfaces
- Supprime les corps de fonctions et les détails d'implémentation

Pour plus de détails et d'exemples, consultez le [Guide de compression du code](code-compress).

### Niveaux d'inclusion par fichier

Alors que `output.compress` applique un seul niveau à chaque fichier, `output.patterns` vous permet de contrôler le niveau de détail **par motif glob** depuis votre fichier de configuration. Chaque entrée cible des fichiers par motif glob (syntaxe [minimatch](https://github.com/isaacs/minimatch), relative à la racine : `README.md` ne correspond qu'à la racine, `**/README.md` à tous les niveaux) et remplace le réglage global `output.compress` pour les fichiers correspondants.

```json5
{
  "output": {
    "compress": false, // la valeur par défaut globale sert de cas par défaut
    "patterns": [
      { "pattern": "docs/**/*", "compress": true },
      { "pattern": "website/**/*", "directoryStructureOnly": true }
    ]
  }
}
```

Chaque fichier est résolu vers l'un des trois niveaux :

- **Contenu complet** (par défaut) : le contenu complet du fichier est inclus.
- **Compressé** (`compress: true`) : le contenu passe par le même pipeline Tree-sitter que `output.compress`.
- **Structure de répertoires uniquement** (`directoryStructureOnly: true`) : le fichier est listé dans la structure des répertoires, mais son bloc de contenu est entièrement omis de la sortie.

Les règles :

- Les motifs sont évalués dans l'ordre du tableau et le **premier motif correspondant l'emporte** pour un fichier donné.
- Les indicateurs d'un motif correspondant remplacent le réglage global `output.compress`. Un motif qui correspond sans définir d'indicateur force le **contenu complet** pour ce fichier, ce qui est pratique pour mettre des fichiers sur liste blanche en dehors d'un `compress` global.
- `directoryStructureOnly` a la priorité sur `compress` lorsque les deux sont définis sur le même motif.
- Si aucun motif ne correspond, le comportement global s'applique (contenu complet, ou compressé lorsque `output.compress` vaut `true`).

Cette option est disponible uniquement dans le fichier de configuration ; il n'existe pas d'option CLI équivalente.

### Processeurs de fichiers

`input.processors` exécute une commande externe pour transformer le contenu d'un fichier **avant** qu'il ne soit empaqueté. Chaque entrée cible des fichiers par motif glob (syntaxe [minimatch](https://github.com/isaacs/minimatch), relative à la racine : `README.md` ne correspond qu'à la racine, `**/README.md` à tous les niveaux) et remplace le contenu des fichiers correspondants par la sortie standard de la commande. Ceci est utile pour les transformations réduisant le nombre de tokens ou convertissant le format, par exemple la conversion de JSON en [TOON](https://github.com/toon-format/toon), la minification de SVG, ou la conversion de notebooks en scripts simples.

```json5
{
  "input": {
    "processors": [
      {
        "pattern": "**/*.json",
        "command": "npx @toon-format/cli {file}"
      }
    ]
  }
}
```

Fonctionnement :

- Repomix écrit le contenu de chaque fichier correspondant dans un fichier temporaire et substitue son chemin au marqueur `{file}` dans la commande (le marqueur est **obligatoire**).
- La commande s'exécute via le shell, donc les pipes et les outils comme `npx` fonctionnent. Sa sortie standard devient le nouveau contenu du fichier, qui traverse ensuite le reste du pipeline (vérification de sécurité, comptage de tokens et génération de la sortie) comme tout autre fichier.
- Les motifs sont évalués dans l'ordre du tableau et le **premier motif correspondant l'emporte** — un fichier est transformé par au plus un processeur (pas d'enchaînement).

Options par processeur :

- `timeout` : Temps maximal en millisecondes à attendre pour la commande. Par défaut : `60000` (60s). Notez que `npx` peut avoir besoin de temps supplémentaire pour télécharger un paquet avec un cache froid.
- `onError` : Que faire lorsque la commande se termine avec un statut non nul ou expire. `"fail"` (par défaut) interrompt tout l'empaquetage ; `"skip"` enregistre un avertissement et revient au contenu original du fichier.

Exemples de commandes (chacune est une valeur `command` associée à un `pattern` approprié) :

| Motif | `command` | Ce qu'elle fait |
| --- | --- | --- |
| `**/*.json` | `jq -c . {file}` | Compacter le JSON en supprimant les espaces |
| `**/*.json` | `npx @toon-format/cli {file}` | Convertir le JSON en [TOON](https://github.com/toon-format/toon), un format compact et économe en tokens |
| `**/*.svg` | `npx svgo -i {file} -o -` | Minifier le SVG |
| `**/*.ipynb` | `jupyter nbconvert --to script --stdout {file}` | Convertir un notebook Jupyter en un simple script Python |

Comme le premier motif correspondant l'emporte, n'appliquez qu'un seul processeur par fichier — par exemple, choisissez soit `jq`, soit le convertisseur TOON pour `**/*.json`. La commande doit écrire le contenu transformé sur la sortie standard, et l'outil qu'elle invoque doit être disponible dans votre `PATH` (les commandes basées sur `npx` téléchargent l'outil lors de la première utilisation).

::: warning Sécurité
Les processeurs de fichiers exécutent des **commandes arbitraires** depuis votre fichier de configuration, ils suivent donc un modèle de confiance strict :

- Ils s'exécutent **uniquement lors des exécutions CLI locales**, où Repomix considère que la configuration présente dans votre répertoire de travail vous appartient — la même limite de confiance qu'un script npm ou qu'un Makefile. De même, si vous exécutez `repomix` dans un dépôt obtenu auprès de quelqu'un d'autre **sans avoir d'abord examiné son `repomix.config.json`**, ses commandes de processeur s'exécuteront sur votre machine. Examinez la configuration des dépôts non fiables avant de les empaqueter.
- Ils sont **désactivés** pour l'API de bibliothèque (`pack()` / `runCli()`), le serveur MCP et le [repomix.com](https://repomix.com) hébergé, de sorte qu'aucun d'entre eux ne peut exécuter de commandes depuis une configuration.
- Pour les dépôts distants (`--remote`), la configuration du dépôt cloné — et donc ses processeurs — n'est fiable que lorsque vous passez explicitement `--remote-trust-config`. Sans cela, la configuration distante n'est même pas chargée.

Les processeurs actifs sont journalisés au démarrage afin que les processeurs inattendus provenant d'une configuration inconnue soient visibles. Comme la commande est affichée au démarrage et dans les messages d'erreur, référencez les identifiants via des variables d'environnement (par ex. `$TOKEN`), qui sont journalisées sans être développées, plutôt que de les inclure directement dans la commande.
:::

Remarques :

- Combiner un processeur **qui modifie le format** avec `output.compress`, `output.removeComments`, ou un `compress` de `output.patterns` sur le même fichier n'est pas recommandé : ces étapes sont sélectionnées selon l'extension d'origine du fichier, elles appliqueraient donc le mauvais gestionnaire de langage au contenu transformé. Pour la même raison, la sortie Markdown étiquette le bloc de code selon l'extension d'origine (par ex. un fichier JSON→TOON est balisé comme `json`). La compression est faite au mieux et revient silencieusement au contenu transformé en cas d'échec d'analyse.
- Avec `--watch`, les fichiers correspondants sont retraités à chaque reconstruction, ce qui réexécute la commande à chaque fois.
- En cas de délai dépassé, Repomix termine le shell de la commande ; une commande qui génère ses propres processus d'arrière-plan de longue durée peut les laisser tourner.
- Les processeurs ne voient que les fichiers texte (les fichiers binaires sont exclus avant le traitement), et leur sortie est lue en UTF-8.

### Intégration Git

La configuration `output.git` fournit des fonctionnalités puissantes liées à Git :

- `sortByChanges` : Lorsque vrai, les fichiers sont triés par nombre de modifications Git (commits qui ont modifié le fichier). Les fichiers avec plus de modifications apparaissent en bas de la sortie. Cela aide à prioriser les fichiers plus activement développés. Par défaut : `true`
- `sortByChangesMaxCommits` : Le nombre maximum de commits à analyser lors du comptage des modifications de fichiers. Par défaut : `100`
- `includeDiffs`: Afficher séparément les modifications indexées et non indexées dans le dépôt correspondant au premier répertoire. Les différences Git peuvent inclure des fichiers exclus par `--include` ou `--ignore`. Par défaut : `false`
- `includeLogs` : Lorsque vrai, inclut l'historique des commits Git dans la sortie. Montre les dates des commits, les messages et les chemins de fichiers pour chaque commit. Cela aide l'IA à comprendre les modèles de développement et les relations entre fichiers. Par défaut : `false`
- `includeLogsCount` : Le nombre de commits récents à inclure dans les journaux git. Par défaut : `50`

Exemple de configuration :
```json
{
  "output": {
    "git": {
      "sortByChanges": true,
      "sortByChangesMaxCommits": 100,
      "includeDiffs": true,
      "includeLogs": true,
      "includeLogsCount": 25
    }
  }
}
```

### Vérifications de sécurité

Lorsque `security.enableSecurityCheck` est activé, Repomix utilise [Secretlint](https://github.com/secretlint/secretlint) pour détecter les informations sensibles dans votre base de code avant de les inclure dans la sortie. Cela aide à prévenir l'exposition accidentelle de :

- Clés API
- Jetons d'accès
- Clés privées
- Mots de passe
- Autres informations d'identification sensibles

### Suppression des commentaires

Lorsque `output.removeComments` est défini à `true`, les commentaires sont supprimés des types de fichiers pris en charge pour réduire la taille de sortie et se concentrer sur le contenu essentiel du code. Cela peut être particulièrement utile lorsque :

- Vous travaillez avec du code fortement documenté
- Vous essayez de réduire le nombre de tokens
- Vous vous concentrez sur la structure et la logique du code

Pour les langages pris en charge et des exemples détaillés, consultez le [Guide de suppression des commentaires](comment-removal).

## Ressources associées

- [Options de ligne de commande](/fr/guide/command-line-options) - Référence complète de la CLI
- [Formats de sortie](/fr/guide/output) - Détails sur chaque format de sortie
- [Sécurité](/fr/guide/security) - Comment Repomix détecte les informations sensibles
- [Compression de code](/fr/guide/code-compress) - Réduire le nombre de tokens avec Tree-sitter
- [Traitement des dépôts GitHub](/fr/guide/remote-repository-processing) - Options pour les dépôts distants
