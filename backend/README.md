# CozyPet: backend

API em FastAPI, com PostgreSQL. O Celery manda os avisos de WhatsApp e e-mail por uma fila no Redis, sem travar a resposta. Por enquanto o envio é **simulado**: espera 1,5 s e escreve no log.

O contrato com o site está em [docs/api.md](../docs/api.md).

## Rodar

Com o Docker aberto, dentro de `backend`:

```powershell
docker compose up -d --build
```

Sobem o banco, o Redis, a API e o worker. Na primeira vez, as tabelas são criadas e os 26 produtos do site entram sozinhos.

- API: http://localhost:8000/saude
- Documentação automática: http://localhost:8000/docs
- Senha do painel na sua máquina: `petshop-local`

| Para | Comando |
| --- | --- |
| Ver os avisos saindo | `docker compose logs -f worker` |
| Parar | `docker compose down` |
| Parar e apagar todos os dados | `docker compose down -v` |

Para o site usar esta API, crie `frontend/.env.local` com `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`.

O banco usa a porta 5440 e o Redis a 6380, para não brigar com outros que você tenha instalado.

## Mexer no código

Com Python 3.13:

```powershell
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
docker compose up -d banco redis
.venv\Scripts\python -m pytest
```

Os testes usam o PostgreSQL e o Redis do Docker, em um banco separado (`cozypet_teste`).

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
2. A resposta volta para o painel. Só então o número do aviso vai para o Redis.
3. O worker pega o aviso, envia e marca `enviada`. Se o envio falhar, tenta mais 3 vezes; depois marca `falhou`.
4. Se o Redis ou o worker caírem, nada se perde: o aviso continua `na_fila` no banco, e uma varredura a cada minuto põe de volta na fila os que passaram de 2 minutos.

Para enviar de verdade, troque o miolo de `enviar`, em `app/servicos/avisos.py`.

## Publicar

A API precisa de uma hospedagem que rode contêiner e um processo de fundo, mais um PostgreSQL e um Redis.

- **API:** a imagem do `Dockerfile`, do jeito que está. Ela aplica as migrações ao subir e respeita a variável `PORT`.
- **Worker:** a mesma imagem, com o comando `celery -A app.tarefas worker --beat --schedule /tmp/agenda --concurrency 2`. Use `--beat` em um worker só.
- **Variáveis:** as de `.env.example`, nas duas. Com `AMBIENTE=producao`, a API não sobe com senha de teste.
- **`PROXIES`:** o site passa pela Vercel e quase toda hospedagem põe mais um servidor na frente, o que costuma dar `2`. Confira olhando o cabeçalho `x-forwarded-for` que chega: com o número errado, o limite de tentativas conta todos os clientes como um só.
- **Site:** na Vercel, crie `NEXT_PUBLIC_API_URL` com o endereço da API e publique de novo.
