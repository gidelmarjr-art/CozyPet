'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Marca } from '@/componentes/ui/Marca';
import { contar, useSacola } from '@/lib/sacola';

const ELOS = [['/produtos', 'Produtos'], ['/#caminho', 'Como chega'], ['/#duvidas', 'Dúvidas'], ['/rastreio', 'Rastrear pedido']] as const;

/** `sobre`: a página começa colorida e o topo fica transparente até rolar. */
export function Topo({ sobre = false }: { sobre?: boolean }) {
  const caminho = usePathname();
  const [solto, setSolto] = useState(sobre);
  const [menu, setMenu] = useState(false);
  const { linhas, abrir } = useSacola();
  const n = contar(linhas);

  useEffect(() => {
    if (!sobre) return;
    const ver = () => setSolto(scrollY < 24);
    ver();
    addEventListener('scroll', ver, { passive: true });
    return () => removeEventListener('scroll', ver);
  }, [sobre]);
  useEffect(() => {
    if (!menu) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [menu]);

  return (
    <header data-solto={solto && !menu} className="topo fixed inset-x-0 top-0 z-50">
      <div className="flex h-19 items-center justify-between gap-6 px-margem">
        <Link href="/" aria-label="CozyPet, início"><Marca /></Link>
        <nav aria-label="Principal" className="flex gap-8 font-semibold max-md:hidden">
          {ELOS.map(([href, nome]) => <Link key={href} href={href} aria-current={caminho === href ? 'page' : undefined} className="py-2 aria-[current]:text-folha">{nome}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => abrir(true)} className="botao botao-2 min-h-11 px-5" aria-label={`Abrir a sacola, ${n} ${n === 1 ? 'item' : 'itens'}`}>
            Sacola <span key={n} className="entra-linha min-w-4 text-center tabular-nums">{n}</span>
          </button>
          <button type="button" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-full md:hidden" aria-label={menu ? 'Fechar o menu' : 'Abrir o menu'}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">{menu ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 8h18M3 16h18" />}</svg>
          </button>
        </div>
      </div>
      {menu && (
        <nav id="menu" aria-label="Menu" className="entra-linha h-[calc(100dvh-76px)] bg-white px-margem pt-6 md:hidden">
          {ELOS.map(([href, nome]) => <Link key={href} href={href} onClick={() => setMenu(false)} className="block py-3 font-titulo text-[2.25rem] leading-tight">{nome}</Link>)}
        </nav>
      )}
    </header>
  );
}
