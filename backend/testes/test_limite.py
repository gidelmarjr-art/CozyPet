import redis
from starlette.requests import Request

from app.config import config
from app.servicos import limite


def pedido(xff: str | None) -> Request:
    return Request({"type": "http", "headers": [(b"x-forwarded-for", xff.encode())] if xff else [], "client": ("10.0.0.9", 1)})


def test_ip_nao_acredita_no_que_o_cliente_inventa(monkeypatch):
    assert limite.ip(pedido("1.1.1.1")) == "10.0.0.9"  # sem proxy nosso, o cabeçalho não vale nada
    monkeypatch.setattr(config, "proxies", 2)
    assert limite.ip(pedido("inventado, 2.2.2.2, 3.3.3.3")) == "2.2.2.2"
    assert limite.ip(pedido("3.3.3.3")) == "10.0.0.9"
    assert limite.ip(pedido(None)) == "10.0.0.9"


def test_redis_fora_nao_para_a_loja(loja, novo, monkeypatch):
    chamadas = []

    def fora():
        chamadas.append(1)
        raise redis.ConnectionError("fora")

    monkeypatch.setattr(limite, "_volta_em", 0.0)
    monkeypatch.setattr(limite._redis, "pipeline", fora)
    for _ in range(3):
        assert loja.post("/pedidos", json=novo(("racao", 1))).status_code == 201
    assert len(chamadas) == 1  # tentou uma vez e parou de insistir
