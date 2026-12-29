'use client';
import { useInView } from 'motion/react';
import { useRef, type ComponentProps } from 'react';
import { Janela } from '@/componentes/ui/Bicho';

/** Janela que se abre sozinha quando chega à tela. */
export function JanelaAbre({ className = '', ...resto }: Omit<ComponentProps<typeof Janela>, 'fora'>) {
  const vista = useRef<HTMLSpanElement>(null), fora = useInView(vista, { once: true, margin: '0px 0px -22% 0px' });
  return <span ref={vista} className={`block ${className}`}><Janela {...resto} fora={fora} /></span>;
}
