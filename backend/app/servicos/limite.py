"""Limite de tentativas por IP, contado no Redis. Sem Redis, deixa passar: a loja não para por isso."""
import logging
import time

import redis
from fastapi import Request

from app.config import config
from app.servicos import Recusa

log = logging.getLogger("cozypet.limite")
_redis = redis.Redis.from_url(config.redis_url, socket_timeout=0.5, socket_connect_timeout=0.5)
DESCANSO = 30  # segundos sem insistir depois de uma falha, para cada cliente não pagar a espera de novo
_volta_em = 0.0


def _usar(comandos) -> list:
    """Manda os comandos em um pacote só. Lista vazia se o Redis está fora."""
    global _volta_em
    if time.monotonic() < _volta_em:
        return []
    try:
        with _redis.pipeline() as pacote:
            comandos(pacote)
            return pacote.execute()
    except redis.RedisError as e:
        _volta_em = time.monotonic() + DESCANSO
        log.warning("Redis fora, limites desligados por %d s: %s", DESCANSO, e)
        return []


def ip(pedido: Request) -> str:
    """Atrás de `proxies` servidores nossos, o IP de verdade é o n-ésimo de trás para a frente. O resto da lista o cliente pode inventar."""
    lista = [p.strip() for p in pedido.headers.get("x-forwarded-for", "").split(",") if p.strip()]
    if config.proxies and len(lista) >= config.proxies:
        return lista[-config.proxies]
    return pedido.client.host if pedido.client else "?"


class Limite:
    """`conferir` barra quem passou do máximo; `contar` soma uma tentativa."""

    def __init__(self, nome: str, maximo: int, segundos: int, recado: str):
        self.nome, self.maximo, self.segundos, self.recado = nome, maximo, segundos, recado

    def _chave(self, pedido: Request) -> str:
        return f"limite:{self.nome}:{ip(pedido)}"

    def conferir(self, pedido: Request) -> None:
        usado = _usar(lambda r: r.get(self._chave(pedido)))
        if usado and int(usado[0] or 0) >= self.maximo:
            raise Recusa(429, self.recado)

    def contar(self, pedido: Request) -> None:
        chave = self._chave(pedido)
        _usar(lambda r: r.incr(chave).expire(chave, self.segundos, nx=True))
