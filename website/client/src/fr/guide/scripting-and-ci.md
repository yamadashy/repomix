---
title: "Scripts et CI"
description: "Lancez Repomix depuis des scripts shell, des hooks Git et des jobs CI : stdout et stderr, code de sortie, sortie JSON avec jq, version fixe, GitLab CI et budgets de tokens."
---

# Scripts et CI

Cette commande s'exécute sans rien demander, n'affiche que les erreurs et utilise toujours la même version de Repomix :

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Elle se termine avec le code 0 quand le fichier est écrit et 1 en cas de problème : un script ou un job CI peut donc s'arrêter là. Sur GitHub, consultez plutôt la [page sur GitHub Actions](/fr/guide/github-actions).

Pour faire court, les autres exemples de cette page utilisent simplement `repomix`. Dans un script, utilisez la forme complète avec `npx` ou [installez une version fixe](#fixer-la-version).

## Ce qui part sur stdout et stderr

| Commande | stdout | stderr | Fichier de sortie |
|----------|--------|--------|-------------------|
| `repomix` | Progression et résumé | Erreurs | Écrit |
| `repomix --quiet` | Rien | Erreurs | Écrit |
| `repomix --stdout` ou `repomix -o -` | La sortie empaquetée | Erreurs | Non écrit |

Avec `--stdout`, vous pouvez envoyer la sortie directement à une autre commande, car aucune ligne de log ne s'y mêle :

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Si l'empaquetage échoue, aucune sortie empaquetée n'est écrite sur stdout et le message part sur stderr. Un shell ne renvoie normalement que le code de la dernière commande d'un pipe : l'échec passe donc facilement inaperçu. Dans Bash, activez `pipefail` :

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Quand vous redirigez avec `>`, écrivez en dehors du dépôt ou choisissez un nom qui commence par `repomix-output.`, que Repomix ignore par défaut. Le shell crée le fichier avant le démarrage de Repomix : sous un autre nom, il peut donc se retrouver dans la sortie comme fichier vide.

Pour choisir les fichiers dans votre script, transmettez leurs chemins avec [`--stdin`](/fr/guide/usage#entree-de-liste-de-fichiers-stdin). Cette option se combine avec `--stdout` :

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

Les fichiers qui correspondent à `include` dans votre fichier de configuration s'ajoutent à la liste.

## Code de sortie

| Résultat | Code | Sortie |
|----------|------|--------|
| Empaqueté | 0 | Écrite |
| Échec, par exemple à cause d'un répertoire manquant, d'une option inconnue ou d'un fichier de configuration invalide | 1 | Non écrite |
| Au-delà de `--token-budget` | 1 | Écrite dans le fichier. Avec `--stdout`, la fin peut manquer |
| Aucun fichier ne correspond | 0 | Écrite, sans aucun fichier |

La commande renvoie 1 en cas d'échec de l'empaquetage comme en cas de dépassement du budget. Le message sur stderr permet de distinguer les deux cas. S'il vous faut la sortie même quand elle dépasse le budget, écrivez-la dans un fichier avec `-o`.

Avec `--stdin`, les chemins qui n'existent pas sont ignorés sans erreur. Une liste vide est une erreur.

## Lire la sortie JSON avec jq

Une sortie sans aucun fichier compte comme un succès. Pour arrêter le script quand rien n'a été empaqueté, vérifiez la sortie JSON avec [jq](https://jqlang.org/) :

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` se termine avec le code 1 quand le résultat est `false`. La vérification lit un seul fichier : ne définissez donc pas `output.splitOutput` dans le fichier de configuration.

Pour transmettre les fichiers un par un à un autre programme, convertissez-les en un objet JSON par ligne :

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

[Formats de sortie](/fr/guide/output#format-json) présente les champs JSON et d'autres commandes `jq`.

## Fixer la version

Une nouvelle version peut modifier la sortie. Indiquez donc celle que vous avez testée :

- **npx** : `npx --yes repomix@1.20.0`
- **Projet Node.js** : `npm install --save-dev --save-exact repomix@1.20.0`, puis `npx repomix`
- **Docker** : `ghcr.io/yamadashy/repomix:1.20.0`, comme indiqué dans [Installation](/fr/guide/installation#installation-avec-docker), mais sans `-it`, qui a besoin d'un terminal

## Éviter les invites interactives

Dans un terminal, `npx` [demande confirmation avant de télécharger un paquet](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` supprime la question.

Pour empaqueter un répertoire, Repomix ne demande rien, sauf dans ces cas :

- `--init` pose toujours des questions. Lancez-le une fois sur votre machine et commitez le fichier de configuration.
- `--skill-generate` demande où enregistrer le skill. [Indiquez `--skill-output`](/fr/guide/agent-skills-generation#utilisation-non-interactive). Si ce répertoire existe déjà, la commande échoue, sauf si vous ajoutez `--force`, qui commence par supprimer le répertoire.
- `--remote-trust-config` peut vous demander de confirmer la configuration. Voir [quand l'invite est ignorée](/fr/guide/security#quand-l-invite-est-ignoree).
- S'il reste des fichiers de Repopack, l'ancien nom de Repomix, Repomix demande s'il faut les migrer. Faites-le une fois dans un terminal.

## GitLab CI

Ce job empaquette le dépôt et conserve le résultat dans un artefact qui expire au bout d'une semaine. Ajoutez-le à `.gitlab-ci.yml` :

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

La commande n'utilise pas `--quiet`, afin que le résumé reste dans le log du job. Elle précise le format et le fichier, car un fichier de configuration présent dans le dépôt s'applique aussi et pourrait en définir d'autres.

Repomix écarte les fichiers dans lesquels la [vérification de sécurité](/fr/guide/security) trouve un secret, mais relisez la sortie avant de partager l'artefact.

Par défaut, GitLab conserve les artefacts du dernier pipeline de chaque branche même après leur expiration. La page [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) de la documentation GitLab explique ce comportement et les autres réglages.

## Échouer quand la sortie est trop volumineuse

Avec `--token-budget`, la commande échoue quand la sortie contient plus de tokens que vous n'en autorisez. Pour vérifier la taille sans garder de fichier, redirigez stdout vers `/dev/null` :

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Cela fonctionne dans tout job CI qui utilise un shell Unix. En dernière ligne d'un hook Git `pre-push`, cette commande bloque le push. Pour cette vérification, ne définissez pas `output.splitOutput` dans le fichier de configuration, car vous ne pouvez pas diviser la sortie en plusieurs fichiers avec `--stdout`.

Pour vérifier la taille dans le job GitLab ci-dessus, ajoutez-y l'option. Par défaut, GitLab n'envoie que les artefacts des jobs réussis : ajoutez aussi `when: always` si vous voulez examiner la sortie trop volumineuse :

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Les tokens sont comptés avec `o200k_base`, sauf si vous [choisissez un autre encodage](/fr/guide/command-line-options#options-de-comptage-de-jetons). Pour réduire la sortie, consultez la [FAQ](/fr/guide/faq#reduire-les-tokens).

## Ressources connexes

- [Options de ligne de commande](/fr/guide/command-line-options) - Toutes les options au même endroit
- [Configuration](/fr/guide/configuration) - Regrouper les options dans un fichier commun à votre machine et à la CI
- [GitHub Actions](/fr/guide/github-actions) - L'action Repomix pour GitHub
