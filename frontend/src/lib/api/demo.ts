import { encerrado, podeMudar } from '../status';
import type { Cliente, MudancaStatus, Notificacao, Pedido, Produto } from '../tipos';
import { PRODUTOS, pedidosDeAmostra } from './amostra';
import { ErroApi, publico, type Api } from './contrato';

/* Backend de mentira, guardado no navegador. Como o localStorage é o mesmo em todas as abas,
   dá para mudar o status no painel em uma aba e ver o rastreio andar na outra. */

const CHAVE = 'cozypet-demo-1';
/** `casa`: os produtos da casa que este navegador já recebeu. Um novo entra sozinho; um excluído no painel não volta. */
type Banco = { produtos: Produto[]; pedidos: Pedido[]; casa?: string[] };
const CASA = PRODUTOS.map((p) => p.id);

let memoria: Banco | null = null; // navegação privada sem armazenamento
function ler(): Banco {
  try {
    const guardado = localStorage.getItem(CHAVE);
    if (guardado) return repor(JSON.parse(guardado) as Banco);
  } catch { if (memoria) return memoria; }
  return gravar({ produtos: PRODUTOS, pedidos: pedidosDeAmostra(Date.now()), casa: CASA });
}
/** Quem já tinha visitado a demonstração recebe os produtos novos, na ordem da vitrine, sem perder pedidos nem o que mudou no painel. */
function repor(b: Banco): Banco {
  if (CASA.every((id) => b.casa?.includes(id))) return b;
  const daqui = b.produtos.filter((p) => !CASA.includes(p.id));
  const daCasa = PRODUTOS.flatMap((p) => b.produtos.find((x) => x.id === p.id) ?? (b.casa?.includes(p.id) ? [] : p));
  return gravar({ ...b, produtos: [...daqui, ...daCasa], casa: CASA });
}
function gravar(b: Banco) {
  memoria = b;
  try { localStorage.setItem(CHAVE, JSON.stringify(b)); } catch { /* vale só para esta visita */ }
  return b;
}

const rede = () => new Promise((ok) => setTimeout(ok, 180 + Math.random() * 220));
const novoCodigo = () => `CP-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('')}`;

/** Quanto a "task do Celery" leva para sair da fila, em ms. */
const ESPERA = { whatsapp: 2600, email: 5200 } as const;

/** Uma mudança de status já nasce com os avisos na fila. A resposta da API não espera por eles. */
const mudanca = (status: Pedido['status'], c: Cliente): MudancaStatus => ({
  status, em: new Date().toISOString(),
  notificacoes: (c.email ? (['whatsapp', 'email'] as const) : (['whatsapp'] as const)).map((canal): Notificacao => ({ canal, situacao: 'na_fila', enviada_em: null })),
});

/** O trabalhador: a cada leitura, conclui os avisos cuja hora já passou. */
function andarFila(p: Pedido): Pedido {
  const agora = Date.now();
  return { ...p, historico: p.historico.map((h) => ({ ...h, notificacoes: h.notificacoes.map((n) => {
    const pronta = new Date(h.em).getTime() + ESPERA[n.canal];
    return n.situacao === 'na_fila' && agora >= pronta ? { ...n, situacao: 'enviada' as const, enviada_em: new Date(pronta).toISOString() } : n;
  }) })) };
}

const achar = (b: Banco, id: string) => {
  const p = b.pedidos.find((x) => x.id === id);
  if (!p) throw new ErroApi(404, 'Não encontramos esse pedido.');
  return p;
};

export const demo: Api = {
  async listarProdutos() { await rede(); return ler().produtos; },
  async criarProduto(dados) {
    await rede();
    const b = ler(), novo = { ...dados, id: `p-${crypto.randomUUID().slice(0, 8)}` };
    gravar({ ...b, produtos: [novo, ...b.produtos] });
    return novo;
  },
  async editarProduto(id, dados) {
    await rede();
    const b = ler(), antes = b.produtos.find((p) => p.id === id);
    if (!antes) throw new ErroApi(404, 'Esse produto não existe mais.');
    const depois = { ...antes, ...dados };
    gravar({ ...b, produtos: b.produtos.map((p) => (p.id === id ? depois : p)) });
    return depois;
  },
  async excluirProduto(id) { await rede(); const b = ler(); gravar({ ...b, produtos: b.produtos.filter((p) => p.id !== id) }); },

  async criarPedido({ cliente, itens }) {
    await rede();
    const b = ler();
    const linhas = itens.map(({ produto_id, quantidade }) => {
      const p = b.produtos.find((x) => x.id === produto_id && x.ativo);
      if (!p) throw new ErroApi(409, 'Um dos itens saiu da loja. Confira a sacola.');
      if (p.estoque < quantidade) throw new ErroApi(409, p.estoque ? `Só temos ${p.estoque} de "${p.nome}".` : `"${p.nome}" acabou.`);
      return { produto_id, quantidade, nome: p.nome, imagem: p.imagem, preco_centavos: p.preco_centavos };
    });
    const primeira = mudanca('recebido', cliente);
    const pedido: Pedido = { id: novoCodigo(), cliente, itens: linhas, total_centavos: linhas.reduce((t, l) => t + l.preco_centavos * l.quantidade, 0), status: 'recebido', criado_em: primeira.em, atualizado_em: primeira.em, historico: [primeira] };
    const vendido = new Map(itens.map((i) => [i.produto_id, i.quantidade]));
    gravar({ ...b, pedidos: [pedido, ...b.pedidos], produtos: b.produtos.map((p) => ({ ...p, estoque: p.estoque - (vendido.get(p.id) ?? 0) })) });
    return pedido;
  },
  async acompanhar(id) { await rede(); return publico(andarFila(achar(ler(), id))); },
  async listarPedidos() { await rede(); return ler().pedidos.map(andarFila); },
  async mudarStatus(id, status) {
    await rede();
    const b = ler(), p = andarFila(achar(b, id));
    if (encerrado(p.status) || !podeMudar(p.status, status)) throw new ErroApi(409, 'Esse pedido já mudou de status. Atualize a lista.');
    const nova = mudanca(status, p.cliente), depois: Pedido = { ...p, status, atualizado_em: nova.em, historico: [...p.historico, nova] };
    // cancelou antes de sair da loja: os itens voltam para a prateleira
    const volta = new Map(status === 'cancelado' ? p.itens.map((i) => [i.produto_id, i.quantidade]) : []);
    gravar({ ...b, pedidos: b.pedidos.map((x) => (x.id === id ? depois : x)), produtos: b.produtos.map((x) => ({ ...x, estoque: x.estoque + (volta.get(x.id) ?? 0) })) });
    return depois;
  },
  async entrar() {},
  async sair() {},
  async dentro() { return true; },
};

export const recomecar = () => { gravar({ produtos: PRODUTOS, pedidos: pedidosDeAmostra(Date.now()), casa: CASA }); };
