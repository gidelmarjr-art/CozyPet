import type { StatusPedido } from './tipos';

/** O caminho normal de um pedido. `cancelado` fica de fora: é um desvio. */
export const CAMINHO = ['recebido', 'em_preparo', 'saiu_para_entrega', 'entregue'] as const satisfies readonly StatusPedido[];
export type Etapa = (typeof CAMINHO)[number];

type Textos = {
  nome: string;
  /** Título da tela de rastreio. `quem` é "do Thor" ou "seu pedido". */
  titulo: (dono: string) => string;
  recado: string;
  /** Mensagem que a task manda no WhatsApp. */
  aviso: string;
  /** O que o botão do painel faz para sair deste status. */
  avancar: string | null;
  cor: string;
};

export const TEXTOS: Record<StatusPedido, Textos> = {
  recebido: {
    nome: 'Recebido', titulo: (d) => `Recebemos o pedido ${d}`, cor: 'var(--color-ceu)', avancar: 'Começar a separar',
    recado: 'O pedido chegou ao balcão. Daqui a pouco a gente começa a separar.', aviso: 'Recebemos o seu pedido! Avisamos assim que começar a separação.',
  },
  em_preparo: {
    nome: 'Em preparo', titulo: (d) => `Separando o pedido ${d}`, cor: 'var(--color-sol)', avancar: 'Mandar para entrega',
    recado: 'Cada item é conferido e vai para a caixa agora.', aviso: 'Estamos separando os seus itens e fechando a caixa.',
  },
  saiu_para_entrega: {
    nome: 'Saiu para entrega', titulo: (d) => `O pedido ${d} está a caminho`, cor: 'var(--color-pessego)', avancar: 'Marcar como entregue',
    recado: 'A caixa já está na rua. Deixe alguém por perto para receber.', aviso: 'A sua caixa saiu da loja e está a caminho.',
  },
  entregue: {
    nome: 'Entregue', titulo: (d) => `O pedido ${d} chegou`, cor: 'var(--color-menta2)', avancar: null,
    recado: 'Está na sua porta. Bom proveito para a turma de quatro patas.', aviso: 'Entregue! Qualquer problema, é só responder esta mensagem.',
  },
  cancelado: {
    nome: 'Cancelado', titulo: (d) => `O pedido ${d} foi cancelado`, cor: 'var(--color-nevoa)', avancar: null,
    recado: 'Nada será cobrado. Se não foi você, fale com a loja.', aviso: 'O seu pedido foi cancelado e nada será cobrado.',
  },
};

export const encerrado = (s: StatusPedido) => s === 'entregue' || s === 'cancelado';
export const proximo = (s: StatusPedido): StatusPedido | null => CAMINHO[CAMINHO.indexOf(s as Etapa) + 1 || CAMINHO.length] ?? null;

/** Regra que o backend também precisa aplicar: só anda para a frente, e só cancela antes de sair da loja. */
export const podeMudar = (de: StatusPedido, para: StatusPedido) => proximo(de) === para || (para === 'cancelado' && (de === 'recebido' || de === 'em_preparo'));
