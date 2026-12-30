# Le carnet de Mamie Jeanne

Jeu de navigateur : tu arrives à Vieux-Boucau-les-Bains avec la vieille camionnette de glaces de ta
grand-mère et son carnet de recettes à moitié illisible. Tu vends, tu ouvres un labo, tu l'automatises.

**La V1 est jouable** : camionnette, atelier, équipe, événements, local avec labo, talents, sauvegarde partagée.
Le plan suivi est dans `docs/` et `taches/` (T01 à T37 faites ; T38, la mise en ligne, reste à faire).

## Jouer en local

```bash
npm install && npm run dev      # http://localhost:5173, sauvegarde dans le navigateur seulement
```
Avec le serveur et la base : `cp .env.example .env`, changer le mot de passe, puis
`docker compose -f compose.dev.yml up --build` et http://127.0.0.1:8080.

## Continuer avec une IA

Donner **une seule tâche à la fois**, avec ce message (remplacer le numéro) :

> Lis AGENTS.md en entier. Puis fais la tâche T38 de taches/phase-7.md, et seulement celle-là.
> Lis les documents qu'elle cite avant de coder. À la fin, lance la vérification de la tâche et
> copie-moi sa sortie. Ne commence pas la tâche suivante.

Après chaque tâche : vérifier soi-même ce que dit la ligne « Tu vérifies », puis commiter.

## Contenu

| Fichier | Contenu |
|---|---|
| `AGENTS.md` | Règles que l'IA doit toujours respecter |
| `docs/00-vision.md` | Histoire, boucle de jeu, ce qui est dans la V1 |
| `docs/01-architecture.md` | Outils, dossiers, qui a le droit d'importer quoi |
| `docs/02-regles-vente.md` | Journée, clients, stock, météo, argent (chapitre 1 et 2) |
| `docs/03-regles-labo.md` | Grille, machines, tapis, fonte, pannes (chapitre 2) |
| `docs/04-progression.md` | Étoiles, arbre de compétences, passage au local, sauvegarde |
| `docs/05-interface.md` | Chaque écran, chaque bouton, chaque texte |
| `docs/06-rendu-3d.md` | Vue isométrique, objets à dessiner, les six effets |
| `docs/07-mise-en-ligne.md` | Docker et mise en ligne |
| `docs/09-serveur.md` | API et base de données |
| `docs/08-versions-suivantes.md` | Salariés, sous-produits, ferme (à ne pas coder en V1) |
| `taches/phase-0.md` à `phase-7.md` | Le travail, découpé en petites étapes |
| `reference/code/` | **Les règles du jeu déjà écrites et testées** : à copier, pas à réécrire |
| `reference/backend/`, `reference/front/` | **Serveur et synchronisation déjà écrits et testés** : à copier |
| `reference/squelette/` | Configuration du projet, vérifiée (installe, teste et compile) |
| `reference/maquette/` | La maquette 3D validée : images et code |
