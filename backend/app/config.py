"""Configurações lidas do ambiente ou do arquivo `backend/.env`."""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Config(BaseSettings):
    model_config = SettingsConfigDict(env_file=Path(__file__).parents[1] / ".env", extra="ignore")

    origens: str = "http://localhost:3200,http://localhost:3201"

    @property
    def lista_origens(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.origens.split(",") if o.strip()]


config = Config()
