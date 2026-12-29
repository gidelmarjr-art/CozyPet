# CozyPet: frontend

O site da loja e o painel, em Next.js 16, React 19, TypeScript, Tailwind 4, Motion e Lenis (rolagem macia). O que ele espera da API está em [docs/api.md](../docs/api.md).

## Rodar

Dentro de `frontend`:

```bash
npm install
npm run dev      # http://localhost:3200
```

Sem configurar nada, o site abre em **demonstração**: os dados ficam no navegador e a fila de avisos é simulada. Para usar o [backend](../backend/README.md), copie `.env.example` para `.env.local`, preencha `NEXT_PUBLIC_API_URL` e reinicie.

Para ver o rastreio ao vivo na demonstração, abra `/pedido/CP-7K4M9X` em uma aba e `/painel` em outra, e mude o status.

| Comando | O que faz |
| --- | --- |
| `npm run build` e `npm start` | Versão de produção, na porta 3201 |
| `npm run tipos` | Confere os tipos |
| `npm run fotos` | Recorta e exporta as fotos de `scripts/fotos/originais` para `public/img` |

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` | O cartão que abre com a marca e o Caramelo, a gata ou a calopsita, calculadora de ração, prateleira, a caixa por dentro, carrossel, o rastro na fita, dúvidas |
| `/produtos` | Catálogo, com filtro em `?pet=` |
| `/finalizar` | Dados de entrega |
| `/rastreio`, `/pedido/[id]` | Busca pelo código e acompanhamento |
| `/painel`, `/painel/produtos` | Fila de pedidos, avisos e cadastro. Com a API, pede a senha da loja |

## Onde fica cada coisa

```
src/app/            rotas e estilos globais
src/componentes/    inicio, loja, pedido, painel, layout, ui
src/lib/            tipos, status, sacola, ganchos
src/lib/api/        contrato, cliente HTTP e a demonstração
scripts/fotos/      fotos originais, recorte do fundo e exportação
arquivo/            as duas versões anteriores (balcao e 3d). Fora do site; pode apagar
.reanimate/         medições da abertura e da rolagem contra o site de referência. Fora do site; pode apagar
```

## Movimento

A página inicial segue o ritmo de voldogfood.com: rolagem do cartão, títulos palavra por palavra, ondas entre as seções e cortina entre as páginas. Marca, textos, cores, fotos e código são nossos.

- A abertura é nossa (`src/componentes/inicio/Entrada.tsx`): a bolinha quica e monta a marca, o Caramelo corre e puxa a cortina. Passa ao abrir ou recarregar a página inicial, e qualquer toque adianta.
- `src/componentes/layout/Casca.tsx` cuida da rolagem macia, da cortina e da bolinha do mouse.
- `src/componentes/ui/Movimento.tsx` tem as entradas, os títulos e os riscos.
- Quem pede menos movimento no sistema vê tudo parado, com o mesmo conteúdo.

A conta da ração (`src/lib/racao.ts`) é uma estimativa pelo peso, pela rotina e pela castração. Peça a um veterinário para conferir antes de publicar.

## Fotos

Todas as fotos (produtos, Caramelo, gata, calopsita, caixa, porta e o tapete do rodapé) foram **geradas por IA** e são ilustrativas.
Para usar a foto de um produto de verdade, fotografe em fundo liso, salve por cima de `scripts/fotos/originais/<id>.jpg`
e rode `npm run fotos -- <id>`. Depois apague `.next/cache/images` para o otimizador esquecer a versão antiga.

## Antes de publicar

- Trocar as fotos dos produtos pelas reais: embalagem e rótulo à venda precisam ser os verdadeiros.
- Trocar os dados de amostra: telefone, endereço, horário e dúvidas em `src/lib/loja.ts`; produtos e preços no banco.
- Definir `NEXT_PUBLIC_SITE_URL`, usado na imagem de compartilhamento.
- Na hospedagem, apontar a pasta raiz do site para `frontend`.
