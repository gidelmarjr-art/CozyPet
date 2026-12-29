from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.banco import Base


class Produto(Base):
    __tablename__ = "produtos"
    # a última trava: mesmo com um erro no código, o estoque nunca fica negativo
    __table_args__ = (
        CheckConstraint("estoque >= 0", name="estoque"),
        CheckConstraint("preco_centavos > 0", name="preco"),
        CheckConstraint("pet IN ('cachorro', 'gato', 'passaro', 'cachorro_gato')", name="pet"),
    )

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    nome: Mapped[str] = mapped_column(String(80))
    descricao: Mapped[str] = mapped_column(Text, default="")
    preco_centavos: Mapped[int]
    pet: Mapped[str] = mapped_column(String(20))
    imagem: Mapped[str] = mapped_column(String(500))
    estoque: Mapped[int]
    ativo: Mapped[bool] = mapped_column(default=True)
    # lugar na vitrine; produto cadastrado no painel entra na frente, com 0
    posicao: Mapped[int] = mapped_column(default=0, server_default="0")
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
