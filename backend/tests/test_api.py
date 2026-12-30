import os

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from glacier.app import creer_app
from glacier.db import creer_moteur

URL = os.environ.get("TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not URL, reason="TEST_DATABASE_URL absent")

PARTIE = {"etat": {"version": 1, "argent": 12000}, "local": {}}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", URL)
    config = Config("alembic.ini")
    command.downgrade(config, "base")  # VIDE la base de test
    command.upgrade(config, "head")
    moteur = creer_moteur()
    yield TestClient(creer_app(moteur))
    moteur.dispose()


def envoyer(client, revision, partie=PARTIE):
    return client.put("/api/sauvegarde", json={"revision_connue": revision, "partie": partie})


def reussir(client, revision):
    reponse = envoyer(client, revision)
    assert reponse.status_code == 200
    assert reponse.json() == {"revision": revision + 1}


def test_sante(client):
    assert client.get("/api/sante").json() == {"ok": True}


def test_vide_au_depart(client):
    assert client.get("/api/sauvegarde").status_code == 404


def test_aller_retour(client):
    reussir(client, 0)
    lu = client.get("/api/sauvegarde").json()
    assert lu["revision"] == 1
    assert lu["partie"] == PARTIE


def test_mise_a_jour(client):
    reussir(client, 0)
    reussir(client, 1)


@pytest.mark.parametrize("perimee", [0, 1, 7])
def test_conflit(client, perimee):
    reussir(client, 0)
    reussir(client, 1)
    reponse = envoyer(client, perimee)
    assert reponse.status_code == 409
    assert reponse.json() == {"revision": 2}


def test_partie_refusee(client):
    assert envoyer(client, 0, {"etat": {"version": 2}}).status_code == 422
    assert envoyer(client, 0, {"etat": {"version": 1, "x": "a" * 300_000}}).status_code == 413
