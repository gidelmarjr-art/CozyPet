import type { Cliente, MudancaStatus, Pedido, Produto, StatusPedido } from '../tipos';
import { CAMINHO, type Etapa } from '../status';

/* Dados de amostra do modo demonstração. Preços, estoque e clientes são fictícios. */

const p = (id: string, nome: string, preco_centavos: number, pet: Produto['pet'], estoque: number, descricao: string): Produto => ({ id, nome, descricao, preco_centavos, pet, imagem: `/img/produtos/${id}.webp`, estoque, ativo: true });

export const PRODUTOS: Produto[] = [
  p('racao-cao', 'Ração cão adulto 10 kg', 14990, 'cachorro', 24, 'Frango e arroz integral, para porte médio e grande.'),
  p('cama', 'Cama redonda de pelúcia', 18990, 'cachorro_gato', 9, 'Borda alta, 70 cm. A capa sai para lavar.'),
  p('racao-gato', 'Ração gato castrado 3 kg', 8490, 'gato', 31, 'Salmão, com fibras que ajudam com as bolas de pelo.'),
  p('coleira', 'Coleira com medalha', 3990, 'cachorro', 40, 'Costura reforçada e medalha para gravar o nome.'),
  p('arranhador', 'Arranhador torre 95 cm', 21990, 'gato', 6, 'Sisal natural, dois andares e um ninho no topo.'),
  p('sementes', 'Mix de sementes 500 g', 1890, 'passaro', 52, 'Painço, alpiste e girassol, para calopsitas.'),
  p('corda', 'Corda de dois nós', 2990, 'cachorro', 37, 'Algodão trançado, 40 cm. Boa de puxar.'),
  p('comedouro', 'Comedouro de cerâmica', 5990, 'cachorro_gato', 18, 'Base pesada que não anda pela cozinha, 900 ml.'),
  p('ratinho', 'Ratinho de pelúcia', 1490, 'gato', 64, 'Recheio com catnip e rabo de cordão.'),
  p('bifinho', 'Biscoito em osso 400 g', 2490, 'cachorro', 45, 'Assado, sem corante. Quebra fácil para dividir.'),
  p('balanco', 'Balanço com sino', 3290, 'passaro', 14, 'Aro de madeira, 18 cm, com contas de cor.'),
  p('shampoo', 'Shampoo neutro 500 ml', 3490, 'cachorro_gato', 27, 'Aveia e camomila. Serve para cães e gatos.'),
];

const item = (id: string, quantidade: number) => {
  const x = PRODUTOS.find((y) => y.id === id)!;
  return { produto_id: id, nome: x.nome, imagem: x.imagem, preco_centavos: x.preco_centavos, quantidade };
};
const cliente = (nome: string, pet: string | null, endereco: string, telefone: string, email: string | null = null): Cliente => ({ nome, pet, endereco, telefone, email });

/** O pedido que a página inicial oferece como exemplo. */
export const EXEMPLO = 'CP-7K4M9X';

/** Monta pedidos com horários contados para trás a partir de agora. `minutos` traz a hora de cada etapa. */
export function pedidosDeAmostra(agora: number): Pedido[] {
  const monta = (id: string, c: Cliente, itens: Pedido['itens'], minutos: number[], cancelado = false): Pedido => {
    const em = (m: number) => new Date(agora - m * 60_000).toISOString();
    const nomes: StatusPedido[] = minutos.map((_, i) => (cancelado && i === minutos.length - 1 ? 'cancelado' : (CAMINHO[i] as Etapa)));
    const historico: MudancaStatus[] = nomes.map((status, i) => ({
      status, em: em(minutos[i]!),
      notificacoes: (c.email ? (['whatsapp', 'email'] as const) : (['whatsapp'] as const)).map((canal) => ({ canal, situacao: 'enviada', enviada_em: em(minutos[i]! - 0.05) })),
    }));
    return { id, cliente: c, itens, total_centavos: itens.reduce((t, x) => t + x.preco_centavos * x.quantidade, 0), status: nomes.at(-1)!, criado_em: historico[0]!.em, atualizado_em: historico.at(-1)!.em, historico };
  };
  return [
    monta('CP-3D8WQT', cliente('Rafael Nogueira', 'Pipoca', 'Rua das Acácias, 88, Jardim Sul', '(11) 90000-0101'), [item('racao-gato', 1), item('ratinho', 2)], [4]),
    monta('CP-H5N2RA', cliente('Bia Fontes', null, 'Av. Central, 1200, apto 31, Centro', '(11) 90000-0102', 'bia@exemplo.com'), [item('sementes', 2), item('balanco', 1)], [17]),
    monta('CP-9LX6JC', cliente('Téo Martins', 'Mel', 'Rua do Bosque, 45, Vila Nova', '(11) 90000-0103'), [item('cama', 1), item('bifinho', 2)], [48, 21]),
    monta(EXEMPLO, cliente('Lia Campos', 'Thor', 'Rua das Palmeiras, 310, Vila Nova', '(11) 90000-0104', 'lia@exemplo.com'), [item('racao-cao', 1), item('corda', 1), item('coleira', 1)], [96, 71, 23]),
    monta('CP-T2VK8E', cliente('Igor Pacheco', 'Nina', 'Rua Sete, 19, Jardim Sul', '(11) 90000-0105'), [item('arranhador', 1)], [310, 282, 214, 176]),
    monta('CP-B6FY4M', cliente('Dora Lins', 'Frajola', 'Rua do Porto, 702, Centro', '(11) 90000-0106'), [item('racao-gato', 2), item('shampoo', 1)], [1530, 1498, 1441, 1402]),
    monta('CP-W7Q3ZN', cliente('Caio Sales', null, 'Travessa Lima, 6, Centro', '(11) 90000-0107'), [item('comedouro', 1)], [1610, 1588], true),
  ];
}
