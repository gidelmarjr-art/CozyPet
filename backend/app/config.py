"""Configurações lidas do ambiente ou do arquivo `backend/.env`."""
import os
from pathlib import Path
from typing import Literal, Self

from pydantic import AliasChoices, Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, make_url

# valores de `.env.example`: servem só na máquina de quem desenvolve
DE_TESTE = {"trocar-em-producao", "petshop-local"}
NA_VERCEL = bool(os.getenv("VERCEL"))


class Config(BaseSettings):
    # hide_input_in_errors: o erro de configuração vai para o registro da publicação e não pode levar senha junto
    model_config = SettingsConfigDict(env_file=Path(__file__).parents[1] / ".env", extra="ignore", populate_by_name=True, hide_input_in_errors=True)

    # na Vercel é sempre produção: esquecer a variável não abre o painel com a senha de teste
    ambiente: Literal["local", "producao"] = "producao" if NA_VERCEL else "local"
    # POSTGRES_URL é o nome que o Supabase cria na Vercel
    database_url: str = Field("postgresql://cozypet:cozypet@127.0.0.1:5440/cozypet", validation_alias=AliasChoices("DATABASE_URL", "POSTGRES_URL"))
    # `vercel://` usa a fila da própria Vercel, sem Redis
    fila_url: str = "vercel://" if NA_VERCEL else "redis://127.0.0.1:6380/0"
    origens: str = "http://localhost:3200,http://localhost:3201"
    # endereço do site, para o link de rastreio que vai no aviso
    site_url: str = "http://localhost:3200"

    painel_senha: str = "petshop-local"
    segredo: str = "trocar-em-producao"
    painel_horas: int = 12
    # a Vercel manda este valor quando chama a varredura diária
    cron_secret: str = ""

    # quanto o envio de mentira demora
    aviso_segundos: float = 1.5

    # quantos servidores nossos ficam na frente da API (0 = o cliente fala direto com ela)
    proxies: int = 1 if NA_VERCEL else 0

    @model_validator(mode="after")
    def _producao_sem_valor_de_teste(self) -> Self:
        if self.ambiente == "producao":
            if {self.painel_senha, self.segredo} & DE_TESTE or len(self.painel_senha) < 12 or len(self.segredo) < 32:
                raise ValueError("Em produção, defina PAINEL_SENHA (12 caracteres ou mais) e SEGREDO (32 ou mais).")
            if not self.site_url.startswith("https://"):
                raise ValueError("Em produção, defina SITE_URL com o endereço https do site.")
            if self.banco.host in ("localhost", "127.0.0.1"):
                raise ValueError("Em produção, ligue um banco: DATABASE_URL ou POSTGRES_URL.")
        return self

    @property
    def lista_origens(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.origens.split(",") if o.strip()]

    @property
    def banco(self) -> URL:
        """As hospedagens entregam `postgres://` e às vezes parâmetros próprios, que o driver recusa."""
        url = make_url(self.database_url)
        return url.set(drivername="postgresql+psycopg", query={k: v for k, v in url.query.items() if k == "sslmode"})


config = Config()
