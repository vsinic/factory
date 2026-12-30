# Phase 6 : mise en ligne
Lire avant : `docs/07`.

## T30 — Image Docker
**Fichiers** : `Dockerfile`, `.dockerignore`, `Makefile`
1. Copier les contenus de `docs/07`.
**Vérification** : `make image` réussit ; `docker run --rm -p 8080:8080 ghcr.io/vsinic/factory` sert le jeu.

## T31 — Publier et brancher (avec l'humain)
1. `make push` (l'humain se connecte à ghcr.io).
2. Proposer la modification de `local-server` et **attendre son accord** avant tout changement.
