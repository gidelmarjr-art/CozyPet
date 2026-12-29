import type { Acompanhamento, DadosProduto, NovoPedido, Pedido, Produto, StatusPedido } from '../tipos';

export class ErroApi extends Error {
  constructor(public readonly codigo: number, mensagem: string) { super(mensagem); this.name = 'ErroApi'; }
}

export type Api = {
  listarProdutos(): Promise<Produto[]>;
  criarProduto(dados: DadosProduto): Promise<Produto>;
  editarProduto(id: string, dados: Partial<DadosProduto>): Promise<Produto>;
  excluirProduto(id: string): Promise<void>;
  criarPedido(novo: NovoPedido): Promise<Pedido>;
  acompanhar(id: string, sinal?: AbortSignal): Promise<Acompanhamento>;
  listarPedidos(): Promise<Pedido[]>;
  mudarStatus(id: string, status: StatusPedido): Promise<Pedido>;
  /** Vale só para o painel. Na demonstração ele fica aberto. */
  entrar(senha: string): Promise<void>;
  sair(): Promise<void>;
  /** `false` se é preciso entrar. */
  dentro(): Promise<boolean>;
};

/** Avisa a porta do painel que o acesso venceu no meio do trabalho. */
export const SAIU = 'cozypet:saiu';

/** Tira do pedido o que não pode aparecer em uma página aberta. O backend precisa fazer o mesmo corte. */
export const publico = ({ cliente, ...p }: Pedido): Acompanhamento => ({ ...p, cliente: cliente.nome.split(' ')[0] ?? '', pet: cliente.pet });
