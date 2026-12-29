import re
from typing import Annotated, Literal

from pydantic import AfterValidator, Field, model_validator

from app.esquemas import Entrada, Saida, texto

Pet = Literal["cachorro", "gato", "passaro", "cachorro_gato"]


def _imagem(v: str) -> str:
    if not re.fullmatch(r"/img/[\w./-]+|https://\S+", v) or ".." in v:
        raise ValueError("use um caminho do site ou um endereço https")
    return v


Nome = texto(2, 80)
Descricao = texto(0, 500)
Preco = Annotated[int, Field(gt=0, le=10_000_000)]
Imagem = Annotated[texto(1, 500), AfterValidator(_imagem)]
Estoque = Annotated[int, Field(ge=0, le=100_000)]


class NovoProduto(Entrada):
    nome: Nome
    descricao: Descricao = ""
    preco_centavos: Preco
    pet: Pet
    imagem: Imagem
    estoque: Estoque
    ativo: bool = True


class MudancaProduto(Entrada):
    """Só o que vier no corpo muda."""

    nome: Nome | None = None
    descricao: Descricao | None = None
    preco_centavos: Preco | None = None
    pet: Pet | None = None
    imagem: Imagem | None = None
    estoque: Estoque | None = None
    ativo: bool | None = None

    @model_validator(mode="after")
    def _sem_vazios(self):
        if any(getattr(self, c) is None for c in self.model_fields_set):
            raise ValueError("nenhum campo pode ser nulo")
        return self


class ProdutoSaida(Saida):
    id: str
    nome: str
    descricao: str
    preco_centavos: int
    pet: Pet
    imagem: str
    estoque: int
    ativo: bool
