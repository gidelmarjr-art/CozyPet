import type { Produto } from './tipos';

export type Dados = { pet: 'cachorro' | 'gato'; idade: 'filhote' | 'adulto' | 'idoso'; peso: number; rotina: 'calma' | 'normal' | 'agitada'; castrado: boolean };
export const LIMITE = { cachorro: 90, gato: 15 } as const;

/** Energia de uma ração seca comum, em kcal por kg. */
const ENERGIA = { cachorro: 3600, gato: 3700 } as const;
const FATOR = { cachorro: { filhote: 2.5, adulto: 1.8, idoso: 1.4, castrado: 0.89 }, gato: { filhote: 2.5, adulto: 1.4, idoso: 1.1, castrado: 0.86 } } as const;
const ROTINA = { calma: 0.9, normal: 1, agitada: 1.2 } as const;

/**
 * Estimativa de gramas por dia: energia de repouso (70 × peso^0,75) vezes um fator de idade, castração e rotina.
 * É a conta geral usada em nutrição de cães e gatos, não uma prescrição.
 */
export function gramasPorDia({ pet, idade, peso, rotina, castrado }: Dados) {
  const f = FATOR[pet], fator = f[idade] * (castrado && idade !== 'filhote' ? f.castrado : 1) * ROTINA[rotina];
  return Math.max(5, Math.round((70 * peso ** 0.75 * fator * 1000) / ENERGIA[pet] / 5) * 5);
}

/** A ração da casa que serve para ele, e quantos quilos tem o saco. Nada para filhote nem para gato não castrado: a loja não vende. */
export function racaoPara({ pet, idade, castrado }: Dados, produtos: Produto[]) {
  if (idade === 'filhote' || (pet === 'gato' && !castrado)) return null;
  const produto = produtos.find((p) => p.id === (pet === 'cachorro' ? 'racao-cao' : 'racao-gato') && p.ativo);
  return produto ? { produto, quilos: pet === 'cachorro' ? 10 : 3 } : null;
}
