# Consignes pour l'IA

Tu construis le jeu décrit dans `docs/`. Répondre en français.

## À chaque tâche
1. Lire la tâche en entier et les documents qu'elle cite.
2. Ne toucher **que** les fichiers listés dans la tâche. Si un autre fichier doit changer, le dire et s'arrêter.
3. Écrire le code, puis lancer la « Vérification » de la tâche.
4. Si la vérification échoue : lire le message d'erreur en entier, corriger la cause, relancer.
   Après 3 échecs, s'arrêter et montrer l'erreur. Ne pas contourner.
5. Terminer par : fichiers modifiés, sortie de la vérification, ce qui n'a pas été fait.

## Interdits
- Ne **jamais** modifier un test pour le faire passer. Ne jamais supprimer un test ni ajouter `.skip`.
- Ne pas ajouter de dépendance. Les listes de `reference/squelette/package.json` et
  `reference/backend/pyproject.toml` sont complètes.
- Python : uv uniquement (ni pip ni poetry), `uv.lock` commité.
- Ne jamais modifier une migration déjà commitée : en ajouter une nouvelle.
- Ne pas ajouter de connexion ou de mot de passe dans l'application : c'est le rôle de nginx.
- Ne pas changer les versions des paquets.
- Pas de `any`, pas de `// @ts-ignore`, pas de `// @ts-expect-error`.
- Pas de `Math.random()` ni de `Date.now()` dans `src/sim/` (le jeu doit être reproductible).
- `src/sim/` n'importe rien de React, Three, Zustand ni du navigateur.
- Les règles du jeu à jour sont dans `src/sim/` et `docs/10-version-1-1.md` ; `reference/code/` est la version 1.0.
- Ne pas inventer de règle de jeu. Si un document ne dit pas quoi faire : poser la question et s'arrêter.
- Ne pas coder ce qui est dans `docs/08-versions-suivantes.md`.
- Aucune image, police, modèle 3D ou son téléchargé : tout est dessiné en code.
- Aucun secret dans le dépôt.

## Conventions
- Noms du domaine en français sans accents (`acheterBac`, `reputation`), comme dans `reference/code/`.
- Textes affichés : en français, avec accents, tutoiement.
- Montants en **centimes entiers** dans le code. Affichage avec la fonction `euros()` uniquement.
- Un composant React par fichier. Fichiers de moins de 200 lignes.

## Commandes
```bash
npm install     # une fois
npm test        # tests
npm run build   # vérifie les types et compile
npm run dev     # le jeu sur http://localhost:5173
cd backend && uv run pytest                              # tests du serveur
cd backend && uvx ruff check . && uvx ruff format --check .
```
