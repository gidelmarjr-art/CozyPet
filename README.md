# CozyPet

Petshop com pedido pela internet e **rastreio de verdade**. O cliente compra sem criar conta, recebe um código e vê o pedido andar sozinho na tela. A loja move os pedidos em um painel próprio, e cada mudança dispara um aviso sem travar nada.

![Abertura do site: a marca CozyPet em letras grandes sobre um cartão verde, com o Caramelo apoiado na borda](docs/fotos/abertura.webp)

**Veja no ar:** [cozy-pet-jade.vercel.app](https://cozy-pet-jade.vercel.app). O conteúdo ainda é de amostra.

**Neste arquivo:** [O que o site faz](#o-que-o-site-faz) · [As páginas](#as-páginas) · [Como um pedido anda](#como-um-pedido-anda) · [Como o projeto é organizado](#como-o-projeto-é-organizado) · [Como rodar](#como-rodar) · [Como funciona por dentro](#como-funciona-por-dentro) · [Antes de abrir para clientes](#antes-de-abrir-para-clientes)

## O que o site faz

- **Entrada animada:** uma bolinha quica e levanta as letras da marca. Depois, o Caramelo atravessa a tela correndo e puxa a cortina.
- **Compra sem conta:** o cliente deixa nome, WhatsApp e endereço, e paga na entrega.
- **Rastreio ao vivo:** a página do pedido se atualiza sozinha em até 4 segundos. A cor, o texto e a cena mudam a cada etapa.
- **Avisos em segundo plano:** cada mudança de status põe na fila um WhatsApp e, para quem deixou o endereço, um e-mail. A loja não espera o envio. Por enquanto, o envio é simulado.
- **Estoque que não falha:** dois clientes nunca levam a última unidade, e cancelar devolve os itens à prateleira.
- **Calculadora de ração:** estima quantos gramas o pet come por dia e quanto tempo o saco dura.
- **Painel da loja:** a fila de pedidos, os avisos e o cadastro de produtos, atrás de uma senha.

![Animação: a bolinha monta a marca, o Caramelo puxa a cortina e a rolagem leva até a calculadora de ração](docs/fotos/animacao.webp)

## As páginas

### Página inicial (`/`)

O cartão da abertura troca de bicho: cachorro, gata ou calopsita. A escolha também muda a prateleira.

#### Da ração à caixa

| Quanto ele come por dia                                                                                      | A prateleira de cada bicho                                                                               |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| ![Calculadora com um cachorro de 12 kg: 200 gramas por dia, e a ração indicada](docs/fotos/calculadora.webp) | ![Ração, bolinha e peitoral, com o filtro entre cachorro, gato e passarinho](docs/fotos/prateleira.webp) |
| **A caixa por dentro**                                                                                       | **Os brinquedos**                                                                                        |
| ![Caixa aberta com ração, guia, corda e biscoitos, vista de cima](docs/fotos/caixa.webp)                     | ![Carrossel com bolinha, varinha com penas e balanço com sino](docs/fotos/brincadeira.webp)              |
| **O caminho até a porta**                                                                                    | **Dúvidas**                                                                                              |
| ![O Caramelo correndo por uma fita laranja com o nome de cada etapa do pedido](docs/fotos/caminho.webp)      | ![Perguntas frequentes, com a resposta sobre o rastreio aberta](docs/fotos/duvidas.webp)                 |

No caminho até a porta, é a rolagem da página que faz o Caramelo correr. Cada etapa acende quando ele passa.

### Produtos (`/produtos`) e compra (`/finalizar`)

São 26 produtos, com filtro por bicho. A sacola fica guardada no navegador, e o preço sempre vem do servidor.

![Catálogo com a gata, o Caramelo e a calopsita sobre um cartão verde, e os primeiros produtos embaixo](docs/fotos/produtos.webp)

| A sacola                                                                               | Os dados da entrega                                                                             |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![Sacola aberta ao lado do catálogo, com dois itens e o total](docs/fotos/sacola.webp) | ![Formulário de entrega ao lado de um resumo com o que vai na caixa](docs/fotos/finalizar.webp) |

### Rastreio (`/pedido/código`)

Quem tem o código acompanha o pedido, sem login. A página mostra só o primeiro nome e o nome do pet. Telefone, e-mail e endereço nunca aparecem nela.

![Pedido de Thor a caminho: o Caramelo corre pela rua com a caixa nas costas, e três das quatro etapas estão marcadas](docs/fotos/rastreio.webp)

![Histórico do pedido, com a hora de cada etapa e de cada aviso, ao lado dos itens da caixa](docs/fotos/historico.webp)

### Painel (`/painel`)

A entrada é só com a senha da loja, que não fica neste repositório. As fotos abaixo foram tiradas em uma cópia de teste, com clientes inventados.

![Painel com os pedidos em três colunas, recebido, em preparo e saiu para entrega, e a lista de avisos ao lado](docs/fotos/painel.webp)

| O pedido por inteiro                                                                                         | O cadastro de produtos                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| ![Detalhes de um pedido: cliente, itens, total e o histórico com os avisos](docs/fotos/painel-detalhes.webp) | ![Tabela de produtos com preço, estoque e a chave que mostra ou esconde na loja](docs/fotos/painel-produtos.webp) |
| **A edição de um produto**                                                                                   | **A entrada**                                                                                                     |
| ![Formulário com nome, descrição, preço, estoque e a escolha da imagem](docs/fotos/painel-editar.webp)       | ![Tela que pede a senha da loja](docs/fotos/porta.webp)                                                           |

| Tela     | O que dá para fazer                                                                              |
| -------- | ------------------------------------------------------------------------------------------------ |
| Pedidos  | Passar cada pedido para a próxima etapa, cancelar, ver os detalhes e acompanhar a fila de avisos |
| Produtos | Criar, editar, excluir, mudar preço e estoque, e tirar um produto da loja sem apagar             |

**Quer mexer no painel?** Rode só o site na sua máquina, como mostra [Como rodar](#como-rodar). Sem o servidor, ele abre em demonstração: sem senha, com dados inventados que ficam no seu navegador.

### No celular

O site tem uma composição própria para telas de até 900 px de largura.

![Abertura, produtos para gato, sacola e rastreio no celular](docs/fotos/celular.webp)

## Como um pedido anda

À esquerda, a loja. À direita, o celular do cliente, que ninguém toca:

![Animação: a loja muda o pedido de etapa no painel, o aviso entra na fila e sai, e a tela do cliente muda sozinha](docs/fotos/ao-vivo.webp)

Um pedido anda um passo por vez, e o servidor recusa qualquer pulo:

| Status            | O que o cliente vê              | Próximo passo da loja | Ainda dá para cancelar?      |
| ----------------- | ------------------------------- | --------------------- | ---------------------------- |
| Recebido          | Recebemos o pedido de Thor      | Começar a separar     | **Sim**, e o estoque volta   |
| Em preparo        | Separando o pedido de Thor      | Mandar para entrega   | **Sim**, e o estoque volta   |
| Saiu para entrega | O pedido de Thor está a caminho | Marcar como entregue  | Não, a caixa já saiu da loja |
| Entregue          | O pedido de Thor chegou         | Nenhum                | Não                          |

## Como o projeto é organizado

```text
frontend/           O site e o painel, em Next.js
  src/app/          Rotas: página inicial, /produtos, /finalizar, /pedido, /rastreio e /painel
  src/componentes/  Seções, loja, rastreio e telas do painel, um por arquivo
  src/lib/          Tipos, sacola, textos de cada status e chamadas ao servidor
  scripts/fotos/    Fotos originais e o recorte do fundo
backend/            O servidor, em Python
  app/rotas/        Endereços de pedidos, produtos e acesso
  app/servicos/     Regras da loja: estoque, status, avisos e limites
  app/tarefas/      A fila de avisos do Celery
  app/modelos/      As tabelas do banco
  migracoes/        O histórico das tabelas
  testes/           Testes das regras e das rotas
docs/               O contrato entre as duas partes e as fotos deste README
```

Cada parte tem o próprio README, com os comandos e os detalhes: [frontend](frontend/README.md) e [backend](backend/README.md). As rotas e os formatos estão em [docs/api.md](docs/api.md).

### Tecnologias

| Tecnologia            | Para que serve aqui                                       |
| --------------------- | --------------------------------------------------------- |
| Next.js 16 e React 19 | Páginas do site e telas do painel                         |
| TypeScript 5          | Tipos que apontam erros antes de publicar                 |
| Tailwind CSS 4        | Estilos, com as cores e as fontes da marca                |
| Motion 15 e Lenis     | Animações e rolagem macia                                 |
| Python 3.13 e FastAPI | Servidor com as rotas e as regras da loja                 |
| PostgreSQL 17         | Banco com produtos, pedidos, histórico de status e avisos |
| SQLAlchemy e Alembic  | Conversa com o banco e mudanças nas tabelas               |
| Celery                | Fila que manda os avisos sem travar a resposta            |
| Docker                | Banco, fila, servidor e worker com um comando só          |
| Vercel e Supabase     | Hospedagem do site, do servidor, da fila e do banco       |

## Como funciona por dentro

- **Aviso sem travar:** a mudança de status e o aviso são gravados juntos no banco. Só depois ele vai para a fila, e o painel responde sem esperar o envio. Se a fila cair, o aviso continua no banco e sai mais tarde.
- **Rastreio:** a página pergunta o status a cada 4 segundos, para quando a aba fica escondida e espaça as tentativas se a internet cair.
- **Última unidade:** o servidor trava o produto enquanto confere e baixa o estoque, na mesma operação que cria o pedido.
- **Preço da época:** cada pedido guarda o nome e o preço do dia da compra. Mudar o cadastro não altera o que já foi vendido.
- **Código do pedido:** é sorteado, nunca em sequência, e há limite de tentativas para ninguém achar pedidos no chute.
- **Conversa entre as partes:** o navegador só fala com o site, que repassa os pedidos ao servidor. Assim, o acesso do painel fica em um cookie que os scripts da página não leem.
- **Banco fechado:** nenhuma tabela fica aberta para a API pública do Supabase, e um teste avisa se alguma escapar.
- **Testes:** são 71, contra um PostgreSQL de verdade, e cobrem estoque, status, avisos, acesso e limites.
- **Acessibilidade:** quem prefere menos movimento no aparelho vê o site parado, com o mesmo conteúdo. O site também funciona pelo teclado.
