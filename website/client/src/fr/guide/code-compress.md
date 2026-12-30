---
title: "Compression de code : réduire les tokens envoyés à l'IA"
description: "Réduisez jusqu'à 70% les tokens du code que vous envoyez à une IA. La compression de code de Repomix conserve la structure, comme les imports, les signatures et les types, et omet le corps de la plupart des fonctions."
---

# Compression de code

La compression de code réduit le nombre de tokens que vous envoyez à une IA : elle conserve la structure de votre code et omet la majeure partie de l'implémentation. Utilisez-la lorsqu'un modèle doit comprendre l'organisation d'une base de code sans en lire chaque ligne. Elle ne convient pas lorsque le modèle doit lire la logique, par exemple pour trouver un bug ou réécrire une fonction.

> [!NOTE]  
> Il s'agit d'une fonctionnalité expérimentale que nous améliorerons activement en fonction des retours utilisateurs et de l'usage réel

## Utilisation de base

Activez la compression de code en utilisant l'option `--compress`:

```bash
repomix --compress
```

Vous pouvez également l'utiliser avec des dépôts distants:

```bash
repomix --remote user/repo --compress
```

## Fonctionnement

Repomix analyse chaque fichier avec Tree-sitter, conserve les déclarations et omet la majeure partie du code situé dans les fonctions.

La compression conserve:
- Les imports
- Les signatures de fonctions et de méthodes
- Les classes, interfaces et types, avec leurs champs
- Les constantes et les valeurs d'énumération
- La première ligne des valeurs plus longues, comme les tableaux et les objets
- Les commentaires, y compris la plupart de ceux situés dans les fonctions

La compression supprime:
- Le corps des fonctions et des méthodes
- Les boucles et les conditions
- La plupart des variables locales
- Les autres lignes des valeurs plus longues

`⋮----` sépare les parties extraites.

### Différences entre les langages

Les listes ci-dessus décrivent le résultat habituel. Par exemple, une fonction écrite sur une seule ligne peut être conservée en entier.

- **JavaScript et TypeScript**: les constantes de premier niveau ne sont conservées que si elles sont exportées. Les déclarations de fonctions et les fonctions fléchées nommées sont conservées dans tous les cas.
- **Python**: la plupart des affectations aux variables locales sont aussi conservées, mais seulement leur première ligne.
- **Go et Elixir**: les valeurs longues des variables de package et des attributs de module sont généralement conservées en entier.
- **Kotlin**: les constantes et les propriétés sont conservées sans leur valeur.
- **Lua**: les constantes locales simples, comme les nombres et les chaînes, sont omises.
- **CSS**: les sélecteurs sont conservés. Les déclarations placées sur leur propre ligne sont omises.

### Exemple

Code TypeScript original:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

Après compression:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## Économie de tokens

La compression peut réduire le nombre de tokens de votre code jusqu'à 70%, selon le langage et le style du code. C'est un ordre de grandeur et non une limite fixe, et la plupart des dépôts traités en entier économisent moins.

Nous avons traité dix dépôts open source en entier, avec et sans `--compress`, et neuf d'entre eux ont économisé 35 à 65%. Pour le dixième, LocalSend, l'économie était de 23%, car son code Dart se compose en majorité de fichiers de traduction générés.

Les fichiers de test diminuent souvent plus que le reste du code. Les fichiers écrits dans des langages non pris en charge ne diminuent pas. Pour connaître le résultat sur votre projet, comparez le nombre total de tokens avec et sans `--compress`.

## Langages pris en charge

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix identifie le langage à partir de l’extension du fichier.

Dans les fichiers Vue, Repomix traite séparément les blocs `script`, `style` et `template`. Les fichiers écrits dans d’autres langages sont inclus en intégralité.

## Configuration

Vous pouvez activer la compression dans votre fichier de configuration:

```json
{
  "output": {
    "compress": true
  }
}
```

L'[action Repomix pour GitHub Actions](/fr/guide/github-actions) compresse par défaut. Pour désactiver la compression, définissez `compress: false` et vérifiez que `output.compress` et `output.patterns` ne la réactivent pas dans votre fichier de configuration.

## Cas d'utilisation

La compression de code est particulièrement utile pour:
- Analyser la structure et l'architecture du code
- Réduire le nombre de tokens pour le traitement par les LLM
- Créer une documentation de haut niveau
- Comprendre les motifs de code et les signatures
- Partager les conceptions d'API et d'interfaces

## Options associées

Vous pouvez combiner la compression avec d'autres options:
- `--remove-comments`: Supprimer les commentaires du code (voir [Suppression des commentaires](/fr/guide/comment-removal))
- `--remove-empty-lines`: Supprimer les lignes vides
- `--output-show-line-numbers`: Ajouter les numéros de ligne à la sortie

## Ressources associées

- [Suppression des commentaires](/fr/guide/comment-removal) - Supprimer les commentaires pour réduire davantage les tokens
- [Configuration](/fr/guide/configuration) - Définir `output.compress` dans le fichier de configuration
- [Options de ligne de commande](/fr/guide/command-line-options) - Référence complète de la CLI
