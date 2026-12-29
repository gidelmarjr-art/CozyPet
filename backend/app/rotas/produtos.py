from fastapi import APIRouter

from app.banco import Banco
from app.esquemas.produto import MudancaProduto, NovoProduto, ProdutoSaida
from app.rotas.acesso import SO_PAINEL
from app.servicos import produtos

rotas = APIRouter(prefix="/produtos", tags=["produtos"])


@rotas.get("", response_model=list[ProdutoSaida])
def listar(banco: Banco):
    return produtos.listar(banco)


@rotas.post("", response_model=ProdutoSaida, status_code=201, dependencies=SO_PAINEL)
def criar(dados: NovoProduto, banco: Banco):
    return produtos.criar(banco, dados)


@rotas.patch("/{id}", response_model=ProdutoSaida, dependencies=SO_PAINEL)
def editar(id: str, dados: MudancaProduto, banco: Banco):
    return produtos.editar(banco, id, dados)


@rotas.delete("/{id}", status_code=204, dependencies=SO_PAINEL)
def excluir(id: str, banco: Banco) -> None:
    produtos.excluir(banco, id)
