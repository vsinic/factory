# Progression et sauvegarde

## Étoiles (fin d'été)
1 étoile par tranche de 1 000 € gagnés pendant l'été (5 au maximum), +1 si réputation ≥ 60, +1 si ≥ 80.

## Arbre de compétences (achat en hiver seulement)
| Branche | 1 | 2 | 3 |
|---|---|---|---|
| Labo | Turbine 15 min (2★) | Cuve 45 min (3★) | Tapis 1 case/min (4★) |
| Vente | Service 2 min (2★) | File de 9 (3★) | Patience 25 min (4★) |
| Carnet | Fraise maison (2★) | Chocolat maison (3★) | Recette secrète : +0,50 € accepté (5★) |
Chaque niveau exige le précédent.

## Passage au local
En hiver, avec 3 000 € : bouton « Acheter le local ». La ligne offerte est installée. On ne revient pas à la
camionnette.

## Sauvegarde
- Clé `localStorage` : `glacier.sauvegarde.v1`. Contenu : `JSON.stringify(partie)` (`{ etat, local }`).
- Écrire : après chaque action du joueur, à chaque changement de phase, et toutes les 30 minutes de jeu.
- Lire au démarrage. Si le JSON est illisible ou `etat.version !== 1` : ignorer et commencer une partie.
- `localStorage` peut lever une erreur (navigation privée) : entourer de `try/catch`, le jeu continue.
- Bouton « Nouvelle partie » avec confirmation.
- Graine d'une nouvelle partie : `Math.floor(Math.random() * 2 ** 31)` **dans `etat/`**, jamais dans `sim/`.
