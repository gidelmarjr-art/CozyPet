"""Formatos de entrada e saída da API. Espelham frontend/src/lib/tipos.ts."""
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, StringConstraints


def texto(minimo: int, maximo: int):
    """Texto sem espaço sobrando nas pontas."""
    return Annotated[str, StringConstraints(strip_whitespace=True, min_length=minimo, max_length=maximo), AfterValidator(_sem_nulo)]


def _sem_nulo(v: str) -> str:
    if "\x00" in v:  # o PostgreSQL recusa esse caractere
        raise ValueError("caractere inválido")
    return v


class Entrada(BaseModel):
    model_config = ConfigDict(extra="ignore")


class Saida(BaseModel):
    model_config = ConfigDict(from_attributes=True)
