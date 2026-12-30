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
En hiver, avec 3 000 € : bouton « Acheter le local ». La ligne offerte est installée. La camionnette reste :
elle part en tournée pendant que la boutique vend (voir `docs/10-version-1-1.md`).

## Sauvegarde dans le navigateur (toujours active, même avec le serveur)
- Clé `localStorage` : `glacier.sauvegarde.v1`. Contenu : `JSON.stringify(partie)` (`{ etat, local }`).
- Écrire : après chaque action du joueur, à chaque changement de phase, et toutes les 30 minutes de jeu.
- Lire au démarrage. Si le JSON est illisible ou `etat.version !== 1` : ignorer et commencer une partie.
- `localStorage` peut lever une erreur (navigation privée) : entourer de `try/catch`, le jeu continue.
- Bouton « Nouvelle partie » avec confirmation.
- Graine d'une nouvelle partie : `Math.floor(Math.random() * 2 ** 31)` **dans `etat/`**, jamais dans `sim/`.

## Sauvegarde sur le serveur
Code de référence : `reference/front/serveur.ts`. API : `09-serveur.md`.

- Deuxième clé `localStorage` : `glacier.sync.v1` = `{ revision, modifie }` (au départ `{ 0, false }`).
- Tout changement de la partie (action du joueur **ou** minute de jeu) met `modifie: true`.
- `partieLocale` = il y avait une partie dans `localStorage` au démarrage. La partie créée automatiquement au
  premier lancement n'est écrite qu'à son premier changement : elle ne compte donc pas.
- **Au démarrage** : `lireServeur()`, puis `decider(suivi, revision ou null, partieLocale)` :
  | Décision | Faire |
  |---|---|
  | `prendre-serveur` | remplacer la partie locale, `revision` = serveur, `modifie` = false |
  | `envoyer` | `envoyer(partie, revision du serveur ou 0)` |
  | `rien` | rien |
  | `conflit` | demander au joueur (voir ci-dessous) |
- **En jeu** : si `modifie`, envoyer au plus toutes les 5 secondes, et quand l'onglet devient caché.
  Un seul envoi à la fois.
- Envoi réussi : `revision` = réponse ; `modifie` = false **seulement si** aucune action n'a eu lieu pendant
  l'envoi (comparer `version` du magasin avant et après).
- Envoi « conflit » ou décision `conflit` : mettre en pause et afficher « Une autre partie est sur le serveur. »
  avec deux boutons : « Prendre celle du serveur » et « Garder celle-ci » (envoie avec la révision du serveur).
- « hors-ligne » : ne rien dire d'autre qu'un petit nuage barré ; réessayer au prochain envoi.
