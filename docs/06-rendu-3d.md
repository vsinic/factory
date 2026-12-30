# Rendu 3D

La maquette validée est dans `reference/maquette/` (`local.jpg`, `camionnette.jpg`, `scene.js`, `rendu.js`).
**Copier les formes, les couleurs et les matières de ce code**, en TypeScript. Ne rien inventer.
Pour la voir : copier `reference/maquette/` dans un dossier temporaire, y lancer `npm install three@0.188.0`, puis servir
le dossier (`python3 -m http.server 8000`), ouvrir `index.html#camion` ou `index.html#local`.

## Caméra
Orthographique, position (30, 25, 30), regarde (0, 0.9, 0). Demi-hauteur 7,6 (local) ou 8,6 (camionnette).
Sur un écran plus haut que large, agrandir la demi-hauteur pour que la largeur visible reste ≥ 14.

## Repère
La case (x, y) de la grille est au point 3D `(x - 5.5, 0, y - 4.5)`. Une machine de l×h cases dont le coin
est (x, y) est centrée en `(x - 5.5 + (l-1)/2, 0, y - 4.5 + (h-1)/2)`.

## Objets
| Jeu | Forme à reprendre de `scene.js` |
|---|---|
| Pasteurisateur | grande cuve inox à bandeau rouge |
| Cuve | cuve inox à bandeau jaune (élargie à 2×2) |
| Turbine | bloc saumon avec hublot et entonnoir |
| Froid | armoire bleue avec flocon |
| Vitrine | comptoir vert menthe et vitre |
| Lot mix / mûr | bidon inox avec couvercle `#fff1b8` / `#f5b83d` (nouveau) |
| Lot glace molle / bac | bac blanc + boule aplatie de la couleur du parfum |
| Parfums | vanille `#fff1b8`, fraise `#ffb3c1`, chocolat `#a9764f` |
| Clients | fonction `person()` ; autant que la file (9 maximum) |

Un lot sur un tapis est posé au centre de la case et **interpolé** vers la case suivante pour éviter les sauts.
Machine en alerte : petite secousse. En panne : teinte grise et fumée (3 sphères qui montent).

## Les six effets (numéros de la liste choisie)
| N° | Effet | Où dans `rendu.js` |
|---|---|---|
| 2 | Ombres de contact | shader `gather`, partie « ombre de contact » |
| 4 | Lumière rebondie (approximation en espace écran) | shader `gather`, partie « rebonds » |
| 5 | Éclairage par le ciel (IBL) | fonction `setup` |
| 6 | Matières PBR et textures dessinées en code | fonctions `mat`, `textures`, `uvBox` |
| 8 | Étalonnage « après-midi d'août » | `lutTexture` + `LUTPass` |
| 9 | Halo | `UnrealBloomPass` |

## Deux qualités
La maquette calcule **une image fixe** ; en jeu c'est 60 images par seconde.
- **Haute** : tous les effets, `gather` avec 24 rebonds et 12 pas (au lieu de 80 et 40).
- **Basse** (défaut sur écran tactile) : ni rebonds, ni ombres de contact, ni halo ; ciel, matières,
  étalonnage et ombres du soleil (2048) restent.
Un bouton « Qualité » change ; mémoriser dans `localStorage` (`glacier.qualite`).
Les cibles de rendu et le composeur sont créés **une seule fois** et redimensionnés, jamais à chaque image.
Ratio de pixels : `Math.min(devicePixelRatio, 2)`.

## Piège connu
`new ShaderPass({uniforms: {tGI: {value: cible.texture}}})` **copie** les uniformes et perd les textures :
image noire. Passer un objet `new THREE.ShaderMaterial(...)` à `ShaderPass`, comme dans `rendu.js`.
