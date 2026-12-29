"""Avisa o cliente a cada mudança de status, fora da resposta da API."""
import logging
from datetime import UTC, datetime, timedelta

from celery import Task
from sqlalchemy import delete, select

from app.banco import Sessao
from app.modelos import Notificacao, StatusHistorico, Tentativa
from app.servicos import avisos
from app.tarefas import fila

log = logging.getLogger("cozypet.avisos")
TENTATIVAS = 3
ATRASO = timedelta(minutes=2)  # mais do que isso na fila é sinal de que ela falhou


def enfileirar(ids: list[int]) -> None:
    """Chamado depois do commit. Se a fila estiver fora, os avisos seguem `na_fila` no banco e vão junto com os próximos."""
    try:
        with Sessao() as banco:
            antes = datetime.now(UTC) - ATRASO
            parados = select(Notificacao.id).join(StatusHistorico).where(Notificacao.situacao == "na_fila", StatusHistorico.em < antes)
            atrasados = list(banco.scalars(parados.order_by(Notificacao.id).limit(50)))
        if atrasados:
            log.info("recolhendo %d avisos parados", len(atrasados))
        for id in [*ids, *atrasados]:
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
    """Varredura: põe de volta na fila o que ficou para trás e apaga os contadores vencidos."""
    with Sessao() as banco:
        banco.execute(delete(Tentativa).where(Tentativa.ate < datetime.now(UTC)))
        banco.commit()
    enfileirar([])
