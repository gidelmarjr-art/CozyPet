"""O aviso que o cliente recebe. Por enquanto o envio é simulado: espera um pouco e escreve no log."""
import logging
import time

from app.config import config
from app.modelos import Notificacao, Pedido

log = logging.getLogger("cozypet.avisos")

# os mesmos textos de `aviso` em frontend/src/lib/status.ts
TEXTOS = {
    "recebido": "Recebemos o seu pedido! Avisamos assim que começar a separação.",
    "em_preparo": "Estamos separando os seus itens e fechando a caixa.",
    "saiu_para_entrega": "A sua caixa saiu da loja e está a caminho.",
    "entregue": "Entregue! Qualquer problema, é só responder esta mensagem.",
    "cancelado": "O seu pedido foi cancelado e nada será cobrado.",
}


def mensagem(pedido: Pedido, status: str) -> str:
    return f"Oi, {pedido.primeiro_nome}! {TEXTOS[status]} Pedido {pedido.id}: {config.site_url.rstrip('/')}/pedido/{pedido.id}"


def enviar(aviso: Notificacao) -> None:
    """Troque o miolo por WhatsApp e e-mail de verdade. Se levantar erro, a task tenta de novo.

    Use `aviso.id` como chave de idempotência do provedor: se o worker cair logo depois do envio, a task roda outra vez.
    """
    linha = aviso.historico
    pedido = linha.pedido
    time.sleep(config.aviso_segundos)
    # telefone e e-mail do cliente não vão para o log
    log.info("%s simulado, pedido %s, %s: %d caracteres", aviso.canal, pedido.id, linha.status, len(mensagem(pedido, linha.status)))
