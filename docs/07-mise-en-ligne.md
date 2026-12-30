# Mise en ligne

Le jeu n'est qu'un site statique : une image nginx qui écoute sur le port 8080.

## `Dockerfile`
```dockerfile
FROM node:22-slim AS front
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm test && npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY --from=front /app/dist /usr/share/nginx/html
EXPOSE 8080
```
`.dockerignore` : `node_modules`, `dist`, `.git`.

## `Makefile` (les lignes de commande sont indentées avec une tabulation)
```make
IMAGE ?= ghcr.io/vsinic/factory
PLATFORM ?= linux/amd64
SHA := $(shell git rev-parse HEAD)

image:
	docker buildx build --platform $(PLATFORM) --load -t $(IMAGE):latest -t $(IMAGE):$(SHA) .

push: image
	docker push $(IMAGE):$(SHA)
	docker push $(IMAGE):latest
```

## Sur le serveur (à faire avec l'humain, pas par l'IA seule)
Ajouter le service dans le dépôt `local-server`, derrière son nginx et la connexion Google, en suivant ce
qui a été fait pour le jeu des créatures (`local-server/docs/site-creatures.md`). Ne publier aucun port.
L'adresse (sous-domaine) est à choisir par l'humain.
