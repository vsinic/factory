# Mise en ligne

Une seule image : FastAPI sert l'API **et** l'interface compilée sur le port 8080. PostgreSQL à côté.

## `Dockerfile`
```dockerfile
FROM node:22-slim AS front
WORKDIR /front
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
RUN npm test && npm run build

FROM python:3.12-slim AS build
COPY --from=ghcr.io/astral-sh/uv:0.11 /uv /usr/local/bin/uv
WORKDIR /app
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /app/.venv /app/.venv
COPY backend/glacier ./glacier
COPY backend/alembic.ini ./
COPY --from=front /front/dist ./static
RUN useradd --uid 10001 --no-create-home glacier
USER glacier
ENV PATH=/app/.venv/bin:$PATH PYTHONDONTWRITEBYTECODE=1
EXPOSE 8080
CMD ["sh", "-c", "alembic upgrade head && uvicorn glacier.app:creer_app --factory --host 0.0.0.0 --port 8080"]
```
`.dockerignore` : `node_modules`, `dist`, `.git`, `.env`, `**/.venv`, `**/__pycache__`.

## `compose.dev.yml` (essai en local)
```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: glacier
      POSTGRES_DB: glacier
      POSTGRES_PASSWORD: ${GLACIER_DB_PASSWORD:?voir .env.example}
    volumes:
      - donnees:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "glacier"]
      interval: 3s
      retries: 20
    ports:
      - "127.0.0.1:5432:5432"
  web:
    build: .
    environment:
      DATABASE_URL: postgresql+psycopg://glacier:${GLACIER_DB_PASSWORD}@db:5432/glacier
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "127.0.0.1:8080:8080"
volumes:
  donnees:
```
`.env.example` : `GLACIER_DB_PASSWORD=a-changer`. Le mot de passe ne doit contenir que des lettres et des
chiffres (il est placé dans une adresse).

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
Il faut un service PostgreSQL avec son volume, le mot de passe dans les secrets du dépôt, et la base ajoutée
aux sauvegardes du serveur. **L'application n'a pas de connexion à elle** : sans nginx et Google devant,
n'importe qui pourrait lire et écraser la partie.
L'adresse (sous-domaine) est à choisir par l'humain.
