---
title: "Comment fonctionne Repomix"
description: "Ce que Repomix fait de votre code entre la commande et le fichier de sortie : choix des fichiers, recherche de secrets, compression, comptage des tokens et découpage."
---

# Comment fonctionne Repomix

Repomix trouve les fichiers texte de votre projet, écarte ce qui n'a pas à y figurer, raccourcit le reste si vous le demandez, puis écrit le tout dans un seul fichier. Il travaille sur des copies du contenu : les fichiers que vous empaquetez ne changent pas.

Lorsque vous empaquetez un dossier local, tout se passe sur votre ordinateur. Repomix lui-même n'envoie votre code nulle part et n'appelle aucun modèle d'IA.

## Les étapes

1. **[Charger les paramètres](#load-settings)** à partir des valeurs par défaut, de votre fichier de configuration et de la ligne de commande.
2. **[Trouver les fichiers](#find-files)** et appliquer les règles d'exclusion.
3. **[Lire les fichiers](#read-files)**, en omettant le contenu des fichiers binaires ou très volumineux.
4. **[Rechercher des secrets](#check-secrets)** et omettre le contenu des fichiers où il en trouve un.
5. **[Traiter le contenu](#process-contents)**, par exemple en supprimant les commentaires ou en compressant le code.
6. **[Écrire la sortie](#write-output)** dans un fichier, ou dans plusieurs si vous demandez un découpage.
7. **[Compter les tokens](#count-tokens)** et afficher le résumé.

Certaines étapes se chevauchent. Par exemple, le comptage des tokens commence pendant l'écriture de la sortie, et le total est disponible ensuite.

## Exemple

Ce petit projet contient un fichier pour chaque cas :

```text
shop/
├── .gitignore            contient la ligne "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     contient une clé privée
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

Voici `src/cart.ts` :

```typescript
import { Item } from './item';

// Les prix sont en centimes
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Lancez Repomix dans le dossier `shop` avec deux options qui raccourcissent le code :

```bash
repomix --remove-comments --compress
```

Voici `repomix-output.xml`, sans le résumé du début :

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| Fichier | Ce qui s'est passé | Étape |
|---|---|---|
| `node_modules/`, `debug.log` | Ignorés, ils n'apparaissent donc nulle part | 2 |
| `assets/logo.png` | Fichier binaire, seul son chemin est donc indiqué | 3 |
| `config/deploy.pem` | Contient une clé privée, son contenu est donc omis | 4 |
| `src/cart.ts` | Le commentaire et le corps de la fonction ont été omis | 5 |
| `src/item.ts` | Inchangé, car la compression conserve les types | 5 |

Sans ces deux options, `src/cart.ts` apparaîtrait en entier.

## Le détail de chaque étape

### 1. Charger les paramètres {#load-settings}

Repomix part de ses valeurs par défaut, applique votre fichier de configuration, puis les options de la ligne de commande. Il utilise le fichier de configuration du répertoire courant ou, à défaut, votre fichier global. Pour un même paramètre, la ligne de commande l'emporte sur le fichier de configuration. Les motifs de `--include` et `--ignore` s'ajoutent à ceux du fichier de configuration.

Voir [Configuration](/fr/guide/configuration) et [Options de ligne de commande](/fr/guide/command-line-options).

### 2. Trouver les fichiers {#find-files}

Repomix parcourt le dossier. Si vous définissez des motifs d'inclusion, avec `--include` ou dans le fichier de configuration, il ne retient que les fichiers qui correspondent à l'un d'eux. Il écarte ensuite tout ce qui correspond :

- à la liste intégrée, par exemple `node_modules` et les fichiers de verrouillage des dépendances
- à `.gitignore`, `.ignore` et `.repomixignore`
- à vos propres motifs d'exclusion

Les règles d'exclusion s'appliquent aussi aux fichiers qui correspondent à un motif d'inclusion. Un fichier n'a pas besoin d'être commité dans Git pour être empaqueté. Repomix écarte aussi son propre fichier de sortie. Avec `--include-diffs`, les diffs peuvent quand même montrer des modifications de fichiers exclus.

Voir [Motifs d'inclusion](/fr/guide/configuration#motifs-d-inclusion) et [Motifs d'ignorance](/fr/guide/configuration#motifs-d-ignorance).

### 3. Lire les fichiers {#read-files}

Repomix omet le contenu :

- des fichiers binaires, comme les images et les archives
- des fichiers de plus de 50 Mo, une limite modifiable avec `input.maxFileSize`
- des fichiers qu'il ne peut pas décoder comme du texte

Dans un dossier local, les chemins de ces fichiers restent dans la structure des répertoires.

Si votre fichier de configuration définit des [processeurs de fichiers](/fr/guide/configuration#processeurs-de-fichiers), vos propres commandes convertissent les fichiers concernés à ce moment-là, avant la recherche de secrets. Avec `--include-diffs` ou `--include-logs`, Repomix lit aussi les modifications ou l'historique des commits dans Git.

Voir [Gestion des fichiers binaires](/fr/guide/configuration#gestion-des-fichiers-binaires).

### 4. Rechercher des secrets {#check-secrets}

Repomix utilise [Secretlint](https://github.com/secretlint/secretlint) pour rechercher des secrets tels que des clés d'API, des jetons d'accès et des clés privées. S'il en trouve un, il omet le contenu du fichier et indique son nom dans le terminal. Pour les diffs et les logs Git, il affiche seulement un avertissement et les conserve dans la sortie.

Cette vérification est activée par défaut. Relisez tout de même la sortie avant de la partager.

Voir [Sécurité](/fr/guide/security).

### 5. Traiter le contenu {#process-contents}

Par défaut, Repomix conserve le texte de chaque fichier et ne retire que les caractères blancs au début et à la fin. Les options ci-dessous vont plus loin et s'appliquent dans cet ordre :

1. `--remove-comments` [supprime les commentaires](/fr/guide/comment-removal) dans les langages pris en charge.
2. `--compress` analyse le code avec Tree-sitter, conserve la structure et omet le corps de la plupart des fonctions. Cette option peut réduire les tokens de votre code jusqu'à 70 %. Les fichiers dans un langage non pris en charge ne sont pas compressés. Voir [Compression de code](/fr/guide/code-compress).
3. `--truncate-base64` raccourcit les longues chaînes encodées en Base64.
4. `--remove-empty-lines` supprime les lignes vides.
5. `--output-show-line-numbers` ajoute des numéros de ligne, sauf aux fichiers que vous avez choisi de compresser.

Pour ne compresser que certains dossiers, ou pour lister un dossier sans son contenu, utilisez les [niveaux d'inclusion par fichier](/fr/guide/configuration#niveaux-d-inclusion-par-fichier).

### 6. Écrire la sortie {#write-output}

La sortie comprend un court résumé, la structure des répertoires, puis le contenu de chaque fichier sous son chemin. Les diffs et les logs Git viennent après les fichiers si vous les avez demandés. Lorsque l'historique Git est disponible, les fichiers modifiés le plus souvent sont placés à la fin.

Le format par défaut est XML, dans `repomix-output.xml`. Vous pouvez choisir un autre [format de sortie](/fr/guide/output), afficher le résultat dans le terminal avec `--stdout`, ou aussi le copier dans le presse-papiers avec `--copy`.

Avec `--split-output 1mb`, Repomix écrit des fichiers numérotés qui ne dépassent pas cette taille. Il garde les dossiers entiers lorsque c'est possible et ne coupe jamais un fichier en deux. Si un seul fichier est trop volumineux pour une partie, Repomix s'arrête avec une erreur. Chaque partie a son propre résumé et ne liste que les fichiers qu'elle contient. Voir [Diviser la sortie en plusieurs fichiers](/fr/guide/usage#diviser-la-sortie-en-plusieurs-fichiers).

### 7. Compter les tokens {#count-tokens}

Repomix compte les tokens sur votre ordinateur, par défaut avec l'encodage `o200k_base` d'OpenAI. Pour d'autres modèles, comme Claude ou Gemini, le nombre est une estimation. Le total porte sur toute la sortie, résumé et structure des répertoires compris.

`--token-budget` est vérifié une fois la sortie écrite. Si le total dépasse la limite, la commande se termine par une erreur, mais le fichier de sortie est conservé.

Voir [Optimisation du nombre de jetons](/fr/guide/usage#optimisation-du-nombre-de-jetons) et [que faire quand le fichier est trop volumineux](/fr/guide/faq#le-fichier-genere-est-trop-volumineux-que-faire).

## Ce qui change avec un dépôt distant

Avec `--remote`, Repomix télécharge d'abord le dépôt dans un dossier temporaire de votre ordinateur, puis y exécute les mêmes étapes. Voici les différences :

- **Réseau** : Repomix télécharge une archive depuis GitHub quand c'est possible, sinon il clone le dépôt avec Git. Les étapes suivantes s'exécutent sur votre ordinateur.
- **Paramètres** : le `repomix.config.*` du dépôt n'est pas chargé, sauf si vous [choisissez de lui faire confiance](/fr/guide/security#remote-repository-config-trust). Les options de la ligne de commande s'appliquent toujours, et votre configuration globale n'est utilisée que si celle du dépôt n'est pas chargée.
- **Processeurs de fichiers** : les [processeurs de fichiers](/fr/guide/configuration#processeurs-de-fichiers) ne s'exécutent que si vous faites confiance à la configuration du dépôt, même s'ils sont définis dans votre configuration globale.
- **Informations Git** : les diffs, les logs et le tri par fréquence de modification ne sont pas disponibles.
- **Fichiers binaires** : avec une archive GitHub, les fichiers dont l'extension est binaire, comme `.png`, sont aussi absents de la structure des répertoires.
- **Sortie** : le résultat est enregistré dans votre répertoire courant et le dossier temporaire est supprimé.

Voir [Convertir un dépôt GitHub en un seul fichier texte](/fr/guide/remote-repository-processing).

[repomix.com](https://repomix.com/fr/) fonctionne autrement : l'empaquetage s'y fait sur un serveur. La [Politique de confidentialité](/fr/guide/privacy) explique comment vos fichiers y sont traités.

## Ressources associées

- [Utilisation de base](/fr/guide/usage) - Commandes pour les tâches courantes
- [FAQ et dépannage](/fr/guide/faq) - Pourquoi des fichiers manquent et comment réduire la sortie
- [Utiliser Repomix comme bibliothèque](/fr/guide/development/using-repomix-as-a-library) - Exécuter Repomix depuis votre propre code
