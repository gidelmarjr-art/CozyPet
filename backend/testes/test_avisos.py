from datetime import UTC, datetime, timedelta

import pytest
from kombu.exceptions import OperationalError
from sqlalchemy import select, update

from app.banco import Sessao
from app.modelos import Notificacao, StatusHistorico
from app.servicos import avisos
from app.tarefas import avisos as tarefas


@pytest.fixture
def enviados(monkeypatch):
    feitos = []
    monkeypatch.setattr(avisos, "enviar", lambda a: feitos.append((a.historico.status, a.canal)))
    return feitos


def situacoes(loja, id):
    return [(n["canal"], n["situacao"], bool(n["enviada_em"])) for h in loja.get(f"/pedidos/{id}/status").json()["historico"] for n in h["notificacoes"]]


def test_avisa_a_cada_mudanca(loja, painel, novo, enviados):
    id = loja.post("/pedidos", json=novo(email="lia@exemplo.com")).json()["id"]
    r = painel.patch(f"/pedidos/{id}/status", json={"status": "em_preparo"})
    assert [n["situacao"] for n in r.json()["historico"][-1]["notificacoes"]] == ["na_fila", "na_fila"]
    assert enviados == [("recebido", "whatsapp"), ("recebido", "email"), ("em_preparo", "whatsapp"), ("em_preparo", "email")]
    assert situacoes(loja, id) == [("whatsapp", "enviada", True), ("email", "enviada", True)] * 2


def test_rodar_de_novo_nao_avisa_de_novo(loja, novo, enviados):
    loja.post("/pedidos", json=novo())
    with Sessao() as banco:
        id = banco.scalar(select(Notificacao.id))
    tarefas.avisar.delay(id)
    tarefas.avisar.delay(999)  # não existe: ignora
    assert enviados == [("recebido", "whatsapp")]


def test_outro_worker_no_mesmo_aviso(loja, novo, enviados, monkeypatch):
    monkeypatch.setattr(tarefas.avisar, "delay", lambda id: None)
    loja.post("/pedidos", json=novo())
    with Sessao() as banco:
        id = banco.scalar(select(Notificacao.id).with_for_update())
        tarefas.avisar.run(id)
        assert enviados == []


def test_tenta_de_novo_e_consegue(loja, novo, monkeypatch):
    vezes = []

    def enviar(_):
        vezes.append(1)
        if len(vezes) < 3:
            raise ConnectionError("provedor fora")

    monkeypatch.setattr(avisos, "enviar", enviar)
    id = loja.post("/pedidos", json=novo()).json()["id"]
    assert len(vezes) == 3
    assert situacoes(loja, id) == [("whatsapp", "enviada", True)]


def test_desiste_depois_das_tentativas(loja, novo, monkeypatch):
    vezes = []

    def enviar(_):
        vezes.append(1)
        raise ConnectionError("provedor fora")

    monkeypatch.setattr(avisos, "enviar", enviar)
    id = loja.post("/pedidos", json=novo()).json()["id"]
    assert len(vezes) == 1 + tarefas.TENTATIVAS
    assert situacoes(loja, id) == [("whatsapp", "falhou", False)]


def test_fila_fora_do_ar_nao_perde_pedido_nem_aviso(loja, novo, enviados, monkeypatch):
    def fora(_):
        raise OperationalError("Redis fora")

    with monkeypatch.context() as m:
        m.setattr(tarefas.avisar, "delay", fora)
        r = loja.post("/pedidos", json=novo())
    assert r.status_code == 201
    assert situacoes(loja, r.json()["id"]) == [("whatsapp", "na_fila", False)]

    varrer = {"authorization": "Bearer varredura-do-teste"}
    assert loja.get("/tarefas/recolher", headers=varrer).status_code == 204  # acabou de entrar: ainda não é atraso
    assert enviados == []
    with Sessao() as banco:
        banco.execute(update(StatusHistorico).values(em=datetime.now(UTC) - timedelta(minutes=5)))
        banco.commit()
    loja.get("/tarefas/recolher", headers=varrer)
    assert enviados == [("recebido", "whatsapp")]


def test_aviso_parado_vai_junto_com_o_proximo(loja, novo, enviados, monkeypatch):
    with monkeypatch.context() as m:
        m.setattr(tarefas.avisar, "delay", lambda id: None)
        velho = loja.post("/pedidos", json=novo()).json()["id"]
    with Sessao() as banco:
        banco.execute(update(StatusHistorico).values(em=datetime.now(UTC) - timedelta(minutes=5)))
        banco.commit()
    loja.post("/pedidos", json=novo(("racao", 1)))
    assert len(enviados) == 2
    assert situacoes(loja, velho) == [("whatsapp", "enviada", True)]


def test_mensagem():
    from app.modelos import Pedido

    texto = avisos.mensagem(Pedido(id="CP-7K4M9X", cliente_nome="Lia Campos"), "saiu_para_entrega")
    assert texto == "Oi, Lia! A sua caixa saiu da loja e está a caminho. Pedido CP-7K4M9X: http://localhost:3200/pedido/CP-7K4M9X"
    assert set(avisos.TEXTOS) == {"recebido", "em_preparo", "saiu_para_entrega", "entregue", "cancelado"}
