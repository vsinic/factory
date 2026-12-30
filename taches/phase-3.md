# Phase 3 : sauvegarde, lieux et hiver
Lire avant : `docs/04`, `docs/05`.

## T16 — Sauvegarde
**Fichiers** : `src/etat/sauvegarde.ts`, `src/etat/sauvegarde.test.ts`, `src/etat/magasin.ts`
1. `ecrire(partie, stockage = localStorage)`, `lire(stockage = localStorage): Partie | null` (règles de `docs/04`).
2. Le magasin charge au démarrage, sinon `creerPartie(graine aléatoire)`. Écrire aux moments de `docs/04`.
3. Tests avec un faux stockage (objet avec `getItem`/`setItem`) : aller-retour identique ; JSON cassé → `null` ;
   `version: 2` → `null` ; `setItem` qui lève une erreur → pas d'exception.
**Vérification** : `npm test && npm run build`.
**Tu vérifies** : recharger la page en pleine journée reprend au même endroit.

## T17 — Nouvelle partie
**Fichiers** : `src/ui/NouvellePartie.tsx`, `src/App.tsx`
1. Petit bouton en bas à gauche ; confirmation dans la page (pas `confirm()`).
**Vérification** : `npm run build`.

## T18 — L'arbre de compétences
**Fichiers** : `src/ui/Arbre.tsx`, `src/ui/Hiver.tsx`
1. Lire `COMPETENCES` de `sim/donnees` ; 3 colonnes ; `acheterCompetence`.
**Vérification** : `npm run build`.
**Tu vérifies** : on ne peut pas acheter le niveau 2 sans le 1, ni sans assez d'étoiles.

## T19 — Messages
**Fichiers** : `src/ui/Messages.tsx`, `src/etat/magasin.ts`, `src/App.tsx`
1. Après chaque `agir`, comparer avant/après (stock d'un parfum tombé à 0, argent prêté, alerte machine,
   `lotsFondus` augmenté) et empiler un message de `docs/05`, affiché 3 s. La détection reste dans `etat/`.
**Vérification** : `npm run build`.
