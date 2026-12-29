from fastapi import APIRouter

rotas = APIRouter()


@rotas.get("/saude")
def saude() -> dict[str, str]:
    """Diz que a API está no ar."""
    return {"situacao": "ok"}
