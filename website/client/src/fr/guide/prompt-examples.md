---
title: "Exemples de prompts pour la revue de code d'un projet entier"
description: "Copiez des prompts de revue de code qui fonctionnent sur une base de code entière : revue générale, modifications non commitées, sécurité, performances et architecture, avec aussi des prompts pour la documentation et les tests."
---

# Exemples de prompts pour la revue de code d'un projet entier

Ces prompts servent à faire relire un dépôt entier par une IA conversationnelle comme ChatGPT, Claude ou Gemini. Quelques autres concernent la documentation, les dépendances et les tests. Empaquetez votre code dans un seul fichier, joignez-le à une nouvelle conversation et collez un prompt de cette page :

```bash
npx repomix@latest
```

Cette commande crée `repomix-output.xml`, qui contient la structure des répertoires et le contenu de chaque fichier, précédé de son chemin. Si un prompt ci-dessous est accompagné de sa propre commande, utilisez plutôt celle-ci. Les prompts de revue demandent un chemin et une citation pour chaque problème signalé, afin que vous puissiez le vérifier dans votre code. Si vous n'avez encore jamais joint de fichier empaqueté, consultez [Donner votre base de code à ChatGPT, Claude ou Gemini](/fr/guide/#give-your-codebase-to-an-ai).

## Revue de code

### Revue de code générale

Commencez par celle-ci si rien ne vous préoccupe en particulier. Ajoutez `--output-show-line-numbers` pour que la réponse puisse indiquer les lignes exactes :

```bash
npx repomix@latest --output-show-line-numbers
```

```text
Le fichier joint contient mon dépôt, réuni en un seul fichier. Après un court résumé viennent la structure des répertoires et le contenu de chaque fichier, précédé de son chemin.

Cherche dans le code les problèmes qui auraient un impact en conditions réelles d'utilisation : bugs, erreurs non gérées, cas limites, race conditions, et code qui contredit ses propres types, commentaires ou tests.

Commence par deux ou trois phrases sur ce que fait le projet et sur son organisation.
Liste ensuite les problèmes trouvés, du plus grave au moins grave. Pour chacun, donne :
- La gravité : élevée, moyenne ou faible
- Le chemin du fichier et le numéro de ligne
- Le code en question, cité à l'identique
- Ce qui se passe mal, et l'entrée ou la situation qui le déclenche
- La plus petite modification qui corrigerait le problème

Avant de signaler un problème, vérifie ce qui appelle le code concerné et ce que celui-ci appelle à son tour. Ne le signale pas si un autre fichier gère déjà le cas.
Ignore la mise en forme, le nommage et les préférences de style.
Si tu ne trouves rien de grave, dis-le au lieu de remplir la liste.

Termine par une section « Impossible à déterminer » : tout ce qui dépend de code, de réglages ou d'un comportement à l'exécution absents du fichier.
```

### Revue des modifications non commitées

À utiliser avant de commiter. Le modèle voit vos modifications avec le reste du dépôt, il peut donc aussi chercher le code que vous avez oublié de mettre à jour :

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` ajoute vos modifications non indexées et indexées sous forme de deux diffs distincts. Les commits déjà créés n'y figurent pas, et un nouveau fichier est absent des diffs tant que vous ne l'avez pas ajouté avec `git add`.

```text
Le fichier joint contient mon dépôt, réuni en un seul fichier. La section <git_diffs> contient mes modifications non commitées : <git_diff_work_tree> pour celles qui ne sont pas indexées, <git_diff_staged> pour celles qui le sont. Le contenu des fichiers montre le code après ces modifications.

Ne passe en revue que ces modifications. Sers-toi du reste du dépôt pour juger de leurs effets.

