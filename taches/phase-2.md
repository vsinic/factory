# Phase 2 : la camionnette en 3D
Lire avant : `docs/06`, `reference/maquette/scene.js`, `reference/maquette/rendu.js`.

## T10 — La scène et la caméra
**Fichiers** : `src/trois/Vue3D.tsx`, `src/trois/monde.ts`, `src/App.tsx`, `src/styles.css`
1. `monde.ts` : `creerMonde(canvasParent)` retourne `{ scene, camera, rendu, redimensionner, detruire }`.
2. Caméra et repère de `docs/06`. Boucle `requestAnimationFrame`. `detruire` arrête la boucle et libère le rendu.
3. `Vue3D` : un `div` plein écran derrière l'interface ; crée le monde au montage, le détruit au démontage.
4. Pour l'instant : un sol plat couleur `#f1d9a6` et deux lumières (soleil + ciel simple).
**Vérification** : `npm run build`.
**Tu vérifies** : un losange de sable derrière les menus, aussi en largeur téléphone.

## T11 — Les formes de base
**Fichiers** : `src/trois/formes.ts`, `src/trois/matieres.ts`
1. Porter `box`, `cyl`, `ball`, `group` de `scene.js`.
2. `matieres.ts` : porter `tex`, `textures`, `mat`, `uvBox` de `rendu.js` (mêmes couleurs, mêmes nombres).
**Vérification** : `npm run build`.

## T12 — Le décor de plage
**Fichiers** : `src/trois/decor/plage.ts`, `src/trois/decor/elements.ts`
1. Porter le bloc `if (which==='camion')` de `scene.js` : socle, mer, écume, route, camionnette, maisons,
   pins, parasols, panneau. **Sans les personnages.**
2. Une fonction par objet (`pin`, `parasol`, `maison`, `camionnette`).
**Vérification** : `npm run build`.
**Tu vérifies** : comparer avec `reference/maquette/camionnette.jpg` : mêmes objets, mêmes places.

## T13 — La file de clients
**Fichiers** : `src/trois/clients.ts`, `src/trois/Vue3D.tsx`
1. Porter `person`. Créer **une fois** 9 personnages de couleurs différentes, puis seulement les montrer ou
   les cacher selon `etat.journee?.file.length`.
2. Positions : premier en (-0.9, 1.35), puis +(0.95, 0.4) par client (repère de la maquette).
**Vérification** : `npm run build`.
**Tu vérifies** : la file 3D a la même longueur que le nombre affiché.
**Ne pas** : créer ou détruire des objets 3D à chaque image.

## T14 — Éclairage par le ciel et matières
**Fichiers** : `src/trois/ciel.ts`, `src/trois/monde.ts`
1. Porter `setup` de `rendu.js` (ciel, panneaux, `scene.environment`, fond, soleil).
2. Canicule : soleil intensité 4 ; orage : 1,2 et fond gris `#8fa1ad` ; sinon les valeurs du code.
**Vérification** : `npm run build`.

## T15 — Les effets
**Fichiers** : `src/trois/effets.ts`, `src/trois/monde.ts`, `src/ui/Qualite.tsx`
1. Porter `render`, les shaders `gather` et `apply` et `lutTexture` de `rendu.js`, avec les réglages
   « haute » de `docs/06` (24 rebonds, 12 pas). Cibles créées une fois, redimensionnées dans `redimensionner`.
2. Qualité « basse » : rendu direct avec `NeutralToneMapping` puis étalonnage seulement. Bouton + `localStorage`.
**Vérification** : `npm run build`.
**Tu vérifies** : en qualité haute l'image n'est **pas noire** (voir le piège de `docs/06`) et ressemble à la
maquette ; la bascule marche ; sur ton téléphone la qualité basse reste fluide.
