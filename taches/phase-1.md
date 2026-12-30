# Phase 1 : la camionnette jouable, sans 3D
Lire avant : `docs/01`, `docs/02`, `docs/05`.

## T04 — Le magasin
**Fichiers** : `src/etat/magasin.ts`, `src/etat/magasin.test.ts`
1. `create<Magasin>()` de zustand avec : `partie: Partie`, `version: number`, `vitesse: 0 | 1 | 3`,
   `agir: (f: (p: Partie) => void) => void`, `nouvelle: (graine: number) => void`, `regler: (v: 0|1|3) => void`.
2. `partie` initiale : `creerPartie(1)`. `agir` appelle `f(partie)` puis fait `version + 1`.
3. Tests : après `agir(p => acheterBac(p.etat, 'fraise'))`, `version` vaut 1 et le stock fraise 40 ;
   `nouvelle(7)` remet l'argent à 12000.
**Vérification** : `npm test`.
**Ne pas** : copier l'état de la partie dans d'autres champs du magasin.

## T05 — L'horloge
**Fichiers** : `src/etat/horloge.ts`, `src/etat/horloge.test.ts`, `src/App.tsx`
1. `export function intervalle(v: 0|1|3): number | null` → `null`, 300, 100.
2. Hook `useHorloge()` : `setInterval` qui appelle `agir(minute)` si `phase === 'journee'`, vitesse ≠ 0 et
   `!document.hidden`. Nettoyer l'intervalle quand la vitesse change.
3. L'appeler dans `App`. Quand la phase passe à `journee`, vitesse = 1.
4. Test de `intervalle` pour les 3 valeurs.
**Vérification** : `npm test && npm run build`.

## T06 — Affichages communs
**Fichiers** : `src/ui/format.ts`, `src/ui/format.test.ts`, `src/ui/Pastilles.tsx`, `src/ui/Entete.tsx`, `src/styles.css`, `src/App.tsx`
1. `euros(centimes)` (voir `docs/05`), `heure(minute)`.
2. Tests : `euros(12000)` contient `120,00` ; `heure(0) === '9 h 00'` ; `heure(160) === '11 h 40'`.
3. `Pastilles` (argent, météo + température, étoiles) et `Entete` (été, jour, heure, taille de la file).
4. Classes CSS `.page`, `.pastille`, `.bouton`, `.bouton-secondaire` avec les valeurs de `docs/05`.
**Vérification** : `npm test && npm run build`.
**Tu vérifies** : les pastilles affichent 120,00 € et « 27 °C ».

## T07 — Page « Matin »
**Fichiers** : `src/ui/Matin.tsx`, `src/App.tsx`
1. Tout ce que décrit « Page Matin » de `docs/05`, avec les fonctions `acheterBac`, `accepterCommande`,
   `reparerCamion`, `ouvrir` de `sim/camion`, appelées via `agir`.
2. Prix : `etat.prix` ± `REGLES.pasPrix`, borné par `prixMin` et `prixMax`.
3. `App` affiche `Matin` quand `phase === 'matin'`.
**Vérification** : `npm run build`.
**Tu vérifies** : acheter 3 bacs fait tomber l'argent à 66,00 € ; « Ouvrir » change d'écran.

## T08 — Pages « Journée » et « Soir »
**Fichiers** : `src/ui/Journee.tsx`, `src/ui/Soir.tsx`, `src/App.tsx`
1. Voir `docs/05`. « Jour suivant » appelle `lendemain`.
**Vérification** : `npm run build`.
**Tu vérifies** : une journée entière se joue, la file varie, le bilan s'affiche, le jour passe à 2.

## T09 — Hiver (version courte)
**Fichiers** : `src/ui/Hiver.tsx`, `src/App.tsx`
1. Étoiles, argent, bouton « Lancer l'été N+1 » (`commencerEte`). Pas encore d'arbre.
**Vérification** : `npm run build`.
**Tu vérifies** : on enchaîne 12 jours puis l'été 2.
