import re
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from app.main import app


def passar(painel, id, *status):
    for s in status:
        assert painel.patch(f"/pedidos/{id}/status", json={"status": s}).status_code == 200


def test_pedido_novo(loja, novo, estoque):
    r = loja.post("/pedidos", json=novo(("racao", 2), ("bola", 1)))
    assert r.status_code == 201
    p = r.json()
    assert re.fullmatch(r"CP-[A-HJ-NP-Z2-9]{6}", p["id"])
    assert p["total_centavos"] == 2 * 14990 + 1990
    assert p["cliente"] == {"nome": "Lia Campos", "telefone": "(11) 90000-0104", "endereco": "Rua das Palmeiras, 310", "email": None, "pet": "Thor"}
    assert p["itens"][0] == {"produto_id": "racao", "nome": "Ração", "imagem": "/img/a.webp", "preco_centavos": 14990, "quantidade": 2}
    assert p["status"] == "recebido" and p["criado_em"].endswith("Z") and p["criado_em"] == p["atualizado_em"]
    # a resposta sai antes do aviso
    assert p["historico"] == [{"status": "recebido", "em": p["criado_em"], "notificacoes": [{"canal": "whatsapp", "situacao": "na_fila", "enviada_em": None}]}]
    assert (estoque("racao"), estoque("bola")) == (8, 0)


def test_preco_vem_do_banco(loja, novo):
    corpo = novo(("racao", 1))
    corpo["itens"][0]["preco_centavos"] = 1
    corpo["total_centavos"] = 1
    assert loja.post("/pedidos", json=corpo).json()["total_centavos"] == 14990


@pytest.mark.parametrize("itens, frase", [([("bola", 2)], "Só temos 1 de “Bola”."), ([("fora", 1)], "saiu da loja"), ([("nada", 1)], "saiu da loja"), ([("bola", 1), ("bola", 1)], "Só temos 1"), ([("racao", 3), ("bola", 5)], "Só temos 1")])
def test_sem_estoque_nada_muda(loja, painel, novo, estoque, itens, frase):
    r = loja.post("/pedidos", json=novo(*itens))
    assert r.status_code == 409 and frase in r.json()["detail"]
    assert (estoque("racao"), estoque("bola")) == (10, 1)
    assert painel.get("/pedidos").json() == []


@pytest.mark.parametrize("campo, valor", [("nome", ""), ("telefone", "123"), ("endereco", "Rua sem numero"), ("email", "lia@"), ("nome", "x" * 81)])
def test_cliente_invalido(loja, novo, campo, valor):
    assert loja.post("/pedidos", json=novo(**{campo: valor})).status_code == 422


def test_itens_invalidos(loja, novo):
    assert loja.post("/pedidos", json=novo() | {"itens": []}).status_code == 422
    assert loja.post("/pedidos", json=novo(("racao", 0))).status_code == 422
    assert loja.post("/pedidos", json=novo(("racao", -1))).status_code == 422


def test_ultima_unidade_vai_para_um_so(novo, estoque):
    def comprar(_):
        return TestClient(app).post("/pedidos", json=novo(("bola", 1), ("racao", 1))).status_code

    with ThreadPoolExecutor(8) as todos:
        codigos = sorted(todos.map(comprar, range(8)))
    assert codigos == [201] + [409] * 7
    assert (estoque("bola"), estoque("racao")) == (0, 9)


def test_itens_em_ordem_trocada_nao_travam(novo, estoque, painel):
    painel.patch("/produtos/bola", json={"estoque": 50})
    painel.patch("/produtos/racao", json={"estoque": 50})
    pares = [("bola", 1), ("racao", 1)]
    with ThreadPoolExecutor(8) as todos:
        codigos = list(todos.map(lambda i: TestClient(app).post("/pedidos", json=novo(*(pares if i % 2 else pares[::-1]))).status_code, range(16)))
    assert codigos == [201] * 16
    assert (estoque("bola"), estoque("racao")) == (34, 34)


