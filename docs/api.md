# Contrato da API

O contrato entre o site e a API (FastAPI + Celery). Os tipos estão em [`frontend/src/lib/tipos.ts`](../frontend/src/lib/tipos.ts) e as chamadas em [`frontend/src/lib/api/http.ts`](../frontend/src/lib/api/http.ts).

Para ligar o site ao backend, crie `frontend/.env.local` com o endereço, sem barra no fim, e reinicie:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

O navegador nunca chama esse endereço: ele fala com `/api/...` no próprio site, e o Next repassa ([`next.config.ts`](../frontend/next.config.ts)). Assim o cookie do painel é do site, e nenhum navegador o bloqueia.

Sem essa variável o site roda em demonstração, com um backend de mentira no navegador ([`frontend/src/lib/api/demo.ts`](../frontend/src/lib/api/demo.ts)). Ela segue as mesmas regras.

## Rotas

| Rota | Quem usa | Resposta |
| --- | --- | --- |
| `POST /pedidos` | loja | `201` `Pedido` |
| `GET /pedidos/{id}/status` | rastreio, a cada 4 s | `200` `Acompanhamento` |
| `PATCH /pedidos/{id}/status` | painel | `200` `Pedido`, sem esperar o aviso sair |
| `GET /pedidos` | painel | `200` `Pedido[]` |
| `GET /produtos` | loja e painel | `200` `Produto[]`, com os inativos também |
| `POST /produtos` | painel | `201` `Produto` |
| `PATCH /produtos/{id}` | painel | `200` `Produto`, só com os campos enviados alterados |
| `DELETE /produtos/{id}` | painel | `204` |
| `POST /painel/entrar` | painel | `204` e o cookie de acesso, por 12 horas |
| `GET /painel/sessao` | painel | `204` se o acesso vale, `401` se não |
| `POST /painel/sair` | painel | `204` |
| `GET /tarefas/recolher` | varredura agendada | `204`; pede o `CRON_SECRET` |
| `GET /saude` | hospedagem | `200`, ou `503` sem o banco |

As três primeiras vêm do escopo do projeto. As outras são as que o CRUD, a fila e a entrada do painel precisam.

`GET /pedidos` traz todos os pedidos em aberto e os 100 encerrados mais recentes.

## Formatos

Dinheiro é sempre inteiro, em centavos. Datas em ISO 8601 com fuso (`2026-12-29T14:32:00Z`).

### `POST /pedidos`

O corpo **não leva preço**: o servidor lê o preço do banco e calcula o total.

```json
{
  "cliente": { "nome": "Lia Campos", "telefone": "(11) 90000-0104", "endereco": "Rua das Palmeiras, 310", "email": null, "pet": "Thor" },
  "itens": [{ "produto_id": "racao-cao", "quantidade": 1 }]
}
```

`email` e `pet` são opcionais. `pet` é o nome do bicho e só deixa o rastreio mais pessoal ("O pedido de Thor está a caminho").

### `Pedido`

```json
{
  "id": "CP-7K4M9X",
  "cliente": { "nome": "Lia Campos", "telefone": "(11) 90000-0104", "endereco": "Rua das Palmeiras, 310", "email": null, "pet": "Thor" },
  "itens": [{ "produto_id": "racao-cao", "nome": "Ração cão adulto 10 kg", "imagem": "/img/produtos/racao-cao.webp", "preco_centavos": 14990, "quantidade": 1 }],
  "total_centavos": 14990,
  "status": "em_preparo",
  "criado_em": "2026-12-29T14:10:00Z",
  "atualizado_em": "2026-12-29T14:32:00Z",
  "historico": [
    { "status": "recebido", "em": "2026-12-29T14:10:00Z", "notificacoes": [{ "canal": "whatsapp", "situacao": "enviada", "enviada_em": "2026-12-29T14:10:03Z" }] },
    { "status": "em_preparo", "em": "2026-12-29T14:32:00Z", "notificacoes": [{ "canal": "whatsapp", "situacao": "na_fila", "enviada_em": null }] }
  ]
}
```

- `itens` guarda nome, imagem e preço do momento da compra. Mudar ou excluir o produto depois não altera o pedido.
- `historico` é a tabela `status_historico`, do mais antigo para o mais novo. A primeira linha nasce junto com o pedido.

