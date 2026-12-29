import pytest

NOVO = {"nome": "  Osso  ", "descricao": "Dura muito.", "preco_centavos": 2590, "pet": "cachorro", "imagem": "https://exemplo.com/osso.jpg", "estoque": 7, "ativo": True}


def test_lista_na_ordem_da_vitrine_com_inativos(loja):
    r = loja.get("/produtos")
    assert r.status_code == 200
    assert [p["id"] for p in r.json()] == ["racao", "bola", "fora"]
    assert r.json()[0] == {"id": "racao", "nome": "Ração", "descricao": "", "preco_centavos": 14990, "pet": "cachorro", "imagem": "/img/a.webp", "estoque": 10, "ativo": True}


def test_criar_editar_e_excluir(painel):
    r = painel.post("/produtos", json=NOVO)
    assert r.status_code == 201
    id = r.json()["id"]
    assert r.json() == NOVO | {"id": id, "nome": "Osso"}
    assert painel.get("/produtos").json()[0]["id"] == id  # o novo abre a vitrine

    r = painel.patch(f"/produtos/{id}", json={"preco_centavos": 1990})
    assert r.status_code == 200
    assert r.json() == NOVO | {"id": id, "nome": "Osso", "preco_centavos": 1990}

    assert painel.delete(f"/produtos/{id}").status_code == 204
    assert painel.delete(f"/produtos/{id}").status_code == 404
    assert painel.patch(f"/produtos/{id}", json={"estoque": 1}).status_code == 404


@pytest.mark.parametrize("campo, valor", [("nome", " "), ("nome", "a\x00b"), ("preco_centavos", 0), ("preco_centavos", 19.9), ("preco_centavos", 10**12), ("estoque", -1), ("pet", "peixe"), ("imagem", "javascript:alert(1)"), ("imagem", "http://sem-s.com/a.jpg"), ("imagem", "/img/../segredo"), ("nome", None)])
def test_recusa_valor_errado(painel, campo, valor):
    assert painel.post("/produtos", json=NOVO | {campo: valor}).status_code == 422
    assert painel.patch("/produtos/racao", json={campo: valor}).status_code == 422