1. Explique en quelques phrases ce que font les modifications.
2. Liste les problèmes qu'elles introduisent, du plus grave au moins grave. Pour chacun, donne la gravité (élevée, moyenne ou faible), le chemin du fichier, la ligne modifiée telle qu'elle apparaît dans le diff, ce qui casse et dans quel cas, et une correction.
3. Liste les appelants, types, tests, réglages et documents que ces modifications affectent mais ne mettent pas à jour. Donne le chemin et cite la ligne qui n'est plus à jour.

Si tu remarques un problème qui existait déjà avant, mets-le dans une liste séparée.
Si une modification semble correcte, n'invente pas de problème.

Termine par une section « Impossible à déterminer » : tout ce qui demanderait d'exécuter le code ou de voir quelque chose en dehors du fichier.
```

Pour passer en revue une branche ou quelques fichiers plutôt que des modifications non commitées, consultez [Empaqueter uniquement vos modifications](/fr/guide/usage#empaqueter-uniquement-vos-modifications).

### Revue de sécurité

Empaquetez le code complet, sans `--compress`, car le modèle doit suivre les données dans le corps des fonctions. Si le dépôt est volumineux, examinez une partie à la fois et gardez toute l'arborescence des répertoires comme contexte :

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` et `src/api` ne sont que des exemples. Remplacez-les par des chemins de votre propre dépôt.

```text
Le fichier joint contient du code de mon dépôt, réuni en un seul fichier. Fais-en une revue de sécurité.

Liste d'abord les endroits par où entrent des données non fiables : requêtes HTTP, arguments de ligne de commande, fichiers envoyés, variables d'environnement, messages d'autres services. Donne le chemin du fichier pour chacun.
Suis ensuite ces données jusqu'à l'endroit où elles sont utilisées, et cherche :
- les injections dans du SQL, des commandes shell, du HTML, des chemins de fichiers ou des URL
- l'authentification et les contrôles d'autorisation absents ou incohérents
- les secrets dans le code, les logs ou les messages d'erreur
- la désérialisation non sécurisée, la cryptographie faible et les valeurs par défaut dangereuses

Pour chaque problème, donne :
- La gravité : élevée, moyenne ou faible, et ce dont un attaquant a besoin pour l'exploiter
- Le trajet de l'entrée jusqu'à l'utilisation, avec le chemin du fichier et le code cité à chaque étape
- Une correction

Sépare les problèmes confirmés des soupçons. Si une partie du trajet n'est pas dans le fichier, traite le problème comme un soupçon et précise ce qui manque.
Ne te fie pas à ta mémoire pour signaler des vulnérabilités connues dans les dépendances.

Termine par une section « Impossible à déterminer », en y incluant tout fichier dont tu avais besoin mais dont le contenu n'est pas fourni ici.
```

Repomix omet le contenu des fichiers dans lesquels il [détecte des secrets](/fr/guide/security). Une revue qui ne signale rien ne garantit donc pas l'absence de secrets dans votre dépôt.

### Revue des performances {#revue-de-performance}

Un modèle ne peut rien mesurer en lisant du code. Utilisez ce prompt pour décider quoi profiler. Les tests et la documentation y sont rarement utiles :

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
Le fichier joint contient mon dépôt, réuni en un seul fichier. Trouve le code qui risque d'être lent ou d'utiliser trop de mémoire quand le volume de données augmente.

Cherche les opérations répétées dans les boucles, les requêtes envoyées une par une (à une base de données ou à une API, par exemple), les fichiers ou tables chargés en entier en mémoire, les appels bloquants dans le code exécuté très fréquemment (hot paths) et les caches dont la taille ne diminue jamais.

Pour chaque problème, donne :
- L'impact probable : élevé, moyen ou faible, et la façon dont le coût augmente avec la taille des données d'entrée
- Le chemin du fichier et le code, cité à l'identique
- Comment on arrive à ce code depuis le point d'entrée
- Une modification, et ce qu'elle coûte en complexité
- Ce qu'il faut mesurer pour confirmer le problème avant de changer quoi que ce soit

