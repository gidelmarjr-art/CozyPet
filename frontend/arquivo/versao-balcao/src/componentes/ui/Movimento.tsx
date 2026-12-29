'use client';
import { MotionConfig, motion } from 'motion/react';
import type { ReactNode } from 'react';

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

/** Cai de cima e assenta com um quique. */
export function Pousa({ children, atraso = 0, className }: { children: ReactNode; atraso?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: '-260%', rotate: -16 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ type: 'spring', duration: 1.1, bounce: 0.38, delay: 0.2 + atraso, opacity: { duration: 0.15, delay: 0.2 + atraso } }}>
      {children}
    </motion.div>
  );
}
