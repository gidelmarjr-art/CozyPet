# CozyPet

Petshop com pedido online e rastreio de status. Quem entrega é o Caramelo, e o rastro de patinhas dele é a linha do tempo do pedido.

```
frontend/   o site da loja e o painel (Next.js, TypeScript)
backend/    a API (FastAPI, Celery)
docs/       o contrato entre os dois
```

Cada pasta tem as próprias dependências, configurações e README, e roda sozinha.

| Parte | Situação | Como rodar | Endereço |
| --- | --- | --- | --- |
| [frontend](frontend/README.md) | Pronto, no ar em modo demonstração | `cd frontend`, `npm install`, `npm run dev` | http://localhost:3200 |
| [backend](backend/README.md) | Pronto; [como publicar](backend/README.md#publicar) | `cd backend`, `docker compose up -d --build` | http://localhost:8000 |

O site só usa a API quando `NEXT_PUBLIC_API_URL` está preenchida; sem ela, funciona com dados de amostra guardados no navegador. As rotas e regras estão em [docs/api.md](docs/api.md).
