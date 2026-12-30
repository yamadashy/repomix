---
title: "Convertir un dépôt GitHub en un seul fichier texte"
description: "Réunissez un dépôt GitHub dans un fichier à joindre à ChatGPT, Claude ou Gemini. Collez son URL sur repomix.com ou, pour un dépôt privé, lancez une commande."
---

# Convertir un dépôt GitHub en un seul fichier texte

Repomix réunit le code et les autres fichiers texte d'un dépôt GitHub dans un seul fichier que vous pouvez joindre à ChatGPT, Claude, Gemini ou un autre outil d'IA. Le fichier commence par un court résumé et l'arborescence des répertoires, suivis du contenu de chaque fichier sous son chemin.

Il y a deux façons de l'obtenir :

- **Dans le navigateur** : ouvrez [repomix.com](https://repomix.com/fr/), collez l'URL du dépôt, cliquez sur **Pack**, puis sur **Download**. Cela fonctionne pour les dépôts publics.
- **Sur votre ordinateur** : exécutez cette commande. Elle nécessite Node.js et fonctionne aussi avec les dépôts privés auxquels vous avez accès. Si vous n'avez accès que par SSH, utilisez l'[adresse SSH](#depots-prives).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  Le résultat est le fichier `repomix-output.xml` dans le répertoire courant.

## Sur repomix.com, sans installation

Les trois boutons à côté du champ de saisie permettent de choisir ce que vous empaquetez :

| Entrée | Ce qu'il faut fournir | Limite |
|---|---|---|
| URL du dépôt | `https://github.com/owner/repo`, ou simplement `owner/repo` | Dépôts publics uniquement |
| Dossier | Un dossier de votre ordinateur | 10 Mo après compression |
| Fichier ZIP | Un fichier `.zip` | 10 Mo |

- **Branche ou tag** : collez l'adresse de la page de la branche, par exemple `https://github.com/owner/repo/tree/develop`. Pour un commit, ou une branche ou un tag dont le nom contient `/`, utilisez la [ligne de commande](#selection-de-branche-et-de-commit).
- **Une partie d'un dépôt** : saisissez un motif tel que `src/**` sous **Include Patterns**. Un dossier indiqué dans l'URL est ignoré et le dépôt entier est empaqueté.
- **Après avoir empaqueté une URL** : ouvrez l'onglet **File Selection**, décochez les fichiers dont vous n'avez pas besoin et cliquez sur **Re-pack Selected**.
- **Taille du dossier** : votre navigateur compresse le dossier avant de l'envoyer, et la limite s'applique à la taille compressée. Tout le contenu du dossier compte, y compris `node_modules`. S'il est trop volumineux, choisissez un dossier plus petit ou utilisez la ligne de commande.
- **Contenu des dossiers et des fichiers ZIP** : au maximum 10 000 fichiers et dossiers, et 100 Mo avant compression.
- **Dépôts volumineux** : l'empaquetage peut dépasser le délai d'attente. Restreignez-le avec **Include Patterns**. Si le délai est toujours dépassé, utilisez la ligne de commande.

Les dossiers et les fichiers ZIP sont envoyés au serveur Repomix et supprimés après traitement. Si le code ne doit pas quitter votre ordinateur, utilisez la ligne de commande. Consultez la [Politique de confidentialité](/fr/guide/privacy).

repomix.com exécute la [vérification des secrets](/fr/guide/security) pour les dossiers et les fichiers ZIP, mais pas pour les URL de dépôts, car ces dépôts sont déjà publics.

### Lien qui ouvre directement un dépôt

Ajoutez `?repo=` à l'adresse. La page commence l'empaquetage dès son ouverture :

```text
https://repomix.com/fr/?repo=owner/repo
```

Vous pouvez ajouter des options avec `&` :

```text
https://repomix.com/fr/?repo=owner/repo&format=markdown&include=src/**
```

| Paramètre | Valeur |
|---|---|
| `repo` | `owner/repo` ou une URL complète |
| `format` | `xml` (par défaut), `markdown` ou `plain` |
| `include` | Fichiers à inclure, séparés par des virgules |
| `ignore` | Fichiers à exclure, séparés par des virgules |
| `compress` | `true` pour conserver principalement la structure du code, voir [Compression de code](/fr/guide/code-compress) |
| `removeComments` | `true` pour supprimer les commentaires |

Pour les autres options, réglez-les sur la page et copiez l'adresse depuis votre navigateur. Elle change à mesure que vous modifiez les réglages. Les fichiers que vous décochez dans **File Selection** ne sont pas enregistrés dans l'adresse.

## Avec une seule commande

```bash
# En utilisant le format abrégé GitHub
npx repomix@latest --remote owner/repo

# En utilisant l'URL complète
npx repomix@latest --remote https://github.com/owner/repo
```

Si vous avez [installé Repomix](/fr/guide/installation), écrivez `repomix` au lieu de `npx repomix@latest`, comme dans les exemples ci-dessous.

Vous pouvez aussi passer le format abrégé `owner/repo` directement, sans `--remote` :

```bash
repomix yamadashy/repomix
```

Comme `owner/repo` ressemble aussi à un chemin local relatif, Repomix ne le traite comme un dépôt distant que lorsqu'aucun fichier ou dossier local de ce nom n'existe et que le dépôt est accessible sur GitHub. Un chemin local existant a toujours la priorité ; pour forcer le traitement local d'un chemin en forme `owner/repo`, préfixez-le par `./` (par exemple, `repomix ./owner/repo`). Si l'argument correspond au motif mais que le dépôt est inaccessible (par exemple un dépôt privé ou une faute de frappe), Repomix le traite alors comme un chemin local.

## Que faire du fichier

Joignez le fichier à une nouvelle conversation et dites ce que vous voulez savoir. [Donner votre base de code à ChatGPT, Claude ou Gemini](/fr/guide/#give-your-codebase-to-an-ai) montre quoi écrire dans le premier message, et [Exemples de prompts](/fr/guide/prompt-examples) propose des prompts à copier.

## Si le fichier est trop volumineux

N'empaquetez que les dossiers concernés par votre question, comme indiqué dans la section suivante. Pour les autres moyens de réduire le fichier, consultez [Le fichier généré est trop volumineux](/fr/guide/faq#le-fichier-genere-est-trop-volumineux-que-faire).

## Empaqueter seulement une partie d'un dépôt

Utilisez `--include`, en mettant le motif entre guillemets :

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Un dossier indiqué dans l'URL, comme `/tree/main/src`, ne restreint pas le résultat. Repomix en déduit la branche et empaquette le dépôt entier.

## Sélection de branche et de commit

```bash
# Branche spécifique
repomix --remote user/repo --remote-branch main
# Tag
repomix --remote user/repo --remote-branch v1.0.0
# Hash de commit
repomix --remote user/repo --remote-branch 935b695
```

Repomix utilise une archive GitHub si possible. Sinon, il clone le dépôt (généralement avec une profondeur de 1) et supprime `.git`. Dans les deux cas, le fichier contient une seule version du dépôt, sans l'historique Git. Le tri par fréquence de modification, `--include-diffs` et `--include-logs` n'ont aucun effet avec `--remote`, même avec `--remote-trust-config`. Pour les utiliser, clonez le dépôt et exécutez `repomix` à l'intérieur. Par défaut, les fichiers les plus souvent modifiés au cours des 100 derniers commits apparaissent alors en dernier. Pour inclure les différences et l'historique, ajoutez `--include-diffs` et `--include-logs`. Ne le faites qu'avec des dépôts de confiance : dans un clone, Repomix charge le fichier `repomix.config.*` de ce dépôt, qui peut exécuter du code sur votre ordinateur.

## Dépôts privés

La ligne de commande peut empaqueter un dépôt privé si Git sur votre ordinateur peut déjà y accéder, via SSH ou des identifiants enregistrés :

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` fonctionne aussi si Git peut déjà cloner le dépôt via HTTPS. Sinon, utilisez l'adresse SSH comme ci-dessus. Repomix ne demande pas de mot de passe. Si vous avez déjà une copie du dépôt, exécutez plutôt `repomix` dans ce dossier.

## Dépôts hors de GitHub

`--remote` fonctionne aussi avec GitLab, Bitbucket et Codeberg, ainsi qu'avec un GitLab auto-hébergé. Utilisez l'URL complète, car `owner/repo` désigne toujours GitHub :

```bash
repomix --remote https://gitlab.com/owner/repo

# Branche, tag ou commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

Pour GitLab et Bitbucket, vous pouvez aussi coller l'adresse de la liste des fichiers d'une branche ou d'un tag :

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix clone ces dépôts, Git doit donc être installé.

repomix.com accepte aussi l'URL `https://` d'un dépôt public sur ces hébergeurs.

## Contrôle de la sortie

```bash
# Emplacement de sortie personnalisé
repomix --remote user/repo -o custom-output.xml
# Avec format Markdown
repomix --remote user/repo --style markdown
# Supprimer les commentaires
repomix --remote user/repo --remove-comments
```

## Utilisation avec Docker

```bash
# Traiter et sortir dans le répertoire courant
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
# Sortie vers un répertoire spécifique
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Prérequis

- Node.js, voir [Installation](/fr/guide/installation#configuration-requise)
- Connexion Internet
- Git, pour les dépôts privés, pour les hébergeurs autres que GitHub, pour `owner/repo` sans `--remote`, et lorsque le téléchargement direct depuis GitHub échoue

## Sécurité

Par mesure de sécurité, les fichiers de configuration (`repomix.config.*`) des dépôts distants ne sont pas chargés par défaut. Cela empêche les dépôts non fiables d'exécuter du code via des fichiers de configuration tels que `repomix.config.ts`.

Votre configuration globale et vos options CLI restent appliquées.

Pour faire confiance à la configuration d'un dépôt distant :

```bash
# Via le flag CLI
repomix --remote user/repo --remote-trust-config

# Via une variable d'environnement
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` accorde à la configuration du dépôt distant le même niveau de confiance qu'à votre propre machine. Une configuration de confiance peut **exécuter des commandes arbitraires** (via `input.processors`) et **lire des fichiers locaux en dehors du dépôt** (par exemple via `output.instructionFilePath` ou des motifs d'inclusion utilisant `../`). N'utilisez cette option que pour des dépôts auxquels vous faites entièrement confiance et que vous avez vérifiés, avec la même prudence que vous appliqueriez avant d'exécuter un `npm install` ou un `Makefile` provenant d'une source inconnue.
:::

### Invite de confirmation

Lorsque vous faites confiance à la configuration d'un dépôt dans un terminal interactif, repomix affiche la configuration qui est sur le point de s'exécuter et vous demande de confirmer avant de la charger :

- **Oui, une seule fois** : ne fait confiance qu'à cette exécution.
- **Oui, et ne plus demander pour ce dépôt** : mémorisé jusqu'à ce que vos fichiers temporaires soient effacés, et seulement tant que ce fichier de configuration reste inchangé (un fichier de configuration modifié déclenche à nouveau l'invite). Notez que cela ne concerne que le fichier de configuration lui-même : une configuration `.ts` / `.js` peut importer d'autres fichiers, qui ne font pas partie de cette vérification.
- **Non** : abandonne sans exécuter la configuration.

L'invite est ignorée si vous passez `--force`, dans des shells non interactifs tels que la CI (la configuration reste alors considérée comme fiable comme auparavant, ce qui permet aux automatisations existantes de continuer à fonctionner), ou une fois que vous avez choisi de toujours faire confiance à ce dépôt.

Pour le modèle de confiance complet — ce qu'une configuration de confiance peut faire, comment la configuration affichée est protégée contre toute altération, et où est stockée la décision « ne plus demander » — consultez la page [Sécurité](/fr/guide/security#remote-repository-config-trust).

Lors de l'utilisation de `--config` avec `--remote`, un chemin absolu est requis :

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Problèmes courants

### Problèmes d'accès

- Vérifiez l'orthographe du propriétaire et du dépôt
- Sur repomix.com, vérifiez que le dépôt est public
- Pour un dépôt privé, vérifiez que `git ls-remote <URL du dépôt>` fonctionne sur votre ordinateur

## Ressources associées

- [Commencer avec Repomix](/fr/guide/) - Empaqueter un projet local et le donner à un outil d'IA
- [Exemples de prompts](/fr/guide/prompt-examples) - Des prompts à utiliser avec le fichier
- [Options de ligne de commande](/fr/guide/command-line-options) - Référence complète de la CLI incluant les options `--remote`
- [Configuration](/fr/guide/configuration) - Configurer les options par défaut pour le traitement distant
- [Compression de code](/fr/guide/code-compress) - Réduire la taille de sortie pour les grands dépôts
- [Sécurité](/fr/guide/security) - Comment Repomix gère la détection de données sensibles