Ne donne ni temps d'exécution ni gain de vitesse, car tu n'as pas exécuté le code.
Laisse de côté les micro-optimisations.

Termine par une section « Impossible à déterminer » : par exemple les volumes de données, le trafic ou les index de base de données qui ne figurent pas dans le fichier.
```

### Revue d'architecture

Ici, la structure compte plus que le corps des fonctions. [`--compress`](/fr/guide/code-compress) conserve surtout les imports, les signatures et les types, et permet d'économiser jusqu'à 70% des tokens. `--include-logs` ajoute les 50 derniers commits avec les fichiers modifiés par chacun :

```bash
npx repomix@latest --compress --include-logs
```

```text
Le fichier joint contient la structure de mon dépôt. Le corps de la plupart des fonctions a été retiré. La section <git_logs> liste les commits récents et les fichiers modifiés par chacun.

1. Décris les principaux modules et précise pour chacun son rôle et les modules dont il dépend. Appuie-toi sur la structure des répertoires et sur les imports.
2. Trouve les problèmes de structure : dépendances circulaires, modules qui cumulent des responsabilités sans rapport entre elles, couches contournées, même concept défini à plusieurs endroits.
3. À partir des commits, trouve les fichiers de modules différents qui changent souvent ensemble.

Pour chaque problème, donne la gravité (élevée, moyenne ou faible), les chemins des fichiers, les imports ou signatures cités qui le montrent, et ce qu'il rend plus difficile à modifier. Pour les fichiers qui changent ensemble, indique plutôt les commits.
Propose pour chacun la plus petite étape utile, pas une réécriture. Indique aussi ce qui fonctionne bien et doit rester tel quel.

Ne juge pas la logique interne des fonctions, car la majeure partie en a été retirée.
Termine par une section « Impossible à déterminer » qui nomme les fichiers que je devrais t'envoyer en entier.
```

## Génération de documentation

### Documentation d'API

```text
Le fichier joint contient mon dépôt, réuni en un seul fichier. Rédige la documentation de référence de son API publique : endpoints HTTP, fonctions exportées ou commandes CLI, selon ce qui existe.

Pour chaque élément, donne le chemin du fichier où il est défini, ses paramètres et leurs types, ce qu'il renvoie, les erreurs possibles et un court exemple. Tire les exemples des tests quand il y en a.

Ne documente que ce que montre le code. Si un comportement n'est pas clair, écris « Pas clair » et cite le code au lieu de deviner.
Si la documentation existante contredit le code, liste les différences à la fin.
```

### Guide du développeur

```text
Le fichier joint contient mon dépôt, réuni en un seul fichier. Rédige un guide pour un développeur qui rejoint le projet aujourd'hui.

Le guide doit couvrir :
1. La mise en place de l'environnement et les commandes de build, de test et de lancement du projet, tirées des scripts, de la configuration et des fichiers de CI
2. Le rôle des principaux répertoires
3. Le parcours d'une requête ou d'une commande typique dans le code, étape par étape, avec les chemins des fichiers
4. Les conventions suivies par le code, chacune avec un fichier d'exemple
5. Où intervenir pour trois types de modifications courants

Indique le fichier source de chaque commande. N'invente aucune étape. Liste ce qui manque dans le dépôt sous forme de questions à poser à l'équipe.
```

## Analyse et amélioration

### Analyse des dépendances

Le fichier empaqueté n'indique ni quelles versions sont à jour, ni quels avis de sécurité s'appliquent. Pour cela, utilisez `npm outdated` et `npm audit`, ou l'équivalent dans votre langage. Ce que le modèle peut voir, c'est la façon dont votre code utilise chaque dépendance :

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Cette commande convient à un projet Node.js dont le code se trouve dans `src`. Pour les autres projets, adaptez les motifs à vos fichiers manifestes et à vos dossiers de code source.

```text
Le fichier joint contient mes manifestes de packages et mon code source. Compare les dépendances déclarées avec l'usage qu'en fait le code.

