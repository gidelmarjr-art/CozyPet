import hmac
from typing import Annotated

from fastapi import APIRouter, Header

from app.config import config
from app.servicos import Recusa
from app.tarefas import avisos

rotas = APIRouter(prefix="/tarefas", tags=["tarefas"])


@rotas.get("/recolher", status_code=204)
def recolher(authorization: Annotated[str, Header()] = "") -> None:
    """A Vercel chama uma vez por dia (vercel.json). Também mantém acordado o banco grátis do Supabase, que pausa após uma semana parado."""
    if not config.cron_secret or not hmac.compare_digest(authorization.encode(), f"Bearer {config.cron_secret}".encode()):
        raise Recusa(401, "Só a varredura agendada entra aqui.")
    avisos.recolher()
