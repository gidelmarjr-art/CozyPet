'use client';
import { useEffect, useRef, useState } from 'react';
import { Peca } from '@/componentes/loja/Peca';
import { Risco, Titulo, Vista } from '@/componentes/ui/Movimento';
import { Pilula, Setas } from '@/componentes/ui/Pilula';
import { useProdutos } from '@/lib/ganchos';

const FILA = ['bolinha', 'varinha', 'balanco', 'corda', 'tunel', 'mordedor', 'poleiro', 'ratinho', 'arranhador', 'peitoral'];

/** Carrossel com rolagem nativa: dedo, trackpad e teclado funcionam sozinhos; com o mouse dá para arrastar. */
export function Brincadeira() {
  const { produtos } = useProdutos(), pista = useRef<HTMLUListElement>(null), [fim, setFim] = useState(false);
  const lista = FILA.flatMap((id) => produtos?.find((p) => p.id === id && p.ativo) ?? []);

  // o cartão que ainda não coube fica apagado
  useEffect(() => {
    const p = pista.current;
    if (!p || !lista.length) return;
    const ver = () => { const r = p.getBoundingClientRect(); for (const li of p.children) { const c = li.getBoundingClientRect(); (li as HTMLElement).dataset.longe = String(c.right > r.right + 24 || c.left < r.left - 24); } setFim(p.scrollLeft + p.clientWidth > p.scrollWidth - 8); };
    ver();
    p.addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver);
    return () => { p.removeEventListener('scroll', ver); removeEventListener('resize', ver); };
  }, [lista.length]);

  const passo = () => { const [a, b] = pista.current!.children; return a && b ? b.getBoundingClientRect().left - a.getBoundingClientRect().left : 300; };
  const seguir = () => { const p = pista.current!; if (fim) p.scrollTo({ left: 0, behavior: 'smooth' }); else p.scrollBy({ left: passo(), behavior: 'smooth' }); };
  const puxar = (e: React.PointerEvent) => {
    const p = pista.current!;
    if (e.pointerType !== 'mouse' || e.button) return;
    const x0 = e.clientX, s0 = p.scrollLeft; let andou = 0, vel = 0, ax = x0;
    const mover = (m: PointerEvent) => { andou = m.clientX - x0; vel = m.clientX - ax; ax = m.clientX; if (Math.abs(andou) > 5) { p.dataset.puxando = ''; p.scrollLeft = s0 - andou; } };
    const soltar = () => {
      removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar);
      if (!('puxando' in p.dataset)) return;
      const q = passo(), destino = Math.round((p.scrollLeft - vel * 8) / q) * q;
      p.scrollTo({ left: destino, behavior: 'smooth' });
      setTimeout(() => { delete p.dataset.puxando; }, 380); // o encaixe volta depois que ela assenta
    };
    addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
  };

  return (
    <section aria-labelledby="brincadeira-t" className="overflow-x-clip bg-white pt-[clamp(24px,4vw,64px)] pb-[clamp(40px,5vw,76px)]">
      <div className="grid items-end gap-x-16 gap-y-6 px-margem md:grid-cols-[1fr_minmax(280px,30%)]">
        <div className="relative w-fit"><Titulo id="brincadeira-t">{'Depois da ração\nvem a brincadeira'}</Titulo><Risco tipo="seta" className="absolute top-[62%] left-[calc(100%+1.5rem)] w-[clamp(90px,10vw,150px)] max-lg:hidden" /></div>
        <p className="text-lead">Bolinha para buscar, varinha com penas e balanço com sino. Todo mundo da casa tem o que fazer.</p>
      </div>
      <Vista limiar={0.15} className="relative mt-[clamp(32px,4.4vw,64px)]">
        <ul ref={pista} data-cursor="arraste" data-lenis-prevent-horizontal onPointerDown={puxar} onDragStart={(e) => e.preventDefault()} className="carrossel" aria-label="Brinquedos e passeio">
          {lista.length ? lista.map((p, i) => <li key={p.id} className="sobe" style={{ '--d': `${Math.min(i, 4) * 0.1}s` } as React.CSSProperties}><Peca produto={p} sizes="(max-width: 900px) 240px, 24vw" /></li>) : [0, 1, 2, 3, 4].map((i) => <li key={i} aria-hidden="true" className="aspect-[340/500] rounded-peca bg-nevoa" />)}
        </ul>
        <button type="button" onClick={seguir} aria-label={fim ? 'Voltar ao começo' : 'Ver os próximos'} className={`redondo absolute top-1/2 right-[clamp(12px,4vw,60px)] z-2 grid size-[clamp(60px,6.4vw,92px)] -translate-y-1/2 place-items-center transition-[rotate] duration-500 ${fim ? 'rotate-180' : ''}`}><Setas /></button>
      </Vista>
      <div className="mt-[clamp(36px,4vw,60px)] text-center"><Pilula href="/produtos" tom="cinza" className="md:min-w-[320px]">Ver todos os produtos</Pilula></div>
    </section>
  );
}