def test_caminho_inteiro(loja, painel, novo):
    id = loja.post("/pedidos", json=novo()).json()["id"]
    passar(painel, id, "em_preparo", "saiu_para_entrega", "entregue")
    p = loja.get(f"/pedidos/{id}/status").json()
    assert [h["status"] for h in p["historico"]] == ["recebido", "em_preparo", "saiu_para_entrega", "entregue"]
    assert p["atualizado_em"] == p["historico"][-1]["em"] > p["criado_em"]


@pytest.mark.parametrize("antes, para", [([], "recebido"), ([], "saiu_para_entrega"), ([], "entregue"), (["em_preparo"], "em_preparo"), (["em_preparo"], "recebido"), (["em_preparo", "saiu_para_entrega"], "cancelado"), (["cancelado"], "em_preparo"), (["cancelado"], "cancelado")])
def test_fora_de_ordem(loja, painel, novo, antes, para):
    id = loja.post("/pedidos", json=novo()).json()["id"]
    passar(painel, id, *antes)
    assert painel.patch(f"/pedidos/{id}/status", json={"status": para}).status_code == 409


def test_dois_cliques_ao_mesmo_tempo(loja, painel, novo):
    id = loja.post("/pedidos", json=novo()).json()["id"]
    with ThreadPoolExecutor(4) as todos:
        codigos = sorted(todos.map(lambda _: TestClient(app, cookies=dict(painel.cookies)).patch(f"/pedidos/{id}/status", json={"status": "em_preparo"}).status_code, range(4)))
    assert codigos == [200, 409, 409, 409]


def test_cancelar_devolve_o_estoque(loja, painel, novo, estoque):
    id = loja.post("/pedidos", json=novo(("racao", 3), ("bola", 1))).json()["id"]
    painel.delete("/produtos/bola")  # sumiu da loja: não atrapalha
    passar(painel, id, "em_preparo", "cancelado")
    assert estoque("racao") == 10


def test_pedido_guarda_o_produto_da_hora(loja, painel, novo):
    id = loja.post("/pedidos", json=novo(("racao", 1))).json()["id"]
    painel.patch("/produtos/racao", json={"nome": "Outra", "preco_centavos": 1})
    painel.delete("/produtos/racao")
    p = loja.get(f"/pedidos/{id}/status").json()
    assert (p["itens"][0]["nome"], p["itens"][0]["preco_centavos"], p["total_centavos"]) == ("Ração", 14990, 14990)


def test_rastreio_nao_mostra_dados_pessoais(loja, novo):
    id = loja.post("/pedidos", json=novo(email="lia@exemplo.com")).json()["id"]
    r = loja.get(f"/pedidos/{id}/status")
    assert r.json()["cliente"] == "Lia" and r.json()["pet"] == "Thor"
    assert set(r.json()) == {"id", "cliente", "pet", "itens", "total_centavos", "status", "criado_em", "atualizado_em", "historico"}
    for segredo in ("Campos", "90000", "Palmeiras", "exemplo.com"):
        assert segredo not in r.text


def test_codigo_errado_e_limite_de_chutes(loja, novo):
    id = loja.post("/pedidos", json=novo()).json()["id"]
    for _ in range(40):  # acompanhar o próprio pedido nunca esbarra no limite
        assert loja.get(f"/pedidos/{id}/status").status_code == 200
    for _ in range(30):
        assert loja.get("/pedidos/CP-AAAAAA/status").status_code == 404
    assert loja.get("/pedidos/CP-AAAAAA/status").status_code == 429


def test_painel_lista_do_mais_novo_para_o_mais_antigo(loja, painel, novo):
    ids = [loja.post("/pedidos", json=novo(("racao", 1))).json()["id"] for _ in range(3)]
    passar(painel, ids[1], "cancelado")
    assert [p["id"] for p in painel.get("/pedidos").json()] == ids[::-1]
