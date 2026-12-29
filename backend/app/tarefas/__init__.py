"""A fila do Celery. Worker: celery -A app.tarefas worker --beat"""
from celery import Celery

from app.config import config

fila = Celery("cozypet", broker=config.redis_url, include=["app.tarefas.avisos"])
fila.conf.update(
    task_ignore_result=True,
    # confirma só depois de terminar: se o worker cair no meio, a task volta para a fila
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
    broker_connection_retry_on_startup=True,
    broker_transport_options={"visibility_timeout": 600, "socket_connect_timeout": 3},
    task_publish_retry_policy={"max_retries": 1, "interval_start": 0.2},
    beat_schedule={"recolher-avisos": {"task": "app.tarefas.avisos.recolher", "schedule": 60.0}},
)
