# Règles du labo (chapitre 2)

Code de référence : `reference/code/local.ts`. Le code a raison en cas de doute.

## La grille
12 colonnes (x de 0 à 11, vers la droite) × 10 lignes (y de 0 à 9, vers le bas). N = y−1, S = y+1,
E = x+1, O = x−1.

## Les machines
| Machine | Taille (l×h) | Reçoit | Produit | Durée | Prix |
|---|---|---|---|---|---|
| Pasteurisateur | 2×2 | rien (paie sa recette) | mix | 30 min | 1 500 € |
| Cuve de maturation | 2×2 | mix | mix mûr | 60 min | 1 000 € |
| Turbine | 2×1 | mix mûr | glace molle | 20 min | 2 000 € |
| Cellule de froid | 2×1 | glace molle | bac | 30 min | 1 500 € |
| Vitrine | 3×1 | bac | +20 boules au stock | 0 | 800 € |

Recette d'un lot de 20 boules : vanille 6,40 €, fraise 7,40 €, chocolat 5,40 €. Le parfum se choisit sur le
pasteurisateur ; fraise et chocolat demandent les compétences du carnet.

## Les tapis
- Une case, une direction, **un lot au maximum**. 10 € la case. Démolir rembourse la moitié.
- Un lot avance d'une case toutes les 2 minutes.
- Aucun « port » : une machine reçoit d'un tapis voisin **qui pointe vers elle** ; elle dépose son produit
  sur le premier tapis voisin libre **qui ne pointe pas vers elle** (ordre : haut, droite, bas, gauche).
- Il n'y a ni croisement ni séparateur. Deux tapis peuvent se rejoindre (deux cuves vers une turbine).

## La fonte : le cœur du casse-tête
Seule la **glace molle** fond. Sur tapis ou en attente, elle a 20 min (canicule), 30 min (soleil) ou
35 min (nuageux, orage) pour entrer dans une cellule de froid. Sinon le lot est perdu. La turbine doit
donc être près du froid.

## Le goulot
La ligne offerte avec le local produit 160 boules le premier jour puis 200 par jour : la cuve (60 min) la
bride. La demande dépasse ce chiffre : le joueur doit ajouter une 2e cuve, ce qui demande de revoir
l'agencement.

Mesuré : avec une 2e cuve en (3,2), des tapis E en (0,2) (1,2) (2,2) et N en (5,2) (5,1), la production
passe à 280 boules le premier jour puis 380. Le pasteurisateur sert le premier tapis libre : deux tapis
autour de lui font un partage automatique.

## La ligne offerte
Pasteurisateur (0,0), tapis (2,0) E, cuve (3,0), tapis (5,0) E, turbine (6,0), tapis (8,0) E, froid (9,0),
tapis (11,0) S, vitrine (9,1).

## Les pannes
Chaque soir, turbine et froid ont 5 % de chance de « faire un bruit ». Le joueur peut payer un entretien
(30 €) pendant le matin ou la journée suivante. Sinon, le surlendemain matin commence par 180 minutes de
panne. Précisément : `tirerPannes` est appelé une fois par soir ; une machine en alerte à cet appel tombe en panne.
