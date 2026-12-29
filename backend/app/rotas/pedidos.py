from fastapi import APIRouter, BackgroundTasks, Request

from app.banco import Banco
from app.esquemas.pedido import Acompanhamento, MudancaStatus, NovoPedido, PedidoSaida
from app.rotas.acesso import SO_PAINEL
from app.servicos import Recusa, pedidos
from app.servicos.limite import Limite
from app.tarefas.avisos import enfileirar

rotas = APIRouter(prefix="/pedidos", tags=["pedidos"])
COMPRAS = Limite("compras", 20, 600, "Muitos pedidos seguidos. Espere alguns minutos e tente de novo.")
# só o código errado conta: quem deixa o rastreio aberto nunca esbarra aqui
CHUTES = Limite("chutes", 30, 600, "Muitas tentativas com código errado. Espere alguns minutos.")


@rotas.post("", response_model=PedidoSaida, status_code=201)
def criar(novo: NovoPedido, banco: Banco, depois: BackgroundTasks, http: Request):
    COMPRAS.conferir(http)
    pedido, avisos = pedidos.criar(banco, novo)
    COMPRAS.contar(http)
    depois.add_task(enfileirar, avisos)
    return pedido


@rotas.get("", response_model=list[PedidoSaida], dependencies=SO_PAINEL)
def listar(banco: Banco):
    return pedidos.listar(banco)


@rotas.get("/{id}/status", response_model=Acompanhamento)
def acompanhar(id: str, banco: Banco, http: Request):
    CHUTES.conferir(http)
    try:
        return pedidos.achar(banco, id)
    except Recusa:
        CHUTES.contar(http)
        raise


@rotas.patch("/{id}/status", response_model=PedidoSaida, dependencies=SO_PAINEL)
def mudar_status(id: str, mudanca: MudancaStatus, banco: Banco, depois: BackgroundTasks):
    pedido, avisos = pedidos.mudar_status(banco, id, mudanca.status)
    depois.add_task(enfileirar, avisos)
    return pedido
