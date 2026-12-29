import pytest
from pydantic import ValidationError

from app.config import Config, config
from app.servicos import acesso

FECHADAS = [("GET", "/pedidos"), ("PATCH", "/pedidos/CP-AAAAAA/status"), ("POST", "/produtos"), ("PATCH", "/produtos/racao"), ("DELETE", "/produtos/racao"), ("GET", "/painel/sessao"), ("GET", "/tarefas/recolher")]


@pytest.mark.parametrize("metodo, caminho", FECHADAS)
def test_sem_entrar_nao_passa(loja, metodo, caminho):
    r = loja.request(metodo, caminho, json={})
    assert r.status_code == 401
    assert isinstance(r.json()["detail"], str)


def test_so_o_que_e_da_loja_fica_aberto(loja):
    """Rota nova sem cadeado quebra este teste."""
    rotas = {(m.upper(), c) for c, metodos in loja.get("/openapi.json").json()["paths"].items() for m in metodos}
    abertas = {("GET", "/saude"), ("GET", "/produtos"), ("POST", "/pedidos"), ("GET", "/pedidos/{id}/status"), ("POST", "/painel/entrar"), ("POST", "/painel/sair")}
    assert {(m, c) for m, c in rotas if loja.request(m, c.replace("{id}", "x"), json={}).status_code != 401} == abertas


def test_entrar_e_sair(loja):
    r = loja.post("/painel/entrar", json={"senha": "senha-do-teste"})
    biscoito = r.headers["set-cookie"].lower()
    assert "httponly" in biscoito and "samesite=strict" in biscoito
    assert loja.get("/painel/sessao").status_code == 204
    loja.post("/painel/sair")
    assert loja.get("/painel/sessao").status_code == 401


def test_cracha_falso_ou_vencido(loja, monkeypatch):
    bom = acesso.novo_cracha()
    vence, assinatura = bom.split(".")
    for falso in ["", ".", "abc", f"{int(vence) + 999}.{assinatura}", f"{vence}.", bom + "0"]:
        assert not acesso.cracha_vale(falso)
    monkeypatch.setattr(acesso.time, "time", lambda: int(vence) + 1)
    assert not acesso.cracha_vale(bom)


def test_trocar_a_senha_derruba_quem_estava_dentro(painel, monkeypatch):
    monkeypatch.setattr(config, "painel_senha", "outra-senha")
    assert painel.get("/painel/sessao").status_code == 401


def test_limite_de_senhas(loja):
    for _ in range(8):
        assert loja.post("/painel/entrar", json={"senha": "chute"}).status_code == 401
    assert loja.post("/painel/entrar", json={"senha": "senha-do-teste"}).status_code == 429


def test_producao_nao_sobe_com_senha_de_teste():
    certo = {"ambiente": "producao", "painel_senha": "uma-senha-comprida", "segredo": "x" * 40, "site_url": "https://loja.exemplo", "database_url": "postgres://a:b@banco.exemplo:6543/postgres?sslmode=require&supa=base-pooler.x"}
    for errado in ({"painel_senha": "petshop-local"}, {"segredo": "trocar-em-producao"}, {"site_url": "http://localhost:3200"}, {"database_url": "postgresql://a:b@127.0.0.1:5440/c"}):
        with pytest.raises(ValidationError) as erro:
            Config(_env_file=None, **certo | errado)
        assert "input_value" not in str(erro.value) and "xxx" not in str(erro.value)  # o erro não mostra segredo
    banco = Config(_env_file=None, **certo).banco
    assert banco.render_as_string(hide_password=False) == "postgresql+psycopg://a:b@banco.exemplo:6543/postgres?sslmode=require"
