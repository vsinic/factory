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

## Labo en briques (remplace la grille, les tapis et la fonte de docs/05)

Le labo est une chaîne d'étages, de haut en bas : lait et sucre, pasteurisateur, cuve, arôme et turbine, froid,
vitrine. Chaque étage nourrit le suivant tout seul. On fait glisser des briques depuis la boîte jusqu'à leur étage (quatre au plus par famille),
on les range en les ramenant dans la boîte (remises gratuitement ensuite) ou on les vend à moitié prix.

| Brique | Recette | Temps (min de jeu) | Par minute |
|---|---|---|---|
| Lait | → 1 lait (0,08 €) | 1 | 1 |
| Sucre | → 1 sucre (0,06 €) | 2 | 0,5 |
| Arôme | → 1 arôme (prix selon le parfum) | 2 | 0,5 |
| Pasteurisateur | 2 lait + 1 sucre → 2 mix | 2 | 1 |
| Cuve | 1 mix → 1 mix mûr | 3 | 0,33 |
| Turbine | 2 mix mûr + 1 arôme → 2 glaces molles | 4 | 0,5 |
| Froid | 1 glace molle → 1 glace dure | 2 | 0,5 |
| Vitrine | 1 glace dure → 1 boule en stock | 0 | |

- Entre deux étages attendent au plus deux cycles d'ingrédients par brique qui s'en sert.
- La compétence « Tapis motorisés » (labo3) devient : arômes 25 % moins chers.
- Un local à tapis est converti : machines gardées, tapis achetés remboursés.

### Améliorations ajoutées

- Talents : Turbine généreuse (3 glaces par cycle), Bouche à oreille (+15 % de clients), Boules du chef (+0,30 €).
- Atelier, au local : Fournisseur du village, Mélangeur rapide, Grand froid, Contrat d'entretien. Partout : Bocal à pourboires.

Labo en briques à faire glisser : validé par Valentin le 31/12, mis en ligne.

### Événements, carte et grossiste (31/12)

- Calendrier : Fête de la musique (jour 3), 14 juillet (jour 6), 15 août (jour 9), annoncés la veille.
- Surprises : tendances TikTok par parfum (la plupart des clients le réclament), défi des trois boules,
  influenceur au lac, course landaise au marché.
- On peut retirer un parfum de la carte : plus d'achat ni de demande, un peu moins de monde pour les parfums en option.
- Prix du bac par parfum : vanille 15 €, chocolat 18 €, citron 19 €, fraise 21 €, caramel 23 €, pistache 29 €.
- Nouveaux décors de la camionnette : plage (dunes, poste de secours), lac marin (île, passerelle), mail André Rigale.

### Régulateur

Brique en option (400 €, une seule). Un maximum de boules par parfum, de 0 à 400 par pas de 20 : l'arrivage d'arômes
du parfum s'arrête quand le stock et ce qui est en route l'atteignent.

### S'agrandir (1/1)

- Points de vente à acheter au local : 3 camionnettes (6 000, 9 000, 12 000 €) et 3 boutiques (mail 12 000 €,
  Hossegor 22 000 €, Biarritz 40 000 €). Ils vendent le même stock ; leur file ne change pas la réputation.
- « Agrandir le labo » (5 000 puis 15 000 €) : 4 briques de plus par famille et 800 boules de stock en plus.
  La vue 3D dessine quatre briques par famille au plus.
