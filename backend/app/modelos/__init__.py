"""Tabelas do banco. Mudou alguma coisa aqui? Gere a migração (backend/README.md)."""
from app.modelos.pedido import ItemPedido, Notificacao, Pedido, StatusHistorico
from app.modelos.produto import Produto

__all__ = ["ItemPedido", "Notificacao", "Pedido", "Produto", "StatusHistorico"]
