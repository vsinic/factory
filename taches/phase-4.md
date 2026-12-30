# Phase 4 : le petit local (le labo)
Lire avant : `docs/03`, `docs/05` « Construire », `docs/06`.

## T20 — Acheter le local
**Fichiers** : `src/ui/Hiver.tsx`, `src/ui/Matin.tsx`
1. Bouton « Acheter le local » (`acheterLocal`), désactivé sous 3 000 €.
2. Au chapitre 2, `Matin` n'affiche ni le choix du lieu ni la panne de camionnette.
**Vérification** : `npm run build`.
**Astuce de test** : dans la console, modifier l'argent dans `localStorage` puis recharger.

## T21 — La pièce
**Fichiers** : `src/trois/decor/local.ts`, `src/trois/Vue3D.tsx`
1. Porter le sol en damier, les deux murs et les fenêtres du bloc `else` de `scene.js`.
2. `Vue3D` montre la plage au chapitre 1, la pièce au chapitre 2.
**Vérification** : `npm run build`.

## T22 — Les machines
**Fichiers** : `src/trois/machines.ts`, `src/trois/repere.ts`, `src/trois/repere.test.ts`
1. `repere.ts` : `centre(x, y, l, h)` (formule de `docs/06`). Test : `centre(0,0,1,1)` = `[-5.5, -4.5]` ;
   `centre(0,0,2,2)` = `[-5, -4]`.
2. Un modèle 3D par type de machine, tenant **dans** ses cases. Ajouter/retirer seulement quand la liste change.
**Vérification** : `npm test && npm run build`.
**Tu vérifies** : la ligne offerte apparaît dans l'ordre et sans chevauchement.

## T23 — Tapis et lots
**Fichiers** : `src/trois/tapis.ts`
1. Tapis gris avec une flèche indiquant la direction. Lots : voir `docs/06`, avec interpolation.
2. Réutiliser les objets (réserve), ne pas en créer à chaque image.
**Vérification** : `npm run build`.
**Tu vérifies** : on voit les lots aller du pasteurisateur à la vitrine et le stock monter de 20.

## T24 — Toucher une case
**Fichiers** : `src/trois/pointage.ts`, `src/trois/pointage.test.ts`
1. `caseSous(point3D): [x, y] | null` = `[Math.round(px + 5.5), Math.round(pz + 4.5)]`, `null` hors grille.
2. Rayon de la souris/du doigt (`Raycaster`) contre le plan y = 0. Surlignage vert/rouge.
**Vérification** : `npm test && npm run build`.

## T25 — Aménager
**Fichiers** : `src/ui/Amenager.tsx`, `src/ui/FicheMachine.tsx`, `src/etat/magasin.ts`, `src/App.tsx`
1. Outils de `docs/05` « Construire », avec `poserMachine`, `poserTapis`, `demolir`, `entretenir`.
2. Glisser pour poser des tapis : la direction de chaque tapis va vers la case suivante du glissé.
3. Fiche machine : parfum du pasteurisateur (options désactivées si `peutProduire` est faux).
**Vérification** : `npm run build`.
**Tu vérifies** : reproduire la 2e cuve de `docs/03` : la production augmente nettement. Essayer au doigt.
