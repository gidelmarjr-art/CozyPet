'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu } from '@/componentes/layout/Menu';
import { Patinha } from '@/componentes/ui/Marca';
import { Pilula } from '@/componentes/ui/Pilula';
import { contar, useSacola } from '@/lib/sacola';

const ELOS = [['/produtos', 'Produtos'], ['/#caminho', 'Como chega'], ['/#duvidas', 'Dúvidas']] as const;
const Tracos = () => <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 8.5h16M4 15.5h16" /></svg>;

/** `sobre`: a página começa colorida e o topo fica transparente até rolar. Em `cartao` ele nasce dentro do cartão da primeira tela. */
export function Topo({ sobre }: { sobre?: 'cor' | 'cartao' }) {
  const caminho = usePathname();
  const [solto, setSolto] = useState(!!sobre), [menu, setMenu] = useState(false);
  const { linhas, abrir } = useSacola(), n = contar(linhas);

  useEffect(() => {
    if (!sobre) return;
    const parado = sobre === 'cartao' && matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)').matches ? 340 : 60; // enquanto o cartão não sai do lugar, o topo é parte dele
    const ver = () => setSolto(scrollY < parado);
    ver();
    addEventListener('scroll', ver, { passive: true });
    return () => removeEventListener('scroll', ver);
  }, [sobre]);

  return (
    <header data-solto={solto} className={`topo fixed inset-x-0 top-0 z-50 ${sobre === 'cartao' ? 'sobre-cartao' : ''}`}>
      <div className="chega grid h-(--topo) grid-cols-[1fr_auto_1fr] items-center gap-6 px-margem">
        <nav aria-label="Principal" className="flex gap-8 max-md:hidden">
          {ELOS.map(([href, nome]) => <Link key={href} href={href} aria-current={caminho === href ? 'page' : undefined} className="topo-elo">{nome}</Link>)}
        </nav>
        <button type="button" onClick={() => setMenu(true)} className="-ml-2.5 grid size-11 place-items-center md:hidden" aria-label="Abrir o menu"><Tracos /></button>
        <Link href="/" aria-label="CozyPet, início" className="topo-marca grid">
          <span className="topo-icone arco grid h-12 w-9.5 place-items-end justify-center bg-laranja pb-2 text-white"><Patinha className="w-6" /></span>
          <span className="topo-nome font-titulo text-[clamp(1.75rem,2.4vw,2.25rem)] leading-none tracking-[-0.02em]">CozyPet</span>
        </Link>
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => abrir(true)} className="relative grid size-11 place-items-center" aria-label={`Abrir a sacola, ${n} ${n === 1 ? 'item' : 'itens'}`}>
            <svg viewBox="0 0 28 28" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 9.5h17l1.2 14.2H4.3zM9.7 12.6V8.2a4.3 4.3 0 0 1 8.6 0v4.4" /></svg>
            {n > 0 && <span key={n} className="entra-linha absolute -top-0.5 -right-0.5 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-tinta px-1 text-[0.8125rem] font-bold text-white tabular-nums">{n}</span>}
          </button>
          <Pilula href="/rastreio" porte="menor" tom={solto && sobre ? 'branca' : 'cinza'} className="max-lg:hidden">Rastrear pedido</Pilula>
          <button type="button" onClick={() => setMenu(true)} className="redondo grid size-11.5 place-items-center max-md:hidden" aria-label="Abrir o menu"><Tracos /></button>
        </div>
      </div>
      <Menu aberto={menu} fechar={() => setMenu(false)} />
    </header>
  );
}
