import { ErroApi, SAIU, type Api } from './contrato';

/** Fala com o backend de verdade. Rotas em docs/api.md. */
export function http(base: string): Api {
  async function pedir<T>(metodo: string, caminho: string, corpo?: unknown, sinal?: AbortSignal): Promise<T> {
    let r: Response;
    try {
      r = await fetch(`${base.replace(/\/$/, '')}${caminho}`, {
        method: metodo, signal: sinal ?? AbortSignal.timeout(15_000), cache: 'no-store', credentials: 'include',
        ...(corpo === undefined ? {} : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }),
      });
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') throw e;
      throw new ErroApi(0, 'Sem conexão com a loja. Confira a internet e tente de novo.');
    }
    if (!r.ok) {
      if (r.status === 401) window.dispatchEvent(new Event(SAIU));
      const { detail } = (await r.json().catch(() => ({}))) as { detail?: unknown };
      throw new ErroApi(r.status, typeof detail === 'string' ? detail : 'Algo deu errado do nosso lado. Tente de novo em instantes.');
    }
    return (r.status === 204 ? undefined : await r.json()) as T;
  }
  const id = encodeURIComponent;
  return {
    listarProdutos: () => pedir('GET', '/produtos'),
    criarProduto: (d) => pedir('POST', '/produtos', d),
    editarProduto: (i, d) => pedir('PATCH', `/produtos/${id(i)}`, d),
    excluirProduto: (i) => pedir('DELETE', `/produtos/${id(i)}`),
    criarPedido: (n) => pedir('POST', '/pedidos', n),
    acompanhar: (i, sinal) => pedir('GET', `/pedidos/${id(i)}/status`, undefined, sinal),
    listarPedidos: () => pedir('GET', '/pedidos'),
    mudarStatus: (i, status) => pedir('PATCH', `/pedidos/${id(i)}/status`, { status }),
    entrar: (senha) => pedir('POST', '/painel/entrar', { senha }),
    sair: () => pedir('POST', '/painel/sair'),
    dentro: async () => {
      try { await pedir('GET', '/painel/sessao'); return true; } catch (e) { if (e instanceof ErroApi && e.codigo === 401) return false; throw e; }
    },
  };
}
