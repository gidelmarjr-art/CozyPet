"""Ponto de entrada da API."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import config
from app.rotas import saude

app = FastAPI(title="CozyPet")

# o site envia `credentials: 'include'`, então a origem precisa ser exata: `*` não funciona
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.lista_origens,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["content-type"],
)

app.include_router(saude.rotas)
