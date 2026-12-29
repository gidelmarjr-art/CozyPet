from fastapi import APIRouter, BackgroundTasks, Request

from app.banco import Banco
from app.config import NA_VERCEL
from app.esquemas.pedido import Acompanhamento, MudancaStatus, NovoPedido, PedidoSaida
from app.rotas.acesso import SO_PAINEL
from app.servicos import Recusa, pedidos
from app.servicos.limite import Limite
from app.tarefas.avisos import enfileirar

rotas = APIRouter(prefix="/pedidos", tags=["pedidos"])
COMPRAS = Limite("compras", 20, 600, "Muitos pedidos seguidos. Espere alguns minutos e tente de novo.")
# só o código errado conta: quem deixa o rastreio aberto nunca esbarra aqui
CHUTES = Limite("chutes", 30, 600, "Muitas tentativas com código errado. Espere alguns minutos.")


def _avisar(ids: list[int], depois: BackgroundTasks) -> None:
    if NA_VERCEL:  # lá a função congela assim que responde; pôr na fila é uma chamada rápida
        enfileirar(ids)
    else:
        depois.add_task(enfileirar, ids)


@rotas.post("", response_model=PedidoSaida, status_code=201)
def criar(novo: NovoPedido, banco: Banco, depois: BackgroundTasks, http: Request):
    COMPRAS.conferir(http, banco)
    pedido, avisos = pedidos.criar(banco, novo)
    COMPRAS.contar(http, banco)
    _avisar(avisos, depois)
    return pedido


@rotas.get("", response_model=list[PedidoSaida], dependencies=SO_PAINEL)
def listar(banco: Banco):
    return pedidos.listar(banco)


@rotas.get("/{id}/status", response_model=Acompanhamento)
def acompanhar(id: str, banco: Banco, http: Request):
    CHUTES.conferir(http, banco)
    try:
        return pedidos.achar(banco, id)
    except Recusa:
        CHUTES.contar(http, banco)
        raise


@rotas.patch("/{id}/status", response_model=PedidoSaida, dependencies=SO_PAINEL)
def mudar_status(id: str, mudanca: MudancaStatus, banco: Banco, depois: BackgroundTasks):
    pedido, avisos = pedidos.mudar_status(banco, id, mudanca.status)
    _avisar(avisos, depois)
    return pedido
