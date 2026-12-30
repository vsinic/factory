# Phase 7 : mise en ligne
Lire avant : `docs/07`.

## T37 — Image Docker
**Fichiers** : `Dockerfile`, `.dockerignore`, `Makefile`, `compose.dev.yml`
1. Copier les contenus de `docs/07`.
**Vérification** : `docker compose -f compose.dev.yml up --build` puis http://127.0.0.1:8080 montre le jeu et
`/api/sante` répond `{"ok":true}`.

## T38 — Publier et brancher (avec l'humain)
1. `make push` (l'humain se connecte à ghcr.io).
2. Proposer la modification de `local-server` (service web, PostgreSQL, secret, nginx, sauvegarde de la base)
   et **attendre son accord** avant tout changement.
