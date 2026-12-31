---
title: FAQ et dépannage
description: Réponses aux questions fréquentes sur Repomix, les dépôts privés, le support C# et Python, les agents compatibles MCP, les formats de sortie, la réduction de tokens, la sécurité et les workflows IA.
---

# FAQ et dépannage

Cette page aide à choisir le bon workflow Repomix, réduire les sorties volumineuses et préparer un contexte de code pour les assistants IA.

## Questions fréquentes

### À quoi sert Repomix ?

Repomix empaquette un dépôt dans un seul fichier adapté à l'IA. Vous pouvez ainsi fournir à ChatGPT, Claude, Gemini ou d'autres assistants un contexte complet pour revue de code, investigation de bugs, refactorisation, documentation et onboarding.

### Ai-je encore besoin de Repomix avec Claude Code, Grok Build (anciennement Cursor) ou un connecteur GitHub ?

Souvent, non. Les agents de code comme Claude Code et Grok Build (anciennement Cursor) cherchent et lisent les fichiers de votre projet au fil de leur travail. Vous n'avez donc pas besoin de l'empaqueter au préalable pour les modifications et le débogage du quotidien. Si votre code est sur GitHub et que votre chat IA peut s'y connecter, le connecteur peut aussi suffire.

Repomix est utile lorsque :

- **L'IA ne peut pas accéder au code.** Par exemple, vous utilisez un chat sans connecteur ou un modèle local, ou le code n'est pas sur GitHub.
- **Vous voulez choisir exactement ce que le modèle lit**, ou donner la même entrée à plusieurs modèles ou personnes.
- **La question porte sur toute la base de code**, par exemple sur son architecture, et le fichier empaqueté tient dans la fenêtre de contexte.

Le fichier empaqueté est un instantané : empaquetez de nouveau lorsque le code change.

Vous pouvez aussi combiner les deux : avec le [serveur MCP](/fr/guide/mcp-server) ou les [plugins Claude Code](/fr/guide/claude-code-plugins), un agent peut exécuter Repomix lui-même, par exemple pour lire un dépôt GitHub que vous n'avez pas cloné.

### En quoi Repomix est-il différent de gitingest ?

Les deux transforment un dépôt ou un dossier local en texte pour un LLM. Ils diffèrent par la façon de les exécuter et par leurs autres fonctions. Pour un coup d'œil rapide à un dépôt GitHub public, les deux conviennent.

