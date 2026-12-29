from sqlalchemy.exc import OperationalError

from app.banco import abrir
from app.main import app


def test_api_no_ar(loja):
    r = loja.get("/saude")
    assert r.status_code == 200
    assert r.json() == {"situacao": "ok"}


def test_banco_fora(loja):
    class Quebrado:
        def execute(self, _):
            raise OperationalError("SELECT 1", {}, Exception("fora"))

    app.dependency_overrides[abrir] = Quebrado
    try:
        assert loja.get("/saude").status_code == 503
    finally:
        app.dependency_overrides.clear()


def test_so_o_site_pode_chamar(loja):
    r = loja.get("/saude", headers={"origin": "http://localhost:3200"})
    assert r.headers["access-control-allow-origin"] == "http://localhost:3200"
    assert r.headers["access-control-allow-credentials"] == "true"
    r = loja.get("/saude", headers={"origin": "http://outro.site"})
    assert "access-control-allow-origin" not in r.headers
