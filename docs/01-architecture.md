# Architecture

## Outils (versions exactes dans `reference/squelette/package.json`)
TypeScript, Vite, React (menus), Zustand (état), Three.js (vue 3D), Vitest (tests).
Serveur : Python (uv), FastAPI, SQLAlchemy, Alembic, PostgreSQL 16, pytest. Voir `09-serveur.md`.
Le serveur ne connaît **aucune règle du jeu** : il range et rend la sauvegarde.

## Dossiers
```
src/
  main.tsx            point d'entrée
  App.tsx             choisit l'écran selon la phase
  styles.css
  sim/                règles du jeu, TypeScript pur (copiées de reference/code/)
  etat/magasin.ts     le « store » Zustand : la partie + les actions
  etat/sauvegarde.ts  lecture/écriture dans localStorage
  etat/horloge.ts     appelle minute() à intervalle régulier
  etat/chantier.ts    outil en cours dans le labo (poser, relier, démolir)
  etat/synchro.ts     échanges avec le serveur
  ui/                 composants React (un par fichier), dont Vue3D.tsx qui héberge la vue 3D
  trois/              vue 3D : ne fait que LIRE l'état
backend/
  glacier/app.py      l'API
  glacier/db.py       la table et la connexion
  glacier/migrations/ évolutions du schéma
  tests/
```

## Qui importe quoi
| Dossier | Peut importer |
|---|---|
| `sim/` | seulement `sim/` |
| `etat/` | `sim/`, `trois/repere` (calculs de cases), zustand |
| `trois/` | `sim/` (types et données), `three` |
| `ui/` | `sim/`, `etat/`, `trois/`, react |

## Le sens des données
```
clic → action du magasin → fonction de sim/ (modifie la partie) → version + 1 → React et la vue 3D relisent
```
Les fonctions de `sim/` **modifient** l'objet `Partie` directement. Pour que React le voie, le magasin
incrémente un compteur `version` après chaque appel. Les composants s'abonnent à `version`.

## Le temps
Une « minute » de jeu = un appel à `minute(partie)`.
| Vitesse | Intervalle réel | Journée de 600 minutes |
|---|---|---|
| Pause | aucun appel | |
| ×1 | 300 ms | 3 min |
| ×3 | 100 ms | 1 min |
Au démarrage d'une journée la vitesse est ×1. Si l'onglet est caché (`document.hidden`), ne pas appeler `minute`.
