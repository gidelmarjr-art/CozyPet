'use client';
import { useMotionValueEvent, useScroll, useSpring, useVelocity } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Fita } from '@/componentes/ui/Fita';
import { Galope } from '@/componentes/ui/Galope';
import { Patinha } from '@/componentes/ui/Marca';
import { Risco, Titulo, Vista } from '@/componentes/ui/Movimento';
import { Pilula } from '@/componentes/ui/Pilula';
import { demonstracao } from '@/lib/api';
import { EXEMPLO } from '@/lib/api/amostra';
import { useEstreito, useReduz } from '@/lib/ganchos';
import { CAMINHO, TEXTOS } from '@/lib/status';

/** A fita nas duas composições: caixa do desenho, traçado, espessura e letra. */
const LARGA = { l: 1920, a: 980, d: 'M-90 210C120 214 236 300 330 470C452 690 660 830 940 834C1236 838 1392 700 1532 540C1640 418 1790 392 2010 470', e: 104, c: 48 };
const ALTA = { l: 780, a: 760, d: 'M-60 150C70 150 90 300 170 430C260 580 390 640 520 590C650 540 690 440 860 440', e: 74, c: 36 };
/** Em que ponto do caminho o Caramelo chega a cada etapa. */
const PARADAS = [0.12, 0.38, 0.63, 0.86];

/** A viagem do pedido: conforme se rola, o Caramelo corre pela fita e acende o aviso de cada status da API. */
export function Caminho() {
  const reduz = useReduz(), f = useEstreito() ? ALTA : LARGA, palco = useRef<HTMLDivElement>(null), traco = useRef<SVGPathElement>(null), cao = useRef<HTMLDivElement>(null);
  const [etapa, setEtapa] = useState(-1), [parado, setParado] = useState(true);
  const { scrollYProgress } = useScroll({ target: palco, offset: ['start 62%', 'end 52%'] }), corrida = useSpring(scrollYProgress, { stiffness: 70, damping: 22, restDelta: 0.0005 }), pressa = useVelocity(corrida);

  const por = useCallback((p: number) => {
    const t = traco.current, c = cao.current;
    if (!t || !c) return;
    const total = t.getTotalLength(), s = (0.07 + p * 0.82) * total, a = t.getPointAtLength(s - 12), b = t.getPointAtLength(s + 12), giro = Math.atan2(b.y - a.y, b.x - a.x);
    // os pés ficam na beirada de cima da fita
    const x = (a.x + b.x) / 2 + Math.sin(giro) * f.e * 0.34, y = (a.y + b.y) / 2 - Math.cos(giro) * f.e * 0.34;
    c.style.left = `${(x / f.l) * 100}%`; c.style.top = `${(y / f.a) * 100}%`; c.style.rotate = `${((giro * 180) / Math.PI) * 0.82}deg`;
    setEtapa(PARADAS.findLastIndex((q) => p >= q));
  }, [f]);
  useEffect(() => { por(reduz ? 0.5 : corrida.get()); if (reduz) setEtapa(3); }, [por, reduz, corrida]);
  useMotionValueEvent(corrida, 'change', (p) => { if (!reduz) por(p); });
  useMotionValueEvent(pressa, 'change', (v) => setParado(Math.abs(v) < 0.02));

  return (
    <section id="caminho" aria-labelledby="caminho-t" className="overflow-x-clip bg-menta pb-[clamp(48px,6vw,90px)]">
      <div ref={palco} className="relative" style={{ aspectRatio: `${f.l}/${f.a}` }}>
        <Fita key={f.l} traco={traco} d={f.d} caixa={`0 0 ${f.l} ${f.a}`} espessura={f.e} corpo={f.c} vezes={6} texto="Recebido, em preparo, saiu para entrega, entregue" className="absolute inset-0 size-full overflow-visible" />
        <div ref={cao} className="rastro-cao max-md:w-[42%]!"><Galope parado={parado || reduz} /></div>
        <div className="absolute inset-x-0 top-[6%] mx-auto w-fit max-w-[min(40vw,620px)] text-center max-md:top-0 max-md:right-margem max-md:left-auto max-md:mr-0 max-md:max-w-[60vw] max-md:text-right">
          <div className="relative mx-auto w-fit max-md:mr-0">
            <Titulo id="caminho-t" className="max-lg:text-[clamp(1.75rem,4.4vw,2.5rem)]">{'Siga o rastro\naté a sua porta'}</Titulo>
            <Risco tipo="raios" className="absolute bottom-[86%] left-full w-[clamp(40px,4.4vw,66px)] rotate-[30deg] max-md:hidden" />
          </div>
          <p className="mx-auto mt-5 max-w-[34ch] text-lead max-lg:hidden">Quando a loja muda o status, o Caramelo anda e o seu WhatsApp avisa.</p>
        </div>
      </div>
      <Vista como="ol" limiar={0.15} className="relative grid gap-4 px-margem md:mt-[-1vw] md:grid-cols-4 md:gap-5">
        {CAMINHO.map((s, i) => {
          const passou = etapa >= i;
          return (
            <li key={s} className="aviso sobe rounded-peca p-6 max-md:p-5" style={{ '--d': `${i * 0.12}s`, backgroundColor: passou ? TEXTOS[s].cor : '#fff' } as CSSProperties}>
              <div className="flex items-center gap-3"><Patinha className={`patinha w-8 shrink-0 ${passou ? 'text-tinta' : 'scale-75 text-nevoa2'}`} /><h3>{TEXTOS[s].nome}</h3></div>
              <p className="mt-3">{TEXTOS[s].aviso}</p>
            </li>
          );
        })}
      </Vista>
      <div className="mt-[clamp(40px,4.4vw,66px)] flex flex-wrap justify-center gap-4 px-margem"><Pilula href={demonstracao ? `/pedido/${EXEMPLO}` : '/rastreio'} tom="cheia" className="md:min-w-[340px]">{demonstracao ? 'Ver um pedido de exemplo' : 'Rastrear o meu pedido'}</Pilula></div>
    </section>
  );
}
