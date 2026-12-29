"""Configurações lidas do ambiente ou do arquivo `backend/.env`."""
from pathlib import Path
from typing import Literal, Self

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# valores de `.env.example`: servem só na máquina de quem desenvolve
DE_TESTE = {"trocar-em-producao", "petshop-local"}


class Config(BaseSettings):
    model_config = SettingsConfigDict(env_file=Path(__file__).parents[1] / ".env", extra="ignore")

    ambiente: Literal["local", "producao"] = "local"
    database_url: str = "postgresql+psycopg://cozypet:cozypet@127.0.0.1:5440/cozypet"
    redis_url: str = "redis://127.0.0.1:6380/0"
    origens: str = "http://localhost:3200,http://localhost:3201"
    # endereço do site, para o link de rastreio que vai no aviso
    site_url: str = "http://localhost:3200"

    painel_senha: str = "petshop-local"
    segredo: str = "trocar-em-producao"
    painel_horas: int = 12

    # quanto o envio de mentira demora
    aviso_segundos: float = 1.5

    # quantos servidores nossos ficam na frente da API (0 = o cliente fala direto com ela)
    proxies: int = 0

    @model_validator(mode="after")
    def _producao_sem_senha_de_teste(self) -> Self:
        if self.ambiente == "producao":
            if {self.painel_senha, self.segredo} & DE_TESTE or len(self.painel_senha) < 12 or len(self.segredo) < 32:
                raise ValueError("Em produção, defina PAINEL_SENHA (12 caracteres ou mais) e SEGREDO (32 ou mais).")
        return self

    @property
    def lista_origens(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.origens.split(",") if o.strip()]

    @property
    def banco(self) -> str:
        """As hospedagens entregam `postgres://`; o SQLAlchemy precisa saber qual driver usar."""
        _, resto = self.database_url.split("://", 1)
        return f"postgresql+psycopg://{resto}"


config = Config()
