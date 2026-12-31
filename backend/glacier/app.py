"""API de sauvegarde. Sert aussi l'interface compilée si le dossier static/ existe."""

import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy import Engine, func, select, update
from sqlalchemy.dialects.postgresql import insert

from glacier.db import Sauvegarde, creer_moteur

TAILLE_MAX = 200_000  # octets
ID = 1
STATIQUE = Path(__file__).resolve().parent.parent / "static"


class Interface(StaticFiles):
    """La page est revérifiée à chaque visite, sinon Safari garde l'ancienne après une mise à jour.
    Les fichiers de assets/ changent de nom à chaque version : eux peuvent rester en cache."""

    def file_response(self, full_path, *args, **kwargs):
        reponse = super().file_response(full_path, *args, **kwargs)
        if Path(full_path).parent.name != "assets":
            reponse.headers["Cache-Control"] = "no-cache"
        return reponse


class Envoi(BaseModel):
    revision_connue: int
    partie: dict


def creer_app(moteur: Engine | None = None) -> FastAPI:
    moteur = moteur or creer_moteur()
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    t = Sauvegarde.__table__

    @app.get("/api/sante")
    def sante():
        with moteur.connect() as c:
            c.execute(select(1))
        return {"ok": True}

    @app.get("/api/sauvegarde")
    def lire():
        with moteur.connect() as c:
            ligne = c.execute(select(t).where(t.c.id == ID)).first()
        if ligne is None:
            raise HTTPException(404, "aucune sauvegarde")
        return {
            "revision": ligne.revision,
            "partie": ligne.contenu,
            "modifie_le": ligne.modifie_le.isoformat(),
        }

    @app.put("/api/sauvegarde")
    def ecrire(envoi: Envoi):
        etat = envoi.partie.get("etat")
        if not isinstance(etat, dict) or etat.get("version") != 1:
            raise HTTPException(422, "partie illisible")
        if len(json.dumps(envoi.partie)) > TAILLE_MAX:
            raise HTTPException(413, "partie trop grosse")
        nouvelle = envoi.revision_connue + 1
        if envoi.revision_connue == 0:
            requete = insert(t).values(id=ID, revision=nouvelle, contenu=envoi.partie)
            requete = requete.on_conflict_do_nothing()
        else:
            requete = (
                update(t)
                .where(t.c.id == ID, t.c.revision == envoi.revision_connue)
                .values(revision=nouvelle, contenu=envoi.partie, modifie_le=func.now())
            )
        with moteur.begin() as c:
            # RETURNING et non rowcount : ce dernier vaut -1 pour un INSERT ... ON CONFLICT
            if c.execute(requete.returning(t.c.revision)).scalar() is not None:
                return {"revision": nouvelle}
            actuelle = c.execute(select(t.c.revision).where(t.c.id == ID)).scalar() or 0
        return JSONResponse({"revision": actuelle}, status_code=409)

    if STATIQUE.is_dir():
        app.mount("/", Interface(directory=STATIQUE, html=True), name="interface")
    return app
