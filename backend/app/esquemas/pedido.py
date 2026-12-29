import re
from datetime import datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BeforeValidator, Field

from app.esquemas import Entrada, Saida, texto

Status = Literal["recebido", "em_preparo", "saiu_para_entrega", "entregue", "cancelado"]


def _telefone(v: str) -> str:
    if not 10 <= len(re.sub(r"\D", "", v)) <= 13:
        raise ValueError("use DDD e telefone")
    return v


def _endereco(v: str) -> str:
    if not re.search(r"\d", v):
        raise ValueError("falta o número")
    return v


def _email(v: str) -> str:
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", v):
        raise ValueError("e-mail incompleto")
    return v


def _vazio(v: object) -> object:
    return None if isinstance(v, str) and not v.strip() else v


class NovoCliente(Entrada):
    nome: texto(2, 80)
    telefone: Annotated[texto(10, 30), AfterValidator(_telefone)]
    endereco: Annotated[texto(8, 200), AfterValidator(_endereco)]
    email: Annotated[Annotated[texto(5, 120), AfterValidator(_email)] | None, BeforeValidator(_vazio)] = None
    pet: Annotated[texto(1, 40) | None, BeforeValidator(_vazio)] = None


class NovoItem(Entrada):
    produto_id: texto(1, 40)
    quantidade: Annotated[int, Field(ge=1, le=999)]


class NovoPedido(Entrada):
    """Não tem preço de propósito: quem diz quanto custa é o banco."""

    cliente: NovoCliente
    itens: Annotated[list[NovoItem], Field(min_length=1, max_length=50)]


class MudancaStatus(Entrada):
    status: Status


class ClienteSaida(Saida):
    nome: str
    telefone: str
    endereco: str
    email: str | None
    pet: str | None


class ItemSaida(Saida):
    produto_id: str
    nome: str
    imagem: str
    preco_centavos: int
    quantidade: int


class NotificacaoSaida(Saida):
    canal: Literal["whatsapp", "email"]
    situacao: Literal["na_fila", "enviada", "falhou"]
    enviada_em: datetime | None


class HistoricoSaida(Saida):
    status: Status
    em: datetime
    notificacoes: list[NotificacaoSaida]


class _Comum(Saida):
    id: str
    itens: list[ItemSaida]
    total_centavos: int
    status: Status
    criado_em: datetime
    atualizado_em: datetime
    historico: list[HistoricoSaida]


class PedidoSaida(_Comum):
    """Para quem fez o pedido e para o painel."""

    cliente: ClienteSaida


class Acompanhamento(_Comum):
    """Página aberta: só o primeiro nome. Telefone, e-mail e endereço nunca saem por aqui."""

    cliente: Annotated[str, Field(validation_alias="primeiro_nome")]
    pet: Annotated[str | None, Field(validation_alias="cliente_pet")]
