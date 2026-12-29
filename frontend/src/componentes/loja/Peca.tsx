'use client';
import { Foto } from '@/componentes/ui/Foto';
import { PilulaBotao } from '@/componentes/ui/Pilula';
import { reais } from '@/lib/formato';
import { useSacola } from '@/lib/sacola';
import type { Produto } from '@/lib/tipos';
import { tomDe } from '@/lib/tons';

/** Um produto na prateleira. Com o mouse, o cartão ganha a cor dele, conta o que é e mostra o botão; no toque tudo já está à vista. */
export function Peca({ produto: p, logo = false, sizes = '(max-width: 900px) 50vw, 30vw', className = '' }: { produto: Produto; logo?: boolean; sizes?: string; className?: string }) {
  const por = useSacola((s) => s.por), abrir = useSacola((s) => s.abrir), naSacola = useSacola((s) => s.linhas.find((l) => l.id === p.id)?.quantidade ?? 0);
  const acabou = p.estoque < 1, limite = naSacola >= p.estoque;
  const pegar = () => { if (!limite) por(p.id); abrir(true); }, rotulo = limite ? `Abrir a sacola: ${p.nome}, todo o estoque já está nela` : `Pôr na sacola: ${p.nome}`;
  return (
    <article className={`peca h-full ${className}`}>
      <span aria-hidden="true" className={`peca-tom ${tomDe(p.id)}`} />
      <p className="peca-dica min-h-[3em] text-peq max-md:hidden">{p.descricao}</p>
      <div className="relative mx-auto my-3 aspect-square w-[84%] max-md:my-0 max-md:w-full"><Foto src={p.imagem} logo={logo} sizes={sizes} className={`peca-foto ${acabou ? 'opacity-45' : ''}`} /></div>
      <div className="mt-auto pr-0 max-md:pr-12">
        <h3 className="font-corpo text-lead font-bold tracking-normal text-pretty max-md:text-base max-md:leading-tight">{p.nome}</h3>
        <p className="mt-1 font-semibold tabular-nums">{acabou ? 'Acabou' : reais(p.preco_centavos)}</p>
      </div>
      <div className="peca-por mt-4 min-h-[46px] max-md:hidden">{!acabou && <PilulaBotao porte="menor" onClick={pegar} aria-label={rotulo} className="w-full">{naSacola ? `Na sacola: ${naSacola}` : 'Pôr na sacola'}</PilulaBotao>}</div>
      {!acabou && (
        <button type="button" onClick={pegar} aria-label={rotulo} className="mais absolute right-3 bottom-3 grid size-12 place-items-center rounded-full bg-laranja text-tinta md:hidden">
          {naSacola ? <span key={naSacola} className="entra-linha font-bold tabular-nums">{naSacola}</span> : <svg viewBox="0 0 24 24" className="size-5.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>}
        </button>
      )}
    </article>
  );
}

/** Lugar guardado enquanto a prateleira carrega. */
export const PecaVazia = () => <div aria-hidden="true" className="aspect-[400/540] rounded-peca bg-[#f1f5f1] max-md:aspect-[175/250]" />;