Liste :
- les dépendances déclarées mais jamais importées dans les fichiers que tu peux voir
- les packages importés mais non déclarés
- les packages qui font le même travail qu'un autre
- les packages utilisés à un ou deux endroits seulement, où quelques lignes de code pourraient les remplacer

Donne le chemin du manifeste et cite la déclaration ou les imports, avec les chemins des fichiers. Un package peut aussi être utilisé par un script, un fichier de configuration ou un plugin : indique donc que les packages jamais importés sont à vérifier, sans affirmer qu'on peut les supprimer sans risque.
Ne dis pas si une version est obsolète ou vulnérable.
```

### Tests manquants {#couverture-de-tests}

Lire le code ne donne pas un pourcentage de couverture. Utilisez un outil de couverture pour cela, et ce prompt pour trouver les comportements qu'aucun test ne vérifie :

```text
Le fichier joint contient mon dépôt, tests compris. Trouve les comportements importants qu'aucun test ne vérifie.

1. Associe chaque fichier de test aux fichiers source qu'il teste.
2. Liste les comportements non testés, en commençant par ceux qui feraient le plus de dégâts en cas de panne : gestion des erreurs, contrôles d'autorisation, modifications de données et cas limites. Pour chacun, donne le chemin du fichier source et cite la branche ou la fonction.
3. Signale les tests qui passeraient encore si le code était faux, par exemple parce qu'ils ne vérifient qu'un mock. Cite l'assertion.
4. Écris jusqu'à trois des tests manquants les plus utiles, avec le framework de test et le style déjà en place dans le dépôt.

N'estime pas de pourcentage de couverture.
```

## Conseils pour de meilleurs résultats

- **Dites ce qui vous inquiète.** Ajoutez une ligne comme « Nous allons bientôt ouvrir cette API au public » ou « Le code de paiement a été réécrit le mois dernier ». Une revue qui a un but est plus facile à exploiter qu'une revue qui porte sur tout.
- **Vérifiez les citations.** Cherchez la ligne citée dans votre code ou dans le diff. Si elle n'y est pas, écartez le problème signalé.
- **Demandez un seul type de revue par conversation.** Ouvrez une nouvelle conversation pour la suivante.
- **Réutilisez votre prompt.** Enregistrez-le dans un fichier et ajoutez-le à la sortie avec `--instruction-file-path`. Consultez [Instructions personnalisées](/fr/guide/custom-instructions).
- **Si le fichier est trop volumineux**, n'empaquetez que les dossiers à passer en revue. [Le fichier généré est trop volumineux](/fr/guide/faq#le-fichier-genere-est-trop-volumineux-que-faire) présente les autres options.

## Notes spécifiques aux modèles

Les prompts de cette page sont les mêmes pour tous les modèles. Les points suivants viennent de la documentation de chaque fournisseur :

### Claude

Anthropic recommande de placer les longs documents avant votre question, et de demander à Claude de citer les passages pertinents avant de commencer la tâche. Consultez [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT accepte les fichiers `.xml`, vous pouvez donc joindre la sortie par défaut telle quelle. Consultez [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Google recommande également de donner d'abord tout le contexte et de placer vos instructions ou votre question à la toute fin. Consultez [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Ressources associées

- [Formats de sortie](/fr/guide/output) - Détails sur chaque format de sortie
- [Instructions personnalisées](/fr/guide/custom-instructions) - Ajouter du contexte et des directives à la sortie
- [Cas d'utilisation](/fr/guide/use-cases) - Exemples concrets de workflows assistés par l'IA
- [Compression de code](/fr/guide/code-compress) - Réduire le nombre de tokens pour les grandes bases de code
- [FAQ et dépannage](/fr/guide/faq) - Réponses aux questions fréquentes sur la configuration, la confidentialité et la consommation de tokens
