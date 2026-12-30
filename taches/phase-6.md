# Phase 6 : serveur et base de données
Lire avant : `docs/09`, `docs/04` « Sauvegarde sur le serveur ». Il faut uv et Docker.

## T30 — Copier le serveur
**Fichiers** : `backend/`, `compose.dev.yml`, `.env.example`
1. `mkdir -p backend && cp -r reference/backend/. backend/` (à l'identique, `uv.lock` compris).
2. Créer `compose.dev.yml` et `.env.example` avec les contenus de `docs/07`. Créer son `.env` (jamais commité).
**Vérification** : les commandes « Tests » de `docs/09` → `8 passed` ; `cd backend && uvx ruff check .` sans erreur.

## T31 — Essayer l'API
**Fichiers** : aucun
1. Lancer comme dans `docs/09` « Lancer en local ».
**Vérification** : `curl http://127.0.0.1:8000/api/sante` → `{"ok":true}` ; `curl -i http://127.0.0.1:8000/api/sauvegarde` → `404`.

## T32 — La synchronisation (code fourni)
**Fichiers** : `src/etat/serveur.ts`, `src/etat/serveur.test.ts`
1. `cp reference/front/*.ts src/etat/`.
**Vérification** : `npm test && npm run build`.
**Ne pas** : modifier ces fichiers.

## T33 — Suivi et démarrage
**Fichiers** : `src/etat/synchro.ts`, `src/etat/synchro.test.ts`, `src/etat/magasin.ts`, `src/App.tsx`
1. Lire/écrire `glacier.sync.v1`. `agir` met `modifie: true` (voir `docs/04`).
2. `async function demarrer(f = fetch)` : applique le tableau « Au démarrage » de `docs/04`. Pendant ce temps,
   afficher « Chargement… » ; si le serveur ne répond pas en 3 s, jouer avec la partie locale.
3. Tests avec un faux `fetch` : les 4 décisions.
**Vérification** : `npm test && npm run build`.

## T34 — Envois en jeu
**Fichiers** : `src/etat/synchro.ts`, `src/etat/synchro.test.ts`, `src/App.tsx`
1. Règles « En jeu » et « Envoi réussi » de `docs/04`. Écouter `visibilitychange`.
2. Tests : une action pendant un envoi laisse `modifie: true` ; jamais deux envois en même temps.
**Vérification** : `npm test && npm run build`.

## T35 — Conflit et hors ligne
**Fichiers** : `src/ui/Conflit.tsx`, `src/ui/HorsLigne.tsx`, `src/App.tsx`
1. Écran à deux boutons et petit nuage barré (`docs/04`).
**Vérification** : `npm run build`.
**Tu vérifies** : jouer dans deux navigateurs différents ; la partie passe de l'un à l'autre, et le conflit
apparaît si on joue dans les deux sans recharger.

## T36 — Tests du serveur en CI
**Fichiers** : `.github/workflows/ci.yml`
1. Ajouter ce travail sous `jobs:` :
```yaml
  serveur:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_PASSWORD: test
          POSTGRES_DB: glacier_test
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready --health-interval 5s --health-retries 10
    defaults:
      run:
        working-directory: backend
    env:
      TEST_DATABASE_URL: postgresql+psycopg://postgres:test@127.0.0.1:5432/glacier_test
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v6
      - run: uv sync --frozen
      - run: uv run pytest
      - run: uvx ruff check . && uvx ruff format --check .
```
**Vérification** : le fichier est un YAML valide ; les tests passent en local.
