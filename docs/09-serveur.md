# Serveur et base de données

Code de référence : `reference/backend/`. Un seul joueur, donc **une seule sauvegarde**.

## API
| Appel | Corps | Réponses |
|---|---|---|
| `GET /api/sante` | | `200 {"ok": true}` (vérifie aussi la base) |
| `GET /api/sauvegarde` | | `200 {revision, partie, modifie_le}` · `404` si vide |
| `PUT /api/sauvegarde` | `{revision_connue, partie}` | `200 {revision}` · `409 {revision}` · `422` · `413` |

`revision_connue` = la révision que l'appareil a lue en dernier, `0` s'il n'y a rien sur le serveur. Si elle
n'est plus la bonne, réponse `409` avec la révision actuelle et **rien n'est écrit** : un téléphone resté
ouvert n'écrase pas la partie jouée sur l'ordinateur.

`422` : `partie.etat.version` différent de 1. `413` : plus de 200 000 octets.

## Table `sauvegardes`
| Colonne | Type |
|---|---|
| `id` | entier, clé primaire (toujours 1) |
| `revision` | entier |
| `contenu` | JSONB (la partie entière) |
| `modifie_le` | date avec fuseau |

## Lancer en local
```bash
docker compose -f compose.dev.yml up -d db
cd backend
export DATABASE_URL=postgresql+psycopg://glacier:MOT_DE_PASSE@127.0.0.1:5432/glacier
uv run alembic upgrade head
uv run uvicorn glacier.app:creer_app --factory --port 8000
```
Puis `npm run dev` dans un autre terminal : Vite transmet `/api` au port 8000.

## Tests
Ils **vident** la base visée : en utiliser une à part.
```bash
docker compose -f compose.dev.yml exec db createdb -U glacier glacier_test
cd backend
TEST_DATABASE_URL=postgresql+psycopg://glacier:MOT_DE_PASSE@127.0.0.1:5432/glacier_test uv run pytest
```
Résultat attendu : `8 passed`. Sans `TEST_DATABASE_URL` : `8 skipped`, ce qui **ne vaut pas** une réussite.
