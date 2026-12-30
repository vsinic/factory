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
