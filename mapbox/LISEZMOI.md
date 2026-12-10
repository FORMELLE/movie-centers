# LUT Mapbox « Superstes » (carte en noir et blanc)

`superstes-lut.png` est un thème de couleurs pour le style **Mapbox Standard** : il transforme le fond de carte en noir et blanc contrasté (océans presque noirs, terres gris sombre, frontières claires). Les points des archives restent **jaunes** (`#f2cb07`) : ils sont dessinés par le site, pas par le fond de carte.

## Importer la LUT dans Mapbox Studio

1. Ouvrez [Mapbox Studio](https://studio.mapbox.com/) → **Styles** → votre style (`cm7yrjpgi00tn01scf1d40e4n`) → **Customize**.
2. Dans le panneau de gauche, section **Imports**, cliquez sur **Standard basemap**.
3. Sous **basemap**, à côté de **Color theme**, ouvrez la liste « Default » et choisissez **Custom**.
4. Cliquez sur **Select** et envoyez le fichier `mapbox/superstes-lut.png`.
5. Cliquez sur **Publish** (en haut à droite), puis confirmez.

Le site utilise ce style : après la publication, rechargez `superstes.fr/carte` (Ctrl+Maj+R).

## Régler le rendu

Les réglages sont en haut de `make-lut.cjs` (`BLACK_POINT`, `WHITE_POINT`, `GAMMA`, `WARM`). Après modification :

```
node mapbox/make-lut.cjs
```

puis réimportez le PNG dans Studio (étape 4).

## Format (pour info)

PNG 1024×32 : un cube de 32×32×32, 32 tranches de 32×32 côte à côte (rouge = x dans la tranche, vert = y, bleu = numéro de tranche). C'est le même format que `neutral.png` de la documentation Mapbox.
