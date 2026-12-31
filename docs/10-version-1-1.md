# Version 1.1 : un jeu intéressant dès le premier jour

Demandé par Valentin après son premier essai : file invisible, pas d'améliorations avant l'hiver, trop peu de
choix. **Ce document et le code de `src/sim/` passent avant les documents 02 à 05 et `reference/code/`** (version 1.0).
Tous les nombres sont dans `src/sim/donnees.ts`.

| Nouveauté | Règle | Code |
|---|---|---|
| Atelier | 12 améliorations payées en argent, à tout moment. Investir ne fait pas perdre d'étoiles | `gestion.ts` |
| Parfums | Citron, caramel, pistache : plus chers à la vente, 5 % de clients en plus chacun | `bonus.ts` |
| Suppléments | Chantilly, coulis, cornets : un client sur trois | `camion.ts` |
| Équipe | 6 salariés, une qualité et un défaut chacun. 1 place en camionnette, 3 au local. Payés à l'ouverture | `bonus.ts` |
| Événements | 55 % des jours, annoncés la veille | `quotidien.ts` |
| Objectif du jour | Prime en argent ; 2 réussis = 1 étoile | `quotidien.ts` |
| Talents | Achetables à tout moment, plus seulement l'hiver | `partie.ts` |
| Local | Achetable dès 3 000 €, le matin ou l'hiver | `partie.ts` |
| Coup de feu | Une fois par jour, service en 1 min pendant 60 min | `gestion.ts` |
| Goûter | Toucher un client : une boule offerte, il reprend patience (une fois par client) | `gestion.ts` |
| Tournée | Après l'achat du local, la camionnette continue de vendre à la plage, au lac ou au marché. Stock commun, emplacement + 30 € de conducteur par jour | `tournee.ts` |
| Onglet Labo | Chaîne en direct, débit, étape la plus lente, machines mal reliées. Aide au premier passage au local | `analyse.ts`, `ui/Labo.tsx` |
| Menu debug | Lien « Debug » en bas du menu : 7 étapes prêtes, argent et étoiles. La vraie partie est mise de côté sur l'appareil | `etapes.ts`, `etat/debug.ts` |

## Équilibrage mesuré
Un robot qui investit finit le 1er été avec 6 200 € à 9 500 € (30 parties), améliorations déjà payées, et peut
acheter le local vers le 10e jour. Recette du 1er jour : environ 650 € ; du dernier : environ 1 500 €.

## Image légère (téléphone)
Rendu direct sans effets, matières sans vernis ni relief, ombres refaites une image sur trois, finesse baissée
automatiquement si l'appareil est lent (`src/trois/finesse.ts`).

## Anciennes parties
`completer()` ajoute les champs manquants au chargement : une partie de la version 1.0 continue.

## Labo façon usine (remplace les machines et la fonte de docs/05)

Plus rien ne fond sur les tapis. Chaque machine a une recette et un temps de cycle (minutes de jeu) :

| Machine | Recette | Temps | Par minute |
|---|---|---|---|
| Arrivage de lait | → 1 lait (0,08 €) | 1 | 1 lait |
| Arrivage de sucre | → 1 sucre (0,06 €) | 2 | 0,5 sucre |
| Arrivage d'arômes | → 1 arôme (prix selon le parfum) | 2 | 0,5 arôme |
| Pasteurisateur | 2 lait + 1 sucre → 2 mix | 2 | 1 mix |
| Cuve | 1 mix → 1 mix mûr | 3 | 0,33 |
| Turbine | 2 mix mûr + 1 arôme → 2 glaces molles | 4 | 0,5 |
| Cellule de froid | 1 glace molle → 1 glace dure | 2 | 0,5 |
| Vitrine | 1 glace dure → 1 boule en stock | 0 | |

- Un tapis porte une unité par case et avance d'une case par minute (deux avec « Tapis motorisés »).
- Une machine garde au plus deux cycles d'ingrédients d'avance. Elle ne pose sa sortie que sur un tapis
  voisin qui part d'elle (pas tourné vers elle, et pas un tapis qui ne fait que la longer) ; s'il y en a plusieurs, ils se partagent la sortie.
- Deux tapis peuvent se rejoindre. Un produit qu'aucune machine n'accepte bouche le tapis.
- Un local de l'ancienne version est remplacé par la nouvelle ligne offerte, le surplus remboursé.

### Répartiteur et fusion (30 € chacun)

- Le répartiteur sert à tour de rôle les tapis qui partent de lui ; la fusion laisse passer chaque entrée à son tour.
- On les pose sur le sol ou sur un tapis existant.

### Aménager au doigt

- Toucher ne crée jamais rien : ça choisit (déplacer, tourner, ranger, vendre à moitié prix).
- Ajouter ou déplacer : toucher une place, puis « Poser ici ». Les tapis se tracent en glissant, dans un mode à part.
- « Ranger » met en réserve ; on repose gratuitement. « Annuler » revient en arrière, un tracé entier à la fois.
