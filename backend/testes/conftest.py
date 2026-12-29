"""Os testes usam um PostgreSQL e um Redis de verdade, os do docker-compose.yml, em um banco separado: `cozypet_teste`."""
import os

BANCO = os.environ.get("TESTE_DATABASE_URL", "postgresql://cozypet:cozypet@127.0.0.1:5440/cozypet_teste")
# antes de importar a aplicação, que lê a configuração uma vez só; o que estiver no `.env` não vale aqui
os.environ.update(DATABASE_URL=BANCO, REDIS_URL=os.environ.get("TESTE_REDIS_URL", "redis://127.0.0.1:6380/15"), AMBIENTE="local", PAINEL_SENHA="senha-do-teste", SEGREDO="segredo-do-teste", AVISO_SEGUNDOS="0", PROXIES="0", ORIGENS="http://localhost:3200")

import psycopg  # noqa: E402
import pytest  # noqa: E402
from alembic import command  # noqa: E402
from alembic.config import Config as Alembic  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.banco import Sessao, motor  # noqa: E402
from app.main import app  # noqa: E402
from app.modelos import Produto  # noqa: E402
from app.servicos import limite  # noqa: E402
from app.tarefas import fila  # noqa: E402

fila.conf.task_always_eager = True  # a task roda aqui mesmo, sem worker


@pytest.fixture(scope="session", autouse=True)
def _tabelas():
    base, nome = BANCO.rsplit("/", 1)
    assert nome.endswith("_teste"), "os testes apagam tudo: use um banco com nome terminado em _teste"
    try:
        with psycopg.connect(f"{base}/postgres", autocommit=True, connect_timeout=5) as c:
            if not c.execute("SELECT 1 FROM pg_database WHERE datname = %s", [nome]).fetchone():
                c.execute(psycopg.sql.SQL("CREATE DATABASE {}").format(psycopg.sql.Identifier(nome)))
    except psycopg.OperationalError:
        pytest.exit("Sem banco para testar. Suba com: docker compose up -d banco redis", 1)
    # pelas migrações, e não por create_all: assim elas também são testadas
    command.upgrade(Alembic("alembic.ini"), "head")
    yield
    motor.dispose()


@pytest.fixture(autouse=True)
def _limpo(_tabelas):
    with motor.begin() as c:
        c.execute(text("TRUNCATE produtos, pedidos, itens_pedido, status_historico, notificacoes RESTART IDENTITY CASCADE"))
    limite._redis.flushdb()
    with Sessao() as banco:
        banco.add_all([
            Produto(id="racao", nome="Ração", descricao="", preco_centavos=14990, pet="cachorro", imagem="/img/a.webp", estoque=10, posicao=1),
            Produto(id="bola", nome="Bola", descricao="", preco_centavos=1990, pet="cachorro", imagem="/img/b.webp", estoque=1, posicao=2),
            Produto(id="fora", nome="Fora", descricao="", preco_centavos=100, pet="gato", imagem="/img/c.webp", estoque=5, ativo=False, posicao=3),
        ])
        banco.commit()


@pytest.fixture
def loja() -> TestClient:
    """Um cliente qualquer."""
    return TestClient(app)


@pytest.fixture
def painel() -> TestClient:
    """Quem entrou com a senha."""
    c = TestClient(app)
    assert c.post("/painel/entrar", json={"senha": "senha-do-teste"}).status_code == 204
    return c


@pytest.fixture
def novo():
    def montar(*itens, **cliente):
        dados = {"nome": "Lia Campos", "telefone": "(11) 90000-0104", "endereco": "Rua das Palmeiras, 310", "email": None, "pet": "Thor"}
        return {"cliente": dados | cliente, "itens": [{"produto_id": i, "quantidade": q} for i, q in itens or [("racao", 2)]]}
    return montar


@pytest.fixture
def estoque():
    def ler(id):
        with Sessao() as banco:
            return banco.get(Produto, id).estoque
    return ler
