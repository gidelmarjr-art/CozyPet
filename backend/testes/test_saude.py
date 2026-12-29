from fastapi.testclient import TestClient

from app.main import app

cliente = TestClient(app)


def test_api_no_ar():
    r = cliente.get("/saude")
    assert r.status_code == 200
    assert r.json() == {"situacao": "ok"}


def test_so_o_site_pode_chamar():
    r = cliente.get("/saude", headers={"origin": "http://localhost:3200"})
    assert r.headers["access-control-allow-origin"] == "http://localhost:3200"
    assert r.headers["access-control-allow-credentials"] == "true"
    r = cliente.get("/saude", headers={"origin": "http://outro.site"})
    assert "access-control-allow-origin" not in r.headers
