"""Entrada do painel: uma senha da loja e um crachá assinado, guardado em cookie."""
import hashlib
import hmac
import time

from app.config import config


def _assinar(texto: str) -> str:
    # a senha entra na chave: trocar a senha derruba quem já estava dentro
    chave = f"{config.segredo}\n{config.painel_senha}".encode()
    return hmac.new(chave, texto.encode(), hashlib.sha256).hexdigest()


def senha_certa(senha: str) -> bool:
    return hmac.compare_digest(senha.encode(), config.painel_senha.encode())


def novo_cracha() -> str:
    vence = str(int(time.time()) + config.painel_horas * 3600)
    return f"{vence}.{_assinar(vence)}"


def cracha_vale(cracha: str | None) -> bool:
    vence, _, assinatura = (cracha or "").partition(".")
    return hmac.compare_digest(assinatura.encode(), _assinar(vence).encode()) and int(vence) > time.time()
