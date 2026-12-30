---
title: "Serveur MCP"
description: "Exécutez Repomix comme serveur Model Context Protocol afin que les assistants IA puissent empaqueter, rechercher et lire directement des bases de code locales ou distantes."
---

# Serveur MCP

Repomix prend en charge le [Model Context Protocol (MCP)](https://modelcontextprotocol.io), permettant aux assistants IA d'interagir directement avec votre base de code. Lorsqu'il est exécuté en tant que serveur MCP, Repomix fournit des outils permettant aux assistants IA de packager des dépôts locaux ou distants pour analyse sans nécessiter de préparation manuelle des fichiers.

> [!NOTE]  
> Il s'agit d'une fonctionnalité expérimentale que nous améliorerons activement en fonction des retours utilisateurs et de l'usage réel

## Exécuter Repomix comme serveur MCP

Pour exécuter Repomix en tant que serveur MCP, utilisez l'option `--mcp`:
```bash
repomix --mcp
```

Cela démarre Repomix en mode serveur MCP, le rendant disponible pour les assistants IA qui prennent en charge le Model Context Protocol.

## Mode bac à sable

Par défaut, le serveur MCP peut lire n'importe quel chemin accessible à l'utilisateur hôte. C'est pratique pour un assistant local de confiance, mais trop permissif lorsque le serveur est exposé à un client ou un agent non fiable. L'option `--sandbox` confine les outils de fichiers du serveur à un unique répertoire de travail:

```bash
# Confiner au répertoire de travail courant
repomix --mcp --sandbox

# Confiner à un répertoire spécifique
repomix --mcp --sandbox path/to/project
```

Lorsque le mode bac à sable est activé:

- **Chaque chemin est relatif à la racine du répertoire de travail.** Les chemins absolus, `~`, `..` et les chemins de lecteur/UNC Windows sont refusés, et les chemins qui se résolvent en dehors de la racine (y compris via des liens symboliques) sont rejetés. Les résultats et les messages d'erreur sont eux aussi relatifs, de sorte que les chemins de l'hôte ne sont jamais exposés. Cela s'applique aux arguments `directory` et `path` de la référence des outils ci-dessous : en mode bac à sable, indiquez-les relatifs à la racine du répertoire de travail, et non comme les chemins absolus que ces tableaux décrivent par ailleurs.
- **Seuls les outils en lecture seule et confinés à la racine sont enregistrés:** `pack_codebase`, `read_repomix_output`, `grep_repomix_output`, `file_system_read_file` et `file_system_read_directory`. L'empaquetage de dépôts distants, la génération de skills et l'attachement de sorties externes sont désactivés, car ils accèdent au réseau, écrivent des fichiers ou référencent des chemins arbitraires. Les deux outils `file_system_*` eux-mêmes ne sont disponibles qu'en mode bac à sable, où la racine du répertoire de travail délimite ce qu'ils peuvent atteindre.
- **Les fichiers de configuration ne sont pas chargés.** `pack_codebase` ignore à la fois le `repomix.config.*` du répertoire empaqueté et votre configuration globale.

Sans `--sandbox`, `pack_codebase` charge le `repomix.config.*` du répertoire qu'il empaquette et lui fait confiance, comme si vous exécutiez `repomix` à cet endroit en ligne de commande. Un fichier de configuration est du code: il peut s'exécuter au chargement et lire des fichiers en dehors du dépôt (voir [Sécurité](/fr/guide/security#pourquoi-un-fichier-de-configuration-est-du-code)). Si votre assistant peut empaqueter des répertoires auxquels vous ne faites pas confiance, comme des dépôts tiers clonés, utilisez `--sandbox`.

Il s'agit d'un confinement de la surface d'outils au niveau applicatif (défense en profondeur), et non d'un bac à sable au niveau du système d'exploitation. Lorsque vous hébergez le serveur pour des clients non fiables, exécutez-le tout de même sous l'isolation habituelle de votre plateforme (conteneurs, utilisateurs dédiés).

`--sandbox` n'affecte que le serveur MCP; il n'a aucun effet sans `--mcp`.

## Configuration des serveurs MCP

Pour utiliser Repomix comme serveur MCP avec des assistants IA comme Claude, vous devez configurer les paramètres MCP:

### Pour VS Code

Vous pouvez installer le serveur MCP Repomix dans VS Code en utilisant l'une de ces méthodes:

1. **Utilisation du badge d'installation :**

  [![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](vscode:mcp/install?%7B%22name%22%3A%22repomix%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22repomix%22%2C%22--mcp%22%5D%7D)<br>
  [![Install in VS Code Insiders](https://img.shields.io/badge/VS_Code_Insiders-VS_Code_Insiders?style=flat-square&label=Install%20Server&color=24bfa5)](vscode-insiders:mcp/install?%7B%22name%22%3A%22repomix%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22repomix%22%2C%22--mcp%22%5D%7D)

2. **Utilisation de la ligne de commande :**

  ```bash
  code --add-mcp '{"name":"repomix","command":"npx","args":["-y","repomix","--mcp"]}'
  ```

  Pour VS Code Insiders :
  ```bash
  code-insiders --add-mcp '{"name":"repomix","command":"npx","args":["-y","repomix","--mcp"]}'
  ```

### Pour Cline (extension VS Code)

Modifiez le fichier `cline_mcp_settings.json`:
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

### Pour Cursor

Dans Cursor, ajoutez un nouveau serveur MCP depuis `Cursor Settings` > `MCP` > `+ Add new global MCP server` avec une configuration similaire à celle de Cline.

### Pour Claude Desktop

Modifiez le fichier `claude_desktop_config.json` avec une configuration similaire à celle de Cline.

### Pour Claude Code

Pour configurer Repomix comme serveur MCP dans [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview), utilisez la commande suivante:

```bash
claude mcp add repomix -- npx -y repomix --mcp
```

Alternativement, vous pouvez utiliser les **plugins officiels Repomix** pour une expérience plus pratique. Les plugins fournissent des commandes en langage naturel et une configuration plus facile. Consultez la documentation [Plugins Claude Code](/fr/guide/claude-code-plugins) pour plus de détails.

### Utilisation de Docker au lieu de npx

Au lieu d'utiliser npx, vous pouvez utiliser Docker pour exécuter Repomix en tant que serveur MCP:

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

## Outils MCP disponibles

En mode serveur MCP, Repomix fournit les outils suivants:

### pack_codebase

Cet outil package un répertoire de code local dans un fichier XML pour l'analyse par IA. Il analyse la structure de la base de code, extrait le contenu de code pertinent et génère un rapport complet incluant les métriques, l'arbre des fichiers et le contenu de code formaté.

**Paramètres :**

| Paramètre | Requis | Par défaut | Description |
|-----------|--------|------------|-------------|
| `directory` | Oui | — | Chemin absolu vers le répertoire à packager |
| `compress` | Non | `false` | Active la compression Tree-sitter pour extraire les signatures de code essentielles et la structure tout en supprimant les détails d'implémentation. Peut réduire l'utilisation de tokens jusqu'à 70%, selon le langage et le style du code. Généralement non nécessaire car `grep_repomix_output` permet la récupération incrémentale de contenu. |
| `includePatterns` | Non | — | Fichiers à inclure avec des motifs fast-glob. Séparés par des virgules (ex : `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | Non | — | Fichiers supplémentaires à exclure avec des motifs `.gitignore`. Séparés par des virgules (ex : `"test/**,*.spec.js"`). Complète `.gitignore` et les exclusions intégrées. Les motifs commençant par `!` sont sans effet. |
| `outputPatterns` | Non | — | Niveaux d'inclusion par fichier, reflétant l'option du fichier de configuration [`output.patterns`](./configuration.md). Un tableau d'entrées `{ "pattern": string, "compress"?: boolean, "directoryStructureOnly"?: boolean }`. Le premier motif correspondant l'emporte ; `directoryStructureOnly` a priorité sur `compress`, et une correspondance sans aucun des deux indicateurs force le contenu complet (utile pour exempter des fichiers d'un `compress` global). Remplace tout `output.patterns` du `repomix.config.json` du dépôt cible. |
| `topFilesLength` | Non | `10` | Nombre de plus gros fichiers par taille à afficher dans le résumé des métriques |
| `style` | Non | `xml` | Style de format de sortie : `xml`, `markdown`, `json` ou `plain` |

**Exemple :**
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

Avec l'exemple ci-dessus (où `compress: true` sert de cas par défaut pour les fichiers non correspondants), les fichiers sous `src/core/` conservent leur contenu complet, les fichiers sous `docs/` sont listés uniquement dans la structure de répertoires, et tout le reste est compressé.

### pack_remote_repository

Cet outil récupère, clone et package un dépôt GitHub dans un fichier XML pour l'analyse par IA. Il clone automatiquement le dépôt distant, analyse sa structure et génère un rapport complet.

**Paramètres :**

| Paramètre | Requis | Par défaut | Description |
|-----------|--------|------------|-------------|
| `remote` | Oui | — | URL du dépôt GitHub ou format `utilisateur/dépôt` (ex : `"yamadashy/repomix"`, `"https://github.com/user/repo"` ou `"https://github.com/user/repo/tree/branch"`) |
| `compress` | Non | `false` | Active la compression Tree-sitter pour extraire les signatures de code essentielles et la structure tout en supprimant les détails d'implémentation. Peut réduire l'utilisation de tokens jusqu'à 70%, selon le langage et le style du code. Généralement non nécessaire car `grep_repomix_output` permet la récupération incrémentale de contenu. |
| `includePatterns` | Non | — | Fichiers à inclure avec des motifs fast-glob. Séparés par des virgules (ex : `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | Non | — | Fichiers supplémentaires à exclure avec des motifs `.gitignore`. Séparés par des virgules (ex : `"test/**,*.spec.js"`). Complète `.gitignore` et les exclusions intégrées. Les motifs commençant par `!` sont sans effet. |
| `outputPatterns` | Non | — | Niveaux d'inclusion par fichier, reflétant l'option du fichier de configuration [`output.patterns`](./configuration.md). Un tableau d'entrées `{ "pattern": string, "compress"?: boolean, "directoryStructureOnly"?: boolean }`. Le premier motif correspondant l'emporte ; `directoryStructureOnly` a priorité sur `compress`, et une correspondance sans aucun des deux indicateurs force le contenu complet (utile pour exempter des fichiers d'un `compress` global). |
| `topFilesLength` | Non | `10` | Nombre de plus gros fichiers par taille à afficher dans le résumé des métriques |
| `style` | Non | `xml` | Style de format de sortie : `xml`, `markdown`, `json` ou `plain` |

**Exemple:**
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

Cet outil ouvre un fichier de sortie que Repomix a déjà créé, afin que l'assistant puisse le lire et y effectuer des recherches sans empaqueter à nouveau. Il renvoie les métriques, la structure des répertoires et un `outputId` pour `read_repomix_output` et `grep_repomix_output`. La structure est reconstituée à partir des fichiers présents dans la sortie, elle est donc vide si cette sortie a été créée avec `--no-files`. Il n'est pas disponible en [mode bac à sable](#mode-bac-a-sable).

**Paramètres :**

| Paramètre | Requis | Par défaut | Description |
|-----------|--------|------------|-------------|
| `path` | Oui | — | Chemin vers un fichier empaqueté (`.xml`, `.md`, `.txt` ou `.json`), ou vers un répertoire qui en contient un sous son nom par défaut, comme `repomix-output.xml` |
| `topFilesLength` | Non | `10` | Nombre de plus gros fichiers par taille à afficher dans le résumé des métriques |

**Fonctionnalités :**
- Accepte les quatre formats de sortie
- Estime le nombre de tokens à partir du nombre de caractères, il diffère donc de celui de `pack_codebase`
- Ne renvoie pas le contenu si le fichier contient un format de secret connu
- Met à jour les métriques si vous l'appelez à nouveau après une modification du fichier, et renvoie un nouvel `outputId`

**Exemple:**
```json
{
  "path": "/path/to/your/project/repomix-output.xml",
  "topFilesLength": 10
}
```

### read_repomix_output

Cet outil lit le contenu d'un fichier de sortie généré par Repomix. Il prend en charge la lecture partielle avec spécification de plage de lignes pour les gros fichiers. Cet outil est conçu pour les environnements où l'accès direct au système de fichiers est limité.

**Paramètres :**

| Paramètre | Requis | Par défaut | Description |
|-----------|--------|------------|-------------|
| `outputId` | Oui | — | ID du fichier de sortie Repomix à lire |
| `startLine` | Non | Début du fichier | Numéro de ligne de début (basé sur 1, inclusif) |
| `endLine` | Non | Fin du fichier | Numéro de ligne de fin (basé sur 1, inclusif) |

**Fonctionnalités :**
- Conçu spécifiquement pour les environnements basés sur le web ou les applications en bac à sable
- Récupère le contenu des sorties générées précédemment en utilisant leur ID
- Fournit un accès à la base de code packagée sans nécessiter d'accès au système de fichiers
- Prend en charge la lecture partielle pour les gros fichiers

**Exemple:**
```json
{
  "outputId": "8f7d3b1e2a9c6054",
  "startLine": 100,
  "endLine": 200
}
```

### grep_repomix_output

Cet outil recherche des motifs dans un fichier de sortie Repomix en utilisant une fonctionnalité similaire à grep avec la syntaxe JavaScript RegExp. Il retourne les lignes correspondantes avec des lignes de contexte optionnelles autour des correspondances.

**Paramètres :**

| Paramètre | Requis | Par défaut | Description |
|-----------|--------|------------|-------------|
| `outputId` | Oui | — | ID du fichier de sortie Repomix à rechercher |
| `pattern` | Oui | — | Motif de recherche (syntaxe JavaScript RegExp) |
| `contextLines` | Non | `0` | Nombre de lignes de contexte avant et après chaque correspondance. Remplacé par `beforeLines`/`afterLines` si spécifié. |
| `beforeLines` | Non | — | Lignes à afficher avant chaque correspondance (comme `grep -B`). Priorité sur `contextLines`. |
| `afterLines` | Non | — | Lignes à afficher après chaque correspondance (comme `grep -A`). Priorité sur `contextLines`. |
| `ignoreCase` | Non | `false` | Effectuer une correspondance insensible à la casse |

**Fonctionnalités :**
- Utilise la syntaxe JavaScript RegExp pour une correspondance de motifs puissante
- Prend en charge les lignes de contexte pour une meilleure compréhension des correspondances
- Permet un contrôle séparé des lignes de contexte avant/après
- Options de recherche sensible et insensible à la casse

**Exemple:**
```json
{
  "outputId": "8f7d3b1e2a9c6054",
  "pattern": "function\\s+\\w+\\(",
  "contextLines": 3,
  "ignoreCase": false
}
```

### generate_skill

Cet outil crée un [Claude Agent Skill](/fr/guide/agent-skills-generation) à partir d'un répertoire de code local, afin que Claude puisse utiliser le code comme référence dans les sessions suivantes. Il écrit le skill dans `.claude/skills/<skill-name>/` à l'intérieur de ce répertoire. Il n'est pas disponible en [mode bac à sable](#mode-bac-a-sable).

**Paramètres :**

| Paramètre | Requis | Par défaut | Description |
|-----------|--------|------------|-------------|
| `directory` | Oui | — | Chemin absolu vers le répertoire à packager |
| `skillName` | Non | `repomix-reference-<nom-du-dossier>` | Nom du skill, 64 caractères au maximum. Converti en kebab-case (ex : `MyProject Reference` devient `my-project-reference`). |
| `compress` | Non | `false` | Active la compression Tree-sitter pour extraire les signatures de code essentielles et la structure tout en supprimant les détails d'implémentation |
| `includePatterns` | Non | — | Fichiers à inclure avec des motifs fast-glob. Séparés par des virgules (ex : `"**/*.{js,ts}"`, `"src/**,docs/**"`) |
| `ignorePatterns` | Non | — | Fichiers supplémentaires à exclure avec des motifs `.gitignore`. Séparés par des virgules (ex : `"test/**,*.spec.js"`). Complète `.gitignore` et les exclusions intégrées. Les motifs commençant par `!` sont sans effet. |

**Sortie :**

```text
.claude/skills/<skill-name>/
├── SKILL.md
└── references/
    ├── summary.md
    ├── project-structure.md
    ├── files.md
    └── tech-stacks.md        # si détectées
```

Si un skill du même nom existe déjà, l'outil renvoie une erreur et laisse le skill existant inchangé. Comme `pack_codebase`, il charge le `repomix.config.*` du répertoire et lui fait confiance.

**Exemple:**
```json
{
  "directory": "/path/to/your/project",
  "skillName": "my-project-reference",
  "compress": true,
  "includePatterns": "src/**/*.ts",
  "ignorePatterns": "**/*.test.ts"
}
```

### file_system_read_file et file_system_read_directory

Ces deux outils système de fichiers ne sont disponibles qu'en [mode bac à sable](#mode-bac-a-sable) (`--sandbox`), où la racine du répertoire de travail délimite ce qu'ils peuvent atteindre. Sans `--sandbox`, ils ne sont pas enregistrés.

1. `file_system_read_file`
  - Lit le contenu d'un fichier à un chemin relatif à la racine du répertoire de travail (par ex. `src/index.ts`)
  - Refuse le contenu correspondant à des formats de secrets connus ([Secretlint](https://github.com/secretlint/secretlint)) comme garde-fou heuristique supplémentaire; la limite d'accès est la racine du répertoire de travail, pas l'analyse
  - Renvoie des messages d'erreur clairs pour les chemins invalides, sans exposer les chemins de l'hôte

2. `file_system_read_directory`
  - Liste le contenu d'un répertoire à un chemin relatif à la racine du répertoire de travail (par ex. `.` ou `src`)
  - Affiche les fichiers et répertoires avec des indicateurs clairs (`[FILE]` ou `[DIR]`)
  - Utile pour explorer la structure du projet et comprendre l'organisation de la base de code

**Exemple:**
```typescript
// Lecture d'un fichier
const fileContent = await tools.file_system_read_file({
  path: 'src/index.ts'
});

// Liste du contenu d'un répertoire
const dirContent = await tools.file_system_read_directory({
  path: 'src'
});
```

Ces outils sont particulièrement utiles lorsque les assistants IA doivent:
- Analyser des fichiers spécifiques dans le répertoire de travail
- Naviguer dans les structures de répertoires
- Vérifier l'existence et l'accessibilité des fichiers

## Avantages de l'utilisation de Repomix comme serveur MCP

L'utilisation de Repomix comme serveur MCP offre plusieurs avantages:

1. **Intégration directe**: Les assistants IA peuvent analyser directement votre base de code sans préparation manuelle des fichiers.
2. **Flux de travail efficace**: Simplifie le processus d'analyse du code en éliminant le besoin de générer et de télécharger manuellement des fichiers.
3. **Sortie cohérente**: Garantit que l'assistant IA reçoit la base de code dans un format cohérent et optimisé.
4. **Fonctionnalités avancées**: Exploite toutes les fonctionnalités de Repomix comme la compression de code, le comptage de tokens et les vérifications de sécurité.

Une fois configuré, votre assistant IA peut utiliser directement les capacités de Repomix pour analyser les bases de code, rendant les flux de travail d'analyse de code plus efficaces.

## Ressources associées

- [Plugins Claude Code](/fr/guide/claude-code-plugins) - Intégration pratique de plugins pour Claude Code
- [Configuration](/fr/guide/configuration) - Personnaliser le comportement de Repomix
- [Options de ligne de commande](/fr/guide/command-line-options) - Référence complète de la CLI
- [Formats de sortie](/fr/guide/output) - Découvrir les formats de sortie disponibles
