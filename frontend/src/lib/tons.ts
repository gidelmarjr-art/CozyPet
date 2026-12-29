const TONS = ['bg-menta', 'bg-pessego', 'bg-sol', 'bg-ceu', 'bg-menta2'] as const;
/** O fundo que faz cada produto da casa saltar. Produto novo ganha uma cor fixa pelo id. */
const DA_CASA: Record<string, (typeof TONS)[number]> = {
  'racao-cao': 'bg-pessego', cama: 'bg-sol', 'racao-gato': 'bg-ceu', coleira: 'bg-menta2', arranhador: 'bg-pessego', sementes: 'bg-menta',
  corda: 'bg-ceu', comedouro: 'bg-pessego', ratinho: 'bg-sol', bifinho: 'bg-menta', balanco: 'bg-ceu', shampoo: 'bg-sol',
  bolinha: 'bg-menta', peitoral: 'bg-sol', guia: 'bg-menta2', mordedor: 'bg-ceu', varinha: 'bg-ceu', tunel: 'bg-pessego', 'caixa-areia': 'bg-sol', graminha: 'bg-pessego',
  fonte: 'bg-ceu', escova: 'bg-pessego', transporte: 'bg-menta2', poleiro: 'bg-menta', espiga: 'bg-ceu', banheira: 'bg-sol',
};
export const tomDe = (id: string) => DA_CASA[id] ?? TONS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % TONS.length]!;
