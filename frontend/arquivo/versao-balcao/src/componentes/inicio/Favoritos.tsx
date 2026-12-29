'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Foto } from '@/componentes/ui/Foto';
import { Entra } from '@/componentes/ui/Movimento';
import { reais } from '@/lib/formato';
import { useProdutos } from '@/lib/ganchos';
import { useSacola } from '@/lib/sacola';

const SAIDA = [0.23, 1, 0.32, 1] as const, MEIO = [0.77, 0, 0.175, 1] as const;
/** [fundo, texto claro?, cor da palavra gigante]: cada produto toma a tela com a sua cor. */
const CAMPOS: Record<string, readonly [string, boolean, string]> = {
  'racao-cao': ['#bfe3f3', false, '#ffffff'], coleira: ['#17784d', true, '#dcf3df'], cama: ['#f26a1b', false, '#ffe39a'], ratinho: ['#ffd15c', false, '#ffffff'], sementes: ['#0d3b29', true, '#17784d'],
};
const PADRAO = CAMPOS['racao-cao']!;
export const ESCOLHIDOS = Object.keys(CAMPOS);

/** Os escolhidos da casa, um por vez: a palavra enche a tela e o produto entra por cima dela. */
export function Favoritos() {
  const { produtos } = useProdutos();
  const por = useSacola((s) => s.por), abrir = useSacola((s) => s.abrir);
  const [[n, lado], ir] = useState<[number, number]>([0, 1]);
  const lista = ESCOLHIDOS.flatMap((id) => produtos?.find((p) => p.id === id && p.ativo) ?? []);
  if (produtos && !lista.length) return null;
  const i = lista.length ? ((n % lista.length) + lista.length) % lista.length : 0, p = lista[i];
  const [fundo, claro, tinta] = (p && CAMPOS[p.id]) ?? PADRAO, palavra = p?.nome.split(' ')[0] ?? '';
  const passar = (d: number) => ir(([x]) => [x + d, d]);
  return (
    <section aria-labelledby="favoritos-t" aria-roledescription="carrossel" onKeyDown={(e) => { if (e.key === 'ArrowRight') passar(1); if (e.key === 'ArrowLeft') passar(-1); }} className={`favoritos relative overflow-hidden ${claro ? 'escuro text-white' : ''}`} style={{ backgroundColor: fundo }}>
      <Entra className="relative z-10 px-margem pt-12 max-md:pt-10"><h2 id="favoritos-t" className="text-[clamp(2rem,1.1rem+3vw,3.75rem)]">Os escolhidos da casa</h2></Entra>

      <div aria-hidden="true" className="palco-fav">
        <AnimatePresence initial={false} mode="popLayout" custom={lado}>
          <motion.p key={palavra} className="palavra-fav font-titulo" style={{ color: tinta, fontSize: `min(${(164 / Math.max(4, palavra.length)).toFixed(1)}vw, 44svh)` }} initial="fora" animate="aqui" exit="foi" transition={{ staggerChildren: 0.035 }}>
            {[...palavra].map((x, k) => <motion.span key={k} className="inline-block" variants={{ fora: { y: '70%', opacity: 0, rotate: 8 * lado }, aqui: { y: 0, opacity: 1, rotate: 0, transition: { duration: 0.7, ease: SAIDA } }, foi: { y: '-45%', opacity: 0, transition: { duration: 0.3, ease: MEIO } } }}>{x}</motion.span>)}
          </motion.p>
        </AnimatePresence>
        <AnimatePresence initial={false} custom={lado}>
          {p && (
            <motion.div key={p.id} custom={lado} drag="x" dragSnapToOrigin dragElastic={0.6} dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, { offset, velocity }) => { if (Math.abs(offset.x) > 80 || Math.abs(velocity.x) > 500) passar(offset.x < 0 ? 1 : -1); }}
              variants={{ fora: (d: number) => ({ x: `${95 * d}%`, rotate: 26 * d, scale: 0.7, opacity: 0 }), aqui: { x: 0, rotate: 0, scale: 1, opacity: 1 }, foi: (d: number) => ({ x: `${-95 * d}%`, rotate: -22 * d, scale: 0.7, opacity: 0 }) }}
              initial="fora" animate="aqui" exit="foi" transition={{ type: 'spring', duration: 0.95, bounce: 0.24, opacity: { duration: 0.25 } }} className="foto-fav cursor-grab touch-pan-y active:cursor-grabbing">
              <Foto src={p.imagem} sizes="(max-width: 900px) 92vw, 46vw" className="pointer-events-none" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-x-10 gap-y-5 px-margem pb-9 max-md:flex-col max-md:items-stretch max-md:pb-8">
        <div aria-live="polite" className="min-h-32 max-w-[44ch] text-balance max-md:min-h-28">
          {p && <div key={p.id} className="entra-linha"><h3 className="text-[clamp(1.5rem,1.2rem+1vw,2.25rem)]">{p.nome}</h3><p className="mt-2">{p.descricao}</p><p className="mt-2 text-[1.75rem] leading-none font-bold tabular-nums">{reais(p.preco_centavos)}</p></div>}
        </div>
        <div className="flex items-center gap-2.5">
          {([[-1, 'Produto anterior', 'M15 5l-7 7 7 7'], [1, 'Próximo produto', 'M9 5l7 7-7 7']] as const).map(([d, nome, traco]) => (
            <button key={d} type="button" onClick={() => passar(d)} aria-label={nome} className="botao size-14 min-h-0 shrink-0 bg-white px-0 text-tinta hover:scale-106"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={traco} /></svg></button>
          ))}
          <button type="button" disabled={!p || p.estoque < 1} onClick={() => { if (p) { por(p.id); abrir(true); } }} className={`botao min-h-14 px-8 text-lead max-md:flex-1 max-md:px-4 ${fundo === '#f26a1b' ? 'botao-2' : 'botao-1'}`}>{p && p.estoque < 1 ? 'Acabou' : 'Pôr na sacola'}</button>
        </div>
      </div>
    </section>
  );
}
