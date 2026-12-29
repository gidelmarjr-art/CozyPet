from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Request, Response
from pydantic import Field

from app.banco import Banco
from app.config import config
from app.esquemas import Entrada
from app.servicos import Recusa, acesso
from app.servicos.limite import Limite

rotas = APIRouter(prefix="/painel", tags=["painel"])
SENHAS = Limite("senhas", 8, 900, "Muitas tentativas. Espere 15 minutos e tente de novo.")
COOKIE = {"key": "cozypet_painel", "httponly": True, "samesite": "strict", "secure": config.ambiente == "producao", "path": "/"}


def _do_painel(cozypet_painel: Annotated[str | None, Cookie()] = None) -> None:
    if not acesso.cracha_vale(cozypet_painel):
        raise Recusa(401, "Entre no painel para continuar.")


SO_PAINEL = [Depends(_do_painel)]


class Senha(Entrada):
    senha: Annotated[str, Field(min_length=1, max_length=200)]


@rotas.post("/entrar", status_code=204)
def entrar(corpo: Senha, banco: Banco, http: Request, resposta: Response) -> None:
    SENHAS.conferir(http, banco)
    if not acesso.senha_certa(corpo.senha):
        SENHAS.contar(http, banco)
        raise Recusa(401, "Senha errada.")
    resposta.set_cookie(value=acesso.novo_cracha(), max_age=config.painel_horas * 3600, **COOKIE)


@rotas.get("/sessao", status_code=204, dependencies=SO_PAINEL)
def sessao() -> None:
    """204 se o crachá ainda vale, 401 se não."""


@rotas.post("/sair", status_code=204)
def sair(resposta: Response) -> None:
    resposta.delete_cookie(**COOKIE)
