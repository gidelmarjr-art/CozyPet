"""Ponto de entrada da API."""
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import config
from app.rotas import acesso, pedidos, produtos, saude, tarefas
from app.servicos import Recusa

local = config.ambiente == "local"
app = FastAPI(title="CozyPet", docs_url="/docs" if local else None, redoc_url=None, openapi_url="/openapi.json" if local else None)

# o site envia `credentials: 'include'`, então a origem precisa ser exata: `*` não funciona
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.lista_origens,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["content-type"],
)


@app.middleware("http")
async def sem_guardar(pedido: Request, seguir) -> Response:
    """Nenhum servidor no caminho pode guardar o pedido de alguém."""
    resposta = await seguir(pedido)
    resposta.headers["cache-control"] = "private, no-store"
    return resposta


@app.exception_handler(Recusa)
def recusar(_: Request, r: Recusa) -> JSONResponse:
    return JSONResponse({"detail": r.mensagem}, status_code=r.codigo)


for parte in (saude, produtos, pedidos, acesso, tarefas):
    app.include_router(parte.rotas)
