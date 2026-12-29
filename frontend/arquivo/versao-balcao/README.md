# CozyPet

Petshop com pedido online e rastreio de status. Quem entrega é o Caramelo, e o rastro de patinhas dele é a linha do tempo do pedido.

Frontend em Next.js 16, React 19, TypeScript, Tailwind 4 e Motion. O backend (FastAPI + Celery) ainda não existe; o que ele precisa entregar está em [docs/api.md](docs/api.md).

## Rodar

```bash
npm install
npm run dev      # http://localhost:3200
```

Sem configurar nada, o site abre em **demonstração**: os dados ficam no navegador e a fila de avisos é simulada. Para usar o backend, copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_API_URL`.

Para ver o rastreio ao vivo, abra `/pedido/CP-7K4M9X` em uma aba e `/painel` em outra, e mude o status.

| Comando | O que faz |
| --- | --- |
| `npm run build` e `npm start` | Versão de produção, na porta 3201 |
| `npm run tipos` | Confere os tipos |
| `npm run fotos` | Recorta e exporta as fotos de `scripts/fotos/originais` para `public/img` |

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` | Abertura com a bolinha e o Caramelo, os escolhidos da casa, prateleira, a viagem do pedido na rolagem, dúvidas |
| `/produtos` | Catálogo, com filtro em `?pet=` |
| `/finalizar` | Dados de entrega |
| `/rastreio`, `/pedido/[id]` | Busca pelo código e acompanhamento |
| `/painel`, `/painel/produtos` | Fila de pedidos, avisos e cadastro. **Sem login por enquanto** |

## Onde fica cada coisa

```
src/app/            rotas e estilos globais
src/componentes/    inicio, loja, pedido, painel, layout, ui
src/lib/            tipos, status, sacola, ganchos
src/lib/api/        contrato, cliente HTTP e a demonstração
scripts/fotos/      fotos originais, recorte do fundo e exportação
arquivo/versao-3d/  a primeira versão, com os bichos em 3D. Fora do site; pode apagar
```

## Fotos

Todas as fotos (produtos, Caramelo, gata, calopsita, caixa, porta e cama) foram **geradas por IA** e são ilustrativas.
Para usar a foto de um produto de verdade, fotografe em fundo liso, salve por cima de `scripts/fotos/originais/<id>.jpg`
e rode `npm run fotos -- <id>`. Depois apague `.next/cache/images` para o otimizador esquecer a versão antiga.

## Antes de publicar

- Trocar as fotos dos produtos pelas reais: embalagem e rótulo à venda precisam ser os verdadeiros.
- Colocar login no `/painel`.
- Trocar os dados de amostra: telefone, endereço, horário e dúvidas em `src/lib/loja.ts`; produtos e preços no banco.
- Definir `NEXT_PUBLIC_SITE_URL`, usado na imagem de compartilhamento.
