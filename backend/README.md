# CozyPet: backend

API em FastAPI. O Celery entra para os avisos de WhatsApp e e-mail, sem travar a resposta.

**Por enquanto só existe a base:** a API sobe, aceita chamadas do site e responde em `/saude`. Produtos, pedidos, banco e Celery ainda serão feitos, seguindo [docs/api.md](../docs/api.md).

## Rodar

Dentro de `backend`, com Python 3.13:

```powershell
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000/saude
- Documentação automática: http://localhost:8000/docs
- Testes: `.venv\Scripts\python -m pytest`

As configurações têm valor padrão. Para mudar, copie `.env.example` para `.env`.

## Onde fica cada coisa

```
app/main.py     cria a API e liga as rotas
app/config.py   configurações do ambiente
app/rotas/      endereços HTTP
app/servicos/   regras da loja: status, estoque, total
app/modelos/    tabelas do banco
app/esquemas/   formatos de entrada e saída
app/tarefas/    tasks do Celery
testes/         testes automáticos
```

## Ordem de trabalho

1. CRUD de produtos
2. Criação do pedido
3. Fila de status com Celery
4. Consulta do status

A tela de rastreio, último passo do projeto, já está pronta no frontend.
