'use client';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef } from 'react';

/** A passagem entre duas seções: a borda começa caída no meio e, com a rolagem, vira uma lombada. `de` pinta o fundo e `para`, a onda (classes bg-* e fill-*). */
export function Onda({ de, para }: { de: string; para: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useSpring(useTransform(scrollYProgress, [0.1, 0.9], [0, 0.7]), { stiffness: 160, damping: 28, restDelta: 0.001 });
  const d = useTransform(y, (v) => { const lado = v * 100, meio = (1 - v) * 70 + (v > 0.35 ? -30 * (v - 0.35) : 0); return `M0 101V${lado}C25 ${meio} 75 ${meio} 100 ${lado}V101Z`; });
  return <div ref={ref} aria-hidden="true" className={`onda ${de}`}><svg viewBox="0 0 100 100" preserveAspectRatio="none"><motion.path d={d} className={para} /></svg></div>;
}
