import secrets

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.esquemas.produto import MudancaProduto, NovoProduto
from app.modelos import Produto
from app.servicos import Recusa


def listar(banco: Session) -> list[Produto]:
    return list(banco.scalars(select(Produto).order_by(Produto.posicao, Produto.criado_em.desc(), Produto.id)))


def criar(banco: Session, dados: NovoProduto) -> Produto:
    produto = Produto(id=f"p-{secrets.token_hex(4)}", **dados.model_dump())
    banco.add(produto)
    banco.commit()
    return produto


def _travar(banco: Session, id: str) -> Produto:
    # travado para uma edição não desfazer a baixa de estoque de uma venda na mesma hora
    produto = banco.get(Produto, id, with_for_update=True)
    if not produto:
        raise Recusa(404, "Esse produto não existe mais.")
    return produto


def editar(banco: Session, id: str, dados: MudancaProduto) -> Produto:
    produto = _travar(banco, id)
    for campo, valor in dados.model_dump(exclude_unset=True).items():
        setattr(produto, campo, valor)
    banco.commit()
    return produto


def excluir(banco: Session, id: str) -> None:
    banco.delete(_travar(banco, id))
    banco.commit()
