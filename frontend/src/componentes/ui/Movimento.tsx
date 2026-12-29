'use client';
import { MotionConfig, motion, useInView } from 'motion/react';
import { useLayoutEffect, useRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';

const SAIDA = [0.23, 1, 0.32, 1] as const;

/** Respeita "reduzir movimento" do sistema em todas as animações. */
export const Movimento = ({ children }: { children: ReactNode }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;

/** Entrada única quando o bloco chega à tela. */
export function Entra({ children, atraso = 0, className }: { children: ReactNode; atraso?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, transform: 'translateY(28px)' }} whileInView={{ opacity: 1, transform: 'translateY(0px)' }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.7, delay: atraso, ease: SAIDA }}>
      {children}
    </motion.div>
  );
}

type Bloco = HTMLAttributes<HTMLElement> & { como?: ElementType; limiar?: number };
/** Marca `data-vista` quando chega à tela. Quem anima são os `.sobe` e `.risco` de dentro, em CSS. */
export function Vista({ como: Como = 'div', limiar = 0.2, ...resto }: Bloco) {
  const ref = useRef<HTMLElement>(null), visto = useInView(ref, { once: true, amount: limiar });
  return <Como ref={ref} data-vista={visto} {...resto} />;
}

/** Título que sobe palavra por palavra, uma linha depois da outra. Um `\n` no texto quebra a linha no computador. */
export function Titulo({ children, como: Como = 'h2', className = '', id }: { children: string; como?: ElementType; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null), visto = useInView(ref, { once: true, amount: 0.3 });
  useLayoutEffect(() => {
    let topo = -99, linha = -1;
    ref.current?.querySelectorAll<HTMLElement>('.titulo-p').forEach((p, i) => {
      if (p.offsetTop > topo + 6) { linha++; topo = p.offsetTop; }
      p.style.setProperty('--d', `${linha * 0.25 + i * 0.02}s`);
    });
  }, [children]);
  return (
    <Como ref={ref} id={id} data-vista={visto} className={`titulo ${className}`}>
      {children.split('\n').map((linha, l) => (
        <span key={l} className="md:block">
          {linha.split(' ').map((p, i) => <span key={i}>{i || l ? ' ' : ''}<span className="titulo-p"><span className="titulo-i">{p}</span></span></span>)}
        </span>
      ))}
    </Como>
  );
}

/** Riscos à mão que se desenham quando chegam à tela. */
const RISCOS = {
  sublinha: ['0 0 260 34', ['M5 25C60 9 150 3 254 13']],
  raios: ['0 0 100 100', ['M22 8C27 27 35 44 47 60', 'M62 14C60 27 61 38 64 50', 'M10 52C20 58 29 65 37 74']],
  laco: ['0 0 210 62', ['M6 44C46 22 96 6 132 11C158 15 138 45 112 48C92 50 96 32 124 29C152 26 180 30 204 34']],
  seta: ['0 0 190 130', ['M8 40C30 8 70 2 62 24C56 40 32 36 40 30C84 14 150 40 164 112', 'M136 88C148 96 157 104 164 114C169 101 175 90 184 80']],
} as const;
export function Risco({ tipo, className = '', style, solto = true }: { tipo: keyof typeof RISCOS; className?: string; style?: CSSProperties; /** Observa a própria chegada à tela; falso quando algo em volta decide. */ solto?: boolean }) {
  const ref = useRef<SVGSVGElement>(null), visto = useInView(ref, { once: true, amount: 0.2 });
  const [caixa, tracos] = RISCOS[tipo];
  return <svg ref={ref} data-vista={solto ? visto : undefined} data-so={tracos.length === 1 || undefined} viewBox={caixa} className={`risco text-laranja ${className}`} style={style} aria-hidden="true">{tracos.map((d, i) => <path key={d} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />)}</svg>;
}
