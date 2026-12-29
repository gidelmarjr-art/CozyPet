'use client';
import { Foto } from '@/componentes/ui/Foto';
import { reais } from '@/lib/formato';
import { useSacola } from '@/lib/sacola';
import type { Produto } from '@/lib/tipos';
import { tomDe } from '@/lib/tons';

/** Um produto na prateleira. `grande` ocupa quatro lugares e mostra a descrição. */
export function Peca({ produto: p, grande = false, logo = false, className = '' }: { produto: Produto; grande?: boolean; logo?: boolean; className?: string }) {
  const por = useSacola((s) => s.por), abrir = useSacola((s) => s.abrir), naSacola = useSacola((s) => s.linhas.find((l) => l.id === p.id)?.quantidade ?? 0);
  const acabou = p.estoque < 1, limite = naSacola >= p.estoque;
  return (
    <article className={`peca flex flex-col ${className}`}>
      <div className={`relative flex-1 overflow-hidden rounded-peca ${tomDe(p.id)} ${grande ? 'max-md:aspect-square' : 'aspect-square flex-none'}`}>
        <Foto src={p.imagem} logo={logo} sizes={grande ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 50vw, 25vw'} className={`peca-foto ${acabou ? 'opacity-45' : ''}`} />
        {acabou
          ? <p className="absolute right-3 bottom-3 rounded-full bg-white px-4 py-2 text-peq font-bold">Acabou</p>
          : (
            <button type="button" onClick={() => { if (!limite) por(p.id); abrir(true); }} aria-label={limite ? `Abrir a sacola: ${p.nome}, todo o estoque já está nela` : `Pôr na sacola: ${p.nome}`} className="mais absolute right-3 bottom-3 grid size-13 place-items-center rounded-full bg-laranja text-tinta">
              {naSacola ? <span key={naSacola} className="entra-linha font-bold tabular-nums">{naSacola}</span> : <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>}
            </button>
          )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-x-4 max-md:flex-col">
        <h3 className={grande ? '' : 'font-corpo text-base font-semibold tracking-normal text-pretty'}>{p.nome}</h3>
        <p className={`font-bold whitespace-nowrap tabular-nums ${grande ? 'text-lead' : ''}`}>{reais(p.preco_centavos)}</p>
      </div>
      <p className={grande ? 'mt-1 max-w-[46ch]' : 'mt-0.5 text-tinta2 max-md:hidden'}>{p.descricao}</p>
    </article>
  );
}

/** Lugar guardado enquanto a prateleira carrega. */
export const PecaVazia = ({ grande = false, className = '' }: { grande?: boolean; className?: string }) => (
  <div aria-hidden="true" className={`flex flex-col ${className}`}><div className={`rounded-peca bg-nevoa ${grande ? 'flex-1 max-md:aspect-square' : 'aspect-square'}`} /><div className="mt-3 h-6 w-2/3 rounded-full bg-nevoa" /><div className="mt-2 h-10 max-md:h-6" /></div>
);