### `Acompanhamento` (público)

Igual ao `Pedido`, com `cliente` trocado pelo **primeiro nome** e `pet` no primeiro nível:

```json
{ "id": "CP-7K4M9X", "cliente": "Lia", "pet": "Thor", "itens": [], "total_centavos": 14990, "status": "em_preparo", "criado_em": "", "atualizado_em": "", "historico": [] }
```

Esta rota é aberta: **não pode devolver telefone, e-mail nem endereço**.

### `PATCH /pedidos/{id}/status`

```json
{ "status": "saiu_para_entrega" }
```

### `Produto`

```json
{ "id": "racao-cao", "nome": "Ração cão adulto 10 kg", "descricao": "Frango e arroz integral.", "preco_centavos": 14990, "pet": "cachorro", "imagem": "/img/produtos/racao-cao.webp", "estoque": 24, "ativo": true }
```

`pet`: `cachorro`, `gato`, `passaro` ou `cachorro_gato`. `imagem`: um caminho do site ou uma URL `https`.

### Erros

`{ "detail": "mensagem" }`, o padrão do FastAPI. Quando `detail` é texto, o site mostra essa frase para a pessoa, então escreva em português claro. A lista de erros de validação do `422` vira uma mensagem genérica.

| Código | Quando |
| --- | --- |
| `401` | Senha errada, ou rota do painel sem acesso |
| `404` | Pedido ou produto não existe |
| `409` | Falta estoque, produto inativo ou mudança de status fora da ordem |
| `422` | Corpo inválido |
| `429` | Tentativas demais: 8 senhas erradas em 15 min, 30 códigos errados ou 20 pedidos em 10 min, por IP |

## Regras que o servidor garante

1. **Ordem do status.** `recebido` → `em_preparo` → `saiu_para_entrega` → `entregue`, um passo por vez. `cancelado` só a partir de `recebido` ou `em_preparo`. O resto é `409`.
2. **Estoque.** Conferir e baixar na mesma transação que cria o pedido, com a linha travada (`SELECT … FOR UPDATE`), para dois clientes não levarem a última unidade. Cancelar devolve os itens ao estoque: só dá para cancelar antes de sair da loja.
3. **Código do pedido.** Sorteado com `secrets`, formato `CP-` mais 6 caracteres de `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`. O código é a chave de uma página pública, então nunca use número sequencial. Há limite de códigos errados por IP; consultar um pedido que existe não conta.
4. **Login do painel.** `GET /pedidos`, `PATCH /pedidos/{id}/status` e as escritas em `/produtos` exigem a senha da loja. É uma senha só, sem contas por pessoa. O acesso fica em um cookie assinado que o JavaScript da página não lê.
5. **CORS.** O site não precisa, porque passa por `/api`. Quem chamar a API direto do navegador precisa estar em `ORIGENS`, com o endereço exato.

## Celery: o aviso sem travar a resposta

1. O `PATCH` grava o novo status, a linha em `status_historico` e um registro de notificação `na_fila` por canal (WhatsApp sempre, e-mail se houver).
2. Depois do **commit**, enfileira a task com o id da notificação, sem esperar o envio. Enfileirar antes do commit deixa o worker procurar uma linha que ainda não existe.
3. A task simula o envio e muda a notificação para `enviada`, com `enviada_em`, ou para `falhou` depois das tentativas.
4. A task pode rodar duas vezes sem avisar duas vezes: se a notificação já saiu, ou se outro worker está com ela, não faz nada.
5. O que ficou parado `na_fila` por mais de 2 minutos, porque a fila caiu, volta com o próximo pedido, com a próxima mudança de status ou na varredura.

As telas de rastreio e do painel mostram essa situação ao vivo ("WhatsApp na fila de envio" → "WhatsApp enviado às 14:32"). Os textos de cada aviso estão em [`frontend/src/lib/status.ts`](../frontend/src/lib/status.ts), no campo `aviso`.

## Polling

O rastreio pergunta a cada 4 s. Para com a aba escondida, volta na hora quando ela reaparece, dobra a espera até 30 s se a rede cair e encerra quando o pedido termina e a fila de avisos esvazia. Para trocar por WebSocket, só `useAcompanhamento`, em [`frontend/src/lib/ganchos.ts`](../frontend/src/lib/ganchos.ts), precisa mudar.
