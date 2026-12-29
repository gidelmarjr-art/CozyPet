from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.banco import Base


class Pedido(Base):
    __tablename__ = "pedidos"
    __table_args__ = (CheckConstraint("status IN ('recebido', 'em_preparo', 'saiu_para_entrega', 'entregue', 'cancelado')", name="status"),)

    id: Mapped[str] = mapped_column(String(9), primary_key=True)
    cliente_nome: Mapped[str] = mapped_column(String(80))
    cliente_telefone: Mapped[str] = mapped_column(String(30))
    cliente_endereco: Mapped[str] = mapped_column(String(200))
    cliente_email: Mapped[str | None] = mapped_column(String(120))
    cliente_pet: Mapped[str | None] = mapped_column(String(40))
    total_centavos: Mapped[int]
    status: Mapped[str] = mapped_column(String(20), index=True)
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    atualizado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    itens: Mapped[list["ItemPedido"]] = relationship(order_by="ItemPedido.id", cascade="all, delete-orphan", lazy="selectin")
    historico: Mapped[list["StatusHistorico"]] = relationship(order_by="StatusHistorico.id", back_populates="pedido", cascade="all, delete-orphan", lazy="selectin")

    @property
    def cliente(self) -> dict[str, str | None]:
        return {c: getattr(self, f"cliente_{c}") for c in ("nome", "telefone", "endereco", "email", "pet")}

    @property
    def primeiro_nome(self) -> str:
        return self.cliente_nome.split()[0]


class ItemPedido(Base):
    """Uma cópia do produto na hora da compra. `produto_id` não é chave estrangeira: excluir o produto não mexe no pedido."""

    __tablename__ = "itens_pedido"
    __table_args__ = (CheckConstraint("quantidade > 0", name="quantidade"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    pedido_id: Mapped[str] = mapped_column(ForeignKey("pedidos.id", ondelete="CASCADE"), index=True)
    produto_id: Mapped[str] = mapped_column(String(40))
    nome: Mapped[str] = mapped_column(String(80))
    imagem: Mapped[str] = mapped_column(String(500))
    preco_centavos: Mapped[int]
    quantidade: Mapped[int]


class StatusHistorico(Base):
    __tablename__ = "status_historico"
    # um pedido passa uma única vez por cada status
    __table_args__ = (UniqueConstraint("pedido_id", "status"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    pedido_id: Mapped[str] = mapped_column(ForeignKey("pedidos.id", ondelete="CASCADE"))
    status: Mapped[str] = mapped_column(String(20))
    em: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    pedido: Mapped[Pedido] = relationship(back_populates="historico")
    notificacoes: Mapped[list["Notificacao"]] = relationship(order_by="Notificacao.id", back_populates="historico", cascade="all, delete-orphan", lazy="selectin")


class Notificacao(Base):
    __tablename__ = "notificacoes"
    __table_args__ = (UniqueConstraint("historico_id", "canal"), CheckConstraint("canal IN ('whatsapp', 'email')", name="canal"), CheckConstraint("situacao IN ('na_fila', 'enviada', 'falhou')", name="situacao"))

    id: Mapped[int] = mapped_column(primary_key=True)
    historico_id: Mapped[int] = mapped_column(ForeignKey("status_historico.id", ondelete="CASCADE"))
    canal: Mapped[str] = mapped_column(String(10))
    situacao: Mapped[str] = mapped_column(String(10), default="na_fila", index=True)
    enviada_em: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    historico: Mapped[StatusHistorico] = relationship(back_populates="notificacoes")
