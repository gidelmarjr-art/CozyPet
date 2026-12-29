'use client';
import { useInView } from 'motion/react';
import { useEffect, useId, useRef, type Ref } from 'react';
import { useReduz } from '@/lib/ganchos';

/** Fita grossa com um texto que corre por ela. Decorativa: o que ela diz está escrito em outro lugar da página. */
export function Fita({ d, caixa, texto, espessura = 104, corpo = 50, vezes = 8, traco, encaixe, className = '' }: { d: string; caixa: string; texto: string; espessura?: number; corpo?: number; vezes?: number; /** A linha, para quem precisa medir. */ traco?: Ref<SVGPathElement>; encaixe?: string; className?: string }) {
  const id = useId(), svg = useRef<SVGSVGElement>(null), letras = useRef<SVGTextPathElement>(null), vista = useInView(svg), reduz = useReduz();
  useEffect(() => {
    const t = letras.current;
    if (!t || !vista || reduz) return;
    let quadro = 0, antes = 0, x = 0, volta = 0;
    const andar = (agora: number) => {
      if (!volta) volta = t.getComputedTextLength() / vezes; // a fonte pode chegar depois
      x = (x + (antes ? Math.min(agora - antes, 60) : 0) * 0.075) % (volta || 1e9); antes = agora;
      t.setAttribute('startOffset', String(x - (volta || 0)));
      quadro = requestAnimationFrame(andar);
    };
    void document.fonts.ready.then(() => { quadro = requestAnimationFrame(andar); });
    return () => cancelAnimationFrame(quadro);
  }, [vista, reduz, vezes]);
  return (
    <svg ref={svg} viewBox={caixa} preserveAspectRatio={encaixe} className={`fita ${className}`} aria-hidden="true">
      <defs><path ref={traco} id={id} d={d} /></defs>
      <path d={d} className="fita-traco" strokeWidth={espessura} pathLength={1} />
      <text className="fita-letra" fontSize={corpo} dy="0.33em"><textPath ref={letras} href={`#${id}`}>{`${texto}\u00a0\u00a0\u00a0`.repeat(vezes)}</textPath></text>
    </svg>
  );
}
