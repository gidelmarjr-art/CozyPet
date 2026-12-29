'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Fita } from '@/componentes/ui/Fita';
import { Setas } from '@/componentes/ui/Pilula';
import { loja } from '@/lib/loja';

const ITENS = [['/', 'Início'], ['/produtos', 'Produtos'], ['/#caminho', 'Como chega'], ['/#duvidas', 'Dúvidas'], ['/rastreio', 'Rastrear pedido'], ['/painel', 'Painel da loja']] as const;

/** Desce por cima da página toda, e a fita laranja se desenha dando uma volta. <dialog> nativo: foco preso e Esc já vêm prontos. */
export function Menu({ aberto, fechar }: { aberto: boolean; fechar: () => void }) {
  const caixa = useRef<HTMLDialogElement>(null), caminho = usePathname();
  useEffect(() => {
    const d = caixa.current;
    if (aberto && !d?.open) d?.showModal();
    if (!aberto && d?.open) d.close();
  }, [aberto]);
  return (
    <dialog ref={caixa} aria-label="Menu" className="menu escuro p-4 text-white max-md:p-2.5" onClose={fechar}>
      <div className="relative h-full overflow-hidden rounded-[clamp(28px,4vw,60px)] bg-mato px-[clamp(24px,6vw,96px)] pt-[clamp(80px,13svh,130px)]">
        <Fita d="M-90 640C150 770 430 850 720 842C1030 832 1240 700 1294 520C1340 366 1236 262 1128 292C1018 324 1030 470 1152 556C1290 652 1480 690 1720 706" caixa="0 0 1600 900" encaixe="xMaxYMax slice" texto="CozyPet, o petshop que deixa rastro" espessura={92} corpo={42} vezes={7} className="absolute inset-0 size-full max-md:opacity-90" />
        <nav aria-label="Páginas" className="relative">
          <ul>
            {ITENS.map(([href, nome], i) => {
              const aqui = caminho === href;
              return (
                <li key={href} className="menu-item" style={{ '--i': i } as CSSProperties}>
                  <Link href={href} onClick={fechar} aria-current={aqui ? 'page' : undefined} className="inline-flex items-center gap-4 py-1.5 font-titulo text-[clamp(1.75rem,min(3vw,5.6svh),2.75rem)] leading-tight transition-colors hover:text-laranja2 aria-[current]:text-laranja2">
                    {aqui && <span className="redondo grid size-10" aria-hidden="true"><Setas /></span>}{nome}
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="menu-item mt-7 text-menta" style={{ '--i': 6 } as CSSProperties}><a className="elo" href={`tel:+55${loja.telefone.replace(/\D/g, '')}`}>{loja.telefone}</a><br />{loja.horario}</p>
        </nav>
        <button type="button" onClick={fechar} className="absolute top-[clamp(18px,3vw,40px)] right-[clamp(18px,3vw,40px)] grid size-13 place-items-center rounded-full bg-white text-tinta transition-transform duration-300 hover:rotate-90" aria-label="Fechar o menu"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
      </div>
    </dialog>
  );
}
