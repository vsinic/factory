# Phase 0 : le projet démarre

## T01 — Installer le squelette
**Fichiers** : `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`
1. Copier à la racine, sans rien changer, tout le contenu de `reference/squelette/` (en gardant le dossier `src/`).
2. `npm install`.
**Vérification** : `npm run build` finit par `built in`.
**Tu vérifies** : `npm run dev` affiche « Le carnet de Mamie Jeanne » ; `package-lock.json` est créé (le commiter).

## T02 — Copier les règles du jeu
**Fichiers** : `src/sim/*.ts`
1. Copier les 9 fichiers de `reference/code/` dans `src/sim/`, **à l'identique** (`cp reference/code/*.ts src/sim/`).
**Vérification** : `npm test` → `Tests 15 passed (15)` ; `npm run build` réussit.
**Ne pas** : modifier une seule ligne.

## T03 — Intégration continue
**Fichiers** : `.github/workflows/ci.yml`
1. Créer exactement :
```yaml
name: CI
on:
  push:
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
```
**Vérification** : `npm ci && npm test && npm run build` réussit en local.
**À savoir** : les minutes GitHub Actions du compte peuvent être épuisées ; dans ce cas la CI ne démarre
pas, et c'est la vérification locale qui compte.
