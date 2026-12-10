# Comment ajouter du contenu au site

Chaque page du site est un petit fichier texte (`.md`) rangé dans un dossier :

| Dossier | Ce que ça crée |
|---|---|
| `content/evenements/` | un événement (à venir ou passé, selon sa date) |
| `content/articles/` | un article |
| `content/images-et-son/` | une image ou un son (rubrique « Images & sons ») |

**Pour créer une page :** copiez un fichier existant du même dossier, renommez-le (sans espaces ni accents, par exemple `2027-03-05-projection-chris-marker.md`), puis changez le texte.

## Le bloc du haut (entre les `---`)

### Événement
```
---
title: "Titre de l'événement"
date: "2027-03-05"        <- AAAA-MM-JJ, entre guillemets
time: "19h30"
place: "Nom du lieu, ville"
category: "Projection"    <- ou Rencontre, Concert...
---
Ici le texte de l'événement. On peut mettre **du gras**, des listes, des liens [comme ça](https://exemple.fr).
```

### Article
```
---
title: "Titre de l'article"
date: "2027-03-05"
author: "Nom (facultatif)"
---
Texte de l'article.
```

### Image ou son
```
---
title: "Titre"
date: "2027-03-05"
kind: "image"                    <- "image" ou "audio"
file: "/media/mon-fichier.jpg"   <- le fichier est dans le dossier public/media/
cover: "/media/pochette.jpg"     <- facultatif (surtout pour un son)
credit: "Photo : Prénom Nom"
---
Légende ou texte d'accompagnement.
```

## Les fichiers (images, sons)

- Déposez-les dans `public/media/` ; le chemin à écrire commence par `/media/`.
- Les 4 grandes images de la page d'accueil (noir et blanc, format portrait) sont dans `public/images/home/` : remplacez-les en gardant les mêmes noms (`.jpg`), ou changez les noms dans `src/lib/site.ts`.
- Pensez à réduire les images avant de les ajouter (idéalement moins de 500 Ko) et à utiliser du `.mp3` pour les sons.

## Les textes du site

Le nom, la phrase d'accroche et l'adresse e-mail se règlent dans `src/lib/site.ts`. L'effet bitmap des images d'accueil (taille des pixels, couleurs) se règle en haut de `src/components/HoverImage.tsx` (`CELL`, `INK`, `PAPER`).

Les articles « [Exemple] » sont là pour montrer la mise en page : supprimez-les (supprimez simplement le fichier) quand vous avez publié les vôtres.
