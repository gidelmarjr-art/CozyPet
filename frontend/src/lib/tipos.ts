/* O contrato com o backend. Os nomes seguem o JSON da API (docs/api.md). */

export const STATUS = ['recebido', 'em_preparo', 'saiu_para_entrega', 'entregue', 'cancelado'] as const;
export type StatusPedido = (typeof STATUS)[number];

export type Pet = 'cachorro' | 'gato' | 'passaro' | 'cachorro_gato';

export type Produto = {
  id: string;
  nome: string;
  descricao: string;
  /** Em centavos, para a conta nunca errar por arredondamento. */
  preco_centavos: number;
  pet: Pet;
  imagem: string;
  estoque: number;
  ativo: boolean;
};

export type Cliente = {
  nome: string;
  telefone: string;
  email: string | null;
  endereco: string;
  /** Nome do bicho que vai receber. Opcional: só deixa o acompanhamento mais pessoal. */
  pet: string | null;
};

export type ItemPedido = { produto_id: string; nome: string; imagem: string; preco_centavos: number; quantidade: number };

export type Notificacao = {
  canal: 'whatsapp' | 'email';
  /** `na_fila` até a task do Celery terminar. */
  situacao: 'na_fila' | 'enviada' | 'falhou';
  enviada_em: string | null;
};

/** Uma linha de `status_historico`. */
export type MudancaStatus = { status: StatusPedido; em: string; notificacoes: Notificacao[] };

export type Pedido = {
  id: string;
  cliente: Cliente;
  itens: ItemPedido[];
  total_centavos: number;
  status: StatusPedido;
  criado_em: string;
  atualizado_em: string;
  historico: MudancaStatus[];
};

/** Resposta pública de `GET /pedidos/{id}/status`. Não leva telefone, e-mail nem endereço. */
export type Acompanhamento = Pick<Pedido, 'id' | 'itens' | 'total_centavos' | 'status' | 'criado_em' | 'atualizado_em' | 'historico'> & {
  /** Primeiro nome do cliente e nome do pet, para a saudação. */
  cliente: string;
  pet: string | null;
};

export type NovoPedido = { cliente: Cliente; itens: { produto_id: string; quantidade: number }[] };
export type DadosProduto = Omit<Produto, 'id'>;
