# CozyPet: backend

API em FastAPI, com PostgreSQL. O Celery manda os avisos de WhatsApp e e-mail por uma fila, sem travar a resposta. Por enquanto o envio é **simulado**: espera 1,5 s e escreve no log.

O contrato com o site está em [docs/api.md](../docs/api.md).

## Mexer no código

Com Python 3.13:

```powershell
py -m venv .venv
.venv\Scripts\python -m pip install uv
.venv\Scripts\python -m uv sync
docker compose up -d banco redis
.venv\Scripts\python -m pytest
```

Os testes usam o PostgreSQL do Docker, em um banco separado (`cozypet_teste`). As dependências ficam em `pyproject.toml`; depois de mudar uma, rode `.venv\Scripts\python -m uv sync`.

Para rodar a API fora do Docker, com recarga automática:

```powershell
docker compose stop api
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Mudou uma tabela em `app/modelos`? Gere a migração, leia o arquivo criado e aplique:

```powershell
.venv\Scripts\python -m alembic revision --autogenerate -m "o que mudou"
.venv\Scripts\python -m alembic upgrade head
```

## Onde fica cada coisa

```
app/main.py      cria a API e liga as rotas
app/publicar.py  aplica as migrações e põe os produtos iniciais
app/config.py    configurações do ambiente
app/banco.py     conexão com o PostgreSQL
app/rotas/       endereços HTTP
app/servicos/    regras da loja: pedidos, estoque, avisos, acesso, limites
app/modelos/     tabelas do banco
app/esquemas/    formatos de entrada e saída
app/tarefas/     a fila do Celery
app/dados/       produtos iniciais
migracoes/       histórico das tabelas (Alembic)
testes/          testes automáticos
```

## Como um aviso sai

1. O painel muda o status. Na mesma transação entram a linha em `status_historico` e um aviso `na_fila` por canal.
2. A resposta volta para o painel. O número do aviso vai para a fila, sem esperar o envio.
3. O worker pega o aviso, envia e marca `enviada`. Se o envio falhar, tenta mais 3 vezes; depois marca `falhou`.
4. Se a fila ou o worker caírem, nada se perde: o aviso continua `na_fila` no banco, e uma varredura põe de volta na fila os que passaram de 2 minutos.

Para enviar de verdade, troque o miolo de `enviar`, em `app/servicos/avisos.py`.

## Publicar

A API vai para a Vercel, em um projeto separado do site, e o banco para o Supabase. Não precisa de Redis: os avisos passam pela fila da própria Vercel ([Celery na Vercel](https://vercel.com/docs/frameworks/backend/celery), em beta), que chama uma função para cada task.

1. Na Vercel, importe o repositório de novo, com **Root Directory** `backend`.
2. Cole as variáveis de `backend/.env.producao` (fica só na sua máquina, fora do Git).
3. No Supabase, crie um projeto na região São Paulo. Em **Connect → Transaction pooler**, copie o endereço da porta 6543, ponha a senha no lugar de `[YOUR-PASSWORD]` (sem os colchetes, só letras e números) e `?sslmode=require` no fim. Na Vercel, ele vira a variável `DATABASE_URL`.
4. Publique de novo. A publicação cria as tabelas e, com o banco vazio, põe os produtos iniciais.
5. No projeto do site, crie `NEXT_PUBLIC_API_URL` com o endereço da API e `NEXT_PUBLIC_SITE_URL` com o do site, e publique de novo.

| Variável       | Para quê                                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `PAINEL_SENHA` | Senha de `/painel`, com 12 caracteres ou mais                                                                          |
| `SEGREDO`      | Assina o acesso do painel, com 32 caracteres ou mais                                                                   |
| `CRON_SECRET`  | Senha que a Vercel usa para chamar a varredura diária                                                                  |
| `SITE_URL`     | Endereço do site, para o link do aviso                                                                                 |
| `DATABASE_URL` | Endereço do banco no Supabase, pela Transaction pooler. Também serve a `POSTGRES_URL` que o Marketplace da Vercel cria |

Sem alguma delas, a publicação falha e o registro diz qual.

O que muda em relação à sua máquina:

- **Varredura:** a cada minuto no Docker; uma vez por dia na Vercel, o limite do plano grátis. Para não depender dela, cada pedido novo ou mudança de status leva junto os avisos que ficaram parados.
- **Tabela nova:** ligue o RLS dela na migração, como em `tentativas_e_tabelas_fechadas`. O Supabase publica as tabelas em uma API própria, e é isso que a mantém fechada. Um teste avisa se faltar.

Para outra hospedagem, use o `Dockerfile` com um PostgreSQL, um Redis em `FILA_URL` e um worker com `celery -A app.tarefas worker --beat --schedule /tmp/agenda`. Ajuste `AMBIENTE=producao` e `PROXIES`.
