"""Avisa o cliente a cada mudança de status, fora da resposta da API."""
import logging
from datetime import UTC, datetime, timedelta

from celery import Task
from sqlalchemy import select

from app.banco import Sessao
from app.modelos import Notificacao, StatusHistorico
from app.servicos import avisos
from app.tarefas import fila

log = logging.getLogger("cozypet.avisos")
TENTATIVAS = 3


def enfileirar(ids: list[int]) -> None:
    """Chamado depois do commit e da resposta. Com o Redis fora, o aviso segue `na_fila` no banco e `recolher` o busca depois."""
    try:
        for id in ids:
            avisar.delay(id)
    except Exception:
        log.exception("fila fora do ar; os avisos %s ficam para depois", ids)


@fila.task(bind=True, max_retries=TENTATIVAS)
def avisar(self: Task, id: int) -> None:
    falha: Exception | None = None
    with Sessao() as banco:
        # se outro worker está com este aviso, ou se ele já saiu, não há o que fazer: ninguém é avisado duas vezes
        aviso = banco.scalar(select(Notificacao).where(Notificacao.id == id, Notificacao.situacao == "na_fila").with_for_update(skip_locked=True))
        if not aviso:
            return
        try:
            avisos.enviar(aviso)
            aviso.situacao, aviso.enviada_em = "enviada", datetime.now(UTC)
        except Exception as e:
            falha = e
            if self.request.retries >= TENTATIVAS:
                log.exception("aviso %s falhou de vez", id)
                aviso.situacao = "falhou"
        banco.commit()
        acabou = aviso.situacao != "na_fila"
    if not acabou:
        raise self.retry(exc=falha, countdown=5 * 2**self.request.retries)


@fila.task
def recolher() -> None:
    """Põe de volta na fila o que ficou para trás enquanto o Redis esteve fora."""
    with Sessao() as banco:
        antes = datetime.now(UTC) - timedelta(minutes=2)
        parados = banco.scalars(select(Notificacao.id).join(StatusHistorico).where(Notificacao.situacao == "na_fila", StatusHistorico.em < antes).order_by(Notificacao.id).limit(200))
        ids = list(parados)
    if ids:
        log.info("recolhendo %d avisos parados", len(ids))
        enfileirar(ids)