[Gitingest](https://github.com/coderamp-labs/gitingest) est le meilleur choix si vous voulez :

- ouvrir un dépôt en remplaçant `hub` par `ingest` dans son URL GitHub
- empaqueter un seul dossier en donnant son URL GitHub (Repomix ignore le dossier de l'URL et nécessite `--include`)
- lire un dépôt privé dans le navigateur avec un token GitHub (repomix.com n'accepte que les URL de dépôts publics)
- l'appeler depuis Python ou un notebook Jupyter

Repomix est le meilleur choix si vous voulez :

- réduire le code à sa structure avec [`--compress`](/fr/guide/code-compress), ou diviser la sortie en plusieurs fichiers
- faire rechercher les [secrets](/fr/guide/security) dans les fichiers à l'exécution de la commande
- choisir entre XML, Markdown, JSON et texte brut
- laisser un agent IA empaqueter du code et y faire des recherches via un [serveur MCP](/fr/guide/mcp-server)

### Repomix fonctionne-t-il avec les dépôts privés ?

Oui. Exécutez Repomix localement dans un checkout auquel votre machine a déjà accès :

```bash
repomix
```

Relisez le fichier généré avant de le partager avec un service IA externe.

### Peut-il traiter un dépôt GitHub public sans le cloner ?

Oui. Utilisez `--remote` avec la forme courte ou une URL complète :

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Une URL GitHub peut indiquer une branche, un tag ou un commit. Si elle contient le chemin d'un sous-dossier, la CLI affiche un avertissement, ignore ce chemin et empaquette tout le dépôt. Utilisez `--include "path/**"` pour sélectionner un dossier.

### Quel format de sortie choisir ?

Utilisez XML par défaut. Choisissez Markdown pour des conversations lisibles, JSON pour l'automatisation et texte brut pour une compatibilité maximale. Changez de format avec `--style` :

```bash
repomix --style markdown
repomix --style json
```

Consultez [Formats de sortie](/fr/guide/output).

### Comment changer le format de sortie ?

Utilisez l'option `--style` :

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Consultez [Formats de sortie](/fr/guide/output) pour une comparaison détaillée.

### Puis-je ajouter des instructions personnalisées pour l'assistant IA ?

Oui. Utilisez `output.instructionFilePath` dans `repomix.config.json` ou fournissez un texte d'en-tête pour que la sortie contienne des consignes propres au projet. C'est utile pour les normes de code, les notes d'architecture, les objectifs de revue et les exigences de réponse.

Consultez [Instructions personnalisées](/fr/guide/custom-instructions) pour des exemples.

## Réduire les tokens

### Le fichier généré est trop volumineux. Que faire ?

N'empaquetez que les dossiers concernés par votre question, puis réduisez ce qui reste. Si votre outil IA signale trop de tokens ou si le fichier ne tient pas dans la fenêtre de contexte, suivez ces étapes dans l'ordre et arrêtez-vous dès qu'il tient.

1. **Mesurer.** `repomix --token-count-tree 1000` affiche les dossiers et fichiers de 1 000 tokens ou plus. Le total figure sous **Pack Summary**. Par défaut, Repomix compte les tokens avec un encodage OpenAI (`o200k_base`). Pour Claude, Gemini et d'autres modèles, ce nombre est une estimation : gardez une marge.
2. **Restreindre.** Gardez ce dont la question a besoin et laissez de côté les tests, les fichiers générés et les données : `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Compresser.** `--compress` conserve la structure du code et omet le corps de la plupart des fonctions. Cela peut réduire le nombre de tokens de votre code jusqu'à 70%, mais la plupart des dépôts traités en entier économisent moins. Les fichiers dans des langages non pris en charge ne sont pas compressés. Ne l'utilisez pas lorsque le modèle doit lire la logique, par exemple pour trouver un bug ou réécrire une fonction. Vous pouvez aussi [ne compresser que certains dossiers](/fr/guide/configuration#niveaux-d-inclusion-par-fichier).
4. **Supprimer les commentaires.** Ajoutez `--remove-comments` si les commentaires n'apportent rien d'utile au modèle.
5. **Diviser.** `--split-output 1mb` aide lorsque l'outil refuse le fichier à cause de sa taille en Mo. Envoyer toutes les parties ensemble n'économise pas de tokens.
6. **Fixer une limite.** Avec `--token-budget 100000`, Repomix écrit la sortie, puis se termine par une erreur si le total dépasse 100 000 tokens. Utilisez cette option dans les scripts et la CI pour repérer une sortie devenue trop volumineuse.

### Que fait `--compress` ?

`--compress` conserve la structure importante comme imports, exports, classes, fonctions et interfaces, tout en retirant beaucoup de détails d'implémentation. C'est utile pour une analyse d'architecture.

### Faut-il supprimer les commentaires ?

Utilisez `--remove-comments` lorsque les commentaires gênent la lecture ou consomment trop de tokens. Gardez les commentaires qui contiennent des connaissances métier, des contrats d'API, des avertissements ou des raisons d'implémentation importantes.

Consultez [Suppression des commentaires](/fr/guide/comment-removal) pour le comportement pris en charge.

## Sécurité et confidentialité

### La CLI envoie-t-elle mon code ?

La CLI Repomix s'exécute localement et écrit un fichier de sortie sur votre machine. Le site web et l'extension navigateur ont des workflows différents ; consultez la [Politique de confidentialité](/fr/guide/privacy).

### Comment Repomix évite-t-il les secrets ?

Repomix utilise des contrôles basés sur Secretlint. Cela reste une protection supplémentaire : vérifiez toujours la sortie.

### Dois-je envoyer toute une base de code privée à un assistant IA ?

N'envoyez que le code que votre organisation vous autorise à partager avec ce fournisseur d'IA. Pour les projets sensibles, choisissez un pattern include plus restreint, retirez les fichiers inutiles et relisez la sortie générée. Si possible, utilisez des contrôles d'entreprise ou des modèles locaux approuvés par votre équipe.

## Dépannage

### Pourquoi des fichiers manquent-ils dans la sortie ?

Repomix respecte `.gitignore`, les règles ignore par défaut et les patterns personnalisés. Vérifiez `repomix.config.json`, `--ignore` et vos règles git. Les fichiers de verrouillage (lock) courants sont ignorés par défaut. Repomix omet aussi le contenu des fichiers binaires, des fichiers de plus de 50 Mo (limite par défaut, réglable avec `input.maxFileSize`) et des fichiers dans lesquels la vérification de sécurité trouve un secret.

Avec les réglages par défaut de Git, `git ls-files | repomix --stdin` ignore sans avertissement les fichiers dont le nom contient des caractères non ASCII, comme `données.ts`. Utilisez plutôt `git -c core.quotePath=false ls-files | repomix --stdin`.

### Pourquoi Repomix a-t-il inclus des fichiers que je ne voulais pas ?

Ajoutez un pattern ignore :

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Pour l'appliquer à chaque exécution, enregistrez les patterns ignore dans `repomix.config.json`.

### Repomix échoue avec `toSorted is not a function` ou `No such built-in module`

Votre version de Node.js est trop ancienne. Vérifiez-la avec `node --version`, puis installez une version conforme à la [configuration requise](/fr/guide/installation#configuration-requise). Fiez-vous à cette page même si un avertissement dans le terminal mentionne Node.js 20.

### Pourquoi `npx repomix` lance-t-il une ancienne version ou échoue-t-il avec `Cannot find module` ?

- **Ancienne version** : `npx repomix` utilise la copie installée dans votre projet ou globalement, s'il y en a une. Lancez `npx repomix@latest` ou mettez cette copie à jour.
- **`Cannot find module` avec `_npx` dans le chemin** : la copie enregistrée par npx est probablement incomplète. Lancez `npm config get cache`, supprimez le dossier `_npx` qui se trouve dans le dossier affiché, puis réessayez. `npm cache clean --force` ne supprime pas `_npx`.

### `--remote` échoue avec `Failed to clone repository`

Regardez les lignes qui suivent l'erreur :

- **`not found` ou `could not read Username`** : l'URL est incorrecte, ou Git ne peut pas accéder au dépôt depuis votre ordinateur. Vérifiez que `git ls-remote <URL du dépôt>` fonctionne sans demander de nom d'utilisateur ni de mot de passe. Consultez [Dépôts privés](/fr/guide/remote-repository-processing#depots-prives).
- **Rien après `Cloning into '...'`** : Repomix a probablement interrompu Git à l'expiration du délai de 30 secondes. Cela arrive quand le dépôt est volumineux, que la connexion est lente, que le serveur ne répond pas ou que SSH attend une réponse, par exemple pour savoir s'il faut faire confiance à un nouvel hôte. Clonez le dépôt vous-même, puis lancez Repomix à l'intérieur :

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Pour empaqueter une branche ou un tag précis, ajoutez `--branch <nom>` à `git clone`.

  Ne le faites qu'avec des dépôts de confiance, car Repomix [charge le fichier de configuration](/fr/guide/remote-repository-processing#securite) du dossier dans lequel il s'exécute.

### `Output size exceeds JavaScript string limit`

La sortie est trop volumineuse pour être générée en un seul fichier. L'erreur indique les fichiers les plus gros. Excluez avec `--ignore` ceux dont vous n'avez pas besoin. S'il vous faut tout, essayez `--split-output 50mb`, qui écrit plusieurs fichiers. Si l'erreur persiste, empaquetez les dossiers un par un. Pour un chat IA, il faudra [réduire nettement plus la sortie](#le-fichier-genere-est-trop-volumineux-que-faire).

### Repomix est très lent, semble bloqué ou se termine par `Killed`

Lancez d'abord `npx repomix@latest`, car certaines versions plus anciennes pouvaient se bloquer sur certains fichiers. Si cela ne suffit pas :

- **Fichiers trop nombreux ou trop gros** : les données et les fichiers générés sont la cause habituelle. Excluez-les avec `--ignore` ou empaquetez un seul dossier, par exemple avec `repomix src`.
- **Lent avec `--compress`** : les gros fichiers sont beaucoup plus longs à compresser. Excluez-les ou lancez Repomix sans `--compress`.
- **`Killed` ou code de sortie 137** : le processus a été arrêté de l'extérieur, généralement parce qu'il utilisait trop de mémoire. C'est fréquent dans Docker et en CI. Empaquetez moins de fichiers ou augmentez la limite de mémoire.

Le fichier affiché dans la ligne de progression n'est pas toujours celui qui pose problème. Si vous trouvez le fichier en cause, excluez-le et [signalez le problème](https://github.com/yamadashy/repomix/issues).

### Comment rendre la sortie reproductible en équipe ?

Créez et versionnez une configuration partagée :

```bash
repomix --init
```

### Comment utiliser Repomix en CI ?

Utilisez l'intégration GitHub Actions pour générer la sortie empaquetée dans un workflow. C'est utile pour la revue automatisée, la création d'artefacts ou l'analyse par IA dans des pipelines contrôlés. L'action officielle compresse le code par défaut et omet donc le corps de la plupart des fonctions. Pour désactiver la compression, définissez `compress: false` et vérifiez que `output.compress` et `output.patterns` ne la réactivent pas dans votre fichier de configuration.

Consultez [Utiliser Repomix avec GitHub Actions](/fr/guide/github-actions).

## Questions fréquentes supplémentaires

### Repomix fonctionne-t-il avec C#, Python, Java, Go, Rust ou d'autres langages ?

Oui. Repomix lit les fichiers de votre projet et les formate pour les outils d'IA, il peut donc empaqueter des dépôts écrits dans n'importe quel langage. La CLI nécessite Node.js 22.18.0 ou plus récent. Certaines fonctions avancées, comme la compression basée sur Tree-sitter, dépendent de la prise en charge des parseurs pour chaque langage.

### Puis-je utiliser Repomix avec Hermes Agent, OpenClaw ou d'autres agents compatibles MCP ?

Oui. Repomix peut s'exécuter comme serveur MCP :

```bash
npx -y repomix --mcp
```

Pour Hermes Agent, ajoutez Repomix comme serveur MCP stdio dans `~/.hermes/config.yaml` :

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Pour OpenClaw ou d'autres agents compatibles MCP, utilisez la même commande et les mêmes arguments là où l'agent permet de configurer un serveur MCP stdio externe. Si votre assistant prend en charge Agent Skills, vous pouvez aussi utiliser [Repomix Explorer Skill](/fr/guide/repomix-explorer-skill).

Pour Claude Code, utilisez plutôt le plugin dédié Repomix Explorer :

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Il fournit des commandes slash comme `/repomix-explorer:explore-local`. Voir [Plugins Claude Code](/fr/guide/claude-code-plugins).

### Comment aider un assistant IA à comprendre une nouvelle bibliothèque ou un framework ?

Empaquetez le dépôt de la bibliothèque ou sa documentation, puis donnez la sortie à l'assistant IA comme référence :

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Pour un usage répété, vous pouvez générer un répertoire Agent Skills réutilisable :

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### Comment exclure CSS, tests, sorties de build ou autres fichiers bruyants ?

Utilisez `--ignore` pour une commande ponctuelle :

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Utilisez `--include` pour ne garder que certains chemins de code source ou de documentation :

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

### Existe-t-il une limite de taille de dépôt ?

La CLI n'a pas de limite fixe de taille de dépôt, mais les très grands dépôts peuvent être limités par la mémoire, la taille de fichier ou les limites d'upload et de contexte de l'outil d'IA. Pour les grands projets, commencez avec des include ciblés, inspectez les fichiers lourds en tokens et divisez la sortie si nécessaire :

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

### Pourquoi `--include` n'inclut-il pas les fichiers de `node_modules`, des dossiers de build ou des chemins ignorés ?

`--include` réduit les fichiers que Repomix essaie d'empaqueter, mais les règles d'ignore s'appliquent toujours. Des fichiers peuvent être exclus par `.gitignore`, `.ignore`, `.repomixignore`, les motifs par défaut intégrés ou `repomix.config.json`. Dans les cas avancés, `--no-gitignore` ou `--no-default-patterns` peuvent aider, mais utilisez-les prudemment car ils peuvent inclure des dépendances, des artefacts de build ou d'autres fichiers bruyants.

## Ressources liées

- [Utilisation de base](/fr/guide/usage)
- [Options de ligne de commande](/fr/guide/command-line-options)
- [Compression de code](/fr/guide/code-compress)
- [Sécurité](/fr/guide/security)
