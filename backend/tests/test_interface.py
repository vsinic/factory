from fastapi.testclient import TestClient

from glacier import app


def test_la_page_est_reverifiee_mais_pas_les_fichiers_versionnes(tmp_path, monkeypatch):
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("<p>jeu</p>")
    (tmp_path / "assets" / "index-abc.js").write_text("1")
    monkeypatch.setattr(app, "STATIQUE", tmp_path)
    client = TestClient(app.creer_app(moteur=object()))
    assert client.get("/").headers["cache-control"] == "no-cache"
    assert "cache-control" not in client.get("/assets/index-abc.js").headers
