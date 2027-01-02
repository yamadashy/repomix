---
title: "Commencer avec Repomix"
description: "Regroupez votre code en un fichier avec Repomix, joignez-le à ChatGPT, Claude ou Gemini et posez votre première question. Que faire s'il est trop volumineux."
---

# Commencer avec Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix est un outil qui regroupe l'ensemble de votre dépôt de code en un seul fichier adapté à l'IA. Il est conçu pour vous aider à fournir votre base de code aux Grands Modèles de Langage (LLMs) comme ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama, et plus encore.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Démarrage rapide

Exécutez cette commande dans le répertoire de votre projet:

```bash
npx repomix@latest
```

C'est tout! Vous trouverez un fichier `repomix-output.xml` contenant l'intégralité de votre dépôt dans un format adapté à l'IA.

## Donner votre base de code à ChatGPT, Claude ou Gemini {#give-your-codebase-to-an-ai}

Les étapes sont les mêmes pour toute IA conversationnelle qui accepte les fichiers.

1. **Empaquetez le code.** Exécutez `npx repomix@latest` dans votre projet. Pour un dépôt sur GitHub, vous pouvez aussi [utiliser repomix.com ou l'URL du dépôt](/fr/guide/remote-repository-processing).
2. **Joignez le fichier.** Démarrez une nouvelle conversation et joignez le fichier téléchargé depuis repomix.com ou `repomix-output.xml`. Ne collez pas son contenu, car une base de code entière est généralement trop longue pour la zone de message.
3. **Dites ce que vous voulez.** Décrivez la tâche et demandez les chemins des fichiers afin de pouvoir vérifier la réponse :

   ```text
   Le fichier joint contient l'intégralité de mon dépôt, réuni en un seul fichier.
   Je veux ajouter la réinitialisation du mot de passe par e-mail.
   Quels fichiers faut-il modifier, et pourquoi ? Indique les chemins des fichiers.
   N'écris pas encore de code.
   ```

Si l'outil n'accepte pas les fichiers `.xml`, utilisez `--style plain -o repomix-output.txt` pour obtenir un fichier `.txt` ou `--style markdown -o repomix-output.md` pour un fichier `.md`.

**Pour quelques petits fichiers**, vous pouvez coller le contenu. `--copy` place aussi le résultat dans votre presse-papiers :

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Si le fichier est trop volumineux**, n'empaquetez avec `--include` que les dossiers concernés par votre question. [Le fichier généré est trop volumineux](/fr/guide/faq#le-fichier-genere-est-trop-volumineux-que-faire) présente les autres options.

Les types de fichiers et les limites de taille dépendent de l'outil et de votre abonnement. Consultez l'aide officielle de [ChatGPT](https://help.openai.com/fr-fr/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/fr/articles/8241126) et [Gemini](https://support.google.com/gemini/answer/14903178?hl=fr).

Joindre un fichier envoie son contenu à ce service. La commande `repomix` exclut les fichiers dans lesquels elle détecte des types de secrets connus, mais elle ne peut pas tous les détecter. Vérifiez donc le fichier avant de partager du code privé. Consultez [Sécurité](/fr/guide/security).

L'IA analysera votre base de code complète et fournira des informations détaillées:

![Utilisation du fichier Repomix 1](/images/docs/repomix-file-usage-1.png)

Lors de la discussion de modifications spécifiques, l'IA peut vous aider à générer du code. Avec des fonctionnalités comme les Artefacts de Claude, vous pouvez même recevoir plusieurs fichiers interdépendants:

![Utilisation du fichier Repomix 2](/images/docs/repomix-file-usage-2.png)

## Pourquoi Repomix ?

La force de Repomix réside dans sa capacité à fonctionner avec des services d'abonnement comme ChatGPT, Claude, Gemini, Grok sans se soucier des coûts, tout en fournissant un contexte complet de la base de code qui élimine le besoin d'exploration de fichiers, rendant l'analyse plus rapide et souvent plus précise.

Avec l'ensemble de la base de code disponible comme contexte, Repomix permet une large gamme d'applications incluant la planification d'implémentation, l'investigation de bugs, les vérifications de sécurité de bibliothèques tierces, la génération de documentation et bien plus encore.

## Fonctionnalités principales

- **Sortie optimisée pour l'IA**: Formate votre base de code pour un traitement facile par l'IA
- **Comptage de tokens**: Suit l'utilisation des tokens pour les limites de contexte des LLM
- **Compatible avec Git**: Respecte vos fichiers `.gitignore` et `.git/info/exclude`
- **Axé sur la sécurité**: Détecte les informations sensibles
- **Plusieurs formats de sortie**: Choisissez entre texte brut, XML ou Markdown

## Prochaines étapes

- [Guide d'installation](/fr/guide/installation): Différentes façons d'installer Repomix
- [Guide d'utilisation](/fr/guide/usage): Découvrez les fonctionnalités de base et avancées
- [Configuration](/fr/guide/configuration): Personnalisez Repomix selon vos besoins
- [Fonctionnalités de sécurité](/fr/guide/security): Découvrez les vérifications de sécurité
- [Formats de sortie](/fr/guide/output): Choisissez le meilleur format pour votre modèle IA
- [Serveur MCP](/fr/guide/mcp-server): Intégrez Repomix directement avec les assistants IA

## Communauté

Rejoignez notre [communauté Discord](https://discord.gg/wNYzTwZFku) pour:
- Obtenir de l'aide avec Repomix
- Partager vos expériences
- Suggérer de nouvelles fonctionnalités
- Vous connecter avec d'autres utilisateurs

## Support

Vous avez trouvé un bug ou besoin d'aide?
- [Ouvrez un ticket sur GitHub](https://github.com/yamadashy/repomix/issues)
- Rejoignez notre serveur Discord
- Consultez la [documentation](https://repomix.com)
