import { create } from 'zustand';
import type { Pet, Produto } from './tipos';

export type Morador = 'cachorro' | 'gato' | 'passaro';

/** Os três da casa. `fundo` e `acento` pintam o cartão da primeira tela. */
export const TRIO: { id: Morador; nome: string; ver: string; fundo: string; acento: string; noAcento: string }[] = [
  { id: 'cachorro', nome: 'Cachorro', ver: 'Ver tudo para cachorro', fundo: 'var(--color-folha)', acento: 'var(--color-laranja)', noAcento: 'var(--color-tinta)' },
  { id: 'gato', nome: 'Gato', ver: 'Ver tudo para gato', fundo: '#ec6417', acento: 'var(--color-mato)', noAcento: '#fff' },
  { id: 'passaro', nome: 'Passarinho', ver: 'Ver tudo para passarinho', fundo: '#2f83a3', acento: 'var(--color-laranja)', noAcento: 'var(--color-tinta)' },
];

const SERVE: Record<Morador, readonly Pet[]> = { cachorro: ['cachorro', 'cachorro_gato'], gato: ['gato', 'cachorro_gato'], passaro: ['passaro'] };
export const serve = (p: Produto, pet: string) => SERVE[pet as Morador]?.includes(p.pet) ?? true;

/** O bicho escolhido na primeira tela já filtra a vitrine e a calculadora. */
export const useBicho = create<{ pet: Morador; escolher: (pet: Morador) => void }>()((set) => ({ pet: 'cachorro', escolher: (pet) => set({ pet }) }));
