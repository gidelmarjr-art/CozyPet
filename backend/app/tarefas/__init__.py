"""A fila do Celery.

Na sua máquina: celery -A app.tarefas worker --beat, com Redis.
Na Vercel: cada task roda em uma função chamada pela fila deles (pyproject.toml).
"""
from celery import Celery

from app.config import config

fila = Celery("cozypet", broker=config.fila_url, include=["app.tarefas.avisos"])
fila.conf.update(
    task_ignore_result=True,
    # confirma só depois de terminar: se o worker cair no meio, a task volta para a fila
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
    broker_connection_retry_on_startup=True,
    task_publish_retry_policy={"max_retries": 1, "interval_start": 0.2},
    # só com um worker ligado o tempo todo; na Vercel a varredura é a de vercel.json
    beat_schedule={"recolher-avisos": {"task": "app.tarefas.avisos.recolher", "schedule": 60.0}},
)
if config.fila_url.startswith("redis"):
    fila.conf.broker_transport_options = {"visibility_timeout": 600, "socket_connect_timeout": 3}
