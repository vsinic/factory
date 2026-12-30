# Phase 5 : finitions de la V1
## T26 — Pannes visibles
**Fichiers** : `src/trois/machines.ts`, `src/ui/FicheMachine.tsx`
1. Secousse en alerte, gris et fumée en panne ; minutes restantes dans la fiche.
**Vérification** : `npm run build`.

## T27 — Téléphone
**Fichiers** : `src/styles.css`, `src/trois/monde.ts`
1. Règles « sous 700 px » de `docs/05` ; cadrage portrait de `docs/06` ; `touch-action: none` sur la vue 3D.
**Vérification** : `npm run build`, puis capture à 390 × 844 : rien ne dépasse, tous les boutons sont visibles.

## T28 — Histoire
**Fichiers** : `src/ui/Carnet.tsx`, `src/ui/textes.ts`
1. Une page de carnet (bouton « Carnet ») : un paragraphe par étape atteinte (début, 1er hiver, local,
   chaque compétence « Carnet »). Textes courts, d'après `docs/00`. Ils seront relus par l'humain.
**Vérification** : `npm run build`.

## T29 — Relecture complète
**Fichiers** : aucun nouveau
1. Jouer 2 étés. Noter tout bug dans `BUGS.md` (étapes pour le reproduire). Ne rien corriger dans cette tâche.
2. Chaque bug devient ensuite une tâche à part, avec un test si la faute est dans `sim/`.
