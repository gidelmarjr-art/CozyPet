"""Põe os produtos iniciais em um banco vazio: python -m app.semear"""
import json
from pathlib import Path

from sqlalchemy import select

from app.banco import Sessao
from app.modelos import Produto

ARQUIVO = Path(__file__).parent / "dados" / "produtos.json"


def semear() -> int:
    with Sessao() as banco:
        # só com a loja vazia: assim o que o painel excluiu não volta sozinho
        if banco.scalar(select(Produto.id).limit(1)):
            return 0
        produtos = json.loads(ARQUIVO.read_text(encoding="utf-8"))
        banco.add_all(Produto(**p, posicao=i) for i, p in enumerate(produtos, start=1))
        banco.commit()
        return len(produtos)


if __name__ == "__main__":
    print(f"{semear()} produtos novos")
