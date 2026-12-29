import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Produto } from './tipos';

export type Linha = { id: string; quantidade: number };

type Sacola = {
  linhas: Linha[];
  /** Códigos dos pedidos feitos neste navegador, do mais novo para o mais antigo. */
  pedidos: string[];
  aberta: boolean;
  abrir: (sim: boolean) => void;
  por: (id: string) => void;
  mudar: (id: string, quantidade: number) => void;
  /** Pedido feito: guarda o código e esvazia. */
  concluir: (id: string) => void;
};

/** A sacola guarda só o id e a quantidade. Nome, preço e estoque vêm sempre da API. */
export const useSacola = create<Sacola>()(
  persist(
    (set) => ({
      linhas: [],
      pedidos: [],
      aberta: false,
      abrir: (aberta) => set({ aberta }),
      por: (id) => set(({ linhas }) => ({ linhas: linhas.some((l) => l.id === id) ? linhas.map((l) => (l.id === id ? { ...l, quantidade: l.quantidade + 1 } : l)) : [...linhas, { id, quantidade: 1 }] })),
      mudar: (id, quantidade) => set(({ linhas }) => ({ linhas: quantidade < 1 ? linhas.filter((l) => l.id !== id) : linhas.map((l) => (l.id === id ? { ...l, quantidade } : l)) })),
      concluir: (id) => set(({ pedidos }) => ({ linhas: [], pedidos: [id, ...pedidos].slice(0, 5) })),
    }),
    { name: 'cozypet-sacola', partialize: ({ linhas, pedidos }) => ({ linhas, pedidos }), skipHydration: true },
  ),
);

export const contar = (linhas: Linha[]) => linhas.reduce((n, l) => n + l.quantidade, 0);

/** Cruza a sacola com o que a loja tem agora. `sumidos`: itens que saíram do cadastro ou acabaram. */
export function conferir(linhas: Linha[], produtos: Produto[]) {
  const itens: { produto: Produto; quantidade: number }[] = [], sumidos: string[] = [];
  for (const { id, quantidade } of linhas) {
    const produto = produtos.find((p) => p.id === id && p.ativo && p.estoque > 0);
    if (produto) itens.push({ produto, quantidade: Math.min(quantidade, produto.estoque) });
    else sumidos.push(id);
  }
  return { itens, sumidos, total: itens.reduce((t, i) => t + i.produto.preco_centavos * i.quantidade, 0) };
}
