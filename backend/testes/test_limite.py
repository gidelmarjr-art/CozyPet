from datetime import UTC, datetime, timedelta

from sqlalchemy import select, text, update
from starlette.requests import Request

from app.banco import Sessao
from app.config import config
from app.modelos import Tentativa
from app.servicos import limite
from app.tarefas import avisos


def pedido(xff: str | None) -> Request:
    return Request({"type": "http", "headers": [(b"x-forwarded-for", xff.encode())] if xff else [], "client": ("10.0.0.9", 1)})


def test_ip_nao_acredita_no_que_o_cliente_inventa(monkeypatch):
    assert limite.ip(pedido("1.1.1.1")) == "10.0.0.9"  # sem proxy nosso, o cabeçalho não vale nada
    monkeypatch.setattr(config, "proxies", 2)
    assert limite.ip(pedido("inventado, 2.2.2.2, 3.3.3.3")) == "2.2.2.2"
    assert limite.ip(pedido("3.3.3.3")) == "10.0.0.9"
    assert limite.ip(pedido(None)) == "10.0.0.9"


def test_contador_vence_e_some(loja):
    for _ in range(9):
        r = loja.post("/painel/entrar", json={"senha": "chute"})
    assert r.status_code == 429
    with Sessao() as banco:
        assert banco.scalar(select(Tentativa.quantas)) == 8
        assert "testclient" not in banco.scalar(select(Tentativa.chave))  # o IP não fica guardado
        banco.execute(update(Tentativa).values(ate=datetime.now(UTC) - timedelta(seconds=1)))
        banco.commit()
    assert loja.post("/painel/entrar", json={"senha": "chute"}).status_code == 401
    with Sessao() as banco:
        assert banco.scalar(select(Tentativa.quantas)) == 1  # recomeçou
        banco.execute(update(Tentativa).values(ate=datetime.now(UTC) - timedelta(seconds=1)))
        banco.commit()
    avisos.recolher()
    with Sessao() as banco:
        assert banco.scalar(select(Tentativa)) is None


def test_nenhuma_tabela_aberta_para_a_api_do_supabase():
    """Tabela nova sem RLS quebra este teste."""
    with Sessao() as banco:
        assert banco.scalars(text("SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND NOT relrowsecurity")).all() == []


def test_nada_fica_guardado_no_caminho(loja, novo):
    id = loja.post("/pedidos", json=novo()).json()["id"]
    for caminho in ("/produtos", f"/pedidos/{id}/status", "/pedidos"):
        assert loja.get(caminho).headers["cache-control"] == "private, no-store"
